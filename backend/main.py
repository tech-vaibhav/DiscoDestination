import os
import json
import logging
import itertools
import bcrypt
from concurrent.futures import ThreadPoolExecutor, as_completed
from typing import List, Optional
from fastapi import FastAPI, Depends, HTTPException, Header, status
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session
from sqlalchemy import inspect, text
import google.generativeai as genai
from google.oauth2 import id_token
from google.auth.transport import requests as google_requests
from dotenv import load_dotenv

from database import engine, get_db, Base
import models

load_dotenv()

GOOGLE_CLIENT_ID = os.getenv("GOOGLE_CLIENT_ID", "")

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("disco_destination")

# Auto-create tables on startup
Base.metadata.create_all(bind=engine)

def _run_lightweight_migrations():
    """Add newly introduced columns to pre-existing tables (dev sqlite db / early deploys)."""
    inspector = inspect(engine)
    if "users" not in inspector.get_table_names():
        return
    existing_columns = {col["name"] for col in inspector.get_columns("users")}
    with engine.begin() as conn:
        if "google_id" not in existing_columns:
            conn.execute(text("ALTER TABLE users ADD COLUMN google_id VARCHAR(255)"))
        if "email" not in existing_columns:
            conn.execute(text("ALTER TABLE users ADD COLUMN email VARCHAR(255)"))
        if "name" not in existing_columns:
            conn.execute(text("ALTER TABLE users ADD COLUMN name VARCHAR(255)"))
        if "password_hash" not in existing_columns:
            conn.execute(text("ALTER TABLE users ADD COLUMN password_hash VARCHAR(255)"))

_run_lightweight_migrations()

app = FastAPI(title="DiscoDestination API", description="GenAI travel guide and cultural discovery backend")

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Allows all origins for local development
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ----------------- PYDANTIC SCHEMAS -----------------

class UserProfileCreate(BaseModel):
    travel_style: str = Field(..., description="e.g. Backpacker, Luxury, Slow Traveler")
    pace: str = Field(..., description="e.g. High energy, Balanced, Slow")
    companion: str = Field(..., description="e.g. Solo, Couple, Family")
    budget: str = Field(..., description="e.g. Budget, Moderate, Luxury")
    default_days: int = Field(5, ge=1, le=14, description="Default number of days for itinerary")
    interests: List[str] = Field(..., description="List of preferred interests")
    google_id: Optional[str] = Field(None, description="Google account sub claim, links profile to a Google Sign-In identity")
    email: Optional[str] = Field(None, description="Account email, from Google Sign-In or email/password signup")
    name: Optional[str] = Field(None, description="Display name")
    password: Optional[str] = Field(None, min_length=8, description="Plaintext password for email/password signup; hashed server-side, never stored or returned as-is")

class UserProfileResponse(UserProfileCreate):
    id: str
    password: Optional[str] = Field(default=None, exclude=True)

    class Config:
        from_attributes = True

class LoginRequest(BaseModel):
    email: str
    password: str

class CheckEmailRequest(BaseModel):
    email: str

class RecommendRequest(BaseModel):
    user_id: str
    destination: str
    budget: Optional[str] = None
    days: Optional[int] = None

class HistoryItemResponse(BaseModel):
    recommendation_id: str
    destination_name: str
    budget: str
    days: int
    created_at: str

class GoogleAuthRequest(BaseModel):
    credential: str  # Google JWT token from GSI

# ----------------- HELPER FUNCTIONS -----------------

# Build server-side key pool from all three env vars (KEY_1 → KEY_2 → fallback GEMINI_API_KEY)
_server_keys: List[str] = [
    k.strip() for k in [
        os.getenv("GEMINI_API_KEY_1", ""),
        os.getenv("GEMINI_API_KEY_2", ""),
        os.getenv("GEMINI_API_KEY", "")
    ] if k and k.strip()
]
_key_cycle = itertools.cycle(_server_keys) if _server_keys else None

if _server_keys:
    logger.info(f"Gemini key pool initialized with {len(_server_keys)} key(s) (round-robin rotation enabled).")
else:
    logger.warning("No Gemini API keys found in environment. Client must supply X-Gemini-API-Key header.")

def _next_server_key() -> Optional[str]:
    """Return the next server-side key in round-robin order."""
    if _key_cycle:
        return next(_key_cycle)
    return None

def get_api_key(x_gemini_api_key: Optional[str] = Header(None)) -> Optional[str]:
    """Resolve Gemini API key: client header takes priority, then server round-robin pool."""
    if x_gemini_api_key and x_gemini_api_key.strip():
        return x_gemini_api_key.strip()
    return _next_server_key()

PROMPTS_DIR = os.path.join(os.path.dirname(__file__), "prompts")

def load_prompt_template(name: str) -> str:
    prompt_path = os.path.join(PROMPTS_DIR, f"{name}_prompt.txt")
    with open(prompt_path, "r", encoding="utf-8") as f:
        return f.read()

# Each section of the recommendation is generated by its own focused Gemini call,
# with its own prompt file and its own strict response_schema. This keeps every
# section independently gradable/debuggable and avoids one big prompt diluting
# grounding across unrelated sections (heritage facts vs. itinerary logistics, etc).
SECTION_SCHEMAS = {
    "heritage": {
        "type": "OBJECT",
        "properties": {
            "heritage_summary": {"type": "STRING"},
            "etiquette_tips": {"type": "ARRAY", "items": {"type": "STRING"}},
            "local_customs": {"type": "ARRAY", "items": {"type": "STRING"}}
        },
        "required": ["heritage_summary", "etiquette_tips", "local_customs"]
    },
    "hidden_gems": {
        "type": "OBJECT",
        "properties": {
            "hidden_gems": {
                "type": "ARRAY",
                "items": {
                    "type": "OBJECT",
                    "properties": {
                        "name": {"type": "STRING"},
                        "description": {"type": "STRING"},
                        "why_special": {"type": "STRING"},
                        "local_secret_tip": {"type": "STRING"}
                    },
                    "required": ["name", "description", "why_special", "local_secret_tip"]
                }
            }
        },
        "required": ["hidden_gems"]
    },
    "story": {
        "type": "OBJECT",
        "properties": {
            "story": {"type": "STRING"}
        },
        "required": ["story"]
    },
    "events": {
        "type": "OBJECT",
        "properties": {
            "local_events": {
                "type": "ARRAY",
                "items": {
                    "type": "OBJECT",
                    "properties": {
                        "name": {"type": "STRING"},
                        "season_or_month": {"type": "STRING"},
                        "description": {"type": "STRING"}
                    },
                    "required": ["name", "season_or_month", "description"]
                }
            }
        },
        "required": ["local_events"]
    },
    "itinerary": {
        "type": "OBJECT",
        "properties": {
            "itinerary": {
                "type": "ARRAY",
                "items": {
                    "type": "OBJECT",
                    "properties": {
                        "day": {"type": "INTEGER"},
                        "title": {"type": "STRING"},
                        "schedule": {
                            "type": "ARRAY",
                            "items": {
                                "type": "OBJECT",
                                "properties": {
                                    "time": {"type": "STRING"},
                                    "activity": {"type": "STRING"},
                                    "details": {"type": "STRING"}
                                },
                                "required": ["time", "activity", "details"]
                            }
                        }
                    },
                    "required": ["day", "title", "schedule"]
                }
            }
        },
        "required": ["itinerary"]
    }
}

def _generate_section(section: str, api_key: str, prompt_vars: dict) -> dict:
    """Run one focused Gemini call for a single recommendation section."""
    prompt_tpl = load_prompt_template(section)
    prompt = prompt_tpl.format(**prompt_vars)

    genai.configure(api_key=api_key)
    model = genai.GenerativeModel('gemini-2.5-flash')
    response = model.generate_content(
        prompt,
        generation_config={
            "response_mime_type": "application/json",
            "response_schema": SECTION_SCHEMAS[section]
        }
    )
    return json.loads(response.text)

def generate_all_sections(api_key: str, prompt_vars: dict) -> dict:
    """Run all 5 section prompts in parallel and merge their JSON results."""
    result: dict = {}
    with ThreadPoolExecutor(max_workers=len(SECTION_SCHEMAS)) as executor:
        futures = {
            executor.submit(_generate_section, section, api_key, prompt_vars): section
            for section in SECTION_SCHEMAS
        }
        for future in as_completed(futures):
            section = futures[future]
            data = future.result()  # exceptions propagate to the caller
            if section == "heritage":
                result["culture_traditions"] = data
            else:
                result.update(data)
    return result

# ----------------- API ENDPOINTS -----------------

@app.get("/health")
def health_check():
    return {"status": "healthy", "database": str(engine.url.drivername)}

@app.post("/api/auth/google")
def google_auth(body: GoogleAuthRequest, db: Session = Depends(get_db)):
    """Verify Google credential JWT and return user info + existing profile if found."""
    if not GOOGLE_CLIENT_ID:
        raise HTTPException(status_code=500, detail="Google OAuth not configured on server.")
    try:
        idinfo = id_token.verify_oauth2_token(
            body.credential,
            google_requests.Request(),
            GOOGLE_CLIENT_ID
        )
    except ValueError as e:
        raise HTTPException(status_code=401, detail=f"Invalid Google token: {str(e)}")

    google_id = idinfo.get("sub")
    email = idinfo.get("email", "")
    name = idinfo.get("name", "")
    picture = idinfo.get("picture", "")

    # Check if this Google user already has a profile
    existing_user = db.query(models.User).filter(models.User.google_id == google_id).first()

    return {
        "google_id": google_id,
        "email": email,
        "name": name,
        "picture": picture,
        "user_id": str(existing_user.id) if existing_user else None,
        "has_profile": existing_user is not None
    }


@app.post("/api/auth/check-email")
def check_email(body: CheckEmailRequest, db: Session = Depends(get_db)):
    """Tell the signup form whether an email is already taken, and by which auth method."""
    existing = db.query(models.User).filter(models.User.email == body.email.strip().lower()).first()
    if not existing:
        return {"available": True, "provider": None}
    return {"available": False, "provider": "google" if existing.google_id else "password"}

@app.post("/api/auth/login")
def login(body: LoginRequest, db: Session = Depends(get_db)):
    """Authenticate an email/password account and return its profile identifiers."""
    db_user = db.query(models.User).filter(models.User.email == body.email.strip().lower()).first()
    if not db_user or not db_user.password_hash:
        raise HTTPException(status_code=401, detail="Invalid email or password.")
    if not bcrypt.checkpw(body.password.encode("utf-8"), db_user.password_hash.encode("utf-8")):
        raise HTTPException(status_code=401, detail="Invalid email or password.")
    return {
        "user_id": str(db_user.id),
        "email": db_user.email,
        "name": db_user.name,
        "has_profile": True
    }

@app.post("/api/verify-key")
def verify_gemini_key(api_key: Optional[str] = Depends(get_api_key)):
    if not api_key:
        raise HTTPException(status_code=400, detail="Gemini API Key is missing. Add it to settings or environment.")
    
    try:
        genai.configure(api_key=api_key)
        # Call a very quick model test (e.g. generate a single word)
        model = genai.GenerativeModel('gemini-2.5-flash')
        response = model.generate_content("hello", generation_config={"max_output_tokens": 5})
        if response.text:
            return {"valid": True, "message": "Successfully authenticated with Google Gemini API."}
    except Exception as e:
        logger.error(f"API Key verification failed: {e}")
        raise HTTPException(status_code=401, detail=f"Invalid Gemini API Key: {str(e)}")

@app.post("/api/users", response_model=UserProfileResponse)
def create_user_profile(profile: UserProfileCreate, db: Session = Depends(get_db)):
    if profile.google_id:
        existing = db.query(models.User).filter(models.User.google_id == profile.google_id).first()
        if existing:
            raise HTTPException(status_code=409, detail="A profile is already linked to this Google account.")

    normalized_email = profile.email.strip().lower() if profile.email else None
    if normalized_email:
        existing_email = db.query(models.User).filter(models.User.email == normalized_email).first()
        if existing_email:
            raise HTTPException(status_code=409, detail="An account with this email already exists.")

    password_hash = None
    if profile.password:
        password_hash = bcrypt.hashpw(profile.password.encode("utf-8"), bcrypt.gensalt()).decode("utf-8")

    db_user = models.User(
        google_id=profile.google_id,
        email=normalized_email,
        name=profile.name,
        password_hash=password_hash,
        travel_style=profile.travel_style,
        pace=profile.pace,
        companion=profile.companion,
        budget=profile.budget,
        default_days=profile.default_days,
        interests=profile.interests
    )
    db.add(db_user)
    db.commit()
    db.refresh(db_user)
    # Return user with ID serialized as string
    return UserProfileResponse(
        id=str(db_user.id),
        google_id=db_user.google_id,
        email=db_user.email,
        name=db_user.name,
        travel_style=db_user.travel_style,
        pace=db_user.pace,
        companion=db_user.companion,
        budget=db_user.budget,
        default_days=db_user.default_days,
        interests=db_user.interests
    )

@app.put("/api/users/{user_id}", response_model=UserProfileResponse)
def update_user_profile(user_id: str, profile: UserProfileCreate, db: Session = Depends(get_db)):
    db_user = db.query(models.User).filter(models.User.id == user_id).first()
    if not db_user:
        raise HTTPException(status_code=404, detail="User profile not found")
    
    db_user.travel_style = profile.travel_style
    db_user.pace = profile.pace
    db_user.companion = profile.companion
    db_user.budget = profile.budget
    db_user.default_days = profile.default_days
    db_user.interests = profile.interests
    
    db.commit()
    db.refresh(db_user)
    return UserProfileResponse(
        id=str(db_user.id),
        google_id=db_user.google_id,
        email=db_user.email,
        name=db_user.name,
        travel_style=db_user.travel_style,
        pace=db_user.pace,
        companion=db_user.companion,
        budget=db_user.budget,
        default_days=db_user.default_days,
        interests=db_user.interests
    )

@app.get("/api/users/{user_id}", response_model=UserProfileResponse)
def get_user_profile(user_id: str, db: Session = Depends(get_db)):
    db_user = db.query(models.User).filter(models.User.id == user_id).first()
    if not db_user:
        raise HTTPException(status_code=404, detail="User profile not found")
    return UserProfileResponse(
        id=str(db_user.id),
        google_id=db_user.google_id,
        email=db_user.email,
        name=db_user.name,
        travel_style=db_user.travel_style,
        pace=db_user.pace,
        companion=db_user.companion,
        budget=db_user.budget,
        default_days=db_user.default_days,
        interests=db_user.interests
    )

@app.post("/api/recommend")
def get_recommendations(
    req: RecommendRequest, 
    db: Session = Depends(get_db), 
    api_key: Optional[str] = Depends(get_api_key)
):
    # 1. Verify User Profile
    db_user = db.query(models.User).filter(models.User.id == req.user_id).first()
    if not db_user:
        raise HTTPException(status_code=404, detail="User profile not found. Complete onboarding first.")
    
    # 2. Extract and Fallback Parameters
    search_budget = req.budget if req.budget else db_user.budget
    search_days = req.days if req.days else db_user.default_days
    destination_norm = req.destination.strip().lower()
    
    if not destination_norm:
        raise HTTPException(status_code=400, detail="Destination cannot be empty.")
    
    # 3. Resolve Destination Entry
    db_dest = db.query(models.Destination).filter(models.Destination.name == destination_norm).first()
    if not db_dest:
        db_dest = models.Destination(name=destination_norm)
        db.add(db_dest)
        db.commit()
        db.refresh(db_dest)
    
    # 4. Check PostgreSQL Cache
    cached_rec = db.query(models.Recommendation).filter(
        models.Recommendation.user_id == db_user.id,
        models.Recommendation.destination_id == db_dest.id,
        models.Recommendation.budget == search_budget,
        models.Recommendation.days == search_days
    ).first()
    
    if cached_rec:
        logger.info(f"Serving recommendation from NeonSQL cache for {destination_norm} ({search_days} days, {search_budget})")
        return {
            "cached": True,
            "id": str(cached_rec.id),
            "destination": req.destination,
            "budget": cached_rec.budget,
            "days": cached_rec.days,
            "culture_traditions": cached_rec.culture_traditions,
            "hidden_gems": cached_rec.hidden_gems,
            "story": cached_rec.story,
            "local_events": cached_rec.local_events,
            "itinerary": cached_rec.itinerary
        }
    
    # 5. Fetch recommendations — require a valid key, never fall back to fake data
    if not api_key:
        raise HTTPException(
            status_code=401,
            detail="No Gemini API key available. Set GEMINI_API_KEY_1/GEMINI_API_KEY_2 in server .env or supply X-Gemini-API-Key header."
        )

    logger.info(f"Generating GenAI travel recommendations (5 parallel section calls) using Gemini 2.5 Flash for {req.destination}")
    prompt_vars = {
        "destination": req.destination,
        "travel_style": db_user.travel_style,
        "pace": db_user.pace,
        "companion": db_user.companion,
        "budget": search_budget,
        "days": search_days,
        "interests": ", ".join(db_user.interests)
    }
    try:
        rec_data = generate_all_sections(api_key, prompt_vars)
        is_real_ai = True
    except Exception as e:
        logger.error(f"Gemini API invocation failed: {e}")
        raise HTTPException(
            status_code=503,
            detail=f"AI generation failed: {str(e)}. Please check your Gemini API key or try again."
        )

    # 6. Save new recommendations to database cache
    try:
        db_rec = models.Recommendation(
            user_id=db_user.id,
            destination_id=db_dest.id,
            budget=search_budget,
            days=search_days,
            culture_traditions=rec_data["culture_traditions"],
            hidden_gems=rec_data["hidden_gems"],
            story=rec_data["story"],
            local_events=rec_data["local_events"],
            itinerary=rec_data["itinerary"]
        )
        db.add(db_rec)
        db.commit()
        db.refresh(db_rec)
        
        return {
            "cached": False,
            "real_ai": is_real_ai,
            "id": str(db_rec.id),
            "destination": req.destination,
            "budget": db_rec.budget,
            "days": db_rec.days,
            "culture_traditions": db_rec.culture_traditions,
            "hidden_gems": db_rec.hidden_gems,
            "story": db_rec.story,
            "local_events": db_rec.local_events,
            "itinerary": db_rec.itinerary
        }
    except Exception as e:
        db.rollback()
        logger.error(f"Failed to cache recommendation: {e}")
        # Return results even if cache save failed
        return {
            "cached": False,
            "real_ai": is_real_ai,
            "id": "temporary",
            "destination": req.destination,
            "budget": search_budget,
            "days": search_days,
            **rec_data
        }

@app.get("/api/history/{user_id}", response_model=List[HistoryItemResponse])
def get_user_history(user_id: str, db: Session = Depends(get_db)):
    # Check User Profile
    db_user = db.query(models.User).filter(models.User.id == user_id).first()
    if not db_user:
        raise HTTPException(status_code=404, detail="User profile not found")
        
    history = db.query(
        models.Recommendation.id.label("recommendation_id"),
        models.Destination.name.label("destination_name"),
        models.Recommendation.budget,
        models.Recommendation.days,
        models.Recommendation.created_at
    ).join(
        models.Destination, models.Recommendation.destination_id == models.Destination.id
    ).filter(
        models.Recommendation.user_id == db_user.id
    ).order_by(
        models.Recommendation.created_at.desc()
    ).all()
    
    return [
        HistoryItemResponse(
            recommendation_id=str(h.recommendation_id),
            destination_name=h.destination_name.title(),
            budget=h.budget,
            days=h.days,
            created_at=h.created_at.strftime("%Y-%m-%d %H:%M:%S")
        )
        for h in history
    ]

@app.get("/api/recommendation/{rec_id}")
def get_single_recommendation(rec_id: str, db: Session = Depends(get_db)):
    rec = db.query(models.Recommendation).filter(models.Recommendation.id == rec_id).first()
    if not rec:
        raise HTTPException(status_code=404, detail="Recommendation not found")
        
    # Get associated destination name
    dest = db.query(models.Destination).filter(models.Destination.id == rec.destination_id).first()
    dest_name = dest.name.title() if dest else "Unknown Destination"
    
    return {
        "id": str(rec.id),
        "destination": dest_name,
        "budget": rec.budget,
        "days": rec.days,
        "culture_traditions": rec.culture_traditions,
        "hidden_gems": rec.hidden_gems,
        "story": rec.story,
        "local_events": rec.local_events,
        "itinerary": rec.itinerary,
        "created_at": rec.created_at
    }

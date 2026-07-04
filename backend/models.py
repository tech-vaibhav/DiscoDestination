import uuid
from sqlalchemy import Column, String, Integer, JSON, Text, ForeignKey, DateTime, func, UniqueConstraint
from sqlalchemy.dialects.postgresql import UUID as PG_UUID
from sqlalchemy.types import TypeDecorator, CHAR
from database import Base

# Cross-compatible GUID type for SQLite and PostgreSQL
class GUID(TypeDecorator):
    impl = CHAR
    cache_ok = True

    def load_dialect_impl(self, dialect):
        if dialect.name == 'postgresql':
            return dialect.type_descriptor(PG_UUID(as_uuid=True))
        else:
            return dialect.type_descriptor(CHAR(36))

    def process_bind_param(self, value, dialect):
        if value is None:
            return value
        elif dialect.name == 'postgresql':
            return value
        else:
            return str(value)

    def process_result_value(self, value, dialect):
        if value is None:
            return value
        else:
            if not isinstance(value, uuid.UUID):
                return uuid.UUID(value)
            return value

class User(Base):
    __tablename__ = "users"

    id = Column(GUID, primary_key=True, default=uuid.uuid4)
    google_id = Column(String(255), unique=True, nullable=True, index=True)
    email = Column(String(255), unique=True, nullable=True, index=True)
    name = Column(String(255), nullable=True)
    password_hash = Column(String(255), nullable=True)  # null for Google-only accounts
    travel_style = Column(String(50), nullable=False)
    pace = Column(String(50), nullable=False)
    companion = Column(String(50), nullable=False)
    budget = Column(String(30), nullable=False)
    default_days = Column(Integer, nullable=False, default=5)
    interests = Column(JSON, nullable=False) # JSON list of strings
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())

class Destination(Base):
    __tablename__ = "destinations"

    id = Column(GUID, primary_key=True, default=uuid.uuid4)
    name = Column(String(255), unique=True, index=True, nullable=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

class Recommendation(Base):
    __tablename__ = "recommendations"

    id = Column(GUID, primary_key=True, default=uuid.uuid4)
    user_id = Column(GUID, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    destination_id = Column(GUID, ForeignKey("destinations.id", ondelete="CASCADE"), nullable=False)
    budget = Column(String(30), nullable=False)
    days = Column(Integer, nullable=False)
    
    culture_traditions = Column(JSON, nullable=False) # JSON dict
    hidden_gems = Column(JSON, nullable=False)        # JSON list
    story = Column(Text, nullable=False)
    local_events = Column(JSON, nullable=False)       # JSON list
    itinerary = Column(JSON, nullable=False)          # JSON list of days

    created_at = Column(DateTime(timezone=True), server_default=func.now())

    # Cache unique constraint per user search configuration
    __table_args__ = (
        UniqueConstraint("user_id", "destination_id", "budget", "days", name="unique_user_dest_params"),
    )

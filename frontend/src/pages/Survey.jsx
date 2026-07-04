import React, { useState } from 'react';
import { FiCheck, FiArrowRight, FiArrowLeft, FiLoader } from 'react-icons/fi';

const INTERESTS_OPTIONS = [
  { id: 'Culinary', label: 'Culinary & Food', desc: 'Street food, markets, tastings' },
  { id: 'History', label: 'History & Heritage', desc: 'Museums, monuments, architecture' },
  { id: 'Nature', label: 'Nature & Parks', desc: 'Hikes, views, botanical gardens' },
  { id: 'Adventure', label: 'Adventure Sports', desc: 'Cycling, hiking, active sports' },
  { id: 'Arts', label: 'Arts & Crafts', desc: 'Artisans, workshops, galleries' },
  { id: 'Festivals', label: 'Music & Festivals', desc: 'Seasonal gatherings, parades' },
  { id: 'Spiritual', label: 'Spiritual & Wellness', desc: 'Temples, shrines, yoga, meditation' },
  { id: 'Shopping', label: 'Artisan Shopping', desc: 'Local shops, boutiques, pottery' }
];

const STYLE_OPTIONS = [
  { id: 'Backpacker', label: 'Backpacker', desc: 'Budget-focused, hostels, walking tours' },
  { id: 'Slow Traveler', label: 'Slow Traveler', desc: 'Immersive, neighborhood stays, local café mornings' },
  { id: 'Luxury Explorer', label: 'Luxury Explorer', desc: 'Premium curation, fine dining, private tours' },
  { id: 'Family Traveler', label: 'Family & Group', desc: 'Child-friendly pace, shared experiences, group vans' }
];

const PACE_OPTIONS = [
  { id: 'Relaxed', label: 'Relaxed & Slow', desc: '1-2 key activities per day, lots of café time' },
  { id: 'Balanced', label: 'Balanced Pace', desc: 'Comfortable mix of exploring and resting' },
  { id: 'High Energy', label: 'Fast & Active', desc: 'Packed schedules, early mornings, high daily steps' }
];

const COMPANION_OPTIONS = [
  { id: 'Solo', label: 'Traveling Solo' },
  { id: 'Couple', label: 'With Partner/Couple' },
  { id: 'Friends', label: 'With Friends' },
  { id: 'Family', label: 'With Family' }
];

const BUDGET_OPTIONS = [
  { id: 'Budget', label: 'Budget-Friendly', desc: 'Free sights, street eats, public transport' },
  { id: 'Moderate', label: 'Moderate', desc: 'Standard entry fees, local diners, comfortable travel' },
  { id: 'Luxury', label: 'Luxury', desc: 'Exclusive access, fine dining, private drivers' }
];

export default function Survey({ onComplete, backendUrl, googleIdentity, pendingAccount }) {
  const [step, setStep] = useState(1);
  const [interests, setInterests] = useState([]);
  const [travelStyle, setTravelStyle] = useState('Slow Traveler');
  const [pace, setPace] = useState('Balanced');
  const [companion, setCompanion] = useState('Solo');
  const [budget, setBudget] = useState('Moderate');
  const [defaultDays, setDefaultDays] = useState(5);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const toggleInterest = (id) => {
    if (interests.includes(id)) {
      setInterests(interests.filter(i => i !== id));
    } else {
      setInterests([...interests, id]);
    }
  };

  const handleNext = () => {
    if (step === 1 && interests.length === 0) {
      setError('Please select at least one interest to personalize your guide.');
      return;
    }
    setError('');
    setStep(step + 1);
  };

  const handleBack = () => {
    setError('');
    setStep(step - 1);
  };

  const handleSubmit = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await fetch(`${backendUrl}/api/users`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          travel_style: travelStyle,
          pace,
          companion,
          budget,
          default_days: defaultDays,
          interests,
          google_id: googleIdentity?.google_id || null,
          email: googleIdentity?.email || pendingAccount?.email || null,
          name: pendingAccount?.name || googleIdentity?.name || null,
          password: pendingAccount?.password || null
        })
      });

      if (!response.ok) {
        const errData = await response.json().catch(() => ({}));
        throw new Error(errData.detail || 'Failed to save profile. Please try again.');
      }

      const data = await response.json();
      localStorage.setItem('disco_user_id', data.id);
      onComplete(data.id);
    } catch (err) {
      console.error(err);
      setError(err.message || 'Server error. Please verify backend is running.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ minHeight: 'calc(100vh - 70px)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '40px 24px', position: 'relative' }}>
      <div className="mesh-bg"></div>
      
      <div className="glass" style={{
        width: '100%',
        maxWidth: '680px',
        borderRadius: 'var(--radius-lg)',
        padding: '40px',
        boxShadow: 'var(--shadow-xl)',
        display: 'flex',
        flexDirection: 'column',
        gap: '24px'
      }}>
        {/* Header & Steps Indicator */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--border-color)', paddingBottom: '20px' }}>
          <div>
            <h2 style={{ fontSize: '24px', fontWeight: 800 }}>Personalize Your Travel Profile</h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: '14px', marginTop: '4px' }}>Step {step} of 4</p>
          </div>
          {/* Progress bar */}
          <div style={{ display: 'flex', gap: '6px' }}>
            {[1, 2, 3, 4].map(s => (
              <div key={s} style={{
                width: '32px',
                height: '6px',
                borderRadius: '3px',
                backgroundColor: s <= step ? 'var(--primary-color)' : 'var(--border-color)',
                transition: 'background-color 0.2s ease'
              }}></div>
            ))}
          </div>
        </div>

        {(googleIdentity || pendingAccount) && (
          <div style={{
            backgroundColor: 'var(--bg-tertiary)',
            border: '1px solid var(--border-color)',
            color: 'var(--text-secondary)',
            padding: '10px 16px',
            borderRadius: 'var(--radius-sm)',
            fontSize: '13px'
          }}>
            Signed in as <strong style={{ color: 'var(--text-primary)' }}>
              {(googleIdentity || pendingAccount).name || (googleIdentity || pendingAccount).email}
            </strong> — finish these steps to create your profile.
          </div>
        )}

        {error && (
          <div style={{
            backgroundColor: 'rgba(239, 68, 68, 0.1)',
            border: '1.5px solid var(--danger-color)',
            color: 'var(--danger-color)',
            padding: '12px 16px',
            borderRadius: 'var(--radius-sm)',
            fontSize: '14px',
            fontWeight: 500
          }}>
            {error}
          </div>
        )}

        {/* STEP 1: INTERESTS */}
        {step === 1 && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <div>
              <h3 style={{ fontSize: '18px', fontWeight: 600, marginBottom: '8px' }}>What are you interested in exploring?</h3>
              <p style={{ color: 'var(--text-secondary)', fontSize: '14px' }}>Select all cultural and general interests that apply to you.</p>
            </div>
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
              gap: '12px'
            }}>
              {INTERESTS_OPTIONS.map(opt => {
                const selected = interests.includes(opt.id);
                return (
                  <div
                    key={opt.id}
                    onClick={() => toggleInterest(opt.id)}
                    className="glass card-scale"
                    style={{
                      padding: '16px 20px',
                      borderRadius: 'var(--radius-md)',
                      cursor: 'pointer',
                      border: selected ? '2px solid var(--primary-color)' : '1px solid var(--border-color)',
                      backgroundColor: selected ? 'rgba(99, 102, 241, 0.03)' : 'var(--glass-bg)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: '12px'
                    }}
                  >
                    <div>
                      <h4 style={{ fontSize: '15px', fontWeight: 600, color: selected ? 'var(--primary-color)' : 'var(--text-primary)' }}>{opt.label}</h4>
                      <p style={{ fontSize: '12px', color: 'var(--text-secondary)', marginTop: '2px' }}>{opt.desc}</p>
                    </div>
                    <div style={{
                      width: '20px',
                      height: '20px',
                      borderRadius: '50%',
                      border: '2px solid var(--border-color)',
                      borderColor: selected ? 'var(--primary-color)' : 'var(--border-color)',
                      backgroundColor: selected ? 'var(--primary-color)' : 'transparent',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: '#ffffff',
                      flexShrink: 0
                    }}>
                      {selected && <FiCheck size={12} />}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* STEP 2: TRAVEL STYLE & COMPANION */}
        {step === 2 && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
            <div>
              <h3 style={{ fontSize: '18px', fontWeight: 600, marginBottom: '8px' }}>Your Travel Style</h3>
              <p style={{ color: 'var(--text-secondary)', fontSize: '14px' }}>How do you prefer to experience the cities you visit?</p>
            </div>
            
            <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '10px' }}>
              {STYLE_OPTIONS.map(opt => {
                const selected = travelStyle === opt.id;
                return (
                  <div
                    key={opt.id}
                    onClick={() => setTravelStyle(opt.id)}
                    className="glass card-scale"
                    style={{
                      padding: '16px 20px',
                      borderRadius: 'var(--radius-md)',
                      cursor: 'pointer',
                      border: selected ? '2px solid var(--primary-color)' : '1px solid var(--border-color)',
                      backgroundColor: selected ? 'rgba(99, 102, 241, 0.03)' : 'var(--glass-bg)',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center'
                    }}
                  >
                    <div>
                      <h4 style={{ fontSize: '15px', fontWeight: 600 }}>{opt.label}</h4>
                      <p style={{ fontSize: '13px', color: 'var(--text-secondary)', marginTop: '2px' }}>{opt.desc}</p>
                    </div>
                    <div style={{
                      width: '20px',
                      height: '20px',
                      borderRadius: '50%',
                      border: selected ? '6px solid var(--primary-color)' : '2px solid var(--border-color)',
                      backgroundColor: 'transparent'
                    }}></div>
                  </div>
                );
              })}
            </div>

            <div>
              <h3 style={{ fontSize: '16px', fontWeight: 600, marginBottom: '12px' }}>Who are you traveling with?</h3>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '10px' }}>
                {COMPANION_OPTIONS.map(opt => {
                  const selected = companion === opt.id;
                  return (
                    <div
                      key={opt.id}
                      onClick={() => setCompanion(opt.id)}
                      className="glass btn"
                      style={{
                        padding: '12px 16px',
                        border: selected ? '2px solid var(--primary-color)' : '1px solid var(--border-color)',
                        backgroundColor: selected ? 'var(--primary-color)' : 'transparent',
                        color: selected ? '#ffffff' : 'var(--text-primary)',
                        cursor: 'pointer',
                        borderRadius: 'var(--radius-sm)',
                        fontSize: '14px',
                        fontWeight: 600,
                        textAlign: 'center',
                        justifyContent: 'center'
                      }}
                    >
                      {opt.label}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* STEP 3: PACE & BUDGET */}
        {step === 3 && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
            <div>
              <h3 style={{ fontSize: '18px', fontWeight: 600, marginBottom: '8px' }}>Pace of Exploration</h3>
              <p style={{ color: 'var(--text-secondary)', fontSize: '14px' }}>How dense should your daily itineraries be?</p>
            </div>
            
            <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '10px' }}>
              {PACE_OPTIONS.map(opt => {
                const selected = pace === opt.id;
                return (
                  <div
                    key={opt.id}
                    onClick={() => setPace(opt.id)}
                    className="glass card-scale"
                    style={{
                      padding: '16px 20px',
                      borderRadius: 'var(--radius-md)',
                      cursor: 'pointer',
                      border: selected ? '2px solid var(--primary-color)' : '1px solid var(--border-color)',
                      backgroundColor: selected ? 'rgba(99, 102, 241, 0.03)' : 'var(--glass-bg)',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center'
                    }}
                  >
                    <div>
                      <h4 style={{ fontSize: '15px', fontWeight: 600 }}>{opt.label}</h4>
                      <p style={{ fontSize: '13px', color: 'var(--text-secondary)', marginTop: '2px' }}>{opt.desc}</p>
                    </div>
                    <div style={{
                      width: '20px',
                      height: '20px',
                      borderRadius: '50%',
                      border: selected ? '6px solid var(--primary-color)' : '2px solid var(--border-color)',
                      backgroundColor: 'transparent'
                    }}></div>
                  </div>
                );
              })}
            </div>

            <div>
              <h3 style={{ fontSize: '18px', fontWeight: 600, marginBottom: '8px' }}>Your Travel Budget</h3>
              <p style={{ color: 'var(--text-secondary)', fontSize: '14px', marginBottom: '12px' }}>This directly influences dining, transport, and event recommendations.</p>
              
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '10px' }}>
                {BUDGET_OPTIONS.map(opt => {
                  const selected = budget === opt.id;
                  return (
                    <div
                      key={opt.id}
                      onClick={() => setBudget(opt.id)}
                      className="glass card-scale"
                      style={{
                        padding: '16px 12px',
                        borderRadius: 'var(--radius-md)',
                        cursor: 'pointer',
                        border: selected ? '2px solid var(--primary-color)' : '1px solid var(--border-color)',
                        backgroundColor: selected ? 'rgba(99, 102, 241, 0.03)' : 'var(--glass-bg)',
                        textAlign: 'center',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '6px'
                      }}
                    >
                      <h4 style={{ fontSize: '14px', fontWeight: 700 }}>{opt.label}</h4>
                      <p style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>{opt.desc}</p>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* STEP 4: TRIP DURATION & SUBMIT */}
        {step === 4 && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
            <div>
              <h3 style={{ fontSize: '18px', fontWeight: 600, marginBottom: '8px' }}>Default Trip Duration</h3>
              <p style={{ color: 'var(--text-secondary)', fontSize: '14px' }}>How many days do you usually plan for your trips? (You can adjust this for individual searches later).</p>
            </div>

            <div className="glass" style={{ padding: '24px', borderRadius: 'var(--radius-md)', textAlign: 'center' }}>
              <span style={{ fontSize: '48px', fontWeight: 800, color: 'var(--primary-color)', fontFamily: 'var(--font-heading)' }}>
                {defaultDays}
              </span>
              <span style={{ fontSize: '18px', fontWeight: 600, color: 'var(--text-secondary)', marginLeft: '8px' }}>
                Days
              </span>

              <div style={{ marginTop: '20px' }}>
                <input 
                  type="range" 
                  min="1" 
                  max="14" 
                  value={defaultDays} 
                  onChange={(e) => setDefaultDays(parseInt(e.target.value))}
                  style={{
                    width: '100%',
                    height: '6px',
                    borderRadius: '3px',
                    accentColor: 'var(--primary-color)',
                    cursor: 'pointer'
                  }}
                />
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', color: 'var(--text-tertiary)', marginTop: '8px' }}>
                  <span>1 Day</span>
                  <span>7 Days</span>
                  <span>14 Days</span>
                </div>
              </div>
            </div>

            <div className="glass" style={{ padding: '20px', borderRadius: 'var(--radius-md)', backgroundColor: 'var(--bg-tertiary)' }}>
              <h4 style={{ fontSize: '14px', fontWeight: 600, marginBottom: '8px' }}>Profile Summary</h4>
              <p style={{ fontSize: '13px', color: 'var(--text-secondary)', lineHeight: 1.5 }}>
                You are a <span style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{travelStyle}</span> who enjoys a <span style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{pace}</span> pace. 
                You travel <span style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{companion.toLowerCase()}</span> on a <span style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{budget.toLowerCase()}</span> budget. 
                Your primary interests are: <span style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{interests.map(i => INTERESTS_OPTIONS.find(o => o.id === i)?.label).join(', ')}</span>.
              </p>
            </div>
          </div>
        )}

        {/* Navigation Buttons */}
        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '16px', borderTop: '1px solid var(--border-color)', paddingTop: '20px' }}>
          {step > 1 ? (
            <button 
              onClick={handleBack} 
              disabled={loading}
              className="btn btn-secondary"
            >
              <FiArrowLeft /> Back
            </button>
          ) : (
            <div></div> // Spacer
          )}

          {step < 4 ? (
            <button 
              onClick={handleNext} 
              className="btn btn-primary"
            >
              Next <FiArrowRight />
            </button>
          ) : (
            <button 
              onClick={handleSubmit} 
              disabled={loading}
              className="btn btn-primary"
              style={{ minWidth: '140px' }}
            >
              {loading ? (
                <>
                  <FiLoader className="spin" /> Saving...
                </>
              ) : (
                <>
                  Create Profile <FiCheck />
                </>
              )}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

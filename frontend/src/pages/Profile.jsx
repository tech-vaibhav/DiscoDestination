import React, { useState, useEffect } from 'react';
import { FiCheck, FiLoader, FiUser, FiInfo } from 'react-icons/fi';

const INTERESTS_OPTIONS = [
  { id: 'Culinary', label: 'Culinary & Food' },
  { id: 'History', label: 'History & Heritage' },
  { id: 'Nature', label: 'Nature & Parks' },
  { id: 'Adventure', label: 'Adventure Sports' },
  { id: 'Arts', label: 'Arts & Crafts' },
  { id: 'Festivals', label: 'Music & Festivals' },
  { id: 'Spiritual', label: 'Spiritual & Wellness' },
  { id: 'Shopping', label: 'Artisan Shopping' }
];

const STYLE_OPTIONS = ['Backpacker', 'Slow Traveler', 'Luxury Explorer', 'Family Traveler'];
const PACE_OPTIONS = ['Relaxed', 'Balanced', 'High Energy'];
const COMPANION_OPTIONS = ['Solo', 'Couple', 'Friends', 'Family'];
const BUDGET_OPTIONS = ['Budget', 'Moderate', 'Luxury'];

export default function Profile({ userId, backendUrl }) {
  const [interests, setInterests] = useState([]);
  const [travelStyle, setTravelStyle] = useState('');
  const [pace, setPace] = useState('');
  const [companion, setCompanion] = useState('');
  const [budget, setBudget] = useState('');
  const [defaultDays, setDefaultDays] = useState(5);
  
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  // Fetch initial profile
  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const response = await fetch(`${backendUrl}/api/users/${userId}`);
        if (!response.ok) throw new Error('Could not fetch user profile details.');
        const data = await response.json();
        
        setInterests(data.interests);
        setTravelStyle(data.travel_style);
        setPace(data.pace);
        setCompanion(data.companion);
        setBudget(data.budget);
        setDefaultDays(data.default_days);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    if (userId) {
      fetchProfile();
    }
  }, [userId, backendUrl]);

  const toggleInterest = (id) => {
    if (interests.includes(id)) {
      setInterests(interests.filter(i => i !== id));
    } else {
      setInterests([...interests, id]);
    }
  };

  const handleSave = async () => {
    if (interests.length === 0) {
      setError('Please select at least one interest.');
      return;
    }
    
    setSaving(true);
    setError('');
    setMessage('');
    try {
      const response = await fetch(`${backendUrl}/api/users/${userId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          travel_style: travelStyle,
          pace,
          companion,
          budget,
          default_days: defaultDays,
          interests
        })
      });

      if (!response.ok) throw new Error('Failed to update profile settings.');
      
      setMessage('Profile settings updated successfully!');
      setTimeout(() => setMessage(''), 3000);
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div style={{ minHeight: 'calc(100vh - 70px)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <FiLoader className="spin" size={32} style={{ color: 'var(--primary-color)' }} />
      </div>
    );
  }

  return (
    <div style={{ position: 'relative', minHeight: 'calc(100vh - 70px)', padding: '40px 24px' }}>
      <div className="mesh-bg"></div>

      <div className="container" style={{ maxWidth: '640px' }}>
        <div className="glass" style={{ padding: '40px', borderRadius: 'var(--radius-lg)', boxShadow: 'var(--shadow-lg)' }}>
          
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', borderBottom: '1px solid var(--border-color)', paddingBottom: '20px', marginBottom: '24px' }}>
            <FiUser size={28} style={{ color: 'var(--primary-color)' }} />
            <div>
              <h2 style={{ fontSize: '22px', fontWeight: 800 }}>Your Travel Profile Preferences</h2>
              <p style={{ color: 'var(--text-secondary)', fontSize: '13px', marginTop: '2px' }}>Customize your travel identity to tailor recommendations.</p>
            </div>
          </div>

          {error && (
            <div style={{ backgroundColor: 'rgba(239, 68, 68, 0.1)', border: '1px solid var(--danger-color)', color: 'var(--danger-color)', padding: '12px', borderRadius: 'var(--radius-sm)', marginBottom: '20px', fontSize: '14px' }}>
              {error}
            </div>
          )}

          {message && (
            <div style={{ backgroundColor: 'rgba(16, 185, 129, 0.1)', border: '1px solid var(--success-color)', color: 'var(--success-color)', padding: '12px', borderRadius: 'var(--radius-sm)', marginBottom: '20px', fontSize: '14px' }}>
              {message}
            </div>
          )}

          <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
            {/* Primary Config Row */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
              <div>
                <label style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-secondary)', display: 'block', marginBottom: '8px' }}>Travel Style</label>
                <select value={travelStyle} onChange={(e) => setTravelStyle(e.target.value)} style={{ width: '100%', padding: '10px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-color)', backgroundColor: 'var(--bg-primary)', color: 'var(--text-primary)', outline: 'none' }}>
                  {STYLE_OPTIONS.map(opt => <option key={opt} value={opt}>{opt}</option>)}
                </select>
              </div>

              <div>
                <label style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-secondary)', display: 'block', marginBottom: '8px' }}>Companion</label>
                <select value={companion} onChange={(e) => setCompanion(e.target.value)} style={{ width: '100%', padding: '10px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-color)', backgroundColor: 'var(--bg-primary)', color: 'var(--text-primary)', outline: 'none' }}>
                  {COMPANION_OPTIONS.map(opt => <option key={opt} value={opt}>{opt}</option>)}
                </select>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
              <div>
                <label style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-secondary)', display: 'block', marginBottom: '8px' }}>Exploration Pace</label>
                <select value={pace} onChange={(e) => setPace(e.target.value)} style={{ width: '100%', padding: '10px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-color)', backgroundColor: 'var(--bg-primary)', color: 'var(--text-primary)', outline: 'none' }}>
                  {PACE_OPTIONS.map(opt => <option key={opt} value={opt}>{opt}</option>)}
                </select>
              </div>

              <div>
                <label style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-secondary)', display: 'block', marginBottom: '8px' }}>Default Budget</label>
                <select value={budget} onChange={(e) => setBudget(e.target.value)} style={{ width: '100%', padding: '10px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-color)', backgroundColor: 'var(--bg-primary)', color: 'var(--text-primary)', outline: 'none' }}>
                  {BUDGET_OPTIONS.map(opt => <option key={opt} value={opt}>{opt}</option>)}
                </select>
              </div>
            </div>

            {/* Days Duration Slider */}
            <div>
              <label style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-secondary)', display: 'block', marginBottom: '8px' }}>
                Default Trip Duration: {defaultDays} Days
              </label>
              <input 
                type="range" 
                min="1" 
                max="14" 
                value={defaultDays} 
                onChange={(e) => setDefaultDays(parseInt(e.target.value))}
                style={{ width: '100%', accentColor: 'var(--primary-color)', cursor: 'pointer' }}
              />
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', color: 'var(--text-tertiary)', marginTop: '4px' }}>
                <span>1 Day</span>
                <span>14 Days</span>
              </div>
            </div>

            {/* Interests Multi-Select */}
            <div>
              <label style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-secondary)', display: 'block', marginBottom: '12px' }}>
                Your Primary Interests
              </label>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '10px' }}>
                {INTERESTS_OPTIONS.map(opt => {
                  const selected = interests.includes(opt.id);
                  return (
                    <div
                      key={opt.id}
                      onClick={() => toggleInterest(opt.id)}
                      className="glass"
                      style={{
                        padding: '10px 14px',
                        borderRadius: 'var(--radius-sm)',
                        cursor: 'pointer',
                        border: selected ? '1.5px solid var(--primary-color)' : '1px solid var(--border-color)',
                        backgroundColor: selected ? 'rgba(99, 102, 241, 0.03)' : 'var(--glass-bg)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        fontSize: '13px',
                        fontWeight: 600
                      }}
                    >
                      <span>{opt.label}</span>
                      {selected && <FiCheck size={14} style={{ color: 'var(--primary-color)' }} />}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Save Buttons */}
            <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: '20px', marginTop: '12px', display: 'flex', justifyContent: 'flex-end' }}>
              <button
                onClick={handleSave}
                disabled={saving}
                className="btn btn-primary"
                style={{ padding: '12px 24px', fontSize: '14px' }}
              >
                {saving ? (
                  <>
                    <FiLoader className="spin" /> Saving...
                  </>
                ) : (
                  'Save Changes'
                )}
              </button>
            </div>
            
            <div style={{ display: 'flex', gap: '8px', alignItems: 'center', color: 'var(--text-tertiary)', fontSize: '12px' }}>
              <FiInfo />
              <span>User ID: {userId} (Saved in localStorage)</span>
            </div>

          </div>
        </div>
      </div>
    </div>
  );
}

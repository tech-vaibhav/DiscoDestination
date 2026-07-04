import React from 'react';
import { FiArrowRight, FiHeart, FiMapPin, FiBookOpen, FiDollarSign } from 'react-icons/fi';
import GoogleSignInButton from '../components/GoogleSignInButton';

export default function Landing({ setActivePage, userId, backendUrl, onGoogleAuthResult, authError }) {
  return (
    <div style={{ position: 'relative', minHeight: 'calc(100vh - 70px)', overflow: 'hidden', display: 'flex', alignItems: 'center' }}>
      {/* Decorative Gradients */}
      <div className="mesh-bg"></div>
      <div className="mesh-bg-right"></div>

      <div className="container" style={{ padding: '80px 24px' }}>
        <div style={{ textAlign: 'center', maxWidth: '800px', margin: '0 auto 64px auto' }}>
          <span style={{
            fontSize: '14px',
            fontWeight: 700,
            textTransform: 'uppercase',
            letterSpacing: '0.1em',
            color: 'var(--primary-color)',
            display: 'inline-block',
            marginBottom: '16px'
          }}>
            GenAI Cultural Co-Pilot
          </span>
          <h1 style={{
            fontSize: 'clamp(2.5rem, 5vw, 4rem)',
            fontWeight: 800,
            marginBottom: '24px',
            lineHeight: 1.1,
            letterSpacing: '-0.03em'
          }}>
            Discover the <span className="sparkle-text">Soul</span> of Every Destination
          </h1>
          <p style={{
            fontSize: '18px',
            lineHeight: 1.6,
            color: 'var(--text-secondary)',
            marginBottom: '40px',
            fontWeight: 400
          }}>
            Skip the tourist traps. Our GenAI travel specialist crafts custom cultural journeys, 
            uncovers authentic hidden gems, and writes immersive local stories tailored to your personal vibe, budget, and travel style.
          </p>

          {userId ? (
            <button
              onClick={() => setActivePage('dashboard')}
              className="btn btn-primary"
              style={{ padding: '14px 28px', fontSize: '16px', borderRadius: 'var(--radius-lg)' }}
            >
              Go to Dashboard <FiArrowRight size={18} />
            </button>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '16px' }}>
              {authError && (
                <div style={{
                  backgroundColor: 'rgba(239, 68, 68, 0.1)',
                  border: '1.5px solid var(--danger-color)',
                  color: 'var(--danger-color)',
                  padding: '10px 16px',
                  borderRadius: 'var(--radius-sm)',
                  fontSize: '13px',
                  maxWidth: '360px'
                }}>
                  {authError}
                </div>
              )}
              <GoogleSignInButton backendUrl={backendUrl} onAuthResult={onGoogleAuthResult} />
              <button
                onClick={() => setActivePage('survey')}
                className="btn btn-secondary"
                style={{ padding: '10px 20px', fontSize: '14px', borderRadius: 'var(--radius-lg)' }}
              >
                Continue as Guest <FiArrowRight size={16} />
              </button>
            </div>
          )}
        </div>

        {/* Features Row */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
          gap: '24px',
          marginTop: '40px'
        }}>
          {/* Card 1 */}
          <div className="glass" style={{ padding: '32px', borderRadius: 'var(--radius-md)' }}>
            <div style={{
              width: '48px',
              height: '48px',
              borderRadius: 'var(--radius-sm)',
              backgroundColor: 'var(--bg-tertiary)',
              color: 'var(--primary-color)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              marginBottom: '20px'
            }}>
              <FiHeart size={22} />
            </div>
            <h3 style={{ fontSize: '18px', marginBottom: '10px' }}>Personal Onboarding</h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '14px', lineHeight: 1.5 }}>
              Share your interests, pace, and companions. We store your preferences to tailor recommendations dynamically.
            </p>
          </div>

          {/* Card 2 */}
          <div className="glass" style={{ padding: '32px', borderRadius: 'var(--radius-md)' }}>
            <div style={{
              width: '48px',
              height: '48px',
              borderRadius: 'var(--radius-sm)',
              backgroundColor: 'var(--bg-tertiary)',
              color: 'var(--accent-color)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              marginBottom: '20px'
            }}>
              <FiMapPin size={22} />
            </div>
            <h3 style={{ fontSize: '18px', marginBottom: '10px' }}>Authentic Hidden Gems</h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '14px', lineHeight: 1.5 }}>
              Discover lesser-known spots, quiet sanctuaries, and neighborhood eateries with specific insider tips.
            </p>
          </div>

          {/* Card 3 */}
          <div className="glass" style={{ padding: '32px', borderRadius: 'var(--radius-md)' }}>
            <div style={{
              width: '48px',
              height: '48px',
              borderRadius: 'var(--radius-sm)',
              backgroundColor: 'var(--bg-tertiary)',
              color: 'var(--primary-color)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              marginBottom: '20px'
            }}>
              <FiBookOpen size={22} />
            </div>
            <h3 style={{ fontSize: '18px', marginBottom: '10px' }}>Immersive Stories</h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '14px', lineHeight: 1.5 }}>
              Read vivid, atmosphere-rich descriptions of destinations before you go, matching your selected style.
            </p>
          </div>

          {/* Card 4 */}
          <div className="glass" style={{ padding: '32px', borderRadius: 'var(--radius-md)' }}>
            <div style={{
              width: '48px',
              height: '48px',
              borderRadius: 'var(--radius-sm)',
              backgroundColor: 'var(--bg-tertiary)',
              color: 'var(--accent-color)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              marginBottom: '20px'
            }}>
              <FiDollarSign size={22} />
            </div>
            <h3 style={{ fontSize: '18px', marginBottom: '10px' }}>Flexible Curation</h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '14px', lineHeight: 1.5 }}>
              Plan trip itineraries for 1 to 14 days, adapted to Budget, Moderate, or Luxury tiers.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

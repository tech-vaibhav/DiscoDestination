import React from 'react';
import { FiSun, FiMoon, FiUser, FiCompass, FiClock, FiLogOut } from 'react-icons/fi';

export default function Navbar({ activePage, setActivePage, theme, toggleTheme, userId, googleUser, onSignOut }) {
  return (
    <header className="navbar-header glass">
      <div className="container" style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        height: '70px'
      }}>
        {/* Branding */}
        <div 
          onClick={() => setActivePage('landing')} 
          style={{ 
            display: 'flex', 
            alignItems: 'center', 
            gap: '8px', 
            cursor: 'pointer' 
          }}
        >
          <FiCompass size={28} style={{ color: 'var(--primary-color)' }} />
          <span style={{ 
            fontFamily: 'var(--font-heading)', 
            fontWeight: 800, 
            fontSize: '20px',
            background: 'linear-gradient(135deg, var(--primary-color), var(--accent-color))',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent'
          }}>
            DiscoDestination
          </span>
        </div>

        {/* Links & Actions */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '24px' }}>
          {userId && (
            <nav style={{ display: 'flex', gap: '16px' }}>
              <button 
                onClick={() => setActivePage('dashboard')}
                className="btn"
                style={{ 
                  backgroundColor: 'transparent',
                  color: activePage === 'dashboard' ? 'var(--primary-color)' : 'var(--text-secondary)',
                  fontWeight: activePage === 'dashboard' ? '700' : '500',
                  padding: '6px 12px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px'
                }}
              >
                <FiCompass /> Discover
              </button>

              <button 
                onClick={() => setActivePage('history')}
                className="btn"
                style={{ 
                  backgroundColor: 'transparent',
                  color: activePage === 'history' ? 'var(--primary-color)' : 'var(--text-secondary)',
                  fontWeight: activePage === 'history' ? '700' : '500',
                  padding: '6px 12px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px'
                }}
              >
                <FiClock /> History
              </button>

              <button 
                onClick={() => setActivePage('profile')}
                className="btn"
                style={{ 
                  backgroundColor: 'transparent',
                  color: activePage === 'profile' ? 'var(--primary-color)' : 'var(--text-secondary)',
                  fontWeight: activePage === 'profile' ? '700' : '500',
                  padding: '6px 12px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px'
                }}
              >
                <FiUser /> Profile
              </button>
            </nav>
          )}

          {/* Theme & Settings Actions */}
          <div style={{ 
            display: 'flex', 
            alignItems: 'center', 
            gap: '12px',
            borderLeft: '1px solid var(--border-color)',
            paddingLeft: '16px'
          }}>
            {/* Theme Toggle */}
            <button 
              onClick={toggleTheme}
              className="btn btn-secondary"
              style={{ 
                borderRadius: '50%', 
                width: '40px', 
                height: '40px', 
                padding: 0,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}
              title={theme === 'light' ? 'Switch to Dark Mode' : 'Switch to Light Mode'}
            >
              {theme === 'light' ? <FiMoon size={18} /> : <FiSun size={18} />}
            </button>

            {!userId && (
              <button
                onClick={() => setActivePage('survey')}
                className="btn btn-primary"
              >
                Get Started
              </button>
            )}

            {userId && googleUser && (
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                {googleUser.picture ? (
                  <img
                    src={googleUser.picture}
                    alt={googleUser.name || googleUser.email}
                    title={googleUser.name || googleUser.email}
                    style={{ width: '32px', height: '32px', borderRadius: '50%' }}
                  />
                ) : (
                  <span style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>
                    {googleUser.name || googleUser.email}
                  </span>
                )}
                <button
                  onClick={onSignOut}
                  className="btn btn-secondary"
                  title="Sign out"
                  style={{
                    borderRadius: '50%',
                    width: '36px',
                    height: '36px',
                    padding: 0,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                  }}
                >
                  <FiLogOut size={16} />
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}

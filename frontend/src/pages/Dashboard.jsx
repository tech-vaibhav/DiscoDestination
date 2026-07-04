import React, { useState, useEffect } from 'react';
import { FiSearch, FiCompass, FiAlertCircle } from 'react-icons/fi';

const QUICK_DESTINATIONS = [
  { name: 'Kyoto, Japan', desc: 'Ancient shrines & Zen gardens', img: '🍁' },
  { name: 'Tuscany, Italy', desc: 'Terracotta roofs & rolling vineyards', img: '🍷' },
  { name: 'Marrakech, Morocco', desc: 'Bustling souks & historic riads', img: '🕌' },
  { name: 'Reykjavik, Iceland', desc: 'Volcanic landscapes & aurora skies', img: '❄️' }
];

export default function Dashboard({ userId, onSearchStart, onSearchComplete, backendUrl, setActivePage }) {
  const [destination, setDestination] = useState('');
  const [budget, setBudget] = useState('Moderate');
  const [days, setDays] = useState(5);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(false);
  const [loadingMessage, setLoadingMessage] = useState('Mapping your route...');
  const [error, setError] = useState('');



  // Loading messages rotation
  const loadingMessages = [
    'Mapping offbeat walking routes...',
    'Consulting neighborhood historians...',
    'Filtering out generic tourist traps...',
    'Drafting atmospheric local stories...',
    'Curating heritage traditions & etiquette...',
    'Translating local secret tips...'
  ];

  useEffect(() => {
    let msgInterval;
    if (loading) {
      let idx = 0;
      setLoadingMessage(loadingMessages[0]);
      msgInterval = setInterval(() => {
        idx = (idx + 1) % loadingMessages.length;
        setLoadingMessage(loadingMessages[idx]);
      }, 3000);
    }
    return () => clearInterval(msgInterval);
  }, [loading]);

  // Fetch User Defaults & History
  useEffect(() => {
    const fetchUserData = async () => {
      try {
        // Fetch profile
        const userRes = await fetch(`${backendUrl}/api/users/${userId}`);
        if (userRes.ok) {
          const userProfile = await userRes.json();
          setBudget(userProfile.budget);
          setDays(userProfile.default_days);
        }

        // Fetch history
        const histRes = await fetch(`${backendUrl}/api/history/${userId}`);
        if (histRes.ok) {
          const histData = await histRes.json();
          setHistory(histData.slice(0, 5)); // show latest 5
        }
      } catch (err) {
        console.error('Failed to load user information:', err);
      }
    };
    if (userId) {
      fetchUserData();
    }
  }, [userId, backendUrl]);

  // Handle Search Submission
  const handleSearch = async (targetDest) => {
    const queryDest = targetDest || destination;
    if (!queryDest.trim()) {
      setError('Please enter a travel destination.');
      return;
    }
    setError('');
    setLoading(true);
    onSearchStart();

    try {
      const response = await fetch(`${backendUrl}/api/recommend`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          user_id: userId,
          destination: queryDest,
          budget,
          days: parseInt(days)
        })
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.detail || 'Failed to retrieve recommendations.');
      }

      const data = await response.json();
      onSearchComplete(data);
      setActivePage('detail');
    } catch (err) {
      console.error(err);
      setError(err.message || 'Error connecting to search endpoint.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ position: 'relative', minHeight: 'calc(100vh - 70px)', padding: '40px 24px' }}>
      <div className="mesh-bg"></div>
      
      <div className="container" style={{ maxWidth: '800px' }}>
        {/* LOADING STATE VIEW */}
        {loading ? (
          <div className="glass" style={{
            padding: '60px 40px',
            borderRadius: 'var(--radius-lg)',
            textAlign: 'center',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '24px'
          }}>
            <div style={{ position: 'relative', width: '80px', height: '80px' }}>
              <div className="shimmer" style={{
                position: 'absolute',
                top: 0,
                left: 0,
                width: '100%',
                height: '100%',
                borderRadius: '50%',
                border: '4px solid var(--border-color)',
                borderTopColor: 'var(--primary-color)',
                animation: 'spin 1.2s cubic-bezier(0.5, 0, 0.5, 1) infinite'
              }}></div>
              <FiCompass size={32} style={{
                position: 'absolute',
                top: '50%',
                left: '50%',
                transform: 'translate(-50%, -50%)',
                color: 'var(--accent-color)'
              }} />
            </div>
            <div>
              <h3 style={{ fontSize: '20px', fontWeight: 700, marginBottom: '8px' }}>Generating Your Cultural Blueprint</h3>
              <p style={{ color: 'var(--text-secondary)', fontSize: '14px', fontFamily: 'var(--font-heading)' }}>
                {loadingMessage}
              </p>
            </div>
          </div>
        ) : (
          /* REGULAR SEARCH FORM VIEW */
          <div style={{ display: 'flex', flexDirection: 'column', gap: '40px' }}>
            {/* Main Search Panel */}
            <div className="glass" style={{ padding: '40px', borderRadius: 'var(--radius-lg)', boxShadow: 'var(--shadow-lg)' }}>
              <h2 style={{ fontSize: '28px', fontWeight: 800, textAlign: 'center', marginBottom: '8px' }}>
                Where is your next adventure?
              </h2>
              <p style={{ color: 'var(--text-secondary)', fontSize: '14px', textAlign: 'center', marginBottom: '32px' }}>
                Enter any country, city, or district in the world.
              </p>

              {error && (
                <div style={{
                  backgroundColor: 'rgba(239, 68, 68, 0.1)',
                  border: '1.5px solid var(--danger-color)',
                  color: 'var(--danger-color)',
                  padding: '12px 16px',
                  borderRadius: 'var(--radius-sm)',
                  marginBottom: '20px',
                  fontSize: '14px'
                }}>
                  {error}
                </div>
              )}

              {/* Search Bar Input */}
              <div style={{
                display: 'flex',
                gap: '12px',
                marginBottom: '24px',
                position: 'relative'
              }}>
                <div style={{ flex: 1, position: 'relative' }}>
                  <FiSearch style={{
                    position: 'absolute',
                    top: '50%',
                    left: '16px',
                    transform: 'translateY(-50%)',
                    color: 'var(--text-tertiary)'
                  }} size={20} />
                  <input 
                    type="text"
                    placeholder="e.g. Kyoto, Japan or Seville, Spain"
                    value={destination}
                    onChange={(e) => setDestination(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                    style={{
                      width: '100%',
                      padding: '16px 16px 16px 52px',
                      fontSize: '16px',
                      borderRadius: 'var(--radius-md)',
                      border: '1.5px solid var(--border-color)',
                      backgroundColor: 'var(--bg-primary)',
                      color: 'var(--text-primary)',
                      outline: 'none',
                      transition: 'border-color 0.2s ease'
                    }}
                  />
                </div>
                <button 
                  onClick={() => handleSearch()}
                  className="btn btn-primary"
                  style={{
                    padding: '0 24px',
                    borderRadius: 'var(--radius-md)',
                    fontSize: '15px'
                  }}
                >
                  Explore <FiCompass />
                </button>
              </div>

              {/* Parameter Adjusters */}
              <div style={{
                display: 'grid',
                gridTemplateColumns: '1fr 1fr',
                gap: '16px',
                borderTop: '1px solid var(--border-color)',
                paddingTop: '24px'
              }}>
                <div>
                  <label style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-secondary)', display: 'block', marginBottom: '8px' }}>
                    Trip Budget
                  </label>
                  <select 
                    value={budget} 
                    onChange={(e) => setBudget(e.target.value)}
                    style={{
                      width: '100%',
                      padding: '10px 14px',
                      borderRadius: 'var(--radius-sm)',
                      border: '1px solid var(--border-color)',
                      backgroundColor: 'var(--bg-primary)',
                      color: 'var(--text-primary)',
                      fontSize: '14px',
                      outline: 'none'
                    }}
                  >
                    <option value="Budget">Budget-Friendly</option>
                    <option value="Moderate">Moderate</option>
                    <option value="Luxury">Luxury</option>
                  </select>
                </div>

                <div>
                  <label style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-secondary)', display: 'block', marginBottom: '8px' }}>
                    Duration: {days} Days
                  </label>
                  <input 
                    type="range" 
                    min="1" 
                    max="14" 
                    value={days}
                    onChange={(e) => setDays(parseInt(e.target.value))}
                    style={{
                      width: '100%',
                      height: '6px',
                      borderRadius: '3px',
                      accentColor: 'var(--primary-color)',
                      cursor: 'pointer',
                      marginTop: '15px'
                    }}
                  />
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', color: 'var(--text-tertiary)', marginTop: '6px' }}>
                    <span>1 Day</span>
                    <span>14 Days</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Quick Inspiration Options */}
            <div>
              <h3 style={{ fontSize: '18px', fontWeight: 700, marginBottom: '16px' }}>Need Inspiration?</h3>
              <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
                gap: '16px'
              }}>
                {QUICK_DESTINATIONS.map(item => (
                  <div 
                    key={item.name}
                    onClick={() => handleSearch(item.name)}
                    className="glass card-scale"
                    style={{
                      padding: '24px 20px',
                      borderRadius: 'var(--radius-md)',
                      cursor: 'pointer',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '12px'
                    }}
                  >
                    <span style={{ fontSize: '32px' }}>{item.img}</span>
                    <div>
                      <h4 style={{ fontSize: '15px', fontWeight: 700 }}>{item.name}</h4>
                      <p style={{ color: 'var(--text-secondary)', fontSize: '12px', marginTop: '2px', lineHeight: 1.4 }}>{item.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* History Summary Row */}
            {history.length > 0 && (
              <div>
                <h3 style={{ fontSize: '18px', fontWeight: 700, marginBottom: '16px' }}>Recent Explorations</h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  {history.map(item => (
                    <div 
                      key={item.recommendation_id}
                      onClick={async () => {
                        setLoading(true);
                        try {
                          const res = await fetch(`${backendUrl}/api/recommendation/${item.recommendation_id}`);
                          if (res.ok) {
                            const data = await res.json();
                            onSearchComplete(data);
                            setActivePage('detail');
                          }
                        } catch (e) {
                          console.error(e);
                        } finally {
                          setLoading(false);
                        }
                      }}
                      className="glass card-scale"
                      style={{
                        padding: '14px 20px',
                        borderRadius: 'var(--radius-sm)',
                        cursor: 'pointer',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center'
                      }}
                    >
                      <div>
                        <span style={{ fontWeight: 600, fontSize: '14px' }}>{item.destination_name}</span>
                        <span style={{ color: 'var(--text-tertiary)', fontSize: '12px', marginLeft: '12px' }}>{item.days} days • {item.budget}</span>
                      </div>
                      <span style={{ color: 'var(--text-tertiary)', fontSize: '12px' }}>{item.created_at}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      <style>{`
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
        .spin {
          animation: spin 1s linear infinite;
        }
      `}</style>
    </div>
  );
}

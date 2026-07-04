import React, { useState, useEffect } from 'react';
import { FiClock, FiCompass, FiLoader, FiAlertCircle } from 'react-icons/fi';

export default function History({ userId, backendUrl, onSelectRecommendation, setActivePage }) {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        const response = await fetch(`${backendUrl}/api/history/${userId}`);
        if (!response.ok) throw new Error('Failed to retrieve search history records.');
        const data = await response.json();
        setHistory(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    if (userId) {
      fetchHistory();
    }
  }, [userId, backendUrl]);

  const handleSelectItem = async (recId) => {
    setLoading(true);
    try {
      const response = await fetch(`${backendUrl}/api/recommendation/${recId}`);
      if (!response.ok) throw new Error('Could not fetch recommendation details.');
      const data = await response.json();
      onSelectRecommendation(data);
      setActivePage('detail');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (loading && history.length === 0) {
    return (
      <div style={{ minHeight: 'calc(100vh - 70px)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <FiLoader className="spin" size={32} style={{ color: 'var(--primary-color)' }} />
      </div>
    );
  }

  return (
    <div style={{ position: 'relative', minHeight: 'calc(100vh - 70px)', padding: '40px 24px' }}>
      <div className="mesh-bg"></div>

      <div className="container" style={{ maxWidth: '800px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', borderBottom: '1px solid var(--border-color)', paddingBottom: '20px', marginBottom: '32px' }}>
          <FiClock size={28} style={{ color: 'var(--primary-color)' }} />
          <div>
            <h2 style={{ fontSize: '22px', fontWeight: 800 }}>Exploration History</h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: '13px', marginTop: '2px' }}>Browse through your past custom itineraries and cultural profiles.</p>
          </div>
        </div>

        {error && (
          <div style={{ backgroundColor: 'rgba(239, 68, 68, 0.1)', border: '1px solid var(--danger-color)', color: 'var(--danger-color)', padding: '12px', borderRadius: 'var(--radius-sm)', marginBottom: '20px', fontSize: '14px' }}>
            <FiAlertCircle style={{ marginRight: '8px' }} /> {error}
          </div>
        )}

        {history.length === 0 ? (
          <div className="glass" style={{ padding: '60px 40px', borderRadius: 'var(--radius-lg)', textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '16px' }}>
            <FiCompass size={48} style={{ color: 'var(--text-tertiary)' }} />
            <div>
              <h3 style={{ fontSize: '18px', fontWeight: 700 }}>No explorations yet</h3>
              <p style={{ color: 'var(--text-secondary)', fontSize: '14px', marginTop: '4px', maxWidth: '380px', margin: '4px auto 0 auto' }}>
                Your destination searches and generated plans will appear here so you can review them anytime.
              </p>
            </div>
            <button 
              onClick={() => setActivePage('dashboard')}
              className="btn btn-primary"
              style={{ marginTop: '12px' }}
            >
              Start Exploring
            </button>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {history.map(item => (
              <div 
                key={item.recommendation_id}
                onClick={() => handleSelectItem(item.recommendation_id)}
                className="glass card-scale"
                style={{
                  padding: '20px 24px',
                  borderRadius: 'var(--radius-md)',
                  cursor: 'pointer',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: '16px'
                }}
              >
                <div>
                  <h3 style={{ fontSize: '16px', fontWeight: 700, marginBottom: '4px' }}>{item.destination_name}</h3>
                  <div style={{ display: 'flex', gap: '12px', fontSize: '12px', color: 'var(--text-secondary)' }}>
                    <span>{item.days} Days</span>
                    <span>•</span>
                    <span>{item.budget} Budget</span>
                  </div>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '4px' }}>
                  <span style={{ fontSize: '12px', color: 'var(--text-tertiary)' }}>Searched on</span>
                  <span style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-secondary)' }}>{item.created_at}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

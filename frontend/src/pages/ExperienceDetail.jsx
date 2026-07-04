import React, { useState } from 'react';
import { FiArrowLeft, FiCompass, FiMapPin, FiBookOpen, FiCalendar, FiClock, FiCopy, FiCheck, FiShare2, FiHeart } from 'react-icons/fi';

export default function ExperienceDetail({ data, onBack }) {
  const [activeTab, setActiveTab] = useState('itinerary');
  const [copied, setCopied] = useState(false);
  const [favorite, setFavorite] = useState(false);

  if (!data) return null;

  const { destination, budget, days, culture_traditions, hidden_gems, story, local_events, itinerary } = data;

  const copyToClipboard = () => {
    try {
      let text = `DiscoDestination Travel Plan: ${destination}\n`;
      text += `Duration: ${days} Days | Budget: ${budget}\n\n`;
      
      text += `--- LOCAL CULTURE & HERITAGE ---\n`;
      text += `${culture_traditions?.heritage_summary}\n\n`;
      
      text += `--- HIDDEN GEMS ---\n`;
      hidden_gems?.forEach((g, idx) => {
        text += `${idx + 1}. ${g.name} - ${g.description}\n   Why Special: ${g.why_special}\n   Secret Tip: ${g.local_secret_tip}\n\n`;
      });
      
      text += `--- DAY-BY-DAY ITINERARY ---\n`;
      itinerary?.forEach(d => {
        text += `Day ${d.day}: ${d.title}\n`;
        d.schedule?.forEach(s => {
          text += `  - ${s.time}: ${s.activity}\n    ${s.details}\n`;
        });
        text += '\n';
      });

      navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div style={{ position: 'relative', minHeight: 'calc(100vh - 70px)', padding: '40px 24px' }}>
      <div className="mesh-bg"></div>
      
      <div className="container" style={{ maxWidth: '900px' }}>
        {/* Header Block */}
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'flex-start',
          marginBottom: '32px',
          flexWrap: 'wrap',
          gap: '20px'
        }}>
          <div>
            <button 
              onClick={onBack} 
              className="btn btn-secondary"
              style={{ padding: '8px 14px', fontSize: '13px', display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '16px' }}
            >
              <FiArrowLeft /> Back to Search
            </button>
            <h1 style={{ fontSize: 'clamp(2rem, 4vw, 2.75rem)', fontWeight: 800 }}>
              {destination}
            </h1>
            <p style={{ color: 'var(--text-secondary)', fontSize: '15px', marginTop: '6px', fontWeight: 500 }}>
              Tailored {days}-Day Cultural Exploration • <span style={{ color: 'var(--primary-color)' }}>{budget} Budget</span>
            </p>
          </div>

          <div style={{ display: 'flex', gap: '8px' }}>
            <button 
              onClick={copyToClipboard}
              className="btn btn-secondary"
              title="Copy full travel plan to clipboard"
            >
              {copied ? (
                <>
                  <FiCheck style={{ color: 'var(--success-color)' }} /> Copied
                </>
              ) : (
                <>
                  <FiCopy /> Copy Plan
                </>
              )}
            </button>
            <button 
              onClick={() => setFavorite(!favorite)}
              className="btn btn-secondary"
              style={{ color: favorite ? 'var(--danger-color)' : 'inherit' }}
            >
              <FiHeart fill={favorite ? 'var(--danger-color)' : 'none'} /> {favorite ? 'Saved' : 'Save'}
            </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="glass" style={{
          padding: '4px',
          borderRadius: 'var(--radius-md)',
          display: 'flex',
          gap: '4px',
          marginBottom: '32px',
          overflowX: 'auto',
          whiteSpace: 'nowrap'
        }}>
          {[
            { id: 'itinerary', label: 'Itinerary', icon: <FiClock /> },
            { id: 'gems', label: 'Hidden Gems', icon: <FiMapPin /> },
            { id: 'culture', label: 'Culture & Heritage', icon: <FiCompass /> },
            { id: 'story', label: 'Local Vibe Story', icon: <FiBookOpen /> },
            { id: 'events', label: 'Events & Festivals', icon: <FiCalendar /> }
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className="btn"
              style={{
                flex: 1,
                minWidth: '120px',
                padding: '10px 16px',
                fontSize: '13px',
                borderRadius: 'var(--radius-sm)',
                backgroundColor: activeTab === tab.id ? 'var(--bg-primary)' : 'transparent',
                color: activeTab === tab.id ? 'var(--primary-color)' : 'var(--text-secondary)',
                border: activeTab === tab.id ? '1px solid var(--border-color)' : 'none',
                boxShadow: activeTab === tab.id ? 'var(--shadow-sm)' : 'none',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px'
              }}
            >
              {tab.icon} {tab.label}
            </button>
          ))}
        </div>

        {/* Tabs Content */}
        <div className="glass" style={{ padding: '40px', borderRadius: 'var(--radius-lg)', minHeight: '380px' }}>
          
          {/* TAB 1: ITINERARY */}
          {activeTab === 'itinerary' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '32px' }}>
              <div>
                <h2 style={{ fontSize: '22px', fontWeight: 700, marginBottom: '8px' }}>Your Day-by-Day Journey</h2>
                <p style={{ color: 'var(--text-secondary)', fontSize: '14px' }}>Custom-paced scheduling matching your preferred budget.</p>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '28px', borderLeft: '2px solid var(--border-color)', paddingLeft: '24px', marginLeft: '12px' }}>
                {itinerary?.map((day, idx) => (
                  <div key={day.day} style={{ position: 'relative' }}>
                    {/* Bullet marker on timeline */}
                    <div style={{
                      position: 'absolute',
                      top: '4px',
                      left: '-33px',
                      width: '16px',
                      height: '16px',
                      borderRadius: '50%',
                      backgroundColor: 'var(--bg-primary)',
                      border: '3px solid var(--primary-color)',
                      boxShadow: '0 0 0 4px var(--bg-primary)'
                    }}></div>
                    
                    <h3 style={{ fontSize: '18px', fontWeight: 700, marginBottom: '4px' }}>
                      Day {day.day}: {day.title}
                    </h3>

                    <div style={{ display: 'grid', gap: '16px', marginTop: '16px' }}>
                      {day.schedule?.map(slot => (
                        <div key={slot.time} style={{
                          display: 'flex',
                          flexDirection: 'column',
                          gap: '4px',
                          borderBottom: '1px solid var(--border-color)',
                          paddingBottom: '12px'
                        }}>
                          <span style={{
                            fontSize: '11px',
                            fontWeight: 700,
                            textTransform: 'uppercase',
                            color: 'var(--accent-color)',
                            letterSpacing: '0.05em'
                          }}>{slot.time}</span>
                          <span style={{ fontWeight: 600, fontSize: '14px' }}>{slot.activity}</span>
                          <p style={{ fontSize: '13px', color: 'var(--text-secondary)', lineHeight: 1.5 }}>{slot.details}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 2: HIDDEN GEMS */}
          {activeTab === 'gems' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
              <div>
                <h2 style={{ fontSize: '22px', fontWeight: 700, marginBottom: '8px' }}>Off-Grid Hidden Gems</h2>
                <p style={{ color: 'var(--text-secondary)', fontSize: '14px' }}>True local hideaways, skipping standard tourist clusters.</p>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '20px' }}>
                {hidden_gems?.map((gem, index) => (
                  <div 
                    key={gem.name} 
                    className="glass" 
                    style={{ 
                      padding: '24px', 
                      borderRadius: 'var(--radius-md)', 
                      borderLeft: `4px solid ${index % 2 === 0 ? 'var(--primary-color)' : 'var(--accent-color)'}`
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '8px' }}>
                      <FiMapPin style={{ color: 'var(--primary-color)' }} />
                      <h3 style={{ fontSize: '18px', fontWeight: 700 }}>{gem.name}</h3>
                    </div>
                    <p style={{ fontSize: '14px', color: 'var(--text-primary)', lineHeight: 1.5, marginBottom: '12px' }}>
                      {gem.description}
                    </p>
                    <div style={{ borderTop: '1.5px dashed var(--border-color)', paddingTop: '12px', marginTop: '12px' }}>
                      <span style={{ fontSize: '12px', fontWeight: 700, color: 'var(--accent-color)', textTransform: 'uppercase', letterSpacing: '0.05em', display: 'block', marginBottom: '4px' }}>
                        Why it is Special:
                      </span>
                      <p style={{ fontSize: '13px', color: 'var(--text-secondary)', lineHeight: 1.4, marginBottom: '12px' }}>
                        {gem.why_special}
                      </p>

                      <div style={{
                        backgroundColor: 'var(--accent-glow)',
                        padding: '12px 16px',
                        borderRadius: 'var(--radius-sm)',
                        border: '1px solid rgba(20, 184, 166, 0.3)',
                        fontSize: '13px',
                        color: 'var(--text-primary)',
                        lineHeight: 1.4
                      }}>
                        <strong style={{ color: 'var(--accent-color)', marginRight: '6px' }}>Local Secret Tip:</strong> 
                        {gem.local_secret_tip}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 3: CULTURE & HERITAGE */}
          {activeTab === 'culture' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '28px' }}>
              <div>
                <h2 style={{ fontSize: '22px', fontWeight: 700, marginBottom: '8px' }}>Local Traditions & Heritage</h2>
                <p style={{ color: 'var(--text-secondary)', fontSize: '14px' }}>Deep heritage summaries and respectful community guidelines.</p>
              </div>

              <div>
                <h3 style={{ fontSize: '16px', fontWeight: 600, marginBottom: '8px' }}>The Cultural Core</h3>
                <p style={{ fontSize: '14px', lineHeight: 1.6, color: 'var(--text-primary)' }}>
                  {culture_traditions?.heritage_summary}
                </p>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '20px' }}>
                <div style={{ border: '1px solid var(--border-color)', padding: '20px', borderRadius: 'var(--radius-md)' }}>
                  <h4 style={{ fontSize: '14px', fontWeight: 700, textTransform: 'uppercase', color: 'var(--primary-color)', letterSpacing: '0.05em', marginBottom: '12px' }}>
                    Etiquette & Respect
                  </h4>
                  <ul style={{ display: 'flex', flexDirection: 'column', gap: '8px', paddingLeft: '16px', fontSize: '13px', color: 'var(--text-secondary)', lineHeight: 1.4 }}>
                    {culture_traditions?.etiquette_tips?.map((t, idx) => (
                      <li key={idx}>{t}</li>
                    ))}
                  </ul>
                </div>

                <div style={{ border: '1px solid var(--border-color)', padding: '20px', borderRadius: 'var(--radius-md)' }}>
                  <h4 style={{ fontSize: '14px', fontWeight: 700, textTransform: 'uppercase', color: 'var(--accent-color)', letterSpacing: '0.05em', marginBottom: '12px' }}>
                    Local Customs
                  </h4>
                  <ul style={{ display: 'flex', flexDirection: 'column', gap: '8px', paddingLeft: '16px', fontSize: '13px', color: 'var(--text-secondary)', lineHeight: 1.4 }}>
                    {culture_traditions?.local_customs?.map((c, idx) => (
                      <li key={idx}>{c}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          )}

          {/* TAB 4: LOCAL VIBE STORY */}
          {activeTab === 'story' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', maxWidth: '750px', margin: '0 auto' }}>
              <div style={{ textAlign: 'center', marginBottom: '16px' }}>
                <h2 style={{ fontSize: '22px', fontWeight: 700, marginBottom: '8px' }}>Atmospheric Narrative</h2>
                <p style={{ color: 'var(--text-secondary)', fontSize: '14px' }}>Feel the environment before you step off the plane.</p>
              </div>

              <div style={{
                fontFamily: 'Georgia, serif',
                fontSize: '17px',
                lineHeight: 1.8,
                color: 'var(--text-primary)',
                fontStyle: 'italic',
                padding: '24px 32px',
                borderLeft: '4px solid var(--primary-color)',
                backgroundColor: 'var(--bg-tertiary)',
                borderRadius: '0 var(--radius-md) var(--radius-md) 0'
              }}>
                {story?.split('\n\n').map((para, idx) => (
                  <p key={idx} style={{ marginBottom: idx === 0 ? '16px' : 0 }}>{para}</p>
                ))}
              </div>
            </div>
          )}

          {/* TAB 5: EVENTS & FESTIVALS */}
          {activeTab === 'events' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
              <div>
                <h2 style={{ fontSize: '22px', fontWeight: 700, marginBottom: '8px' }}>Local Events & Gatherings</h2>
                <p style={{ color: 'var(--text-secondary)', fontSize: '14px' }}>Traditional festivals and local markers to anchor your calendar.</p>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
                {local_events?.map(ev => (
                  <div key={ev.name} className="glass" style={{ padding: '20px', borderRadius: 'var(--radius-md)' }}>
                    <span style={{
                      fontSize: '11px',
                      fontWeight: 700,
                      backgroundColor: 'var(--primary-color)',
                      color: '#ffffff',
                      padding: '3px 8px',
                      borderRadius: '12px',
                      display: 'inline-block',
                      marginBottom: '10px'
                    }}>
                      {ev.season_or_month}
                    </span>
                    <h3 style={{ fontSize: '16px', fontWeight: 700, marginBottom: '6px' }}>{ev.name}</h3>
                    <p style={{ fontSize: '13px', color: 'var(--text-secondary)', lineHeight: 1.4 }}>{ev.description}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

        </div>
      </div>
    </div>
  );
}

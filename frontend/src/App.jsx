import React, { useState, useEffect } from 'react';
import Navbar from './components/Navbar';
import Landing from './pages/Landing';
import Survey from './pages/Survey';
import Dashboard from './pages/Dashboard';
import ExperienceDetail from './pages/ExperienceDetail';
import Profile from './pages/Profile';
import History from './pages/History';

const loadStoredGoogleUser = () => {
  try {
    const raw = localStorage.getItem('disco_google_user');
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
};

export default function App() {
  const [activePage, setActivePage] = useState('landing');
  const [userId, setUserId] = useState(localStorage.getItem('disco_user_id') || null);
  const [theme, setTheme] = useState(localStorage.getItem('disco_theme') || 'light');
  const [currentRecommendation, setCurrentRecommendation] = useState(null);
  const [googleIdentity, setGoogleIdentity] = useState(null); // pending identity, not yet linked to a profile
  const [googleUser, setGoogleUser] = useState(loadStoredGoogleUser()); // display info for a linked/signed-in user
  const [authError, setAuthError] = useState('');

  const backendUrl = import.meta.env.VITE_BACKEND_URL || 'http://localhost:8000';

  // Synchronize CSS class for theme toggle
  useEffect(() => {
    const bodyClass = document.body.classList;
    if (theme === 'dark') {
      bodyClass.add('dark-mode');
    } else {
      bodyClass.remove('dark-mode');
    }
    localStorage.setItem('disco_theme', theme);
  }, [theme]);

  // Route protection - if user profile doesn't exist, restrict pages
  useEffect(() => {
    if (!userId) {
      if (activePage !== 'landing' && activePage !== 'survey') {
        setActivePage('landing');
      }
    } else {
      if (activePage === 'landing') {
        setActivePage('dashboard');
      }
    }
  }, [userId, activePage]);

  const toggleTheme = () => {
    setTheme(prev => (prev === 'light' ? 'dark' : 'light'));
  };

  const handleSurveyComplete = (newUserId) => {
    setUserId(newUserId);
    if (googleIdentity) {
      const user = { name: googleIdentity.name, email: googleIdentity.email, picture: googleIdentity.picture };
      localStorage.setItem('disco_google_user', JSON.stringify(user));
      setGoogleUser(user);
      setGoogleIdentity(null);
    }
    setActivePage('dashboard');
  };

  // Called after the Google credential is verified server-side (see /api/auth/google)
  const handleGoogleAuthResult = (result) => {
    if (result.error) {
      setAuthError(result.error);
      return;
    }
    setAuthError('');
    const user = { name: result.name, email: result.email, picture: result.picture };

    if (result.has_profile && result.user_id) {
      // Returning user — go straight to their dashboard
      localStorage.setItem('disco_user_id', result.user_id);
      localStorage.setItem('disco_google_user', JSON.stringify(user));
      setUserId(result.user_id);
      setGoogleUser(user);
      setActivePage('dashboard');
    } else {
      // New Google identity — finish onboarding, then link the profile in handleSurveyComplete
      setGoogleIdentity({ google_id: result.google_id, email: result.email, name: result.name, picture: result.picture });
      setActivePage('survey');
    }
  };

  const handleSignOut = () => {
    localStorage.removeItem('disco_user_id');
    localStorage.removeItem('disco_google_user');
    setUserId(null);
    setGoogleUser(null);
    setGoogleIdentity(null);
    setActivePage('landing');
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <Navbar
        activePage={activePage}
        setActivePage={setActivePage}
        theme={theme}
        toggleTheme={toggleTheme}
        userId={userId}
        googleUser={googleUser}
        onSignOut={handleSignOut}
      />

      <main style={{ flex: 1 }}>
        {activePage === 'landing' && (
          <Landing
            setActivePage={setActivePage}
            userId={userId}
            backendUrl={backendUrl}
            onGoogleAuthResult={handleGoogleAuthResult}
            authError={authError}
          />
        )}

        {activePage === 'survey' && (
          <Survey
            onComplete={handleSurveyComplete}
            backendUrl={backendUrl}
            googleIdentity={googleIdentity}
          />
        )}
        
        {activePage === 'dashboard' && (
          <Dashboard 
            userId={userId} 
            backendUrl={backendUrl}
            setActivePage={setActivePage}
            onSearchStart={() => setCurrentRecommendation(null)}
            onSearchComplete={(data) => setCurrentRecommendation(data)}
          />
        )}
        
        {activePage === 'detail' && (
          <ExperienceDetail 
            data={currentRecommendation} 
            onBack={() => setActivePage('dashboard')} 
          />
        )}
        
        {activePage === 'profile' && (
          <Profile 
            userId={userId} 
            backendUrl={backendUrl} 
          />
        )}
        
        {activePage === 'history' && (
          <History 
            userId={userId} 
            backendUrl={backendUrl}
            setActivePage={setActivePage}
            onSelectRecommendation={(data) => setCurrentRecommendation(data)}
          />
        )}
      </main>
    </div>
  );
}

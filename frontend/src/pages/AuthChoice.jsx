import React, { useState } from 'react';
import { FiArrowRight, FiMail, FiLock, FiUser, FiLoader } from 'react-icons/fi';
import GoogleSignInButton from '../components/GoogleSignInButton';

const isValidEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

export default function AuthChoice({ backendUrl, onGoogleAuthResult, onLoginResult, onProceedToSurveyWithAccount, onContinueAsGuest, externalError }) {
  const [mode, setMode] = useState('signup'); // 'signup' | 'login'
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const resetFormError = () => setError('');

  const handleSignup = async (e) => {
    e.preventDefault();
    resetFormError();

    if (!name.trim()) return setError('Please enter your name.');
    if (!isValidEmail(email)) return setError('Please enter a valid email address.');
    if (password.length < 8) return setError('Password must be at least 8 characters.');
    if (password !== confirmPassword) return setError('Passwords do not match.');

    setLoading(true);
    try {
      const res = await fetch(`${backendUrl}/api/auth/check-email`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim().toLowerCase() })
      });
      const data = await res.json();
      if (!data.available) {
        setError(
          data.provider === 'google'
            ? 'This email is already linked to a Google account. Try "Continue with Google" instead.'
            : 'An account with this email already exists. Try logging in instead.'
        );
        return;
      }
      onProceedToSurveyWithAccount({ name: name.trim(), email: email.trim().toLowerCase(), password });
    } catch (err) {
      console.error(err);
      setError('Could not reach the server. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    resetFormError();
    if (!isValidEmail(email)) return setError('Please enter a valid email address.');
    if (!password) return setError('Please enter your password.');

    setLoading(true);
    try {
      const res = await fetch(`${backendUrl}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim().toLowerCase(), password })
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.detail || 'Invalid email or password.');
        return;
      }
      onLoginResult(data);
    } catch (err) {
      console.error(err);
      setError('Could not reach the server. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ minHeight: 'calc(100vh - 70px)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '40px 24px', position: 'relative' }}>
      <div className="mesh-bg"></div>

      <div className="glass" style={{
        width: '100%',
        maxWidth: '420px',
        borderRadius: 'var(--radius-lg)',
        padding: '40px',
        boxShadow: 'var(--shadow-xl)',
        display: 'flex',
        flexDirection: 'column',
        gap: '24px'
      }}>
        <div style={{ textAlign: 'center' }}>
          <h2 style={{ fontSize: '24px', fontWeight: 800 }}>
            {mode === 'signup' ? 'Create Your Account' : 'Welcome Back'}
          </h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '14px', marginTop: '4px' }}>
            {mode === 'signup' ? 'Start planning your next cultural journey.' : 'Log in to continue where you left off.'}
          </p>
        </div>

        <GoogleSignInButton backendUrl={backendUrl} onAuthResult={onGoogleAuthResult} />

        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div style={{ flex: 1, height: '1px', backgroundColor: 'var(--border-color)' }}></div>
          <span style={{ fontSize: '12px', color: 'var(--text-tertiary)', fontWeight: 600 }}>OR</span>
          <div style={{ flex: 1, height: '1px', backgroundColor: 'var(--border-color)' }}></div>
        </div>

        {(error || externalError) && (
          <div style={{
            backgroundColor: 'rgba(239, 68, 68, 0.1)',
            border: '1.5px solid var(--danger-color)',
            color: 'var(--danger-color)',
            padding: '10px 16px',
            borderRadius: 'var(--radius-sm)',
            fontSize: '13px'
          }}>
            {error || externalError}
          </div>
        )}

        <form onSubmit={mode === 'signup' ? handleSignup : handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          {mode === 'signup' && (
            <div style={{ position: 'relative' }}>
              <FiUser style={{ position: 'absolute', top: '50%', left: '14px', transform: 'translateY(-50%)', color: 'var(--text-tertiary)' }} size={16} />
              <input
                type="text"
                placeholder="Full name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                style={inputStyle}
              />
            </div>
          )}

          <div style={{ position: 'relative' }}>
            <FiMail style={{ position: 'absolute', top: '50%', left: '14px', transform: 'translateY(-50%)', color: 'var(--text-tertiary)' }} size={16} />
            <input
              type="email"
              placeholder="Email address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              style={inputStyle}
            />
          </div>

          <div style={{ position: 'relative' }}>
            <FiLock style={{ position: 'absolute', top: '50%', left: '14px', transform: 'translateY(-50%)', color: 'var(--text-tertiary)' }} size={16} />
            <input
              type="password"
              placeholder={mode === 'signup' ? 'Password (min. 8 characters)' : 'Password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              style={inputStyle}
            />
          </div>

          {mode === 'signup' && (
            <div style={{ position: 'relative' }}>
              <FiLock style={{ position: 'absolute', top: '50%', left: '14px', transform: 'translateY(-50%)', color: 'var(--text-tertiary)' }} size={16} />
              <input
                type="password"
                placeholder="Confirm password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                style={inputStyle}
              />
            </div>
          )}

          <button type="submit" disabled={loading} className="btn btn-primary" style={{ padding: '12px', fontSize: '15px', marginTop: '4px' }}>
            {loading ? (
              <><FiLoader className="spin" /> Please wait...</>
            ) : mode === 'signup' ? (
              <>Continue <FiArrowRight /></>
            ) : (
              <>Log In <FiArrowRight /></>
            )}
          </button>
        </form>

        <div style={{ textAlign: 'center', fontSize: '13px', color: 'var(--text-secondary)' }}>
          {mode === 'signup' ? (
            <>Already have an account?{' '}
              <span onClick={() => { setMode('login'); resetFormError(); }} style={{ color: 'var(--primary-color)', fontWeight: 600, cursor: 'pointer' }}>
                Log in
              </span>
            </>
          ) : (
            <>New here?{' '}
              <span onClick={() => { setMode('signup'); resetFormError(); }} style={{ color: 'var(--primary-color)', fontWeight: 600, cursor: 'pointer' }}>
                Create an account
              </span>
            </>
          )}
        </div>

        <div
          onClick={onContinueAsGuest}
          style={{ textAlign: 'center', fontSize: '12px', color: 'var(--text-tertiary)', cursor: 'pointer' }}
        >
          Continue as guest instead
        </div>
      </div>
    </div>
  );
}

const inputStyle = {
  width: '100%',
  padding: '12px 14px 12px 40px',
  fontSize: '14px',
  borderRadius: 'var(--radius-md)',
  border: '1.5px solid var(--border-color)',
  backgroundColor: 'var(--bg-primary)',
  color: 'var(--text-primary)',
  outline: 'none'
};

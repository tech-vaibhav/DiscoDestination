import React, { useEffect, useRef } from 'react';

const CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID;

export default function GoogleSignInButton({ backendUrl, onAuthResult }) {
  const buttonRef = useRef(null);
  const onAuthResultRef = useRef(onAuthResult);

  useEffect(() => {
    onAuthResultRef.current = onAuthResult;
  }, [onAuthResult]);

  useEffect(() => {
    if (!CLIENT_ID) {
      console.warn('VITE_GOOGLE_CLIENT_ID is not set — Google Sign-In button disabled.');
      return;
    }

    let cancelled = false;
    let pollId;

    const handleCredentialResponse = async (response) => {
      try {
        const res = await fetch(`${backendUrl}/api/auth/google`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ credential: response.credential })
        });
        const data = await res.json();
        if (!res.ok) {
          throw new Error(data.detail || 'Google sign-in failed.');
        }
        onAuthResultRef.current?.(data);
      } catch (err) {
        console.error(err);
        onAuthResultRef.current?.({ error: err.message || 'Google sign-in failed.' });
      }
    };

    const initialize = () => {
      if (cancelled || !window.google?.accounts?.id || !buttonRef.current) return;
      window.google.accounts.id.initialize({
        client_id: CLIENT_ID,
        callback: handleCredentialResponse
      });
      window.google.accounts.id.renderButton(buttonRef.current, {
        theme: 'outline',
        size: 'large',
        shape: 'pill',
        text: 'continue_with',
        width: 280
      });
    };

    if (window.google?.accounts?.id) {
      initialize();
    } else {
      pollId = setInterval(() => {
        if (window.google?.accounts?.id) {
          clearInterval(pollId);
          initialize();
        }
      }, 200);
    }

    return () => {
      cancelled = true;
      if (pollId) clearInterval(pollId);
    };
  }, [backendUrl]);

  if (!CLIENT_ID) return null;

  return <div ref={buttonRef}></div>;
}

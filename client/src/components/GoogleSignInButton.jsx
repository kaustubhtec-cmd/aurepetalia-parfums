import React, { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useStore } from '../context/StoreContext';
import { apiFetch } from '../utils/api';

export default function GoogleSignInButton() {
  const { googleLogin } = useAuth();
  const { notify } = useStore();
  const navigate = useNavigate();
  const btnRef = useRef(null);
  const [clientId, setClientId] = useState('');
  const [notice, setNotice] = useState('');

  useEffect(() => {
    apiFetch('/api/auth/google-config')
      .then((d) => setClientId(d.googleClientId || ''))
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (!clientId || !btnRef.current) return;
    let attempts = 0;
    const init = () => {
      if (window.google?.accounts?.id && btnRef.current) {
        window.google.accounts.id.initialize({
          client_id: clientId,
          callback: async (response) => {
            try {
              const u = await googleLogin(response.credential);
              notify(`Signed in with Google (${u.email}) on this Chrome profile.`);
              navigate(u.role === 'admin' ? '/admin' : '/account');
            } catch (err) {
              setNotice(err.message);
            }
          }
        });
        btnRef.current.innerHTML = '';
        window.google.accounts.id.renderButton(btnRef.current, {
          theme: 'outline',
          size: 'large',
          width: 380,
          text: 'continue_with'
        });
      } else if (attempts < 15) {
        attempts += 1;
        setTimeout(init, 250);
      }
    };
    init();
  }, [clientId, googleLogin, navigate, notify]);

  return (
    <div style={{ marginTop: 18 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, margin: '14px 0', color: 'var(--brown-muted)', fontSize: '0.72rem', letterSpacing: '0.14em', textTransform: 'uppercase' }}>
        <span style={{ flex: 1, height: 1, background: 'var(--border-soft)' }} />
        <span>Or</span>
        <span style={{ flex: 1, height: 1, background: 'var(--border-soft)' }} />
      </div>

      {clientId ? (
        <div ref={btnRef} style={{ display: 'flex', justifyContent: 'center' }} />
      ) : (
        <button
          type="button"
          className="btn-outline"
          style={{ width: '100%', gap: 10 }}
          onClick={() =>
            setNotice(
              'To activate live Google Sign-In, add GOOGLE_CLIENT_ID in Vercel Environment Variables (Google Cloud Console → Web OAuth Client ID).'
            )
          }
        >
          <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true">
            <path fill="#EA4335" d="M12 10.2v3.9h5.5c-.2 1.3-1.5 3.9-5.5 3.9-3.3 0-6-2.7-6-6s2.7-6 6-6c1.9 0 3.1.8 3.9 1.5l2.7-2.6C16.9 3.3 14.7 2.4 12 2.4 6.7 2.4 2.4 6.7 2.4 12S6.7 21.6 12 21.6c6.9 0 9.2-4.8 9.2-7.3 0-.5-.1-.9-.1-1.3H12z" />
          </svg>
          Continue with Google
        </button>
      )}
      {notice && (
        <div style={{ marginTop: 10, fontSize: '0.76rem', color: 'var(--burgundy)', background: 'var(--blush-pale)', padding: '8px 12px', textAlign: 'center' }}>
          {notice}
        </div>
      )}
    </div>
  );
}

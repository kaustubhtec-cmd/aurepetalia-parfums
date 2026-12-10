import React, { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ShieldCheck, User, MailCheck, Lock, ArrowLeft } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useStore } from '../context/StoreContext';
import { apiFetch } from '../utils/api';
import GoogleSignInButton from '../components/GoogleSignInButton';

export function LoginPage() {
  const { user, login } = useAuth();
  const { notify } = useStore();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (user) {
      navigate(user.role === 'admin' ? '/admin' : '/account');
    }
  }, [user, navigate]);

  async function handleCustomerSubmit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await login(email, password, '');
      if (res.otpRequired) {
        navigate('/verify-otp', {
          state: { email: email.trim(), password, message: res.message }
        });
      } else {
        notify('Welcome back to Aurepetalia Parfums.');
        navigate(res.user?.role === 'admin' ? '/admin' : '/account');
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="container section-pad" style={{ maxWidth: 480 }}>
      <div style={{ background: 'var(--white)', border: '1px solid var(--border-soft)', padding: '38px 34px', boxShadow: 'var(--shadow-soft)' }}>
        <div className="eyebrow" style={{ textAlign: 'center' }}>MEMBER ACCESS</div>
        <h1 className="serif" style={{ fontSize: '2.2rem', fontWeight: 500, textAlign: 'center', margin: '6px 0 22px' }}>
          Sign In
        </h1>

        {error && <div style={{ background: '#FBEAEA', color: '#7A1626', padding: '10px 14px', fontSize: '0.82rem', marginBottom: 16 }}>{error}</div>}

        <form onSubmit={handleCustomerSubmit}>
          <div className="form-group">
            <label>Gmail / Email Address</label>
            <input
              type="email"
              name="email"
              autoComplete="username"
              className="form-input"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>
          <div className="form-group">
            <label>Password</label>
            <input
              type="password"
              name="password"
              autoComplete="current-password"
              className="form-input"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>
          <button type="submit" className="btn-primary" style={{ width: '100%', marginTop: 8 }} disabled={loading}>
            {loading ? 'Signing In...' : 'Sign In'}
          </button>
        </form>
        <GoogleSignInButton />
        <p style={{ textAlign: 'center', fontSize: '0.84rem', color: 'var(--brown-muted)', marginTop: 20 }}>
          New to Aurepetalia?{' '}
          <Link to="/register" style={{ color: 'var(--burgundy)', fontWeight: 600 }}>Create an Account</Link>
        </p>
        <div style={{ marginTop: 18, paddingTop: 16, borderTop: '1px solid var(--border-soft)', textAlign: 'center' }}>
          <Link
            to="/admin"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              fontSize: '0.76rem',
              fontWeight: 600,
              letterSpacing: '0.14em',
              textTransform: 'uppercase',
              color: 'var(--gold)'
            }}
          >
            <ShieldCheck size={14} /> Admin Login
          </Link>
        </div>
      </div>
    </div>
  );
}

// Dedicated Separate Page for 6-Digit Gmail OTP Verification during Login
export function VerifyOtpPage() {
  const { login } = useAuth();
  const { notify } = useStore();
  const navigate = useNavigate();
  const location = useLocation();
  const state = location.state || {};

  const [digits, setDigits] = useState(['', '', '', '', '', '']);
  const [error, setError] = useState('');
  const [info, setInfo] = useState(state.message || '');
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const inputRefs = useRef([]);

  useEffect(() => {
    if (!state.email || !state.password) {
      navigate('/login', { replace: true });
    } else {
      inputRefs.current[0]?.focus();
    }
  }, [state.email, state.password, navigate]);

  function handleDigitChange(index, value) {
    const clean = value.replace(/\D/g, '');
    if (!clean) {
      const next = [...digits];
      next[index] = '';
      setDigits(next);
      return;
    }
    if (clean.length > 1) {
      const pasted = clean.slice(0, 6).split('');
      const next = ['', '', '', '', '', ''];
      pasted.forEach((ch, i) => { next[i] = ch; });
      setDigits(next);
      inputRefs.current[Math.min(5, pasted.length)]?.focus();
      return;
    }
    const next = [...digits];
    next[index] = clean;
    setDigits(next);
    if (index < 5) inputRefs.current[index + 1]?.focus();
  }

  function handleKeyDown(index, e) {
    if (e.key === 'Backspace' && !digits[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  }

  async function handleVerify(e) {
    e.preventDefault();
    const code = digits.join('');
    if (code.length !== 6) {
      setError('Please enter all 6 digits of your Gmail OTP.');
      return;
    }
    setError('');
    setLoading(true);
    try {
      const res = await login(state.email, state.password, code);
      notify('Verified! Welcome back to Aurepetalia Parfums.');
      navigate(res.user?.role === 'admin' ? '/admin' : '/account', { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleResend() {
    setError('');
    setResending(true);
    try {
      const res = await login(state.email, state.password, '');
      setInfo(res.message || `A new 6-digit OTP was sent to ${state.email}.`);
      setDigits(['', '', '', '', '', '']);
      inputRefs.current[0]?.focus();
    } catch (err) {
      setError(err.message);
    } finally {
      setResending(false);
    }
  }

  if (!state.email) return null;

  return (
    <div className="container section-pad" style={{ maxWidth: 480 }}>
      <div style={{ background: 'var(--white)', border: '1px solid var(--border-soft)', padding: '40px 34px', boxShadow: 'var(--shadow-soft)', textAlign: 'center' }}>
        <MailCheck size={40} strokeWidth={1.3} color="var(--gold)" style={{ margin: '0 auto 12px' }} />
        <div className="eyebrow">GMAIL SECURITY VERIFICATION</div>
        <h1 className="serif" style={{ fontSize: '2.2rem', fontWeight: 500, margin: '6px 0 10px' }}>
          Enter Verification OTP
        </h1>
        <p style={{ fontSize: '0.86rem', color: 'var(--brown-muted)', marginBottom: 22 }}>
          We sent a 6-digit security code to <strong style={{ color: 'var(--burgundy)' }}>{state.email}</strong>.
        </p>

        {error && <div style={{ background: '#FBEAEA', color: '#7A1626', padding: '10px 14px', fontSize: '0.82rem', marginBottom: 16 }}>{error}</div>}
        {info && <div style={{ background: 'var(--blush-pale)', color: 'var(--burgundy)', padding: '10px 14px', fontSize: '0.8rem', marginBottom: 16 }}>{info}</div>}

        <form onSubmit={handleVerify}>
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(6, 1fr)',
              gap: 10,
              marginBottom: 24
            }}
          >
            {digits.map((d, i) => (
              <input
                key={i}
                ref={(el) => { inputRefs.current[i] = el; }}
                type="text"
                inputMode="numeric"
                maxLength={6}
                value={d}
                onChange={(e) => handleDigitChange(i, e.target.value)}
                onKeyDown={(e) => handleKeyDown(i, e)}
                aria-label={`OTP digit ${i + 1}`}
                style={{
                  width: '100%',
                  height: 54,
                  textAlign: 'center',
                  fontSize: '1.4rem',
                  fontWeight: 600,
                  border: '1px solid var(--gold)',
                  background: 'var(--ivory)',
                  color: 'var(--burgundy)',
                  outline: 'none'
                }}
              />
            ))}
          </div>

          <button type="submit" className="btn-primary" style={{ width: '100%' }} disabled={loading}>
            {loading ? 'Verifying OTP...' : 'Verify & Sign In'}
          </button>
        </form>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 22, fontSize: '0.8rem' }}>
          <Link to="/login" style={{ display: 'inline-flex', alignItems: 'center', gap: 5, color: 'var(--brown-muted)' }}>
            <ArrowLeft size={14} /> Back to Sign In
          </Link>
          <button
            type="button"
            onClick={handleResend}
            disabled={resending}
            style={{ background: 'none', border: 'none', color: 'var(--burgundy)', fontWeight: 600 }}
          >
            {resending ? 'Sending...' : 'Resend OTP'}
          </button>
        </div>
      </div>
    </div>
  );
}

// Clean Direct Account Creation (No OTP required on registration)
export function RegisterPage() {
  const { register } = useAuth();
  const { notify } = useStore();
  const navigate = useNavigate();

  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const createdUser = await register(form);
      // Prompt Google Chrome to save this account directly to the user's active Google Chrome account
      if (window.PasswordCredential && navigator.credentials?.store) {
        try {
          const cred = new window.PasswordCredential({
            id: form.email.trim().toLowerCase(),
            password: form.password,
            name: form.name.trim()
          });
          await navigator.credentials.store(cred);
        } catch {
          // ignore if browser declines credential store
        }
      }
      notify('Welcome to Aurepetalia Parfums! Your account is saved to this Chrome profile.');
      navigate(createdUser.role === 'admin' ? '/admin' : '/account');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="container section-pad" style={{ maxWidth: 500 }}>
      <div style={{ background: 'var(--white)', border: '1px solid var(--border-soft)', padding: '38px 34px', boxShadow: 'var(--shadow-soft)' }}>
        <div className="eyebrow" style={{ textAlign: 'center' }}>JOIN THE MAISON</div>
        <h1 className="serif" style={{ fontSize: '2.2rem', fontWeight: 500, textAlign: 'center', margin: '6px 0 20px' }}>
          Create Account
        </h1>
        {error && <div style={{ background: '#FBEAEA', color: '#7A1626', padding: '10px 14px', fontSize: '0.82rem', marginBottom: 16 }}>{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Full Name</label>
            <input name="name" autoComplete="name" className="form-input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
          </div>
          <div className="form-group">
            <label>Gmail / Email Address</label>
            <input
              type="email"
              name="email"
              autoComplete="username"
              className="form-input"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              required
            />
          </div>
          <div className="form-group">
            <label>Phone Number</label>
            <input type="tel" className="form-input" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="+91 98765 43210" />
          </div>
          <div className="form-group">
            <label>Password (8+ chars, with letter &amp; number)</label>
            <input type="password" name="password" autoComplete="new-password" className="form-input" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} minLength={8} required />
          </div>
          <button type="submit" className="btn-primary" style={{ width: '100%', marginTop: 8 }} disabled={loading}>
            {loading ? 'Creating Account...' : 'Create Account'}
          </button>
        </form>
        <GoogleSignInButton />
        <p style={{ textAlign: 'center', fontSize: '0.84rem', color: 'var(--brown-muted)', marginTop: 20 }}>
          Already have an account?{' '}
          <Link to="/login" style={{ color: 'var(--burgundy)', fontWeight: 600 }}>Sign In</Link>
        </p>
      </div>
    </div>
  );
}

import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useStore } from '../context/StoreContext';

export function LoginPage() {
  const { login } = useAuth();
  const { notify } = useStore();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login(email, password);
      notify('Welcome back to Aurepetalia Parfums.');
      navigate('/account');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="container section-pad" style={{ maxWidth: 480 }}>
      <div style={{ background: 'var(--white)', border: '1px solid var(--border-soft)', padding: '40px 36px', boxShadow: 'var(--shadow-soft)' }}>
        <div className="eyebrow" style={{ textAlign: 'center' }}>MEMBER ACCESS</div>
        <h1 className="serif" style={{ fontSize: '2.3rem', fontWeight: 500, textAlign: 'center', margin: '6px 0 22px' }}>
          Sign In
        </h1>
        {error && <div style={{ background: '#FBEAEA', color: '#7A1626', padding: '10px 14px', fontSize: '0.82rem', marginBottom: 16 }}>{error}</div>}
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Email Address</label>
            <input type="email" className="form-input" value={email} onChange={(e) => setEmail(e.target.value)} required />
          </div>
          <div className="form-group">
            <label>Password</label>
            <input type="password" className="form-input" value={password} onChange={(e) => setPassword(e.target.value)} required />
          </div>
          <button type="submit" className="btn-primary" style={{ width: '100%', marginTop: 8 }} disabled={loading}>
            {loading ? 'Signing In...' : 'Sign In'}
          </button>
        </form>
        <p style={{ textAlign: 'center', fontSize: '0.84rem', color: 'var(--brown-muted)', marginTop: 20 }}>
          New to Aurepetalia?{' '}
          <Link to="/register" style={{ color: 'var(--burgundy)', fontWeight: 600 }}>Create an Account</Link>
        </p>
      </div>
    </div>
  );
}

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
      await register(form);
      notify('Welcome to Aurepetalia Parfums! Your account is ready.');
      navigate('/account');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="container section-pad" style={{ maxWidth: 500 }}>
      <div style={{ background: 'var(--white)', border: '1px solid var(--border-soft)', padding: '40px 36px', boxShadow: 'var(--shadow-soft)' }}>
        <div className="eyebrow" style={{ textAlign: 'center' }}>JOIN THE MAISON</div>
        <h1 className="serif" style={{ fontSize: '2.3rem', fontWeight: 500, textAlign: 'center', margin: '6px 0 22px' }}>
          Create Account
        </h1>
        {error && <div style={{ background: '#FBEAEA', color: '#7A1626', padding: '10px 14px', fontSize: '0.82rem', marginBottom: 16 }}>{error}</div>}
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Full Name</label>
            <input className="form-input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
          </div>
          <div className="form-group">
            <label>Email Address</label>
            <input type="email" className="form-input" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required />
          </div>
          <div className="form-group">
            <label>Phone Number</label>
            <input type="tel" className="form-input" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="+91 98765 43210" />
          </div>
          <div className="form-group">
            <label>Password (min. 6 characters)</label>
            <input type="password" className="form-input" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} minLength={6} required />
          </div>
          <button type="submit" className="btn-primary" style={{ width: '100%', marginTop: 8 }} disabled={loading}>
            {loading ? 'Creating Account...' : 'Create Account'}
          </button>
        </form>
        <p style={{ textAlign: 'center', fontSize: '0.84rem', color: 'var(--brown-muted)', marginTop: 20 }}>
          Already have an account?{' '}
          <Link to="/login" style={{ color: 'var(--burgundy)', fontWeight: 600 }}>Sign In</Link>
        </p>
      </div>
    </div>
  );
}

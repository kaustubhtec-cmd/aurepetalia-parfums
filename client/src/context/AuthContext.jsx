import React, { createContext, useContext, useEffect, useState } from 'react';
import { apiFetch } from '../utils/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiFetch('/api/auth/me')
      .then((data) => setUser(data.user))
      .catch(() => setUser(null))
      .finally(() => setLoading(false));
  }, []);

  async function requestOtp(email, purpose = 'register') {
    return apiFetch('/api/auth/request-otp', {
      method: 'POST',
      body: JSON.stringify({ email, purpose })
    });
  }

  async function login(email, password, otp = '') {
    const data = await apiFetch('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password, otp })
    });
    if (data.otpRequired) return data;
    if (data.token) localStorage.setItem('aure_token', data.token);
    setUser(data.user);
    return data;
  }

  async function register(payload) {
    const data = await apiFetch('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload)
    });
    if (data.token) localStorage.setItem('aure_token', data.token);
    setUser(data.user);
    return data.user;
  }

  async function adminLogin(email, password) {
    const data = await apiFetch('/api/auth/admin/login', {
      method: 'POST',
      body: JSON.stringify({ email, password })
    });
    if (data.token) localStorage.setItem('aure_token', data.token);
    setUser(data.user);
    return data.user;
  }

  async function googleLogin(credential) {
    const data = await apiFetch('/api/auth/google', {
      method: 'POST',
      body: JSON.stringify({ credential })
    });
    if (data.token) localStorage.setItem('aure_token', data.token);
    setUser(data.user);
    return data.user;
  }

  async function adminSetup(email, password, name) {
    const data = await apiFetch('/api/auth/admin/setup', {
      method: 'POST',
      body: JSON.stringify({ email, password, name })
    });
    if (data.token) localStorage.setItem('aure_token', data.token);
    setUser(data.user);
    return data.user;
  }

  async function logout() {
    await apiFetch('/api/auth/logout', { method: 'POST' }).catch(() => {});
    localStorage.removeItem('aure_token');
    setUser(null);
  }

  async function updateProfile(payload) {
    const data = await apiFetch('/api/auth/profile', {
      method: 'PUT',
      body: JSON.stringify(payload)
    });
    setUser(data.user);
    return data.user;
  }

  return (
    <AuthContext.Provider
      value={{ user, loading, requestOtp, login, register, googleLogin, adminLogin, adminSetup, logout, updateProfile }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}

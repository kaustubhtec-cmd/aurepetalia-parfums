import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { LogOut, Package, User as UserIcon } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useStore } from '../context/StoreContext';
import { apiFetch, formatINR } from '../utils/api';

export default function AccountPage() {
  const { user, loading, logout, updateProfile } = useAuth();
  const { notify } = useStore();
  const navigate = useNavigate();

  const [orders, setOrders] = useState([]);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState({ line1: '', city: '', state: '', pincode: '' });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!loading && !user) {
      navigate('/login');
    } else if (user) {
      setName(user.name || '');
      setPhone(user.phone || '');
      setAddress({
        line1: user.address?.line1 || '',
        city: user.address?.city || '',
        state: user.address?.state || '',
        pincode: user.address?.pincode || ''
      });
      apiFetch('/api/orders/my')
        .then((d) => setOrders(d.orders || []))
        .catch(() => {});
    }
  }, [user, loading, navigate]);

  if (loading || !user) return null;

  async function handleSave(e) {
    e.preventDefault();
    setSaving(true);
    try {
      await updateProfile({ name, phone, address });
      notify('Your profile has been updated.');
    } catch (err) {
      notify(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function handleLogout() {
    await logout();
    notify('Signed out successfully.');
    navigate('/');
  }

  return (
    <div>
      <section className="page-banner">
        <div className="container">
          <div className="eyebrow">AUREPETALIA PRIVÉ</div>
          <h1>Welcome, {user.name}</h1>
          <p>Manage your personal details, shipping preferences, and fragrance order history.</p>
        </div>
      </section>

      <section className="section-pad">
        <div className="container" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: 36, alignItems: 'start' }}>
          {/* Profile Form */}
          <form onSubmit={handleSave} style={{ background: 'var(--white)', border: '1px solid var(--border-soft)', padding: 30 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
              <h2 className="serif" style={{ fontSize: '1.75rem', fontWeight: 500, display: 'flex', alignItems: 'center', gap: 8 }}>
                <UserIcon size={20} color="var(--gold)" /> Account Profile
              </h2>
              <button type="button" className="btn-outline" style={{ padding: '7px 14px', fontSize: '0.66rem' }} onClick={handleLogout}>
                <LogOut size={13} /> Sign Out
              </button>
            </div>

            <div className="form-group">
              <label>Email</label>
              <input className="form-input" value={user.email} disabled style={{ background: 'var(--blush-pale)' }} />
            </div>
            <div className="form-group">
              <label>Full Name</label>
              <input className="form-input" value={name} onChange={(e) => setName(e.target.value)} required />
            </div>
            <div className="form-group">
              <label>Phone</label>
              <input className="form-input" value={phone} onChange={(e) => setPhone(e.target.value)} />
            </div>
            <div className="form-group">
              <label>Default Street Address</label>
              <input className="form-input" value={address.line1} onChange={(e) => setAddress({ ...address, line1: e.target.value })} />
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 10 }}>
              <div className="form-group">
                <label>City</label>
                <input className="form-input" value={address.city} onChange={(e) => setAddress({ ...address, city: e.target.value })} />
              </div>
              <div className="form-group">
                <label>State</label>
                <input className="form-input" value={address.state} onChange={(e) => setAddress({ ...address, state: e.target.value })} />
              </div>
              <div className="form-group">
                <label>PIN</label>
                <input className="form-input" value={address.pincode} onChange={(e) => setAddress({ ...address, pincode: e.target.value })} />
              </div>
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
              <button type="submit" className="btn-primary" disabled={saving}>
                {saving ? 'Saving...' : 'Save Changes'}
              </button>
              <Link to="/register" className="btn-outline">
                Create Another Account (New Gmail)
              </Link>
            </div>
          </form>

          {/* Order History */}
          <div style={{ background: 'var(--white)', border: '1px solid var(--border-soft)', padding: 30 }}>
            <h2 className="serif" style={{ fontSize: '1.75rem', fontWeight: 500, marginBottom: 20, display: 'flex', alignItems: 'center', gap: 8 }}>
              <Package size={20} color="var(--gold)" /> Order History ({orders.length})
            </h2>

            {orders.length === 0 ? (
              <div style={{ padding: '24px 0', color: 'var(--brown-muted)' }}>
                <p style={{ marginBottom: 16 }}>You haven&apos;t placed an order yet.</p>
                <Link to="/shop" className="btn-primary">Discover Fragrances</Link>
              </div>
            ) : (
              <div style={{ display: 'grid', gap: 16 }}>
                {orders.map((o) => (
                  <div key={o.id} style={{ padding: 18, background: 'var(--blush-pale)', border: '1px solid var(--border-soft)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                      <strong style={{ color: 'var(--burgundy)' }}>{o.order_number}</strong>
                      <span style={{ fontSize: '0.72rem', letterSpacing: '0.12em', textTransform: 'uppercase', color: 'var(--gold)', fontWeight: 600 }}>
                        {o.order_status}
                      </span>
                    </div>
                    <div style={{ fontSize: '0.82rem', color: 'var(--brown-muted)', marginBottom: 10 }}>
                      {o.items.map((it) => `${it.product_name} (${it.size_ml}ml × ${it.quantity})`).join(', ')}
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.86rem' }}>
                      <span>{o.payment_method} · {o.payment_status}</span>
                      <strong>{formatINR(o.total)}</strong>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}

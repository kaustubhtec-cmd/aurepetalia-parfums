import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Package, Truck, IndianRupee, LogOut, Search, RefreshCw } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useStore } from '../context/StoreContext';
import { apiFetch, formatINR } from '../utils/api';

const STATUS_OPTIONS = ['CONFIRMED', 'PACKING', 'SHIPPED', 'OUT_FOR_DELIVERY', 'DELIVERED', 'CANCELLED'];

export default function AdminPage() {
  const { user, loading, logout } = useAuth();
  const { notify } = useStore();
  const navigate = useNavigate();

  const [orders, setOrders] = useState([]);
  const [stats, setStats] = useState({ totalOrders: 0, totalRevenue: 0, pendingDeliveries: 0 });
  const [search, setSearch] = useState('');
  const [fetching, setFetching] = useState(true);

  function loadOrders() {
    setFetching(true);
    apiFetch('/api/orders/admin/all')
      .then((d) => {
        setOrders(d.orders || []);
        setStats(d.stats || { totalOrders: 0, totalRevenue: 0, pendingDeliveries: 0 });
      })
      .catch((err) => notify(err.message))
      .finally(() => setFetching(false));
  }

  useEffect(() => {
    if (!loading) {
      if (!user || user.role !== 'admin') {
        navigate('/login');
      } else {
        loadOrders();
      }
    }
  }, [user, loading, navigate]);

  async function handleStatusChange(orderId, nextStatus) {
    try {
      const data = await apiFetch(`/api/orders/admin/${orderId}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ orderStatus: nextStatus })
      });
      setOrders((prev) => prev.map((o) => (o.id === orderId ? data.order : o)));
      notify(`Order updated to ${nextStatus}`);
    } catch (err) {
      notify(err.message);
    }
  }

  async function handleLogout() {
    await logout();
    notify('Admin signed out.');
    navigate('/');
  }

  if (loading || !user || user.role !== 'admin') return null;

  const filtered = orders.filter((o) => {
    if (!search.trim()) return true;
    const term = search.trim().toLowerCase();
    return (
      o.order_number?.toLowerCase().includes(term) ||
      o.customer_name?.toLowerCase().includes(term) ||
      o.customer_email?.toLowerCase().includes(term) ||
      o.customer_phone?.toLowerCase().includes(term)
    );
  });

  return (
    <div>
      <section className="page-banner" style={{ background: 'linear-gradient(135deg, #2B0713 0%, #4A091D 100%)', color: 'var(--ivory)' }}>
        <div className="container" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 16, textAlign: 'left' }}>
          <div>
            <div className="eyebrow" style={{ color: 'var(--gold-light)' }}>ADMINISTRATOR DISPATCH PANEL · {user.email}</div>
            <h1 style={{ color: 'var(--ivory)', margin: '6px 0 4px' }}>Customer Orders &amp; Parcel Management</h1>
            <p style={{ color: 'rgba(255,249,243,0.8)', margin: 0 }}>
              View every customer order, delivery address, and perfume to pack and ship.
            </p>
          </div>
          <div style={{ display: 'flex', gap: 10 }}>
            <button type="button" className="btn-ivory" onClick={loadOrders}>
              <RefreshCw size={14} /> Refresh
            </button>
            <button type="button" className="btn-ghost-light" onClick={handleLogout} style={{ padding: '12px 18px' }}>
              <LogOut size={14} /> Sign Out
            </button>
          </div>
        </div>
      </section>

      <section className="section-pad">
        <div className="container">
          {/* Stats Cards */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 18, marginBottom: 28 }}>
            <div style={{ background: 'var(--white)', border: '1px solid var(--border-soft)', padding: 22 }}>
              <div className="eyebrow" style={{ display: 'flex', alignItems: 'center', gap: 6 }}><Package size={14} /> Total Orders</div>
              <div className="serif" style={{ fontSize: '2.2rem', fontWeight: 600, color: 'var(--burgundy)', marginTop: 6 }}>{stats.totalOrders}</div>
            </div>
            <div style={{ background: 'var(--white)', border: '1px solid var(--border-soft)', padding: 22 }}>
              <div className="eyebrow" style={{ display: 'flex', alignItems: 'center', gap: 6 }}><Truck size={14} /> Pending Parcels</div>
              <div className="serif" style={{ fontSize: '2.2rem', fontWeight: 600, color: 'var(--burgundy)', marginTop: 6 }}>{stats.pendingDeliveries}</div>
            </div>
            <div style={{ background: 'var(--white)', border: '1px solid var(--border-soft)', padding: 22 }}>
              <div className="eyebrow" style={{ display: 'flex', alignItems: 'center', gap: 6 }}><IndianRupee size={14} /> Total Revenue</div>
              <div className="serif" style={{ fontSize: '2.2rem', fontWeight: 600, color: 'var(--burgundy)', marginTop: 6 }}>{formatINR(stats.totalRevenue)}</div>
            </div>
          </div>

          {/* Search */}
          <div style={{ position: 'relative', maxWidth: 420, marginBottom: 24 }}>
            <Search size={15} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--brown-muted)' }} />
            <input
              className="form-input"
              style={{ paddingLeft: 36 }}
              placeholder="Search by order #, customer name, email, or phone..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          {fetching ? (
            <p style={{ color: 'var(--brown-muted)' }}>Loading customer orders...</p>
          ) : filtered.length === 0 ? (
            <div style={{ background: 'var(--white)', border: '1px solid var(--border-soft)', padding: 40, textAlign: 'center' }}>
              <h3 className="serif" style={{ fontSize: '1.7rem', marginBottom: 8 }}>No Orders Found</h3>
              <p style={{ color: 'var(--brown-muted)' }}>New customer orders will appear here automatically with full packing and delivery details.</p>
            </div>
          ) : (
            <div style={{ display: 'grid', gap: 20 }}>
              {filtered.map((o) => (
                <article key={o.id} style={{ background: 'var(--white)', border: '1px solid var(--border-soft)', padding: 24, boxShadow: 'var(--shadow-soft)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12, paddingBottom: 14, borderBottom: '1px solid var(--border-soft)' }}>
                    <div>
                      <strong style={{ fontSize: '1.05rem', color: 'var(--burgundy)' }}>{o.order_number}</strong>
                      <span style={{ marginLeft: 12, fontSize: '0.76rem', color: 'var(--brown-muted)' }}>
                        {o.created_at} · {o.payment_method} ({o.payment_status})
                      </span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <span style={{ fontSize: '0.72rem', letterSpacing: '0.12em', textTransform: 'uppercase', color: 'var(--brown-muted)' }}>Parcel Status:</span>
                      <select
                        className="form-select"
                        style={{ width: 'auto', padding: '7px 12px', fontSize: '0.78rem', fontWeight: 600 }}
                        value={o.order_status}
                        onChange={(e) => handleStatusChange(o.id, e.target.value)}
                      >
                        {STATUS_OPTIONS.map((st) => (
                          <option key={st} value={st}>{st}</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 22, paddingTop: 16 }}>
                    {/* Customer & Delivery Address */}
                    <div style={{ background: 'var(--blush-pale)', padding: 16, border: '1px dashed var(--burgundy)' }}>
                      <div className="eyebrow" style={{ color: 'var(--burgundy)', marginBottom: 6 }}>PARCEL DELIVERY ADDRESS</div>
                      <div style={{ fontWeight: 600, fontSize: '0.96rem' }}>{o.customer_name}</div>
                      <div style={{ fontSize: '0.84rem', marginTop: 4, lineHeight: 1.6 }}>
                        {o.shippingAddress?.line1}<br />
                        {o.shippingAddress?.city}, {o.shippingAddress?.state} — <strong>PIN: {o.shippingAddress?.pincode}</strong><br />
                        <strong>Phone:</strong> {o.customer_phone}<br />
                        <strong>Email:</strong> {o.customer_email}
                      </div>
                      {o.gift_note && (
                        <div style={{ marginTop: 8, fontSize: '0.8rem', fontStyle: 'italic', color: 'var(--burgundy)' }}>
                          Gift Note: &ldquo;{o.gift_note}&rdquo;
                        </div>
                      )}
                    </div>

                    {/* Products to Pack */}
                    <div>
                      <div className="eyebrow" style={{ marginBottom: 8 }}>PERFUMES TO PACK</div>
                      <div style={{ display: 'grid', gap: 10 }}>
                        {(o.items || []).map((it) => (
                          <div key={it.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.88rem', paddingBottom: 8, borderBottom: '1px solid rgba(201,163,106,0.2)' }}>
                            <div>
                              <strong>{it.product_name}</strong>{' '}
                              <span style={{ color: 'var(--brown-muted)' }}>({it.size_ml}ml × {it.quantity})</span>
                            </div>
                            <strong>{formatINR(it.price * it.quantity)}</strong>
                          </div>
                        ))}
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 12, fontSize: '1.05rem', color: 'var(--burgundy)' }}>
                        <strong>Total Amount</strong>
                        <strong>{formatINR(o.total)}</strong>
                      </div>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}

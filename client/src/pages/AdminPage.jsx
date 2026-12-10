import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Package, Truck, IndianRupee, LogOut, Search, RefreshCw, Eye, Users, BarChart3 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useStore } from '../context/StoreContext';
import { apiFetch, formatINR } from '../utils/api';

const STATUS_OPTIONS = ['CONFIRMED', 'PACKING', 'SHIPPED', 'OUT_FOR_DELIVERY', 'DELIVERED', 'CANCELLED'];

export default function AdminPage() {
  const { user, loading, logout } = useAuth();
  const { notify } = useStore();
  const navigate = useNavigate();

  const [orders, setOrders] = useState([]);
  const [topPages, setTopPages] = useState([]);
  const [stats, setStats] = useState({
    totalOrders: 0,
    totalRevenue: 0,
    pendingDeliveries: 0,
    totalVisits: 0,
    uniqueVisitors: 0,
    todayVisits: 0,
    registeredUsers: 0
  });
  const [search, setSearch] = useState('');
  const [fetching, setFetching] = useState(true);

  function loadOrders() {
    setFetching(true);
    apiFetch('/api/orders/admin/all')
      .then((d) => {
        setOrders(d.orders || []);
        setTopPages(d.topPages || []);
        setStats(d.stats || {});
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
            <div className="eyebrow" style={{ color: 'var(--gold-light)' }}>ADMINISTRATOR DISPATCH &amp; ANALYTICS · {user.email}</div>
            <h1 style={{ color: 'var(--ivory)', margin: '6px 0 4px' }}>Live Store Analytics &amp; Customer Orders</h1>
            <p style={{ color: 'rgba(255,249,243,0.8)', margin: 0 }}>
              Actual visitor counts, customer delivery addresses, and perfumes to pack and ship.
            </p>
          </div>
          <div style={{ display: 'flex', gap: 10 }}>
            <button type="button" className="btn-ivory" onClick={loadOrders}>
              <RefreshCw size={14} /> Refresh Data
            </button>
            <button type="button" className="btn-ghost-light" onClick={handleLogout} style={{ padding: '12px 18px' }}>
              <LogOut size={14} /> Sign Out
            </button>
          </div>
        </div>
      </section>

      <section className="section-pad">
        <div className="container">
          {/* Actual Live Visitor & Order Stats */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))', gap: 16, marginBottom: 28 }}>
            <div style={{ background: 'var(--white)', border: '1px solid var(--border-soft)', padding: 20 }}>
              <div className="eyebrow" style={{ display: 'flex', alignItems: 'center', gap: 6 }}><Users size={14} /> Unique Visitors</div>
              <div className="serif" style={{ fontSize: '2.1rem', fontWeight: 600, color: 'var(--burgundy)', marginTop: 6 }}>{stats.uniqueVisitors || 0}</div>
              <div style={{ fontSize: '0.72rem', color: 'var(--brown-muted)' }}>Actual unique people</div>
            </div>
            <div style={{ background: 'var(--white)', border: '1px solid var(--border-soft)', padding: 20 }}>
              <div className="eyebrow" style={{ display: 'flex', alignItems: 'center', gap: 6 }}><Eye size={14} /> Total Page Views</div>
              <div className="serif" style={{ fontSize: '2.1rem', fontWeight: 600, color: 'var(--burgundy)', marginTop: 6 }}>{stats.totalVisits || 0}</div>
              <div style={{ fontSize: '0.72rem', color: 'var(--brown-muted)' }}>Today: {stats.todayVisits || 0} views</div>
            </div>
            <div style={{ background: 'var(--white)', border: '1px solid var(--border-soft)', padding: 20 }}>
              <div className="eyebrow" style={{ display: 'flex', alignItems: 'center', gap: 6 }}><Package size={14} /> Total Orders</div>
              <div className="serif" style={{ fontSize: '2.1rem', fontWeight: 600, color: 'var(--burgundy)', marginTop: 6 }}>{stats.totalOrders || 0}</div>
              <div style={{ fontSize: '0.72rem', color: 'var(--brown-muted)' }}>Pending parcels: {stats.pendingDeliveries || 0}</div>
            </div>
            <div style={{ background: 'var(--white)', border: '1px solid var(--border-soft)', padding: 20 }}>
              <div className="eyebrow" style={{ display: 'flex', alignItems: 'center', gap: 6 }}><IndianRupee size={14} /> Total Revenue</div>
              <div className="serif" style={{ fontSize: '2.1rem', fontWeight: 600, color: 'var(--burgundy)', marginTop: 6 }}>{formatINR(stats.totalRevenue || 0)}</div>
              <div style={{ fontSize: '0.72rem', color: 'var(--brown-muted)' }}>Accounts: {stats.registeredUsers || 0}</div>
            </div>
          </div>

          {/* Top Viewed Pages Breakdown */}
          {topPages.length > 0 && (
            <div style={{ background: 'var(--white)', border: '1px solid var(--border-soft)', padding: 20, marginBottom: 28 }}>
              <div className="eyebrow" style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 12 }}>
                <BarChart3 size={14} /> Most Visited Pages (Live Actual Data)
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
                {topPages.map((p) => (
                  <div key={p.path} style={{ background: 'var(--blush-pale)', border: '1px solid var(--border-soft)', padding: '7px 14px', fontSize: '0.8rem' }}>
                    <strong>{p.path}</strong> — {p.views} views
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Search Orders */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 14, marginBottom: 20 }}>
            <h2 className="serif" style={{ fontSize: '1.9rem', fontWeight: 500 }}>Customer Orders to Dispatch</h2>
            <div style={{ position: 'relative', minWidth: 280, maxWidth: 420, flex: '1 1 280px' }}>
              <Search size={15} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--brown-muted)' }} />
              <input
                className="form-input"
                style={{ paddingLeft: 36 }}
                placeholder="Search by order #, name, email, or phone..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
          </div>

          {fetching ? (
            <p style={{ color: 'var(--brown-muted)' }}>Loading live store data...</p>
          ) : filtered.length === 0 ? (
            <div style={{ background: 'var(--white)', border: '1px solid var(--border-soft)', padding: 40, textAlign: 'center' }}>
              <h3 className="serif" style={{ fontSize: '1.7rem', marginBottom: 8 }}>No Orders Placed Yet</h3>
              <p style={{ color: 'var(--brown-muted)' }}>As soon as a customer places an order, their full address, phone, and perfumes to pack will appear here.</p>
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

import React, { useState } from 'react';
import { Mail, Phone, MapPin, Clock } from 'lucide-react';
import { apiFetch } from '../utils/api';

export default function ContactPage() {
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' });
  const [status, setStatus] = useState({ type: '', text: '' });
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setStatus({ type: '', text: '' });
    setLoading(true);
    try {
      const data = await apiFetch('/api/engage/contact', {
        method: 'POST',
        body: JSON.stringify(form)
      });
      setStatus({ type: 'success', text: data.message });
      setForm({ name: '', email: '', subject: '', message: '' });
    } catch (err) {
      setStatus({ type: 'error', text: err.message });
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      <section className="page-banner">
        <div className="container">
          <div className="eyebrow">FRAGRANCE CONCIERGE</div>
          <h1>Contact Us</h1>
          <p>Allow our fragrance specialists to assist with bespoke recommendations, orders, and luxury gifting.</p>
        </div>
      </section>

      <section className="section-pad">
        <div className="container" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 40 }}>
          <div style={{ display: 'grid', gap: 20, height: 'fit-content' }}>
            {[
              { icon: Mail, title: 'Concierge Email', value: 'kaustubh.tec@gmail.com' },
              { icon: Phone, title: 'Client Care Line', value: '+91 6398957286' },
              { icon: MapPin, title: 'Flagship Atelier', value: 'Kala Ghoda Heritage Precinct, Mumbai, India' },
              { icon: Clock, title: 'Atelier Hours', value: 'Monday – Saturday, 10:00 AM – 7:30 PM IST' }
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.title} style={{ background: 'var(--white)', border: '1px solid var(--border-soft)', padding: 22, display: 'flex', gap: 16, alignItems: 'center' }}>
                  <Icon size={22} color="var(--gold)" />
                  <div>
                    <div style={{ fontSize: '0.72rem', letterSpacing: '0.14em', textTransform: 'uppercase', color: 'var(--gold)', fontWeight: 600 }}>{item.title}</div>
                    <div style={{ fontSize: '0.94rem', color: 'var(--brown)' }}>{item.value}</div>
                  </div>
                </div>
              );
            })}
          </div>

          <form onSubmit={handleSubmit} style={{ background: 'var(--white)', border: '1px solid var(--border-soft)', padding: 34 }}>
            <h2 className="serif" style={{ fontSize: '1.85rem', fontWeight: 500, marginBottom: 18 }}>
              Send a Message
            </h2>
            {status.text && (
              <div
                style={{
                  padding: '12px 14px',
                  marginBottom: 16,
                  fontSize: '0.84rem',
                  background: status.type === 'error' ? '#FBEAEA' : 'var(--blush-pale)',
                  color: status.type === 'error' ? '#7A1626' : 'var(--burgundy)'
                }}
              >
                {status.text}
              </div>
            )}
            <div className="form-group">
              <label>Your Name</label>
              <input className="form-input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
            </div>
            <div className="form-group">
              <label>Email Address</label>
              <input type="email" className="form-input" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required />
            </div>
            <div className="form-group">
              <label>Subject</label>
              <input className="form-input" value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} placeholder="Fragrance consultation, order inquiry, or gifting" required />
            </div>
            <div className="form-group">
              <label>Message</label>
              <textarea className="form-textarea" rows={5} value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} required />
            </div>
            <button type="submit" className="btn-primary" disabled={loading}>
              {loading ? 'Sending...' : 'Send Message'}
            </button>
          </form>
        </div>
      </section>
    </div>
  );
}

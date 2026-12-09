import React, { useState } from 'react';
import { ChevronDown } from 'lucide-react';

const FAQS = [
  {
    q: 'How long do Aurepetalia Parfums fragrances last on the skin?',
    a: 'Our Eau de Parfum creations last 8–10 hours, while our Extrait de Parfum creations (Rose Éternelle and Orchid Noir) offer 10–14 hours of rich, lingering sillage.'
  },
  {
    q: 'Do I receive complimentary shipping and gift wrapping?',
    a: 'Yes. All orders over ₹2,999 enjoy complimentary express shipping across India. Every single order includes a complimentary perfume sample and our signature luxury gift wrapping.'
  },
  {
    q: 'What payment methods are accepted?',
    a: 'We support Razorpay (UPI, Credit & Debit Cards, NetBanking) with server-side cryptographic verification, as well as Cash on Delivery (COD) across India.'
  },
  {
    q: 'What is your returns and exchanges policy?',
    a: 'Unopened fragrances in their original sealed burgundy box may be returned or exchanged within 14 days of delivery. You may test the complimentary sample vial first before opening your full-size bottle.'
  },
  {
    q: 'Are Aurepetalia Parfums cruelty-free?',
    a: 'Absolutely. Every Aurepetalia creation is 100% cruelty-free and crafted with ethically sourced botanical essences.'
  }
];

export function FaqPage() {
  const [openIdx, setOpenIdx] = useState(0);

  return (
    <div>
      <section className="page-banner">
        <div className="container">
          <div className="eyebrow">CUSTOMER CARE</div>
          <h1>Frequently Asked Questions</h1>
          <p>Everything you need to know about our fragrances, shipping, returns, and gifting.</p>
        </div>
      </section>

      <section className="section-pad">
        <div className="container" style={{ maxWidth: 820, display: 'grid', gap: 14 }}>
          {FAQS.map((item, idx) => (
            <div key={item.q} style={{ background: 'var(--white)', border: '1px solid var(--border-soft)' }}>
              <button
                type="button"
                onClick={() => setOpenIdx(openIdx === idx ? -1 : idx)}
                style={{
                  width: '100%',
                  padding: '20px 24px',
                  background: 'none',
                  border: 'none',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  textAlign: 'left',
                  fontFamily: 'var(--font-serif)',
                  fontSize: '1.35rem',
                  color: 'var(--brown)'
                }}
              >
                {item.q}
                <ChevronDown
                  size={18}
                  color="var(--gold)"
                  style={{ transform: openIdx === idx ? 'rotate(180deg)' : 'none', transition: 'transform 0.25s' }}
                />
              </button>
              {openIdx === idx && (
                <div style={{ padding: '0 24px 20px', fontSize: '0.9rem', color: 'var(--brown-muted)', lineHeight: 1.75 }}>
                  {item.a}
                </div>
              )}
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

export function PrivacyPage() {
  return (
    <div>
      <section className="page-banner">
        <div className="container">
          <div className="eyebrow">LEGAL</div>
          <h1>Privacy Policy</h1>
          <p>How Aurepetalia Parfums safeguards your personal information with utmost discretion.</p>
        </div>
      </section>
      <section className="section-pad">
        <div className="container" style={{ maxWidth: 820, display: 'grid', gap: 20, fontSize: '0.92rem', color: 'var(--brown-muted)' }}>
          <p>
            Aurepetalia Parfums respects your privacy and protects the personal information you share with us when creating an account, placing an order, or subscribing to our fragrance community.
          </p>
          <h3 className="serif" style={{ fontSize: '1.5rem', color: 'var(--brown)' }}>Information We Collect</h3>
          <p>
            We collect only the details necessary to fulfill your orders and personalize your experience: your name, email address, phone number, shipping address, and order history. Passwords are encrypted using strong one-way hashing, and payment details are processed directly by Razorpay without ever being stored on our servers.
          </p>
          <h3 className="serif" style={{ fontSize: '1.5rem', color: 'var(--brown)' }}>Data Security & Rights</h3>
          <p>
            We never sell or rent your personal data. You may update your account details anytime in your Account Dashboard or request deletion by contacting concierge@aurepetalia.com.
          </p>
        </div>
      </section>
    </div>
  );
}

export function TermsPage() {
  return (
    <div>
      <section className="page-banner">
        <div className="container">
          <div className="eyebrow">LEGAL</div>
          <h1>Terms & Conditions</h1>
          <p>Terms governing purchases, pricing, delivery, and intellectual property at Aurepetalia Parfums.</p>
        </div>
      </section>
      <section className="section-pad">
        <div className="container" style={{ maxWidth: 820, display: 'grid', gap: 20, fontSize: '0.92rem', color: 'var(--brown-muted)' }}>
          <h3 className="serif" style={{ fontSize: '1.5rem', color: 'var(--brown)' }}>Orders & Pricing</h3>
          <p>
            All prices are displayed in Indian Rupees (₹) inclusive of applicable taxes. Promotional codes such as FIRST20 are subject to minimum order terms and cannot be combined unless stated otherwise.
          </p>
          <h3 className="serif" style={{ fontSize: '1.5rem', color: 'var(--brown)' }}>Shipping & Returns</h3>
          <p>
            Orders over ₹2,999 receive complimentary shipping across India. Unopened items in original sealed packaging may be returned within 14 days of delivery.
          </p>
          <h3 className="serif" style={{ fontSize: '1.5rem', color: 'var(--brown)' }}>Brand & Intellectual Property</h3>
          <p>
            All Aurepetalia Parfums trademarks, bottle designs, olfactory descriptions, and photography are the exclusive property of Aurepetalia Parfums.
          </p>
        </div>
      </section>
    </div>
  );
}

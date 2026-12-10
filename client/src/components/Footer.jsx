import React from 'react';
import { Link } from 'react-router-dom';
import { Truck, RotateCcw, ShieldCheck, Instagram, Youtube, Phone } from 'lucide-react';
import Logo from './Logo';

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-grid">
          <div>
            <div style={{ display: 'flex', justifyContent: 'flex-start', marginBottom: 14 }}>
              <Logo light compact />
            </div>
            <p className="italic-promo" style={{ fontSize: '1.05rem', color: 'var(--gold-light)', marginBottom: 8 }}>
              Where Flowers Become Forever.
            </p>
            <p style={{ fontSize: '0.78rem', color: 'rgba(255,249,243,0.7)', lineHeight: 1.6 }}>
              Haute botanical perfumery crafted with rare blossoms, ethical ingredients, and timeless artistry.
            </p>
            <div className="footer-socials" aria-label="Social media">
              <a href="https://instagram.com" target="_blank" rel="noreferrer" aria-label="Instagram">
                <Instagram size={16} />
              </a>
              <a href="https://youtube.com" target="_blank" rel="noreferrer" aria-label="YouTube">
                <Youtube size={16} />
              </a>
            </div>
            <a
              href="tel:+916398957286"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 8,
                marginTop: 14,
                fontSize: '0.84rem',
                color: 'var(--gold-light)',
                letterSpacing: '0.06em'
              }}
            >
              <Phone size={15} /> +91 6398957286
            </a>
          </div>

          <div className="footer-col">
            <h4>Shop</h4>
            <ul>
              <li><Link to="/shop">All Fragrances</Link></li>
              <li><Link to="/women">For Her (Women)</Link></li>
              <li><Link to="/men">For Him (Men)</Link></li>
              <li><Link to="/bestsellers">Bestsellers</Link></li>
              <li><Link to="/new-arrivals">New Arrivals</Link></li>
              <li><Link to="/shop?giftSet=true">Gift Sets</Link></li>
            </ul>
          </div>

          <div className="footer-col">
            <h4>Collections</h4>
            <ul>
              <li><Link to="/collections/floral-romance">Floral Romance</Link></li>
              <li><Link to="/collections/blooming-elegance">Blooming Elegance</Link></li>
              <li><Link to="/collections/fresh-petals">Fresh Petals</Link></li>
              <li><Link to="/collections/exclusive-blossom">Exclusive Blossom</Link></li>
            </ul>
          </div>

          <div className="footer-col">
            <h4>Customer Care</h4>
            <ul>
              <li><Link to="/track-order">Shipping & Delivery</Link></li>
              <li><Link to="/faqs">Returns & Exchanges</Link></li>
              <li><Link to="/faqs">FAQs</Link></li>
              <li><Link to="/contact">Contact Us</Link></li>
            </ul>
          </div>

          <div className="footer-col">
            <h4>About</h4>
            <ul>
              <li><Link to="/story">Our Story</Link></li>
              <li><Link to="/story#ingredients">Ingredients</Link></li>
              <li><Link to="/story#craftsmanship">Craftsmanship</Link></li>
              <li><Link to="/story#sustainability">Sustainability</Link></li>
            </ul>
          </div>

          <div className="footer-trust">
            <div className="footer-trust-item">
              <Truck size={18} strokeWidth={1.5} />
              <div>
                <strong>Complimentary Shipping</strong>
                <span>On all orders over ₹2,999</span>
              </div>
            </div>
            <div className="footer-trust-item">
              <RotateCcw size={18} strokeWidth={1.5} />
              <div>
                <strong>Easy Returns</strong>
                <span>14-day unopened returns</span>
              </div>
            </div>
            <div className="footer-trust-item">
              <ShieldCheck size={18} strokeWidth={1.5} />
              <div>
                <strong>Secure Payments</strong>
                <span>Razorpay verified & COD</span>
              </div>
            </div>
          </div>
        </div>

        <div className="footer-bottom">
          <div>© {new Date().getFullYear()} Aurepetalia Parfums. All rights reserved.</div>
          <div className="footer-bottom-links">
            <Link to="/privacy-policy">Privacy Policy</Link>
            <Link to="/terms">Terms & Conditions</Link>
            <Link to="/track-order">Order Tracking</Link>
            <Link to="/admin">Admin Login</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}

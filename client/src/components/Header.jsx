import React, { useEffect, useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { Search, Heart, ShoppingBag, User, Menu, X, ChevronDown } from 'lucide-react';
import Logo from './Logo';
import { useAuth } from '../context/AuthContext';
import { useStore } from '../context/StoreContext';

export default function Header() {
  const { user } = useAuth();
  const { cartCount, wishlist, setSearchOpen } = useStore();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 18);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <>
      <div className="announcement-bar">
        COMPLIMENTARY SHIPPING ON ORDERS OVER ₹2,999 <span>|</span> FREE PERFUME SAMPLE <span>|</span> LUXURY GIFT WRAPPING
      </div>

      <header className={`site-header ${scrolled ? 'scrolled' : ''}`}>
        <div className="container nav-inner">
          <div style={{ display: 'flex', alignItems: 'center', gap: 22 }}>
            <button
              className="mobile-menu-btn"
              onClick={() => setMobileOpen(true)}
              aria-label="Open menu"
            >
              <Menu size={22} />
            </button>

            <Logo compact />

            <nav className="nav-left" aria-label="Primary shop navigation">
              <div className="nav-dropdown-wrap">
                <NavLink to="/shop" className="nav-link" style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                  Shop <ChevronDown size={13} />
                </NavLink>
                <div className="nav-dropdown">
                  <Link to="/shop">All Fragrances</Link>
                  <Link to="/women">For Her (Women)</Link>
                  <Link to="/men">For Him (Men)</Link>
                  <Link to="/bestsellers">Bestsellers</Link>
                  <Link to="/new-arrivals">New Arrivals</Link>
                  <Link to="/shop?giftSet=true">Gift Sets</Link>
                </div>
              </div>
              <div className="nav-dropdown-wrap">
                <NavLink to="/collections" className="nav-link">
                  Collections
                </NavLink>
                <div className="nav-dropdown">
                  <Link to="/collections/floral-romance">Floral Romance</Link>
                  <Link to="/collections/blooming-elegance">Blooming Elegance</Link>
                  <Link to="/collections/fresh-petals">Fresh Petals</Link>
                  <Link to="/collections/exclusive-blossom">Exclusive Blossom</Link>
                </div>
              </div>
              <NavLink to="/bestsellers" className="nav-link">
                Bestsellers
              </NavLink>
            </nav>
          </div>

          <div style={{ justifySelf: 'center' }}>
            <Logo variant="wordmark" />
          </div>

          <div className="nav-right">
            <NavLink to="/story" className="nav-link">
              About
            </NavLink>
            <NavLink to="/journal" className="nav-link">
              Journal
            </NavLink>
            <NavLink to="/contact" className="nav-link">
              Contact
            </NavLink>

            <div className="nav-icons">
              <Link
                to={user ? (user.role === 'admin' ? '/admin' : '/account') : '/login'}
                className="icon-btn"
                title={user ? `Account (${user.name})` : 'Sign In'}
                aria-label="Account"
              >
                <User size={19} strokeWidth={1.6} />
              </Link>
              <button
                className="icon-btn"
                onClick={() => setSearchOpen(true)}
                title="Search fragrances"
                aria-label="Search"
              >
                <Search size={19} strokeWidth={1.6} />
              </button>
              <Link to="/wishlist" className="icon-btn" title="Wishlist" aria-label="Wishlist">
                <Heart size={19} strokeWidth={1.6} />
                {wishlist.length > 0 && <span className="icon-badge">{wishlist.length}</span>}
              </Link>
              <Link to="/cart" className="icon-btn" title="Shopping Bag" aria-label="Shopping Bag">
                <ShoppingBag size={19} strokeWidth={1.6} />
                {cartCount > 0 && <span className="icon-badge">{cartCount}</span>}
              </Link>
            </div>
          </div>
        </div>
      </header>

      {mobileOpen && (
        <div className="mobile-drawer" role="dialog" aria-label="Mobile menu">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingBottom: 12, borderBottom: '1px solid var(--border-soft)' }}>
            <Logo compact />
            <button className="icon-btn" onClick={() => setMobileOpen(false)} aria-label="Close menu">
              <X size={24} />
            </button>
          </div>
          {[
            ['Home', '/'],
            ['Shop All', '/shop'],
            ['For Her (Women)', '/women'],
            ['For Him (Men)', '/men'],
            ['Collections', '/collections'],
            ['Bestsellers', '/bestsellers'],
            ['New Arrivals', '/new-arrivals'],
            ['Our Story', '/story'],
            ['Journal', '/journal'],
            ['Contact Us', '/contact'],
            ['Track Order', '/track-order'],
            ['Wishlist', '/wishlist'],
            ['Shopping Bag', '/cart'],
            [user ? 'My Account' : 'Sign In / Register', user ? '/account' : '/login']
          ].map(([label, to]) => (
            <Link
              key={to}
              to={to}
              onClick={() => setMobileOpen(false)}
              style={{
                fontSize: '0.9rem',
                letterSpacing: '0.16em',
                textTransform: 'uppercase',
                padding: '10px 0',
                borderBottom: '1px solid rgba(201,163,106,0.16)',
                color: 'var(--brown)'
              }}
            >
              {label}
            </Link>
          ))}
        </div>
      )}
    </>
  );
}

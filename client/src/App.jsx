import React, { useEffect } from 'react';
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { StoreProvider } from './context/StoreContext';
import Header from './components/Header';
import Footer from './components/Footer';
import QuickViewModal from './components/QuickViewModal';
import SearchModal from './components/SearchModal';
import Preloader from './components/Preloader';

import HomePage from './pages/HomePage';
import ShopPage from './pages/ShopPage';
import CollectionsPage from './pages/CollectionsPage';
import ProductDetailPage from './pages/ProductDetailPage';
import StoryPage from './pages/StoryPage';
import ContactPage from './pages/ContactPage';
import JournalPage from './pages/JournalPage';
import WishlistPage from './pages/WishlistPage';
import CartPage from './pages/CartPage';
import CheckoutPage from './pages/CheckoutPage';
import { LoginPage, RegisterPage, VerifyOtpPage } from './pages/AuthPages';
import AccountPage from './pages/AccountPage';
import AdminPage from './pages/AdminPage';
import OrderTrackingPage from './pages/OrderTrackingPage';
import { FaqPage, PrivacyPage, TermsPage } from './pages/LegalAndFaqPages';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
    if (pathname.startsWith('/admin')) return;
    let vid = localStorage.getItem('aure_visitor_id');
    if (!vid) {
      vid = 'v_' + Math.random().toString(36).slice(2) + Date.now().toString(36);
      localStorage.setItem('aure_visitor_id', vid);
    }
    fetch('/api/engage/visit', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ visitorId: vid, path: pathname, referrer: document.referrer || '' })
    }).catch(() => {});
  }, [pathname]);
  return null;
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <StoreProvider>
          <Preloader />
          <ScrollToTop />
          <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
            <Header />
            <main style={{ flex: 1 }}>
              <Routes>
                <Route path="/" element={<HomePage />} />
                <Route path="/shop" element={<ShopPage mode="all" />} />
                <Route path="/women" element={<ShopPage mode="women" />} />
                <Route path="/men" element={<ShopPage mode="men" />} />
                <Route path="/bestsellers" element={<ShopPage mode="bestsellers" />} />
                <Route path="/new-arrivals" element={<ShopPage mode="new-arrivals" />} />
                <Route path="/collections" element={<CollectionsPage />} />
                <Route path="/collections/:slug" element={<ShopPage mode="all" />} />
                <Route path="/product/:slug" element={<ProductDetailPage />} />
                <Route path="/story" element={<StoryPage />} />
                <Route path="/contact" element={<ContactPage />} />
                <Route path="/journal" element={<JournalPage />} />
                <Route path="/wishlist" element={<WishlistPage />} />
                <Route path="/cart" element={<CartPage />} />
                <Route path="/checkout" element={<CheckoutPage />} />
                <Route path="/login" element={<LoginPage />} />
                <Route path="/verify-otp" element={<VerifyOtpPage />} />
                <Route path="/register" element={<RegisterPage />} />
                <Route path="/account" element={<AccountPage />} />
                <Route path="/admin" element={<AdminPage />} />
                <Route path="/track-order" element={<OrderTrackingPage />} />
                <Route path="/privacy-policy" element={<PrivacyPage />} />
                <Route path="/terms" element={<TermsPage />} />
                <Route path="/faqs" element={<FaqPage />} />
              </Routes>
            </main>
            <Footer />
            <QuickViewModal />
            <SearchModal />
          </div>
        </StoreProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}

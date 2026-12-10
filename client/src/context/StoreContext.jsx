import React, { createContext, useContext, useEffect, useState } from 'react';
import { apiFetch } from '../utils/api';
import { useAuth } from './AuthContext';

const StoreContext = createContext(null);

const GUEST_CART_KEY = 'aure_guest_cart';
const GUEST_WISH_KEY = 'aure_guest_wishlist';

export function StoreProvider({ children }) {
  const { user } = useAuth();
  const [cart, setCart] = useState([]);
  const [wishlist, setWishlist] = useState([]);
  const [quickViewProduct, setQuickViewProduct] = useState(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [toasts, setToasts] = useState([]);

  function notify(message) {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { id, message }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3400);
  }

  useEffect(() => {
    if (user) {
      Promise.all([
        apiFetch('/api/cart').then((d) => d.items || []),
        apiFetch('/api/wishlist').then((d) => d.items || [])
      ])
        .then(([serverCart, serverWish]) => {
          setCart(serverCart);
          setWishlist(serverWish);
        })
        .catch(() => {});
    } else {
      try {
        setCart(JSON.parse(localStorage.getItem(GUEST_CART_KEY) || '[]'));
        setWishlist(JSON.parse(localStorage.getItem(GUEST_WISH_KEY) || '[]'));
      } catch {
        setCart([]);
        setWishlist([]);
      }
    }
  }, [user]);

  function saveGuestCart(items) {
    setCart(items);
    localStorage.setItem(GUEST_CART_KEY, JSON.stringify(items));
  }

  function saveGuestWishlist(items) {
    setWishlist(items);
    localStorage.setItem(GUEST_WISH_KEY, JSON.stringify(items));
  }

  async function addToCart(product, sizeMl = 50, quantity = 1) {
    const sizes = product.sizes || [];
    const matched = sizes.find((s) => s.ml === sizeMl);
    const unitPrice = matched ? matched.price : product.price;

    let synced = false;
    if (user) {
      try {
        const data = await apiFetch('/api/cart', {
          method: 'POST',
          body: JSON.stringify({ productId: product.id, sizeMl, quantity })
        });
        setCart(data.items);
        synced = true;
      } catch {
        // Gracefully fall back to local cart if serverless session reset
      }
    }
    if (!synced) {
      const next = [...cart];
      const idx = next.findIndex((i) => i.productId === product.id && i.sizeMl === sizeMl);
      if (idx >= 0) {
        next[idx] = { ...next[idx], quantity: Math.min(20, next[idx].quantity + quantity) };
      } else {
        next.unshift({
          id: `${product.id}-${sizeMl}`,
          productId: product.id,
          slug: product.slug,
          name: product.name,
          concentration: product.concentration,
          sizeMl,
          price: unitPrice,
          quantity,
          imageUrl: product.image_url || product.imageUrl,
          bottleColor: product.bottle_color || product.bottleColor
        });
      }
      saveGuestCart(next);
    }
    notify(`${product.name} (${sizeMl}ml) added to your bag`);
  }

  async function updateCartQuantity(itemId, quantity) {
    let synced = false;
    if (user) {
      try {
        const data = await apiFetch(`/api/cart/${itemId}`, {
          method: 'PUT',
          body: JSON.stringify({ quantity })
        });
        setCart(data.items);
        synced = true;
      } catch {}
    }
    if (!synced) {
      const next =
        quantity < 1
          ? cart.filter((i) => i.id !== itemId)
          : cart.map((i) => (i.id === itemId ? { ...i, quantity: Math.min(20, quantity) } : i));
      saveGuestCart(next);
    }
  }

  async function removeFromCart(itemId) {
    let synced = false;
    if (user) {
      try {
        const data = await apiFetch(`/api/cart/${itemId}`, { method: 'DELETE' });
        setCart(data.items);
        synced = true;
      } catch {}
    }
    if (!synced) {
      saveGuestCart(cart.filter((i) => i.id !== itemId));
    }
    notify('Item removed from your shopping bag');
  }

  async function clearCart() {
    if (user) {
      await apiFetch('/api/cart', { method: 'DELETE' }).catch(() => {});
      setCart([]);
    } else {
      saveGuestCart([]);
    }
  }

  function isInWishlist(productId) {
    return wishlist.some((p) => p.id === productId);
  }

  async function toggleWishlist(product) {
    let synced = false;
    if (user) {
      try {
        const data = await apiFetch('/api/wishlist/toggle', {
          method: 'POST',
          body: JSON.stringify({ productId: product.id })
        });
        setWishlist(data.items);
        notify(data.wished ? `${product.name} saved to your wishlist` : `${product.name} removed from wishlist`);
        synced = true;
      } catch {}
    }
    if (!synced) {
      const exists = wishlist.some((p) => p.id === product.id);
      const next = exists ? wishlist.filter((p) => p.id !== product.id) : [product, ...wishlist];
      saveGuestWishlist(next);
      notify(!exists ? `${product.name} saved to your wishlist` : `${product.name} removed from wishlist`);
    }
  }

  const cartCount = cart.reduce((sum, i) => sum + i.quantity, 0);
  const cartSubtotal = cart.reduce((sum, i) => sum + i.price * i.quantity, 0);

  return (
    <StoreContext.Provider
      value={{
        cart,
        wishlist,
        cartCount,
        cartSubtotal,
        addToCart,
        updateCartQuantity,
        removeFromCart,
        clearCart,
        toggleWishlist,
        isInWishlist,
        quickViewProduct,
        setQuickViewProduct,
        searchOpen,
        setSearchOpen,
        notify
      }}
    >
      {children}
      <div className="toast-stack" aria-live="polite">
        {toasts.map((t) => (
          <div key={t.id} className="toast-item">
            {t.message}
          </div>
        ))}
      </div>
    </StoreContext.Provider>
  );
}

export function useStore() {
  return useContext(StoreContext);
}

# AUREPETALIA PARFUMS — Luxury Perfume E-Commerce Platform

**Where Flowers Become Forever.**

A complete, full-stack luxury perfume e-commerce website featuring:
- **Scroll-Driven Winter Edition Mountain Reveal** (`GLACIER BLANC` — Unisex Extrait de Parfum)
- **Cinematic Hero Video** & **Official Campaign Film** section
- **For Her (Women)** & **For Him (Men)** dedicated themed sections with 20 curated fragrances
- **Complete E-Commerce Functionality**: Search, filter, sort, Quick View, Wishlist, Shopping Cart, Coupon Codes (`FIRST20`, `AURE10`, `BLOOM500`), JWT Authentication, Customer Account Dashboard, Order History, and Order Tracking
- **Payments**: Razorpay integration with server-side HMAC-SHA256 verification + Cash on Delivery (COD)
- **Automated Order Emails**: Full customer order & shipping details dispatched to `kaustubh.tec@gmail.com`

## Tech Stack
- **Frontend**: React 19, React Router, Framer Motion, Lucide Icons, Webpack 5 + Babel
- **Backend**: Node.js, Express, built-in `node:sqlite`, `bcryptjs`, `jsonwebtoken`, `razorpay`, `nodemailer`

## Local Setup
```bash
# 1. Install dependencies
cd server && npm install
cd ../client && npm install

# 2. Configure environment variables
cp server/.env.example server/.env

# 3. Build frontend & start full-stack server (http://localhost:5000)
cd client && npm run build
cd ../server && node src/index.js
```

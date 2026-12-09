# Apparel Artisan — Handcrafted Fashion E-Commerce Application

An elegant full-stack e-commerce web application specializing in artisanal Indian textiles, kurtis, sarees, organic cottons, and handcrafted apparel.

---

## 🚀 Quick Start Guide

### 1. Start the Backend Server
```bash
cd server
npm start
```
* Backend runs at: `http://localhost:5000`
* Connected to local MongoDB database (`apparel_artisan`)

### 2. Start the Frontend Client
```bash
cd client
npm run dev
```
* Frontend runs at: `http://localhost:5173`

---

## 👥 Demo Accounts

| Role | Email | Password |
|---|---|---|
| **Customer** | `demo@apparelartisan.com` | `password123` |
| **Admin** | `admin@apparelartisan.com` | `password123` |

*(You can also register a new account anytime from the Register page)*

---

## ✨ Features & Fixes Applied

### 🛒 Client (Frontend)
- **Modern Artisan Brand Design**: Clean, responsive layout with warm terracotta and artisan earth tones.
- **Dynamic Catalog**: Real-time category filtering (All, Women, Men, Accessories), live keyword search, and price sorting.
- **Product Details**: High-resolution image displays, stock availability badges, quantity controls, and artisan assurances.
- **Shopping Bag / Cart**: Add items, increase/decrease quantities, remove items, live total calculation with free shipping tier.
- **Checkout & Order Placement**: Customizable delivery address and payment method selection.
- **Order History**: Itemized past order tracking with status badges (Pending, Shipped, Delivered).
- **Authentication State**: Global `AuthContext` and `CartContext` keeping user and cart badge synced across all pages.

### ⚙️ Server (Backend)
- **API Endpoints**:
  - `POST /api/auth/register` & `POST /api/auth/login`
  - `GET /api/auth/me` (Token verification & user profile)
  - `GET /api/products` (Supports `?category=...` and `?search=...`)
  - `GET /api/products/categories`
  - `GET /api/products/:id`
  - `GET /api/cart`, `POST /api/cart/add`, `PUT /api/cart/update/:productId`, `DELETE /api/cart/remove/:productId`, `DELETE /api/cart/clear`
  - `POST /api/orders`, `GET /api/orders`, `GET /api/orders/:id`
- **Normalized File Naming**: Fixed cross-platform model and route naming (`Product.js`, `Cart.js`, `Order.js`, `cartRoutes.js`).
- **Resilient Config**: Automatic `.env` loading and MongoDB connection fallback.
- **Database Seeder**: Pre-loaded catalog with handcrafted apparel products and verified users.

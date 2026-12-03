# ShopLite — MERN E-Commerce Platform

ShopLite is a modular full-stack e-commerce application built with the MERN stack, featuring role-based access control (`user`, `sales`, `admin`), Cloudinary image uploads, and Razorpay test-mode checkout.

## Live URLs
- **Frontend (Vercel):** `https://your-shoplite-frontend.vercel.app`
- **Backend (Render):** `https://your-shoplite-backend.onrender.com`

## Tech Stack
- **Frontend:** React (Vite), Tailwind CSS, React Router, Axios, Lucide Icons (deployable on Vercel)
- **Backend:** Node.js, Express.js, Mongoose (deployable on Render)
- **Database:** MongoDB
- **Media Storage:** Cloudinary + Multer
- **Payments:** Razorpay SDK (Test Mode)
- **Authentication:** JWT (`jsonwebtoken`) + `bcryptjs`

## Local Setup Instructions

### 1. Clone the repository
```bash
git clone <your-repo-url>
cd ShopLite
```

### 2. Backend Setup
```bash
cd backend
npm install
cp .env.example .env
```
Fill in your MongoDB URI, JWT secret, Cloudinary credentials, and Razorpay test keys in `backend/.env`.

Seed the database with 3 test users and 6 sample products:
```bash
npm run seed
```

Start the backend server:
```bash
npm run dev
```

### 3. Frontend Setup
```bash
cd frontend
npm install
cp .env.example .env
```
Update `frontend/.env` with your backend API URL and Razorpay Key ID, then start the dev server:
```bash
npm run dev
```

## Environment Variables

### Backend (`backend/.env.example`)
| Variable | Description |
| --- | --- |
| `PORT` | Server port (default `5000`) |
| `MONGO_URI` | MongoDB connection string |
| `JWT_SECRET` | Secret key for signing JWT tokens |
| `CLOUDINARY_CLOUD_NAME` | Cloudinary cloud name |
| `CLOUDINARY_API_KEY` | Cloudinary API key |
| `CLOUDINARY_API_SECRET` | Cloudinary API secret |
| `RAZORPAY_KEY_ID` | Razorpay test key ID |
| `RAZORPAY_KEY_SECRET` | Razorpay test key secret |

### Frontend (`frontend/.env.example`)
| Variable | Description |
| --- | --- |
| `VITE_API_URL` | Backend base URL (e.g., `http://localhost:5000/api`) |
| `VITE_RAZORPAY_KEY_ID` | Razorpay public test key ID |

## Test Login Credentials

| Role | Email | Password |
| --- | --- | --- |
| Admin | `admin@example.com` | `Password@123` |
| Sales Person | `sales@example.com` | `Password@123` |
| User | `user@example.com` | `Password@123` |

## Screenshots

1. **Home & Product Filters:** `![Home Page](./screenshots/home.png)`
2. **Cart & Razorpay Checkout:** `![Cart Checkout](./screenshots/cart.png)`
3. **Admin / Seller Dashboard:** `![Dashboard](./screenshots/dashboard.png)`

## Feature Completion Summary

| Feature | Status | Details |
| --- | --- | --- |
| Auth (Register & Login) | Completed | JWT + bcryptjs password hashing, persistent session |
| RBAC (`user`, `sales`, `admin`) | Completed | `protect` and `authorizeRoles` middleware + protected frontend routes |
| Product CRUD + Cloudinary | Completed | Multer memory upload streamed to Cloudinary `secure_url`, seller ownership checks |
| Wishlist | Completed | Toggle wishlist items, move-to-cart, remove |
| Cart | Completed | Add, increment/decrement quantity, remove, live navbar badge |
| Razorpay Checkout | Completed | Backend order creation (`INR`), HMAC SHA256 signature verification, order creation |
| Role Dashboards | Completed | User My Orders, Seller Dashboard (own products & orders), Admin Dashboard (stats, products, orders, user roles) |

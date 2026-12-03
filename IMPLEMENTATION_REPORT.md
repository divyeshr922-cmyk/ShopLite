# ShopLite Implementation Report

## 1. Summary of Completed Features

- **Database & Models (`backend/models/`):**
  - `User.js`: Stores `name`, unique lowercase `email`, `bcryptjs`-hashed `password` (via Mongoose `pre('save')` hook), and `role` (`admin`, `sales`, `user`).
  - `Product.js`: Stores `title`, `description`, `price`, `category`, `imageUrl`, `stock`, and `seller` (`ObjectId` ref to `User`).
  - `Cart.js` & `Wishlist.js`: Per-user documents referencing `Product` items.
  - `Order.js`: Captures snapshot of purchased `items` (including `title`, `price`, `quantity`, `seller`), `totalAmount`, `razorpayOrderId`, `razorpayPaymentId`, `paymentStatus`, and `orderStatus` (`Processing`, `Shipped`, `Delivered`).

- **Authentication & RBAC (`backend/middleware/auth.js`, `backend/routes/authRoutes.js`):**
  - `POST /api/auth/register` and `POST /api/auth/login` return a signed 7-day JWT and user metadata (`id`, `name`, `email`, `role`).
  - `protect` verifies the Bearer token and attaches `req.user` (without password).
  - `authorizeRoles(...roles)` restricts route access and returns `403 Forbidden` for unauthorized roles.

- **Product CRUD & Cloudinary (`backend/routes/productRoutes.js`, `backend/middleware/upload.js`):**
  - `GET /api/products` supports `search` (case-insensitive title regex), `category`, `minPrice`, and `maxPrice` query parameters.
  - `POST /api/products` and `PUT /api/products/:id` use Multer (`memoryStorage`) to accept `multipart/form-data`, stream image buffers to Cloudinary, and store `result.secure_url` in `imageUrl`.
  - `PUT` and `DELETE` enforce backend ownership checks so `sales` users can only modify their own products while `admin` can manage any product.

- **Cart, Wishlist, & Razorpay Orders (`cartRoutes.js`, `wishlistRoutes.js`, `orderRoutes.js`):**
  - Cart endpoints handle adding, quantity updates, and item removal.
  - Wishlist uses `/api/wishlist/toggle` for single-action add/remove.
  - `POST /api/orders/create-razorpay-order` computes the cart total server-side and creates a Razorpay order in `INR` (`amount * 100`).
  - `POST /api/orders/verify-payment` validates the HMAC SHA256 signature using `crypto`, creates the `Order`, and clears the user's cart.
  - Role-specific order endpoints: `/my-orders`, `/seller-orders` (orders containing at least one item owned by the seller), and `/all` (with `totalOrders`, `totalRevenue`, `totalUsers`, `totalProducts` stats).

- **Frontend (`frontend/src/`):**
  - Built with React (Vite), Tailwind CSS, React Router, and Axios.
  - Shared `AuthContext` and `ShopContext` keep user sessions, cart count badge, and wishlist state synchronized.
  - Minimal UI with `HomePage`, `LoginPage`, `RegisterPage`, `WishlistPage`, `CartPage`, `MyOrdersPage`, `SellerDashboardPage`, and `AdminDashboardPage`.

## 2. Challenges & Solutions

1. **Razorpay HMAC Signature Verification:**
   - *Challenge:* Ensuring payment confirmation cannot be spoofed from the client.
   - *Solution:* Generated the expected HMAC SHA256 hex digest on the backend from `${razorpay_order_id}|${razorpay_payment_id}` using `process.env.RAZORPAY_KEY_SECRET` and compared it against `razorpay_signature` before creating the `Order` and clearing the cart.

2. **Enforcing Seller Ownership on Backend:**
   - *Challenge:* Preventing a `sales` user from editing or deleting another seller's product via direct API calls.
   - *Solution:* In both `PUT /api/products/:id` and `DELETE /api/products/:id`, checked `req.user.role === 'sales' && product.seller.toString() !== req.user._id.toString()` and returned `403 Forbidden`, while allowing `admin` unrestricted access.

3. **Multipart Image Upload to Cloudinary:**
   - *Challenge:* Uploading images without writing temporary files to disk (important for stateless hosts like Render).
   - *Solution:* Configured Multer with `memoryStorage()` and piped `req.file.buffer` directly into `cloudinary.uploader.upload_stream()`, storing only `result.secure_url` in MongoDB.

## 3. Known Limitations & Future Improvements

- **Stock Decrement:** Currently product `stock` is checked for `0` on the UI, but is not atomically decremented on order verification. Adding atomic stock updates (`$inc`) on payment verification would prevent overselling.
- **Pagination:** `GET /api/products` currently returns all matching products; adding `page` and `limit` query params would improve performance for large catalogs.
- **Product Detail Page:** Adding a dedicated `/product/:id` view would allow displaying full product descriptions and seller details without cluttering the grid cards.

## 4. Test Credentials

| Role | Email | Password |
| --- | --- | --- |
| Admin | `admin@example.com` | `Password@123` |
| Sales Person | `sales@example.com` | `Password@123` |
| User | `user@example.com` | `Password@123` |

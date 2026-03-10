# 🛒 E-Commerce REST API

Node.js + Express + MongoDB + Stripe backend following MVC architecture.

## Tech Stack

- **Runtime**: Node.js
- **Framework**: Express.js
- **Database**: MongoDB (via Mongoose)
- **Auth**: JWT + bcryptjs
- **Payments**: Stripe Checkout
- **Uploads**: Multer
- **Validation**: express-validator

---

## Project Structure

```
ecommerce-api/
├── config/
│   ├── db.js             # MongoDB connection
│   └── stripe.js         # Stripe client
├── controllers/
│   ├── authController.js
│   ├── cartController.js
│   ├── orderController.js
│   ├── paymentController.js
│   └── productController.js
├── middlewares/
│   ├── authMiddleware.js  # JWT protect + restrictTo
│   ├── errorHandler.js    # Global error handler
│   ├── upload.js          # Multer image upload
│   └── validate.js        # express-validator rules
├── models/
│   ├── Cart.js
│   ├── Order.js
│   ├── Product.js
│   └── User.js
├── routes/
│   ├── authRoutes.js
│   ├── cartRoutes.js
│   ├── orderRoutes.js
│   ├── paymentRoutes.js
│   └── productRoutes.js
├── services/
│   ├── authService.js
│   ├── cartService.js
│   ├── orderService.js
│   ├── paymentService.js
│   └── productService.js
├── utils/
│   └── asyncHandler.js
├── .env
├── .env.example
├── .gitignore
├── package.json
└── server.js
```

---

## Setup

```bash
# 1. Install dependencies
npm install

# 2. Copy env file and fill in your values
cp .env.example .env

# 3. Make sure MongoDB is running locally
# or update MONGO_URI in .env to your Atlas connection string

# 4. Start dev server
npm run dev
```

---

## Environment Variables

```env
PORT=5000
NODE_ENV=development
MONGO_URI=mongodb://localhost:27017/ecommerce
JWT_SECRET=your_jwt_secret
JWT_EXPIRES_IN=7d
STRIPE_SECRET_KEY=sk_test_...
STRIPE_WEBHOOK_SECRET=whsec_...
CLIENT_URL=http://localhost:3000
```

---

## API Reference

### Auth

| Method | Endpoint             | Access  | Description        |
|--------|----------------------|---------|--------------------|
| POST   | /api/auth/register   | Public  | Register new user  |
| POST   | /api/auth/login      | Public  | Login user         |
| GET    | /api/auth/me         | Private | Get current user   |

**Register body:**
```json
{
  "username": "john_doe",
  "email": "john@example.com",
  "password": "password123"
}
```

**Login body:**
```json
{
  "email": "john@example.com",
  "password": "password123"
}
```

---

### Products

| Method | Endpoint             | Access      | Description              |
|--------|----------------------|-------------|--------------------------|
| GET    | /api/products        | Public      | Get all (paginated)      |
| GET    | /api/products/:id    | Public      | Get single product       |
| POST   | /api/products        | Admin only  | Create product           |
| PUT    | /api/products/:id    | Admin only  | Update product           |
| DELETE | /api/products/:id    | Admin only  | Delete product           |

**Query params for GET /api/products:**
- `page` (default: 1)
- `limit` (default: 10)
- `category` (filter by category)
- `search` (full-text search)

**Create product body (multipart/form-data):**
```
name, price, description, stock, category, image (file)
```

---

### Cart

| Method | Endpoint                  | Access  | Description         |
|--------|---------------------------|---------|---------------------|
| GET    | /api/cart                 | Private | View cart           |
| POST   | /api/cart/add             | Private | Add item to cart    |
| DELETE | /api/cart/:productId      | Private | Remove item         |
| DELETE | /api/cart/clear           | Private | Clear entire cart   |

**Add to cart body:**
```json
{
  "productId": "64abc...",
  "quantity": 2
}
```

---

### Orders

| Method | Endpoint                     | Access      | Description            |
|--------|------------------------------|-------------|------------------------|
| POST   | /api/orders                  | Private     | Place order from cart  |
| GET    | /api/orders                  | Private     | Get my orders          |
| GET    | /api/orders/:id              | Private     | Get single order       |
| GET    | /api/orders/user/:userId     | Admin only  | Get any user's orders  |
| PATCH  | /api/orders/:id/status       | Admin only  | Update order status    |

**Place order body:**
```json
{
  "shippingAddress": {
    "street": "123 Main St",
    "city": "New York",
    "state": "NY",
    "zipCode": "10001",
    "country": "US"
  }
}
```

---

### Payments

| Method | Endpoint                  | Access  | Description                        |
|--------|---------------------------|---------|------------------------------------|
| POST   | /api/payment/checkout     | Private | Create Stripe checkout session     |
| POST   | /api/payment/webhook      | Stripe  | Stripe webhook (raw body required) |

**Checkout body:**
```json
{
  "orderId": "64abc..."
}
```

Returns a Stripe checkout `url` — redirect the user there to complete payment.

---

## Authentication

All protected routes require a Bearer token in the Authorization header:

```
Authorization: Bearer <your_jwt_token>
```

---

## Role-Based Access

- `user` — Can browse products, manage their cart, place and view their own orders
- `admin` — All of the above + create/edit/delete products, view all orders, update order status

To make a user admin, update their `role` field in MongoDB directly (no endpoint exposed for security).

---

## Stripe Webhook Setup (Local Dev)

```bash
# Install Stripe CLI
stripe listen --forward-to localhost:5000/api/payment/webhook

# Copy the webhook signing secret it prints and paste into .env
STRIPE_WEBHOOK_SECRET=whsec_...
```

# buyIT - E-Commerce Shopping Cart

A complete full-stack e-commerce shopping cart application. Features product browsing, cart management, and checkout with Razorpay payment integration.

## Features

- **Product Catalog**: Browse 8+ mock products with images, descriptions, and prices
- **Shopping Cart**: Add/remove items, update quantities, view cart total
- **User Authentication**: Sign up, sign in, and user session management
- **Checkout Flow**: Complete checkout with name/email form and Razorpay payment integration
- **Order Management**: View order history and receipts
- **Responsive Design**: Mobile and desktop optimized UI
- **Database Persistence**: MongoDB integration for products, cart, orders, and users
- **Error Handling**: Comprehensive error handling throughout the application

## Tech Stack

**Frontend:**
- Next.js 16 with TypeScript
- React 19
- TailwindCSS v4
- Client-side state management

**Backend:**
- Next.js API Routes
- MongoDB with Mongoose
- JWT authentication
- Razorpay payment integration

## Getting Started

### Prerequisites
- Node.js 18+
- npm or yarn
- MongoDB database (local or cloud like MongoDB Atlas)

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd bookit
```

2. Install dependencies:
```bash
npm install
```

3. Set up environment variables:
Create a `.env.local` file in the root directory:
```env
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret_key
RAZORPAY_KEY_ID=your_razorpay_key_id
RAZORPAY_SECRET_KEY=your_razorpay_secret_key
```

4. Run the development server:
```bash
npm run dev
```

5. Seed the database with products:
Visit `http://localhost:3000` - products will be automatically seeded on first load, or manually call:
```bash
curl -X POST http://localhost:3000/api/products/seed
```

6. Open [http://localhost:3000](http://localhost:3000) in your browser

## Project Structure

```
bookit/
├── app/
│   ├── api/
│   │   ├── products/          # Product endpoints
│   │   ├── cart/              # Cart endpoints
│   │   ├── checkout/          # Checkout endpoint
│   │   ├── auth/              # Authentication endpoints
│   │   └── payments/          # Razorpay payment endpoints
│   ├── product/[id]/          # Product details page
│   ├── cart/                  # Cart page
│   ├── checkout/              # Checkout page
│   ├── my-bookings/           # Order history page
│   ├── sign-in/               # Sign in page
│   ├── sign-up/               # Sign up page
│   ├── layout.tsx              # Root layout
│   ├── page.tsx               # Home page
│   └── globals.css            # Global styles
├── components/
│   ├── header.tsx             # Header with cart icon
│   ├── product-card.tsx       # Product card component
│   └── product-grid.tsx       # Product grid layout
├── models/
│   ├── Product.ts             # Product model
│   ├── Cart.ts                # Cart model
│   ├── Order.ts                # Order model
│   └── User.ts                # User model
├── lib/
│   ├── mongodb.ts             # MongoDB connection
│   └── utils.ts               # Utility functions
└── public/                    # Static assets
```

## API Endpoints

### Products
- `GET /api/products` - Get all products (supports query parameter `?q=search`)
- `GET /api/products/:id` - Get product details
- `POST /api/products/seed` - Seed database with mock products

### Cart
- `GET /api/cart` - Get cart items and total
- `POST /api/cart` - Add item to cart
  - Body: `{ productId, qty }`
- `PUT /api/cart/:id` - Update cart item quantity
  - Body: `{ quantity }`
- `DELETE /api/cart/:id` - Remove item from cart

### Checkout
- `POST /api/checkout` - Create order from cart
  - Body: `{ cartItems, name, email }`
  - Returns: Order receipt with total, timestamp, and order reference

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Sign in user
- `POST /api/auth/logout` - Sign out user
- `GET /api/auth/me` - Get current user

### Payments
- `POST /api/payments/razorpay/order` - Create Razorpay order
- `POST /api/payments/razorpay/verify` - Verify payment signature

## Shopping Flow

1. **Home Page** - Browse all available products
2. **Product Details** - View product details and add to cart
3. **Cart Page** - Review cart items, update quantities, remove items
4. **Checkout Page** - Enter name/email, apply promo codes, proceed to payment
5. **Payment** - Razorpay payment gateway integration
6. **Receipt Modal** - View order confirmation with receipt details

## Features Implemented

✅ **Backend APIs:**
- GET /api/products - Returns 8 mock products
- POST /api/cart - Add items to cart
- DELETE /api/cart/:id - Remove items from cart
- GET /api/cart - Get cart with total
- POST /api/checkout - Create order and return receipt

✅ **Frontend:**
- Products grid with "Add to Cart" buttons
- Cart view with items, quantities, and totals
- Remove and update quantity buttons
- Checkout form with name/email
- Receipt modal after successful checkout
- Responsive design for mobile and desktop

✅ **Bonus Features:**
- MongoDB database persistence
- User authentication (sign up, sign in)
- Razorpay payment integration
- Error handling throughout
- Cart icon with item count in header
- Order history page

## Available Promo Codes

- `SAVE10` - 10% discount on total
- `FLAT100` - ₹100 flat discount

## Deployment

### Deploy to Vercel (Recommended)

1. Push your code to GitHub
2. Go to [vercel.com](https://vercel.com)
3. Click "New Project" and import your repository
4. Add environment variables in Vercel dashboard
5. Click "Deploy"

The application will be live at your Vercel URL.

### Environment Variables for Production

Make sure to set these in your hosting platform:
- `MONGODB_URI`
- `JWT_SECRET`
- `RAZORPAY_KEY_ID`
- `RAZORPAY_SECRET_KEY`

## Development

### Building for Production
```bash
npm run build
npm start
```

### Running Linter
```bash
npm run lint
```

## Screenshots

(Add screenshots of your application here)

## Demo Video

(Add link to your 1-2 minute demo video here - Loom/YouTube unlisted)

## License

MIT

## Support

For issues or questions, please open an issue on GitHub or contact support.

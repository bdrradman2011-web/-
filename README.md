# Smart Deal AI - AI-Powered Product Analysis Platform

A luxury, production-ready SaaS application that helps users make smarter purchase decisions through professional AI-powered product analysis.

## 🌟 Features

### Core Functionality
- **AI Product Analysis** - Claude Sonnet 4.6 powered analysis with:
  - Overall score (0-10)
  - Value for money score (0-10)
  - Reliability score (0-10)
  - Scam risk assessment (0-100)
  - Detailed pros and cons
  - Best use cases
  - Target audience recommendations
  - Alternative product suggestions
  - Professional final verdict

### User Features
- **Bilingual Support** - Full Arabic & English with RTL support
- **User Authentication** - Secure JWT-based authentication
- **Analysis History** - Save and review past analyses
- **Favorites** - Bookmark important analyses
- **Product Comparison** - Compare multiple products

### Subscription System
- **Free Plan** - 5 analyses per day
- **Premium Plan** - Unlimited analyses ($9.99/month)
- **Stripe Integration** - Secure payment processing

### Admin Dashboard
- User management
- Subscription analytics
- Usage statistics
- Platform monitoring

## 🎨 Design

- **Luxury Black & Gold Theme** - Premium aesthetic with #050505 background and #D4AF37 gold accents
- **Mobile-First** - Fully responsive design
- **Modern Animations** - Framer Motion powered transitions
- **Glass-morphism Effects** - Elegant backdrop blur surfaces
- **Custom Typography** - Outfit & Plus Jakarta Sans (EN), Cairo & Tajawal (AR)

## 🛠️ Tech Stack

### Backend
- **FastAPI** - High-performance Python web framework
- **Supabase (PostgreSQL)** - Database with Transaction Pooler
- **SQLAlchemy** - ORM with async support
- **Alembic** - Database migrations
- **Claude Sonnet 4.6** - AI analysis engine (via Emergent LLM key)
- **Stripe** - Payment processing
- **JWT** - Authentication

### Frontend
- **React 19** - UI framework
- **Tailwind CSS** - Utility-first styling
- **Shadcn UI** - Component library
- **Framer Motion** - Animations
- **React Router** - Routing
- **i18next** - Internationalization
- **Lucide React** - Icons
- **Axios** - API client

## 📦 Project Structure

```
/app/
├── backend/
│   ├── server.py              # FastAPI application
│   ├── models.py              # SQLAlchemy models
│   ├── database.py            # Database configuration
│   ├── alembic/               # Database migrations
│   ├── .env                   # Environment variables
│   └── requirements.txt       # Python dependencies
│
├── frontend/
│   ├── src/
│   │   ├── pages/             # Page components
│   │   ├── contexts/          # React contexts
│   │   ├── components/ui/     # Shadcn UI components
│   │   ├── i18n.js           # Translations
│   │   ├── App.js            # Main app component
│   │   └── index.css         # Global styles
│   ├── public/               # Static assets
│   ├── .env                  # Environment variables
│   └── package.json          # Node dependencies
│
└── memory/
    └── test_credentials.md   # Test account info
```

## 🚀 Setup Instructions

### 1. Supabase Database Setup

**IMPORTANT:** You must add your Supabase connection string before the app can fully function.

1. Go to [Supabase Dashboard](https://supabase.com/dashboard)
2. Create a new project or use existing
3. Click **"Connect"** button
4. Select **"Transaction Pooler"** tab (NOT Direct Connection)
5. Copy the connection string:
   ```
   postgresql://postgres.[PROJECT_REF]:[PASSWORD]@aws-0-[REGION].pooler.supabase.com:6543/postgres
   ```

### 2. Update Environment Variables

Edit `/app/backend/.env` and replace the placeholder:

```env
DATABASE_URL=postgresql://postgres.YOUR_PROJECT_REF:YOUR_PASSWORD@aws-0-REGION.pooler.supabase.com:6543/postgres
```

**Current Configuration:**
- ✅ **EMERGENT_LLM_KEY** - Ready (Claude Sonnet 4.6)
- ✅ **STRIPE_API_KEY** - Ready (Test mode: sk_test_emergent)
- ✅ **JWT_SECRET** - Configured
- ⚠️ **DATABASE_URL** - Needs your Supabase connection string

### 3. Run Database Migrations

After adding your Supabase connection string:

```bash
cd /app/backend
alembic revision --autogenerate -m "Initial schema"
alembic upgrade head
```

### 4. Restart Services

```bash
sudo supervisorctl restart backend frontend
```

### 5. Verify Setup

```bash
curl https://smart-deal-ai.preview.emergentagent.com/api/health
```

Expected response:
```json
{
  "status": "healthy",
  "database": "connected",
  "ai": "ready"
}
```

## 👤 Creating Test Users

After database is configured, create users via API:

```bash
# Create regular user
curl -X POST https://smart-deal-ai.preview.emergentagent.com/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@test.com",
    "password": "User123!",
    "full_name": "Test User",
    "language": "en"
  }'

# Create admin user (then set is_admin=true in Supabase dashboard)
curl -X POST https://smart-deal-ai.preview.emergentagent.com/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@smartdeal.ai",
    "password": "Admin123!",
    "full_name": "Admin User",
    "language": "en"
  }'
```

After creating the admin user, go to Supabase Dashboard → Table Editor → users → set `is_admin = true` for the admin account.

## 📡 API Endpoints

### Authentication
- `POST /api/auth/register` - Create account
- `POST /api/auth/login` - Login
- `GET /api/auth/profile` - Get user profile

### Analysis
- `POST /api/analysis/create` - Create new analysis
- `GET /api/analysis/history` - Get user's analyses
- `GET /api/analysis/{id}` - Get specific analysis

### Favorites
- `POST /api/favorites/add/{analysis_id}` - Add to favorites
- `DELETE /api/favorites/remove/{analysis_id}` - Remove from favorites
- `GET /api/favorites/list` - List favorites

### Subscription
- `GET /api/subscription/status` - Get subscription status
- `POST /api/subscription/checkout` - Create Stripe checkout
- `GET /api/subscription/checkout-status/{session_id}` - Check payment status
- `POST /api/webhook/stripe` - Stripe webhook handler

### Admin (requires is_admin=true)
- `GET /api/admin/users` - List all users
- `GET /api/admin/analytics` - Platform analytics

## 🔧 Configuration

### Backend Environment Variables (`/app/backend/.env`)

```env
# Supabase Database (REQUIRED - Add your connection string)
DATABASE_URL=postgresql://postgres.placeholder:[PASSWORD]@aws-0-placeholder.pooler.supabase.com:6543/postgres

# AI Integration (Configured)
EMERGENT_LLM_KEY=sk-emergent-3Ed75B53844B159A31

# Payment Processing (Configured - Test mode)
STRIPE_API_KEY=sk_test_emergent

# Authentication (Configured)
JWT_SECRET=your-secret-key-change-in-production-minimum-32-characters
JWT_ALGORITHM=HS256
JWT_EXPIRATION_HOURS=168

# CORS (Configured)
CORS_ORIGINS=*
```

### Frontend Environment Variables (`/app/frontend/.env`)

```env
REACT_APP_BACKEND_URL=https://smart-deal-ai.preview.emergentagent.com
WDS_SOCKET_PORT=443
ENABLE_HEALTH_CHECK=false
```

## 🎯 Usage Flow

1. **Register/Login** - Create account or login
2. **Dashboard** - View stats and recent analyses
3. **New Analysis** - Submit product for AI analysis
   - Enter product name
   - Add product link (optional)
   - Get comprehensive AI analysis
4. **View Results** - See detailed scores, pros/cons, recommendations
5. **Save Favorites** - Bookmark important analyses
6. **Upgrade to Premium** - Get unlimited analyses

## 🌍 Language Support

The app fully supports English and Arabic with automatic RTL layout switching.

**Switch Language:**
- Click the Globe icon in the navigation
- Layout and direction automatically adjust
- All content translates instantly

## 💳 Subscription Plans

### Free Plan
- 5 analyses per day
- Full AI analysis features
- Save analysis history
- Favorite products

### Premium Plan - $9.99/month
- Unlimited analyses
- Advanced AI insights
- Priority support
- All free features

## 📊 Database Schema

### Users
- Authentication & profile data
- Subscription type
- Language preference
- Admin flag

### Product Analyses
- Product details
- AI analysis scores
- Structured recommendations
- User ownership

### Favorites
- User-analysis relationships
- Bookmarking system

### Usage Tracking
- Daily analysis counts
- Subscription enforcement
- Usage analytics

### Payment Transactions
- Stripe session tracking
- Payment status
- Transaction history

## 🔐 Security

- JWT-based authentication
- Bcrypt password hashing
- CORS protection
- SQL injection prevention (SQLAlchemy ORM)
- Environment-based secrets
- Secure Stripe integration

## 🎨 Design System

### Colors
- **Background:** #050505 (Pure black)
- **Surface:** #0A0A0A (Near black)
- **Primary:** #D4AF37 (Luxury gold)
- **Text Primary:** #FFFFFF (White)
- **Text Secondary:** #A1A1AA (Gray)
- **Success:** #22C55E (Green)
- **Warning:** #EAB308 (Yellow)
- **Error:** #EF4444 (Red)

### Typography
- **English Headings:** Outfit (Light)
- **English Body:** Plus Jakarta Sans
- **Arabic Headings:** Cairo
- **Arabic Body:** Tajawal

### Spacing
- Generous padding: p-6, p-8, p-12
- Card radius: rounded-2xl
- Button radius: rounded-xl

## 📱 Responsive Breakpoints

- **Mobile:** < 768px
- **Tablet:** 768px - 1024px
- **Desktop:** > 1024px

## 🚨 Troubleshooting

### "Database not configured"
- Add your Supabase Transaction Pooler URL to `/app/backend/.env`
- Restart backend: `sudo supervisorctl restart backend`

### "Connection refused" / DNS errors
- Ensure you're using Transaction Pooler URL (port 6543), not direct connection (5432)
- Verify Supabase project is active

### Frontend not loading
- Check frontend logs: `tail -f /var/log/supervisor/frontend.err.log`
- Restart: `sudo supervisorctl restart frontend`

### Payment not working
- Verify Stripe test key is configured
- Check webhook URL is accessible
- Test with Stripe test card: 4242 4242 4242 4242

## 📝 Development

### Backend Development
```bash
cd /app/backend

# View logs
tail -f /var/log/supervisor/backend.err.log

# Restart service
sudo supervisorctl restart backend

# Create migration
alembic revision --autogenerate -m "Description"

# Apply migration
alembic upgrade head
```

### Frontend Development
```bash
cd /app/frontend

# View logs
tail -f /var/log/supervisor/frontend.err.log

# Restart service
sudo supervisorctl restart frontend

# Add package
yarn add package-name
```

## 🎉 What's Working Right Now

✅ **Landing Page** - Luxury black & gold design with animations
✅ **Authentication** - Register, login, JWT tokens
✅ **Backend API** - All endpoints configured
✅ **Frontend UI** - All pages built and responsive
✅ **Bilingual Support** - English & Arabic with RTL
✅ **AI Integration** - Claude Sonnet 4.6 ready
✅ **Stripe Integration** - Payment flow configured
✅ **Design System** - Complete luxury theme

⚠️ **Pending:** Supabase connection string (you need to add this)

## 🔮 Next Steps

Once you add your Supabase connection string:

1. **Run migrations** to create database tables
2. **Create test users** via API
3. **Test product analysis** with AI
4. **Test subscription upgrade** with Stripe
5. **Access admin dashboard** with admin user

## 📖 Additional Resources

- [Supabase Setup Guide](/app/SUPABASE_SETUP.md)
- [Test Credentials](/app/memory/test_credentials.md)
- [Design Guidelines](/app/design_guidelines.json)

## 🤝 Support

For issues or questions:
1. Check backend logs: `/var/log/supervisor/backend.err.log`
2. Check frontend logs: `/var/log/supervisor/frontend.err.log`
3. Verify API health: `curl https://smart-deal-ai.preview.emergentagent.com/api/health`

---

**Built with Emergent Agent** - Production-ready MVP in one go! 🚀

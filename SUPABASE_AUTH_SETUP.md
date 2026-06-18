# Supabase Authentication Setup Guide

## Overview

Smart Deal AI now uses **Supabase Auth** for secure, production-ready authentication with email/password login.

## Required Configuration

### Frontend Environment Variables

Edit `/app/frontend/.env`:

```env
REACT_APP_SUPABASE_URL=https://YOUR_PROJECT_REF.supabase.co
REACT_APP_SUPABASE_ANON_KEY=your_anon_key_here
```

### Backend Environment Variables

Edit `/app/backend/.env`:

```env
SUPABASE_URL=https://YOUR_PROJECT_REF.supabase.co
SUPABASE_JWT_SECRET=your_jwt_secret_here
DATABASE_URL=postgresql://postgres.YOUR_PROJECT_REF:YOUR_PASSWORD@aws-0-REGION.pooler.supabase.com:6543/postgres
```

## How to Get Your Supabase Credentials

### 1. Create/Access Supabase Project

1. Go to [Supabase Dashboard](https://supabase.com/dashboard)
2. Create a new project or select existing one
3. Wait for project to finish setting up

### 2. Get API Keys

1. In your project, go to **Settings** → **API**
2. Copy the following:
   - **Project URL**: `https://xxxxx.supabase.co`
   - **anon public key**: Starts with `eyJ...` (safe for frontend)
   - **JWT Secret**: Under "JWT Settings" (for backend token verification)

### 3. Get Database Connection

1. Go to **Settings** → **Database**
2. Scroll to **Connection string**
3. Select **"Transaction Pooler"** mode (port 6543)
4. Copy the connection string
5. Make sure to use **Transaction Pooler**, NOT Direct Connection

## Setup Steps

### Step 1: Enable Email Auth in Supabase

1. Go to **Authentication** → **Providers** in your Supabase dashboard
2. Enable **Email** provider
3. Configure email templates (optional but recommended):
   - Confirmation email
   - Password reset email
4. Under **URL Configuration**, set:
   - Site URL: `https://smart-deal-ai.emergent.host` (production) or your preview URL
   - Redirect URLs: Add `https://smart-deal-ai.emergent.host/auth/callback`

### Step 2: Update Environment Variables

**Frontend** (`/app/frontend/.env`):
```env
REACT_APP_BACKEND_URL=https://smart-deal-ai.preview.emergentagent.com
REACT_APP_SUPABASE_URL=https://YOUR_PROJECT.supabase.co
REACT_APP_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.YOUR_KEY_HERE
```

**Backend** (`/app/backend/.env`):
```env
DATABASE_URL=postgresql://postgres.YOUR_PROJECT:YOUR_PASSWORD@aws-0-REGION.pooler.supabase.com:6543/postgres
SUPABASE_URL=https://YOUR_PROJECT.supabase.co
SUPABASE_JWT_SECRET=your-jwt-secret-from-api-settings
```

### Step 3: Run Database Migrations

```bash
cd /app/backend
alembic revision --autogenerate -m "Initial schema with Supabase auth"
alembic upgrade head
```

### Step 4: Restart Services

```bash
sudo supervisorctl restart backend frontend
```

### Step 5: Verify Setup

```bash
curl https://smart-deal-ai.preview.emergentagent.com/api/health
```

Expected response:
```json
{
  "status": "healthy",
  "database": "connected",
  "auth": "configured",
  "ai": "ready"
}
```

## How It Works

### Registration Flow

1. User fills out registration form (email, password, full name)
2. **Frontend** calls Supabase Auth `signUp()` method
3. **Supabase** creates user account and sends confirmation email
4. User clicks confirmation link (if email confirmation enabled)
5. **Frontend** creates user profile in backend database
6. User is redirected to dashboard

### Login Flow

1. User enters email and password
2. **Frontend** calls Supabase Auth `signInWithPassword()`
3. **Supabase** verifies credentials and returns JWT token
4. **Frontend** stores session in localStorage
5. **Frontend** loads user profile from backend
6. User accesses protected routes

### Session Management

- Sessions are automatically refreshed by Supabase client
- Tokens are stored securely in localStorage
- Backend verifies JWT tokens on every request
- Sessions persist across browser sessions
- Auto logout on token expiration

### User Profile Creation

- Profiles are automatically created on first login/signup
- User data synced between Supabase Auth and your database
- Profile includes: email, full_name, language, subscription_type

## Email Confirmation

By default, Supabase requires email confirmation. To disable for development:

1. Go to **Authentication** → **Settings**
2. Disable **Enable email confirmations**
3. Users can login immediately after signup

## Security Features

✅ **Secure Password Hashing** - Handled by Supabase (bcrypt)
✅ **JWT Token Verification** - Backend verifies all tokens
✅ **Auto Token Refresh** - Seamless session renewal
✅ **CORS Protection** - Properly configured origins
✅ **Session Storage** - Secure localStorage implementation
✅ **Rate Limiting** - Built into Supabase Auth
✅ **Email Verification** - Optional but recommended

## Troubleshooting

### "Authentication service not configured"

**Cause**: Supabase environment variables not set or contain placeholders

**Fix**: Add your actual Supabase credentials to `.env` files

### "Invalid token" errors

**Cause**: JWT secret mismatch between Supabase and backend

**Fix**: Ensure `SUPABASE_JWT_SECRET` matches the JWT Secret from Supabase dashboard

### "User not found" after login

**Cause**: User profile not created in database

**Fix**: Profile is auto-created. Check backend logs for database connection issues.

### Email confirmation required

**Cause**: Email confirmation is enabled in Supabase

**Fix**: Either:
- Check your email and click confirmation link
- Disable email confirmation in Supabase settings (for development)

### Database connection errors

**Cause**: Wrong connection string or database not accessible

**Fix**: 
- Use **Transaction Pooler** URL (port 6543), NOT direct connection
- Verify connection string is correct
- Run migrations: `alembic upgrade head`

## Testing Authentication

### Test User Registration

```bash
# Via frontend
Open https://smart-deal-ai.preview.emergentagent.com/register
Fill form and submit

# Check Supabase dashboard
Go to Authentication → Users
Verify user appears
```

### Test User Login

```bash
# Via frontend
Open https://smart-deal-ai.preview.emergentagent.com/login
Enter credentials
Should redirect to /dashboard
```

### Verify Profile Creation

```bash
# Get auth token from browser localStorage
# Then call API
curl -X GET https://smart-deal-ai.preview.emergentagent.com/api/auth/profile \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

## Production Deployment

For production (`https://smart-deal-ai.emergent.host`):

1. **Update Supabase URLs**:
   - Site URL: `https://smart-deal-ai.emergent.host`
   - Add redirect URL: `https://smart-deal-ai.emergent.host/auth/callback`

2. **Enable Email Confirmation**: Recommended for production

3. **Set Production Environment Variables**: Update `.env` files with production values

4. **Deploy**: Push changes and redeploy

## Migration from Old Auth

The old JWT-based auth has been completely replaced. All new users will use Supabase Auth. No migration needed for new installations.

## Support

- **Supabase Documentation**: https://supabase.com/docs/guides/auth
- **API Reference**: https://supabase.com/docs/reference/javascript/auth-signup

## Summary

✅ Supabase Auth provides enterprise-grade authentication
✅ No password storage in your database
✅ Built-in email verification and password reset
✅ Automatic session management
✅ Production-ready security
✅ Easy to configure with environment variables

Once configured, authentication will work seamlessly across preview and production environments!

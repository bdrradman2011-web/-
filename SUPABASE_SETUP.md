# Supabase Setup Guide for Smart Deal AI

## Quick Setup

### 1. Create Supabase Project

1. Go to [Supabase Dashboard](https://supabase.com/dashboard)
2. Click "New Project"
3. Fill in project details and create

### 2. Get Connection String

1. In your Supabase project, click **"Connect"** button
2. Select **"Transaction Pooler"** tab (NOT Direct Connection)
3. Copy the connection string that looks like:
   ```
   postgresql://postgres.[PROJECT_REF]:[PASSWORD]@aws-0-[REGION].pooler.supabase.com:6543/postgres
   ```

### 3. Update Backend Environment

Edit `/app/backend/.env` and replace the placeholder:

```env
DATABASE_URL=postgresql://postgres.YOUR_PROJECT_REF:YOUR_PASSWORD@aws-0-REGION.pooler.supabase.com:6543/postgres
```

**IMPORTANT:** Use the Transaction Pooler URL (port 6543), NOT the direct connection URL (port 5432)!

### 4. Run Database Migrations

```bash
cd /app/backend
alembic revision --autogenerate -m "Initial schema"
alembic upgrade head
```

### 5. Restart Backend

```bash
sudo supervisorctl restart backend
```

## Verification

Check that everything is working:

```bash
curl https://smart-deal-ai.preview.emergentagent.com/api/health
```

You should see:
```json
{
  "status": "healthy",
  "database": "connected",
  "ai": "ready"
}
```

## Database Schema

The application will create these tables:
- `users` - User accounts and subscriptions
- `product_analyses` - AI product analysis results
- `favorites` - User favorite products
- `usage_tracking` - Daily usage limits tracking
- `payment_transactions` - Stripe payment records

## Troubleshooting

### "could not translate host name" error
- You're using Direct Connection URL instead of Transaction Pooler
- Solution: Get the Transaction Pooler URL from Supabase (port 6543)

### Migrations not applying
- Check that DATABASE_URL is set correctly in .env
- Verify alembic/env.py is loading the environment variables
- Run: `alembic current` to see migration status

### Connection timeout
- Verify your Supabase project is active
- Check that your password is correct
- Ensure no firewall blocking port 6543

## Optional: Create Admin User

After database is set up, you can create an admin user via API:

```bash
curl -X POST https://smart-deal-ai.preview.emergentagent.com/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@smartdeal.ai",
    "password": "your-secure-password",
    "full_name": "Admin User",
    "language": "en"
  }'
```

Then manually update the user to admin in Supabase dashboard:
1. Go to Table Editor → users
2. Find your user
3. Set `is_admin = true`

## Security Notes

- Never commit your actual DATABASE_URL to git
- Change JWT_SECRET in production
- Use strong passwords for admin accounts
- Enable Row Level Security (RLS) in Supabase for additional protection

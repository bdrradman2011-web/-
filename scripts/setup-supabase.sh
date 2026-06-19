#!/bin/bash

# Smart Deal AI - Supabase Configuration Helper
# This script helps you configure Supabase authentication

echo "=========================================="
echo "Smart Deal AI - Supabase Setup Helper"
echo "=========================================="
echo ""

# Check if running in correct directory
if [ ! -f "/app/frontend/.env" ]; then
    echo "❌ Error: Must be run from /app directory"
    exit 1
fi

echo "📋 Current Configuration Status:"
echo ""

# Check frontend env
FRONTEND_URL=$(grep REACT_APP_SUPABASE_URL /app/frontend/.env | cut -d '=' -f2)
FRONTEND_KEY=$(grep REACT_APP_SUPABASE_ANON_KEY /app/frontend/.env | cut -d '=' -f2)

if [[ "$FRONTEND_URL" == *"placeholder"* ]]; then
    echo "❌ Frontend Supabase URL: NOT CONFIGURED (placeholder)"
else
    echo "✅ Frontend Supabase URL: CONFIGURED"
fi

if [[ "$FRONTEND_KEY" == *"placeholder"* ]]; then
    echo "❌ Frontend Supabase Key: NOT CONFIGURED (placeholder)"
else
    echo "✅ Frontend Supabase Key: CONFIGURED"
fi

# Check backend env
BACKEND_URL=$(grep SUPABASE_URL /app/backend/.env | cut -d '=' -f2)
BACKEND_SECRET=$(grep SUPABASE_JWT_SECRET /app/backend/.env | cut -d '=' -f2)

if [[ "$BACKEND_URL" == *"placeholder"* ]]; then
    echo "❌ Backend Supabase URL: NOT CONFIGURED (placeholder)"
else
    echo "✅ Backend Supabase URL: CONFIGURED"
fi

if [[ "$BACKEND_SECRET" == *"placeholder"* ]] || [[ "$BACKEND_SECRET" == *"here"* ]]; then
    echo "❌ Backend JWT Secret: NOT CONFIGURED (placeholder)"
else
    echo "✅ Backend JWT Secret: CONFIGURED"
fi

echo ""
echo "=========================================="
echo ""

# Check if already configured
if [[ "$FRONTEND_URL" != *"placeholder"* ]] && [[ "$FRONTEND_KEY" != *"placeholder"* ]] && \
   [[ "$BACKEND_URL" != *"placeholder"* ]] && [[ "$BACKEND_SECRET" != *"placeholder"* ]]; then
    echo "✅ Supabase is already configured!"
    echo ""
    echo "To test authentication:"
    echo "1. Visit: https://smart-deal-ai.preview.emergentagent.com/register"
    echo "2. Create a test account"
    echo "3. Login at: https://smart-deal-ai.preview.emergentagent.com/login"
    exit 0
fi

echo "🔧 Configuration Needed"
echo ""
echo "To configure Supabase authentication, you need:"
echo ""
echo "1️⃣  Supabase Project URL"
echo "   Example: https://abcdefgh.supabase.co"
echo ""
echo "2️⃣  Supabase Anon/Public Key"
echo "   Example: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
echo ""
echo "3️⃣  Supabase JWT Secret"
echo "   Example: your-jwt-secret-from-settings"
echo ""
echo "4️⃣  Database Connection String (Transaction Pooler)"
echo "   Example: postgresql://postgres.ref:pass@aws-0-region.pooler.supabase.com:6543/postgres"
echo ""
echo "=========================================="
echo ""
echo "📖 How to Get These Values:"
echo ""
echo "1. Go to: https://supabase.com/dashboard"
echo "2. Create or select your project"
echo "3. Go to: Settings → API"
echo "   - Copy 'Project URL'"
echo "   - Copy 'anon public' key"
echo "   - Copy 'JWT Secret' (under JWT Settings)"
echo "4. Go to: Settings → Database"
echo "   - Select 'Transaction Pooler' mode"
echo "   - Copy connection string"
echo ""
echo "=========================================="
echo ""
echo "⚡ Quick Setup (Interactive):"
echo ""
read -p "Do you want to configure now? (y/n): " -n 1 -r
echo ""

if [[ ! $REPLY =~ ^[Yy]$ ]]; then
    echo ""
    echo "📝 Manual Configuration:"
    echo ""
    echo "Edit these files with your Supabase credentials:"
    echo "- /app/frontend/.env"
    echo "- /app/backend/.env"
    echo ""
    echo "Then restart services:"
    echo "  sudo supervisorctl restart backend frontend"
    echo ""
    echo "See /app/SUPABASE_AUTH_SETUP.md for detailed instructions."
    exit 0
fi

echo ""
echo "📝 Enter your Supabase credentials:"
echo ""

read -p "Project URL (e.g., https://xxx.supabase.co): " PROJECT_URL
read -p "Anon Key: " ANON_KEY
read -p "JWT Secret: " JWT_SECRET
read -p "Database URL: " DATABASE_URL

echo ""
echo "Updating configuration files..."

# Update frontend .env
sed -i "s|REACT_APP_SUPABASE_URL=.*|REACT_APP_SUPABASE_URL=$PROJECT_URL|g" /app/frontend/.env
sed -i "s|REACT_APP_SUPABASE_ANON_KEY=.*|REACT_APP_SUPABASE_ANON_KEY=$ANON_KEY|g" /app/frontend/.env

# Update backend .env
sed -i "s|SUPABASE_URL=.*|SUPABASE_URL=$PROJECT_URL|g" /app/backend/.env
sed -i "s|SUPABASE_JWT_SECRET=.*|SUPABASE_JWT_SECRET=$JWT_SECRET|g" /app/backend/.env
sed -i "s|DATABASE_URL=.*|DATABASE_URL=$DATABASE_URL|g" /app/backend/.env

echo "✅ Configuration files updated!"
echo ""
echo "🔄 Restarting services..."

sudo supervisorctl restart backend frontend
sleep 3

echo ""
echo "=========================================="
echo "✅ Setup Complete!"
echo "=========================================="
echo ""
echo "Next steps:"
echo ""
echo "1. Enable Email Auth in Supabase:"
echo "   Dashboard → Authentication → Providers → Enable Email"
echo ""
echo "2. Run database migrations:"
echo "   cd /app/backend"
echo "   alembic revision --autogenerate -m 'Initial'"
echo "   alembic upgrade head"
echo ""
echo "3. Test authentication:"
echo "   Visit: https://smart-deal-ai.preview.emergentagent.com/register"
echo ""
echo "4. Check health:"
echo "   curl https://smart-deal-ai.preview.emergentagent.com/api/health"
echo ""
echo "See /app/SUPABASE_AUTH_SETUP.md for more details."
echo ""

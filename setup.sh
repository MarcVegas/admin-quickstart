#!/bin/bash

# Admin QuickStart - Automated Setup Script

echo "🚀 Admin QuickStart - Automated Setup"
echo "======================================"
echo ""

# Check if Bun is installed
if ! command -v bun &> /dev/null; then
    echo "❌ Bun is not installed"
    echo "Please install Bun from https://bun.sh"
    echo "Or use npm/pnpm instead"
    exit 1
fi

echo "✅ Bun detected: $(bun --version)"
echo ""

# Check if .env exists
if [ ! -f .env ]; then
    echo "📝 Creating .env file from .env.example..."
    cp .env.example .env
    echo "⚠️  IMPORTANT: Edit .env file with your Supabase credentials!"
    echo ""
    read -p "Press Enter after you've updated the .env file..."
else
    echo "✅ .env file already exists"
fi

echo ""
echo "📦 Installing dependencies..."
bun install

if [ $? -ne 0 ]; then
    echo "❌ Failed to install dependencies"
    exit 1
fi

echo ""
echo "🔧 Generating Prisma client..."
bunx prisma generate

if [ $? -ne 0 ]; then
    echo "❌ Failed to generate Prisma client"
    exit 1
fi

echo ""
echo "📊 Running database migrations..."
bunx prisma migrate dev

if [ $? -ne 0 ]; then
    echo "❌ Failed to run migrations"
    echo "Please check your database connection in .env"
    exit 1
fi

echo ""
echo "⚠️  BEFORE SEEDING:"
echo "1. Sign up at http://localhost:3000/login (after starting dev server)"
echo "2. Get your user UUID from Supabase Dashboard > Authentication > Users"
echo "3. Edit prisma/seed.ts and update:"
echo "   - adminSupabaseId with your UUID"
echo "   - email with your Supabase email"
echo ""
read -p "Have you completed these steps? (y/n) " -n 1 -r
echo ""

if [[ $REPLY =~ ^[Yy]$ ]]; then
    echo "🌱 Seeding database..."
    bun run db:seed

    if [ $? -ne 0 ]; then
        echo "❌ Failed to seed database"
        echo "You can run 'bun run db:seed' manually later"
    else
        echo "✅ Database seeded successfully"
    fi
else
    echo "⏭️  Skipping seed. Run 'bun run db:seed' manually after setup"
fi

echo ""
echo "✨ Setup complete!"
echo ""
echo "📚 Next steps:"
echo "1. Start development server: bun run dev"
echo "2. Visit http://localhost:3000"
echo "3. Log in with your Supabase credentials"
echo ""
echo "📖 For detailed instructions, see SETUP.md"

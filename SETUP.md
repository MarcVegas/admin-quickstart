# Setup Guide

Comprehensive setup instructions for Admin QuickStart template.

## Prerequisites

### Required
- **Bun** >= 1.0.0 or **Node.js** >= 18.0.0
- **PostgreSQL** database (local or hosted)
- **Supabase** account (free tier works)
- **Git**

### Recommended
- VS Code with Vue/Nuxt extensions
- PostgreSQL GUI (Prisma Studio, pgAdmin, or TablePlus)

## Step 1: Supabase Setup

### 1.1 Create Supabase Project
1. Go to [supabase.com](https://supabase.com)
2. Click "New Project"
3. Fill in project details
4. Wait for database to provision (~2 minutes)

### 1.2 Get Connection Strings
1. Go to Project Settings > Database
2. Copy connection strings:
   - **Connection Pooling** (port 6543) → `DATABASE_URL`
   - **Direct Connection** (port 5432) → `DIRECT_URL`

### 1.3 Get API Keys
1. Go to Project Settings > API
2. Copy:
   - `anon public` → `SUPABASE_KEY`
   - `service_role` → `SUPABASE_SERVICE_ROLE_KEY`
3. Copy Project URL → `SUPABASE_URL`

## Step 2: Environment Configuration

### 2.1 Create .env File
```bash
cp .env.example .env
```

### 2.2 Update .env
Edit `.env` with your Supabase credentials

## Step 3: Install Dependencies

```bash
bun install
```

Or with npm/pnpm:
```bash
npm install
# or
pnpm install
```

## Step 4: Database Setup

### 4.1 Generate Prisma Client
```bash
bunx prisma generate
```

### 4.2 Run Migrations
```bash
bunx prisma migrate dev
```

This creates all necessary database tables.

### 4.3 Verify Database
```bash
bunx prisma studio
```

Open Prisma Studio to view your database schema.

## Step 5: Create First Admin User

### 5.1 Sign Up in Supabase
1. Start dev server: `bun run dev`
2. Go to http://localhost:3000/login
3. Click "Sign Up" and create account
4. Verify email if required

### 5.2 Get User UUID
1. Go to Supabase Dashboard
2. Navigate to Authentication > Users
3. Copy your user's UUID

### 5.3 Update Seed File
Edit `prisma/seed.ts`:

Replace `'UPDATE-WITH-YOUR-SUPABASE-USER-ID'` with your UUID and update the email to match your Supabase account email.

### 5.4 Run Seed
```bash
bun run db:seed
```

This creates:
- Default user levels (Site Admin, School Admin, Teacher, Alumni, Guardian)
- Permissions for each level
- Your admin user profile

## Step 6: Start Development

```bash
bun run dev
```

Visit http://localhost:3000 and log in with your Supabase credentials.

## Troubleshooting

### "Invalid `prisma.userProfile.create()`"
- Ensure your Supabase UUID is correct
- Email must exactly match your Supabase account email
- Check database connection in .env

### "Auth session missing"
- Clear browser cookies
- Check Supabase URL and keys in .env
- Verify Supabase project is running

### "Database connection failed"
- Verify connection strings in .env
- Ensure database is running
- Check firewall/network settings
- Try the Direct URL instead of pooled URL

### "Module not found" errors
- Run `bun install` again
- Delete node_modules and reinstall
- Check Node.js/Bun version

### Permission denied on navigation
- Ensure you've seeded the database
- Verify your user has the Site Admin role
- Check permissions store is loaded

## Production Deployment

### Vercel
1. Push code to GitHub
2. Import project in Vercel
3. Add environment variables
4. Deploy

### Railway
1. Create new project
2. Add PostgreSQL database
3. Connect GitHub repo
4. Add environment variables
5. Deploy

### Database Migrations
```bash
bunx prisma migrate deploy
```

## Customization Guide

### Adding New Resources

See README.md for a complete guide on adding new resources to the system.

## Next Steps

- Explore the CMS by creating blog posts
- Upload files to the Asset Library
- Create additional user accounts
- Customize the home page
- Add your own resources and features

For more information, see the README.md file.

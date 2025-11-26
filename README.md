# Admin QuickStart

Production-ready Nuxt 3 admin dashboard template with complete RBAC, CMS, and asset management.

## Features

- 🔐 **Complete RBAC System** - Role-based access control with Supabase authentication
- 📝 **Full CMS** - Blog posts and dynamic page block management  
- 🖼️ **Asset Library** - File upload with collections and organization
- 🎨 **42+ UI Components** - Shadcn-vue component library with dark mode
- 🔑 **Permission System** - Granular permission control with user overrides
- 📱 **Responsive Design** - Mobile-first design with TailwindCSS
- ⚡ **Performance** - Optimized with Nuxt 3, PWA support
- 🎯 **Type-Safe** - Full TypeScript support throughout

## Tech Stack

- **Framework:** Nuxt 3
- **Language:** TypeScript, Vue 3
- **Database:** PostgreSQL with Prisma ORM
- **Authentication:** Supabase Auth
- **Styling:** TailwindCSS + Shadcn-vue
- **State Management:** Pinia
- **Data Fetching:** TanStack Vue Query
- **Forms:** VeeValidate + Zod
- **Rich Text:** CKEditor 5

## Quick Start

### Prerequisites
- Bun >= 1.0.0 (or Node.js >= 18.0.0)
- PostgreSQL database
- Supabase account

### Automated Setup
```bash
bun run setup
```

### Manual Setup
See [SETUP.md](./SETUP.md) for detailed instructions.

## Default User Levels

- **Site Admin** - Full system access
- **School Admin** - Broad permissions (all except user management)
- **Teacher** - Limited access
- **Alumni** - Read-only access
- **Guardian** - Limited access

## Project Structure

```
├── components/       # Vue components
│   ├── ui/          # Shadcn-vue components
│   ├── dashboard/   # Dashboard components
│   ├── cms/         # CMS components
│   └── ...
├── pages/           # File-based routing
├── layouts/         # Application layouts
├── stores/          # Pinia stores
├── server/          # API routes
├── prisma/          # Database schema
└── lib/             # Utilities
```

## Customization

This template is designed to be extended. The Asset Library module serves as a reference implementation for building new features.

### Adding New Resources

1. Define resource in `lib/permissions/resources.ts`
2. Add Prisma models
3. Create API routes in `server/api/`
4. Add Pinia store
5. Create pages and components
6. Update navigation in `layouts/DashboardDefault.vue`

See [SETUP.md](./SETUP.md) for detailed customization guide.

## Scripts

- `bun run dev` - Start development server
- `bun run build` - Build for production
- `bun run preview` - Preview production build
- `bun run db:migrate` - Run database migrations
- `bun run db:seed` - Seed database
- `bun run db:studio` - Open Prisma Studio

## License

MIT License - feel free to use in your projects

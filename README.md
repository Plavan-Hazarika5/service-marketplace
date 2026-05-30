# Service Marketplace

Mini **Urban Company**-style platform with **multi-tenant SaaS** architecture and **role-based access control (RBAC)**. Fully responsive for mobile and desktop.

## Stack

- **Next.js 16** (App Router)
- **PostgreSQL** + **Prisma 7**
- **NextAuth.js** (credentials)
- **Tailwind CSS 4**

## Features

### Customer
- Browse & search services by category
- Service detail pages
- Book appointments with address & notes
- View and cancel bookings (pending/confirmed)

### Vendor
- Full service CRUD (create, edit, activate/deactivate, remove)
- Dashboard with stats (services, bookings, revenue)
- Manage incoming bookings with status workflow

### Admin
- Tenant overview with accurate stats
- User management (change roles, delete users)
- All bookings with filters and status actions
- Category management (add new categories)

## Quick start

```bash
npm install
npm run db:setup    # push schema + seed demo data
npm run dev         # http://localhost:3000
```

Requires PostgreSQL at `DATABASE_URL` (see `.env.example`).

## Demo accounts

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@demo.com | password123 |
| Vendor | vendor@demo.com | password123 |
| Customer | customer@demo.com | password123 |

## Routes

| Route | Access |
|-------|--------|
| `/` | Public marketplace |
| `/services/[id]` | Service detail + booking |
| `/customer/bookings` | Customer |
| `/vendor/dashboard` | Vendor |
| `/admin/dashboard` | Admin |

## Mobile optimizations

- Hamburger menu with role-aware navigation
- 44px+ touch targets on buttons and form controls
- Bottom-sheet booking modal on mobile
- Horizontal scroll category pills
- Safe area insets for notched devices
- 16px inputs to prevent iOS zoom

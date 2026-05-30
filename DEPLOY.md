# Deploy to Vercel

## 1. Create a free PostgreSQL database (Neon)

1. Go to [https://neon.tech](https://neon.tech) and sign up
2. Create a project → copy the **connection string**
3. Use the pooled connection string if available

## 2. Log in to Vercel

```bash
npx vercel login
```

## 3. Deploy

From this folder:

```bash
npx vercel --prod
```

When prompted, accept defaults. Then add environment variables in the Vercel dashboard (**Settings → Environment Variables**):

| Variable | Value |
|----------|-------|
| `DATABASE_URL` | Your Neon connection string |
| `AUTH_SECRET` | Run: `openssl rand -base64 32` (or any long random string) |
| `NEXTAUTH_URL` | Your Vercel URL, e.g. `https://service-marketplace-xxx.vercel.app` |

## 4. Seed production database

After the first deploy, run locally with production `DATABASE_URL`:

```bash
# Temporarily set DATABASE_URL to your Neon URL, then:
npm run db:push
npm run db:seed
```

Or use Neon's SQL editor — the seed creates demo users and 6 services.

## 5. Redeploy

```bash
npx vercel --prod
```

## Demo accounts (after seed)

- Admin: `admin@demo.com` / `password123`
- Vendor: `vendor@demo.com` / `password123`
- Customer: `customer@demo.com` / `password123`

## Update portfolio

In `my-portfolio/src/components/BentoGrid.jsx`, set the Service Marketplace `link` to your Vercel URL.

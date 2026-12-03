# plusone

House parties and social clubs (chess, wine, culinary, book, game nights) for Gen Z.
Next.js 14 (App Router) · React 18 · TypeScript · PostgreSQL · Tailwind CSS.

## Run it

1. Install Node 18.17+ and PostgreSQL 14+.
2. Create the database and tables:
   ```bash
   createdb plusone
   cp .env.example .env.local      # then edit DATABASE_URL and JWT_SECRET
   npm install
   npm run db:init                 # runs db/schema.sql (also adds sample events)
   ```
3. Start the app: `npm run dev` and open http://localhost:3000

## What works

- Browse and filter events by city, club type and alcohol-free
- Sign up / log in (bcrypt-hashed passwords, signed httpOnly cookie)
- Host a night (price and guest count come from the sliders)
- Join a night, cancel a spot, get a ticket code
- Demo checkout for paid nights

## Before going live

- **Payments are a demo.** In `src/app/api/events/[id]/join/route.ts`, create an order with Razorpay or Stripe, and only insert the booking after the gateway confirms payment (webhook or signature check).
- Set a long random `JWT_SECRET` and serve over HTTPS.
- Add rate limiting on `/api/auth/*`, email verification, and host approval of guests.
- Replace the emoji tiles with real photos (upload to S3 or Cloudinary and store the URL on `events`).

## Structure

```
db/schema.sql                      tables + sample data
src/lib/{db,auth,types}.ts         pg pool, JWT session, shared types
src/app/api/auth/[action]/route.ts signup | login | logout | me
src/app/api/events/route.ts        list + create events
src/app/api/events/[id]/join/      join (demo pay) and cancel
src/components/*                   Explorer, HostSection, Modals, CityInput
```

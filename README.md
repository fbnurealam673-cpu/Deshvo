# Deshvo — Next.js + Tailwind + Prisma (PostgreSQL)

Storefront + WordPress-style admin panel (/admin).

## Setup (VPS / cPanel Node.js)
1. PostgreSQL database + user বানান (অথবা Neon / Supabase / Railway থেকে PostgreSQL নিন).
2. `cp .env.example .env` → DATABASE_URL, JWT_SECRET, ADMIN_EMAIL, ADMIN_PASSWORD ঠিক করুন.
3. `npm install`
4. `npx prisma db push`      (টেবিল তৈরি)
5. `npm run seed`           (admin + settings + 12 category + demo product; demo না চাইলে `SEED_DEMO=false npm run seed`)
6. `npm run build && npm start`   (port 3000)

Admin: `https://your-domain/admin` → seed এ দেওয়া email/password. লগইনের পর Settings থেকে password বদলান.

## cPanel
Setup Node.js App → Node 18+/20, startup file: `node_modules/next/dist/bin/next` অথবা custom `server.js`-এ `next start`; env vars cPanel এ দিন।

## VPS (PM2 + Nginx)
```
npm i -g pm2
pm2 start npm --name deshvo -- start
pm2 save
```
Nginx: proxy_pass http://127.0.0.1:3000; এবং `client_max_body_size 50M;` (ছবি/ভিডিও আপলোডের জন্য).
HTTPS চালু করলে `.env` এ `COOKIE_SECURE="true"`.

## Uploads
ছবি/ভিডিও `UPLOAD_DIR` (default `./uploads`) এ সেভ হয়। এই ফোল্ডার backup রাখুন এবং deploy এ মুছবেন না।

## Admin থেকে কী কী বদলানো যায়
Products (multi-image, old price→discount %, trending/featured), Categories (order, home section on/off),
Banners (hero slider + promo strip), Reels (video upload), Orders (status, bKash/Nagad TrxID দেখা),
Settings (logo, site name, main color, marquee, contact, footer, payment numbers, delivery charge, password).

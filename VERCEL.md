# Vercel deploy
1. Vercel Environment Variables: DATABASE_URL (Neon/Supabase/Railway PostgreSQL, শেষে ?sslmode=require), JWT_SECRET, ADMIN_EMAIL, ADMIN_PASSWORD, COOKIE_SECURE=true, NEXT_PUBLIC_SITE_URL=https://yourdomain.com
2. নিজের কম্পিউটার থেকে একবার: `npx prisma db push` (নতুন Media টেবিল বানাবে — এটা না করলে ছবি আপলোড হবে না)
3. ছবি এখন database-এ সেভ হয় (Vercel-এ disk লেখা যায় না)। ব্রাউজার নিজে ছবি ছোট করে (max 1600px, webp)। ৪ MB-র বেশি ফাইল হবে না; ভিডিও হলে লিংক পেস্ট করুন।
4. পুরোনো `/uploads/...` ছবি (লোকাল ফোল্ডারের) Vercel-এ আসবে না — Admin থেকে আবার আপলোড করুন।

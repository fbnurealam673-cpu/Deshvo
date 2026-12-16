# v6 changes
- FIX: `app/uploads/[name]/route.js` was missing (the old .gitignore ignored every folder named "uploads"). Uploaded images were 404 -> placeholder. Restored, and .gitignore now ignores only /uploads (root).
- FIX: home/layout no longer crash the whole site (500) when the database is unreachable.
- NEW: Focus keyword + Secondary keywords for Products and Categories (output as meta keywords).
- NEW: Admin SEO panel (product + category form): live Google preview, SEO score, keyword checklist.
- NEW: Alt text per gallery image (Product -> "Gallery image alt texts"); main image alt already existed.
- NEW: Meta Pixel noscript fallback + clearer help text (Admin -> Tracking & SEO).
- DB: new columns -> run `npx prisma db push` once after updating.

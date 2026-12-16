# v5 changes
- Fonts: Hind Siliguri is now self-hosted (@fontsource) — no Google Fonts dependency. Run `npm ci` once.
- Images: SafeImg fallback everywhere (no more broken-image icon), stricter upload check (real file content), upload is read back to confirm it saved, 404 for images is never cached.
- Admin > Media Library (/admin/media): all uploads in one place; pick from library in product/category/banner forms.
- Products: separate Main image + Gallery images (same `images` column, first = main). Product page: gallery with arrows, thumbnails, swipe, zoom.
- Home: category slider under the hero (arrows left/right).
- Admin: new sidebar + dashboard design (functions unchanged).
- No database changes needed.

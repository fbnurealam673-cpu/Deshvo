// Single source of truth for admin CRUD (used by the API and the admin UI)
const isHero = (f) => (f.position || 'hero') === 'hero';
const heroText = (f) => isHero(f) && !!f.showText;

export const RESOURCES = {
  products: {
    label: 'Products', model: 'product', include: { category: true }, orderBy: { id: 'desc' }, slugFrom: 'name',
    columns: [
      { key: 'images', label: 'Image', type: 'image' },
      { key: 'name', label: 'Name' },
      { key: 'category.name', label: 'Category' },
      { key: 'price', label: 'Price', type: 'money' },
      { key: 'stock', label: 'Stock' },
      { key: 'active', label: 'Active', type: 'bool' },
    ],
    fields: [
      { name: 'name', label: 'Product name', type: 'text', required: true },
      { name: 'categoryId', label: 'Category', type: 'select', optionsFrom: 'categories', int: true },
      { name: 'price', label: 'Price (৳)', type: 'number', required: true },
      { name: 'oldPrice', label: 'Old price (৳) — shows discount', type: 'number', nullable: true },
      { name: 'brand', label: 'Brand', type: 'text' },
      { name: 'options', label: 'Options, comma separated (M, L, XL)', type: 'text' },
      { name: 'images', label: 'Product images', type: 'productImages' },
      { name: 'imageAlt', label: 'Main image alt text', hint: 'মেইন ছবিতে কী আছে ছোট করে লিখুন (focus keyword থাকলে ভালো)। খালি রাখলে নাম ব্যবহার হবে।', type: 'text' },
      { name: 'imageAlts', label: 'Gallery image alt texts', hint: 'প্রতিটি গ্যালারি ছবির জন্য আলাদা alt text। খালি রাখলে নিজে থেকে "নাম - ছবি ২" হবে।', type: 'galleryAlts' },
      { name: 'description', label: 'Description', type: 'textarea' },
      { name: 'stock', label: 'Stock', type: 'number' },
      { name: 'focusKeyword', label: 'Focus keyword (প্রধান কীওয়ার্ড)', hint: 'যে শব্দ লিখে সার্চ করলে এই পেজটা আসুক — ১টি শব্দ/বাক্য (যেমন: ফাস্ট চার্জার)।', type: 'text' },
      { name: 'secondaryKeywords', label: 'Secondary keywords (সহায়ক কীওয়ার্ড)', hint: 'comma (,) দিয়ে আলাদা করুন, ৩–৫টি ভালো। যেমন: টাইপ সি চার্জার, মোবাইল চার্জার', type: 'text' },
      { name: 'metaTitle', label: 'SEO meta title', hint: 'Google-এ যে শিরোনাম দেখাবে (৩০–৬০ অক্ষর)। খালি রাখলে নাম ব্যবহার হবে।', type: 'text', max: 60 },
      { name: 'metaDescription', label: 'SEO meta description', hint: 'Google-এ শিরোনামের নিচের লেখা (১২০–১৬০ অক্ষর)। খালি রাখলে নিজে থেকে বানাবে।', type: 'textarea', max: 160 },
      { name: 'seoPanel', type: 'seoPanel', virtual: true },
      { name: 'isTrending', label: 'Show in Trending (ট্রেন্ডিং)', type: 'bool' },
      { name: 'isFeatured', label: 'Show in Featured (ফিচার্ড প্রোডাক্ট)', type: 'bool' },
      { name: 'active', label: 'Active (visible on site)', type: 'bool', default: true },
    ],
  },
  categories: {
    label: 'Categories', model: 'category', include: { parent: true }, orderBy: { sortOrder: 'asc' }, slugFrom: 'name',
    columns: [
      { key: 'image', label: 'Image', type: 'image' },
      { key: 'name', label: 'Name', type: 'catname' },
      { key: 'parent.name', label: 'Parent' },
      { key: 'sortOrder', label: 'Order' },
      { key: 'showOnHome', label: 'On home', type: 'bool' },
      { key: 'active', label: 'Active', type: 'bool' },
    ],
    fields: [
      { name: 'name', label: 'Category name', type: 'text', required: true },
      { name: 'image', label: 'Image', type: 'image' },
      { name: 'imageAlt', label: 'Image alt text', hint: 'ছবিতে কী আছে ছোট করে লিখুন। খালি রাখলে নাম ব্যবহার হবে।', type: 'text' },
      { name: 'focusKeyword', label: 'Focus keyword (প্রধান কীওয়ার্ড)', hint: 'যে শব্দ লিখে সার্চ করলে এই পেজটা আসুক — ১টি শব্দ/বাক্য (যেমন: ফাস্ট চার্জার)।', type: 'text' },
      { name: 'secondaryKeywords', label: 'Secondary keywords (সহায়ক কীওয়ার্ড)', hint: 'comma (,) দিয়ে আলাদা করুন, ৩–৫টি ভালো। যেমন: টাইপ সি চার্জার, মোবাইল চার্জার', type: 'text' },
      { name: 'metaTitle', label: 'SEO meta title', hint: 'Google-এ যে শিরোনাম দেখাবে (৩০–৬০ অক্ষর)। খালি রাখলে নাম ব্যবহার হবে।', type: 'text', max: 60 },
      { name: 'metaDescription', label: 'SEO meta description', hint: 'Google-এ শিরোনামের নিচের লেখা (১২০–১৬০ অক্ষর)। খালি রাখলে নিজে থেকে বানাবে।', type: 'textarea', max: 160 },
      { name: 'seoPanel', type: 'seoPanel', virtual: true },
      { name: 'parentId', label: 'Parent category (empty = main category)', hint: 'কোনো ক্যাটাগরির ভেতরে বানাতে চাইলে এখানে সেই ক্যাটাগরি সিলেক্ট করুন। Main ক্যাটাগরি বানাতে খালি রাখুন।', type: 'select', optionsFrom: 'categories', int: true },
      { name: 'sortOrder', label: 'Sort order (small number shows first)', type: 'number' },
      { name: 'showOnHome', label: 'Show section on home page', type: 'bool', default: true },
      { name: 'inMenu', label: 'Show in ক্যাটাগরি menu', type: 'bool', default: true },
      { name: 'inNav', label: 'Show in top bar (beside ক্যাটাগরি button)', type: 'bool' },
      { name: 'active', label: 'Active', type: 'bool', default: true },
    ],
  },
  banners: {
    label: 'Banners', model: 'banner', orderBy: { sortOrder: 'asc' },
    columns: [
      { key: 'image', label: 'Image', type: 'image' },
      { key: 'title', label: 'Title' },
      { key: 'position', label: 'Position' },
      { key: 'sortOrder', label: 'Order' },
      { key: 'active', label: 'Active', type: 'bool' },
    ],
    fields: [
      { name: 'position', label: 'Position', type: 'select', options: [{ value: 'hero', label: 'Hero slider (বড় স্লাইডার — ৩/৪টি ছবি দিলে অটো স্লাইড হবে)' }, { value: 'promo', label: 'Promo strip (small cards)' }], default: 'hero' },
      { name: 'title', label: 'Title (also shown on promo cards)', type: 'text' },
      { name: 'image', label: 'Image', hint: 'Hero ছবির মাপ: 1600×533 (৩:১)। Promo কার্ড: চারকোনা ছবি।', type: 'image', required: true },
      { name: 'mobileImage', label: 'Mobile image (optional)', hint: 'মোবাইলের জন্য আলাদা ছবি, যেমন 800×500। খালি রাখলে বড় ছবিটাই মোবাইলে দেখাবে।', type: 'image', showIf: isHero },
      { name: 'imageAlt', label: 'Image alt text', hint: 'ছবিতে কী আছে ছোট করে লিখুন। খালি রাখলে নাম ব্যবহার হবে।', type: 'text' },
      { name: 'link', label: 'Link (e.g. /category/fashion)', type: 'text' },
      { name: 'showText', label: 'ছবির উপর লেখা ও বাটন দেখাবো', type: 'bool', default: false, showIf: isHero },
      { name: 'subtitle', label: 'Sub title (Title-এর নিচের ছোট লেখা)', type: 'text', showIf: heroText },
      { name: 'buttonText', label: 'Button text', hint: 'যেমন: এখনই কিনুন। Link দেওয়া থাকলে তবেই বাটন দেখাবে।', type: 'text', showIf: heroText },
      { name: 'textPos', label: 'লেখা কোথায় বসবে', type: 'select', options: [{ value: 'left', label: 'বামে' }, { value: 'center', label: 'মাঝখানে' }, { value: 'right', label: 'ডানে' }], default: 'left', showIf: heroText },
      { name: 'textColor', label: 'লেখার রং', type: 'select', options: [{ value: 'white', label: 'সাদা (গাঢ় ছবির জন্য)' }, { value: 'dark', label: 'কালো (হালকা ছবির জন্য)' }], default: 'white', showIf: heroText },
      { name: 'overlay', label: 'ছবির উপর ছায়া (লেখা পড়তে সুবিধা)', type: 'select', options: [{ value: 'none', label: 'কোনো ছায়া নয়' }, { value: 'light', label: 'হালকা ছায়া' }, { value: 'dark', label: 'গাঢ় ছায়া (লেখার দিকে)' }], default: 'none', showIf: heroText },
      { name: 'bannerPreview', type: 'bannerPreview', virtual: true, showIf: isHero },
      { name: 'sortOrder', label: 'Sort order', type: 'number' },
      { name: 'active', label: 'Active', type: 'bool', default: true },
    ],
  },
  reels: {
    label: 'Reels', model: 'reel', orderBy: { sortOrder: 'asc' },
    columns: [
      { key: 'thumb', label: 'Thumb', type: 'image' },
      { key: 'title', label: 'Title' },
      { key: 'sortOrder', label: 'Order' },
      { key: 'active', label: 'Active', type: 'bool' },
    ],
    fields: [
      { name: 'title', label: 'Title', type: 'text' },
      { name: 'videoUrl', label: 'Video (upload mp4/webm or paste link)', type: 'video', required: true },
      { name: 'thumb', label: 'Thumbnail', type: 'image' },
      { name: 'link', label: 'Product link (optional)', type: 'text' },
      { name: 'sortOrder', label: 'Sort order', type: 'number' },
      { name: 'active', label: 'Active', type: 'bool', default: true },
    ],
  },
};

export function cleanBody(r, body) {
  const out = {};
  for (const f of r.fields) {
    if (f.virtual) continue; // display-only fields (SEO panel) are not database columns
    let v = body[f.name];
    if (v === undefined) continue;
    if (f.type === 'number') v = v === '' || v === null ? (f.nullable ? null : 0) : Number(v);
    else if (f.type === 'bool') v = !!v;
    else if (f.type === 'select' && f.int) v = v === '' || v === null ? null : Number(v);
    else if (typeof v === 'string') v = v.trim();
    if (v === '' && !f.required) v = null;
    out[f.name] = v;
  }
  return out;
}

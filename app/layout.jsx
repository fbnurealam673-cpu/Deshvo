import '@fontsource/hind-siliguri/bengali-400.css';
import '@fontsource/hind-siliguri/bengali-500.css';
import '@fontsource/hind-siliguri/bengali-600.css';
import '@fontsource/hind-siliguri/bengali-700.css';
import '@fontsource/hind-siliguri/latin-400.css';
import '@fontsource/hind-siliguri/latin-500.css';
import '@fontsource/hind-siliguri/latin-600.css';
import '@fontsource/hind-siliguri/latin-700.css';
import './globals.css';
import { getSettings, hexToRgb } from '@/lib/settings';
import { siteBase } from '@/lib/seo';

export const dynamic = 'force-dynamic';

export async function generateMetadata() {
  const s = await getSettings();
  const desc = s.metaDescription || s.footerAbout;
  let metadataBase;
  try { metadataBase = new URL(siteBase(s)); } catch {}
  const other = {
    ...(s.bingVerify ? { 'msvalidate.01': s.bingVerify } : {}),
    ...(s.fbDomainVerify ? { 'facebook-domain-verification': s.fbDomainVerify } : {}),
  };
  return {
    metadataBase,
    title: { default: `${s.siteName} | ${s.tagline}`, template: `%s | ${s.siteName}` },
    description: desc,
    ...(s.metaKeywords ? { keywords: s.metaKeywords } : {}),
    ...(s.favicon ? { icons: { icon: s.favicon, apple: s.favicon } } : {}),
    openGraph: { siteName: s.siteName, type: 'website', locale: 'bn_BD', title: s.siteName, description: desc, ...(s.ogImage ? { images: [s.ogImage] } : {}) },
    verification: {
      ...(s.gscVerify ? { google: s.gscVerify } : {}),
      other,
    },
  };
}

export default async function RootLayout({ children }) {
  const s = await getSettings();
  const vars = { '--primary': hexToRgb(s.primaryColor), '--primary-dark': hexToRgb(s.primaryColor, 0.18) };
  return (
    <html lang="bn" style={vars}>
      <head>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
      </head>
      <body>{children}</body>
    </html>
  );
}

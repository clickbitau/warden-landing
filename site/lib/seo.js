export const SITE_URL = 'https://warden.clickbit.com.au';
export const OLD_HOST = 'warden-landing.clickbit.com.au';

export const DEFAULT_OG_IMAGE = {
  url: `${SITE_URL}/images/site/dashboard-clean.webp`,
  alt: 'WardenOS router console dashboard',
};

export function canonicalUrl(pathname = '/') {
  if (!pathname || pathname === '/') return SITE_URL;
  const clean = pathname.startsWith('/') ? pathname : `/${pathname}`;
  return `${SITE_URL}${clean}`;
}

export function buildPageMetadata(seo, pathname = '/') {
  const url = canonicalUrl(pathname);
  const title = seo?.title || 'WardenOS';
  const description = seo?.description || '';
  return {
    title,
    description,
    alternates: {
      canonical: url,
    },
    openGraph: {
      title,
      description,
      url,
      siteName: 'WardenOS',
      type: 'website',
      locale: 'en_AU',
      images: [DEFAULT_OG_IMAGE],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [DEFAULT_OG_IMAGE.url],
    },
  };
}

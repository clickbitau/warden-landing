import { getContent } from '@/lib/content';
import { buildPageMetadata, SITE_URL } from '@/lib/seo';
import SiteHeader from '@/components/SiteHeader';
import SiteFooter from '@/components/SiteFooter';
import HomePage from '@/components/home/HomePage';

export const dynamic = 'force-dynamic';
export function generateMetadata() {
  return buildPageMetadata(getContent('home').seo, '/');
}

const SOFTWARE_JSON_LD = {
  '@context': 'https://schema.org',
  '@type': 'SoftwareApplication',
  name: 'WardenOS',
  applicationCategory: 'NetworkingApplication',
  operatingSystem: 'Linux (x86_64, UEFI)',
  url: SITE_URL,
  downloadUrl: `${SITE_URL}/downloads`,
  offers: {
    '@type': 'Offer',
    price: '0',
    priceCurrency: 'AUD',
  },
  publisher: {
    '@type': 'Organization',
    name: 'ClickBIT',
    url: SITE_URL,
  },
};

export default function Page() {
  const site = getContent('site');
  const home = getContent('home');
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(SOFTWARE_JSON_LD).replace(/</g, '\\u003c'),
        }}
      />
      <SiteHeader site={site} />
      <HomePage c={home} site={site} />
      <SiteFooter site={site} />
    </>
  );
}

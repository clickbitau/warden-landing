import { getContent } from '@/lib/content';
import { buildPageMetadata, SITE_URL } from '@/lib/seo';
import SiteHeader from '@/components/SiteHeader';
import SiteFooter from '@/components/SiteFooter';
import DownloadsPage from '@/components/downloads/DownloadsPage';

export const dynamic = 'force-dynamic';

export function generateMetadata() {
  return buildPageMetadata(
    {
      title: 'Downloads — WardenOS',
      description:
        'Download WardenOS disk images (.img for PCs and USB), virtual machine installer ISOs (.iso for UEFI/OVMF), and Debian packages (.deb) with SHA-256 checksums.',
    },
    '/downloads'
  );
}

const DOWNLOADS_JSON_LD = {
  '@context': 'https://schema.org',
  '@type': 'SoftwareApplication',
  name: 'WardenOS',
  applicationCategory: 'NetworkingApplication',
  operatingSystem: 'Linux (x86_64, UEFI)',
  url: `${SITE_URL}/downloads`,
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
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(DOWNLOADS_JSON_LD).replace(/</g, '\\u003c'),
        }}
      />
      <SiteHeader site={site} />
      <DownloadsPage />
      <SiteFooter site={site} />
    </>
  );
}

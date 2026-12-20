import { getContent } from '@/lib/content';
import { normalizeDlOrigin } from '@/lib/downloads';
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
        'Download the WardenOS installer ISO (.iso for PCs via USB and UEFI/OVMF virtual machines) and Debian package (.deb) with SHA-256 checksums.',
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
  const dlOrigin = normalizeDlOrigin(process.env.DL_ORIGIN);
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(DOWNLOADS_JSON_LD).replace(/</g, '\\u003c'),
        }}
      />
      <SiteHeader site={site} />
      <DownloadsPage dlOrigin={dlOrigin} />
      <SiteFooter site={site} />
    </>
  );
}

import { getContent } from '@/lib/content';
import { buildPageMetadata } from '@/lib/seo';
import SiteHeader from '@/components/SiteHeader';
import SiteFooter from '@/components/SiteFooter';
import LegalPage from '@/components/legal/LegalPage';

export const dynamic = 'force-dynamic';
export function generateMetadata() {
  return buildPageMetadata(getContent('legal').seo, '/legal');
}

export default function Page() {
  const site = getContent('site');
  const content = getContent('legal');
  return (
    <>
      <SiteHeader site={site} />
      <LegalPage c={content} />
      <SiteFooter site={site} />
    </>
  );
}

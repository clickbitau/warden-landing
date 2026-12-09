import { getContent } from '@/lib/content';
import SiteHeader from '@/components/SiteHeader';
import SiteFooter from '@/components/SiteFooter';
import LegalPage from '@/components/legal/LegalPage';

export const dynamic = 'force-dynamic';
export function generateMetadata() {
  return getContent('legal').seo;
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

import { getContent } from '@/lib/content';
import { buildPageMetadata } from '@/lib/seo';
import SiteHeader from '@/components/SiteHeader';
import SiteFooter from '@/components/SiteFooter';
import GuidesPage from '@/components/guides/GuidesPage';

export const dynamic = 'force-dynamic';
export function generateMetadata() {
  return buildPageMetadata(getContent('guides').seo, '/guides');
}

export default function Page() {
  const site = getContent('site');
  const content = getContent('guides');
  return (
    <>
      <SiteHeader site={site} />
      <GuidesPage c={content} />
      <SiteFooter site={site} />
    </>
  );
}

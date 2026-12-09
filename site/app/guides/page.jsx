import { getContent } from '@/lib/content';
import SiteHeader from '@/components/SiteHeader';
import SiteFooter from '@/components/SiteFooter';
import GuidesPage from '@/components/guides/GuidesPage';

export const dynamic = 'force-dynamic';
export function generateMetadata() {
  return getContent('guides').seo;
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

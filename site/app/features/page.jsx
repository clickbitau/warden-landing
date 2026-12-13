import { getContent } from '@/lib/content';
import { buildPageMetadata } from '@/lib/seo';
import SiteHeader from '@/components/SiteHeader';
import SiteFooter from '@/components/SiteFooter';
import FeaturesPage from '@/components/features/FeaturesPage';

export const dynamic = 'force-dynamic';
export function generateMetadata() {
  return buildPageMetadata(getContent('features').seo, '/features');
}

export default function Page() {
  const site = getContent('site');
  const content = getContent('features');
  return (
    <>
      <SiteHeader site={site} />
      <FeaturesPage c={content} />
      <SiteFooter site={site} />
    </>
  );
}

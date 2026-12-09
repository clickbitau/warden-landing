import { getContent } from '@/lib/content';
import SiteHeader from '@/components/SiteHeader';
import SiteFooter from '@/components/SiteFooter';
import FeaturesPage from '@/components/features/FeaturesPage';

export const dynamic = 'force-dynamic';
export function generateMetadata() {
  return getContent('features').seo;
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

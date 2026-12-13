import { getContent } from '@/lib/content';
import { buildPageMetadata } from '@/lib/seo';
import SiteHeader from '@/components/SiteHeader';
import SiteFooter from '@/components/SiteFooter';
import HardwarePage from '@/components/hardware/HardwarePage';

export const dynamic = 'force-dynamic';
export function generateMetadata() {
  return buildPageMetadata(getContent('hardware').seo, '/hardware');
}

export default function Page() {
  const site = getContent('site');
  const content = getContent('hardware');
  return (
    <>
      <SiteHeader site={site} />
      <HardwarePage c={content} />
      <SiteFooter site={site} />
    </>
  );
}

import { getContent } from '@/lib/content';
import SiteHeader from '@/components/SiteHeader';
import SiteFooter from '@/components/SiteFooter';
import HardwarePage from '@/components/hardware/HardwarePage';

export const dynamic = 'force-dynamic';
export function generateMetadata() {
  return getContent('hardware').seo;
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

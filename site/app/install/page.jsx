import { getContent } from '@/lib/content';
import { buildPageMetadata } from '@/lib/seo';
import SiteHeader from '@/components/SiteHeader';
import SiteFooter from '@/components/SiteFooter';
import InstallPage from '@/components/install/InstallPage';

export const dynamic = 'force-dynamic';
export function generateMetadata() {
  return buildPageMetadata(getContent('install').seo, '/install');
}

export default function Page() {
  const site = getContent('site');
  const content = getContent('install');
  return (
    <>
      <SiteHeader site={site} />
      <InstallPage c={content} />
      <SiteFooter site={site} />
    </>
  );
}

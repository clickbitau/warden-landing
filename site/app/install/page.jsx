import { getContent } from '@/lib/content';
import SiteHeader from '@/components/SiteHeader';
import SiteFooter from '@/components/SiteFooter';
import InstallPage from '@/components/install/InstallPage';

export const dynamic = 'force-dynamic';
export function generateMetadata() {
  return getContent('install').seo;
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

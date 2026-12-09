import { getContent } from '@/lib/content';
import SiteHeader from '@/components/SiteHeader';
import SiteFooter from '@/components/SiteFooter';
import HomePage from '@/components/home/HomePage';

export const dynamic = 'force-dynamic';
export function generateMetadata() {
  return getContent('home').seo;
}

export default function Page() {
  const site = getContent('site');
  const home = getContent('home');
  return (
    <>
      <SiteHeader site={site} />
      <HomePage c={home} site={site} />
      <SiteFooter site={site} />
    </>
  );
}

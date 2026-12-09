import { getEditable, PAGE_KEYS } from '@/lib/content';
import SiteHeader from '@/components/SiteHeader';
import SiteFooter from '@/components/SiteFooter';
import HomePage from '@/components/home/HomePage';
import FeaturesPage from '@/components/features/FeaturesPage';
import GuidesPage from '@/components/guides/GuidesPage';
import HardwarePage from '@/components/hardware/HardwarePage';
import InstallPage from '@/components/install/InstallPage';
import LegalPage from '@/components/legal/LegalPage';

export const dynamic = 'force-dynamic';

const RENDERERS = {
  home: (c, site) => <HomePage c={c} site={site} />,
  features: (c) => <FeaturesPage c={c} />,
  guides: (c) => <GuidesPage c={c} />,
  hardware: (c) => <HardwarePage c={c} />,
  install: (c) => <InstallPage c={c} />,
  legal: (c) => <LegalPage c={c} />,
};

export default async function PreviewPage({ params }) {
  const { key } = await params;
  const pageKey = PAGE_KEYS.includes(key) ? key : 'home';
  const site = getEditable('site');
  const c = getEditable(pageKey);
  return (
    <>
      <SiteHeader site={site} />
      {RENDERERS[pageKey](c, site)}
      <SiteFooter site={site} />
    </>
  );
}

import AdminEditor from '@/components/admin/AdminEditor';

export const dynamic = 'force-dynamic';
export const metadata = {
  title: 'WardenOS site — content admin',
  robots: { index: false, follow: false },
};

export default function AdminPage() {
  return <AdminEditor />;
}

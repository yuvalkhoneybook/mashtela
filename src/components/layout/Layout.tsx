import { Outlet, useLocation } from 'react-router-dom';
import Sidebar from './Sidebar';
import Header from './Header';

const PAGE_TITLES: Record<string, string> = {
  '/': 'דשבורד',
  '/inventory': 'ניהול מלאי',
  '/pos': 'קופה',
  '/customers': 'לקוחות',
  '/orders': 'הזמנות',
  '/suppliers': 'ספקים',
  '/reports': 'דוחות וניתוחים',
  '/integrations': 'אינטגרציות',
  '/settings': 'הגדרות',
};

export default function Layout() {
  const { pathname } = useLocation();
  const title = PAGE_TITLES[pathname] ?? 'משתלה';

  return (
    <div className="flex h-screen overflow-hidden bg-gray-50" dir="rtl">
      <Sidebar />
      <div className="flex-1 flex flex-col overflow-hidden">
        <Header title={title} />
        <main className="flex-1 overflow-y-auto p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

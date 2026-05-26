import { NavLink, useLocation } from 'react-router-dom';
import {
  LayoutDashboard, Package, ShoppingCart, Users, ClipboardList,
  Truck, BarChart2, Plug, Settings, ChevronDown, ChevronUp,
  Leaf, Sparkles
} from 'lucide-react';
import { useState } from 'react';
import { useApp } from '../../context/AppContext';

const coreNav = [
  { path: '/', label: 'דשבורד', icon: LayoutDashboard },
  { path: '/inventory', label: 'מלאי', icon: Package },
  { path: '/pos', label: 'קופה', icon: ShoppingCart },
  { path: '/customers', label: 'לקוחות', icon: Users },
  { path: '/orders', label: 'הזמנות', icon: ClipboardList },
];

const advancedNav = [
  { path: '/suppliers', label: 'ספקים', icon: Truck },
  { path: '/reports', label: 'דוחות וניתוחים', icon: BarChart2 },
  { path: '/integrations', label: 'אינטגרציות', icon: Plug },
];

export default function Sidebar() {
  const { settings, orders } = useApp();
  const location = useLocation();
  const [advancedOpen, setAdvancedOpen] = useState(
    advancedNav.some(n => location.pathname.startsWith(n.path))
  );

  const completedOrders = orders.filter(o => o.status === 'completed').length;
  const showAdvanced = completedOrders >= 3 || settings.advancedFeaturesUnlocked;

  return (
    <aside className="w-60 bg-white border-l border-gray-100 flex flex-col h-screen sticky top-0 shadow-sm">
      {/* Logo */}
      <div className="px-5 py-5 border-b border-gray-100">
        <div className="flex items-center gap-2">
          <div className="w-9 h-9 bg-green-600 rounded-xl flex items-center justify-center">
            <Leaf size={20} className="text-white" />
          </div>
          <div>
            <div className="font-bold text-gray-900 text-sm leading-tight">{settings.businessName}</div>
            <div className="text-xs text-gray-400">ניהול עסקי</div>
          </div>
        </div>
      </div>

      {/* Core Nav */}
      <nav className="flex-1 py-3 overflow-y-auto">
        <div className="px-3 mb-1">
          {coreNav.map(({ path, label, icon: Icon }) => (
            <NavLink
              key={path}
              to={path}
              end={path === '/'}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-xl mb-0.5 text-sm transition-all ${
                  isActive
                    ? 'bg-green-50 text-green-700 font-semibold'
                    : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                }`
              }
            >
              <Icon size={18} />
              {label}
            </NavLink>
          ))}
        </div>

        {/* Advanced Features */}
        {showAdvanced ? (
          <div className="px-3 mt-3">
            <button
              onClick={() => setAdvancedOpen(o => !o)}
              className="w-full flex items-center justify-between px-3 py-1.5 text-xs font-semibold text-gray-400 uppercase tracking-wider hover:text-gray-600 transition-colors"
            >
              <span>כלים מתקדמים</span>
              {advancedOpen ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
            </button>
            {advancedOpen && advancedNav.map(({ path, label, icon: Icon }) => (
              <NavLink
                key={path}
                to={path}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3 py-2.5 rounded-xl mb-0.5 text-sm transition-all ${
                    isActive
                      ? 'bg-green-50 text-green-700 font-semibold'
                      : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                  }`
                }
              >
                <Icon size={18} />
                {label}
              </NavLink>
            ))}
          </div>
        ) : (
          <div className="px-3 mt-3">
            <div className="mx-3 p-3 bg-green-50 rounded-xl border border-green-100">
              <div className="flex items-center gap-2 text-green-700 text-xs font-semibold mb-1">
                <Sparkles size={14} />
                <span>כלים מתקדמים</span>
              </div>
              <p className="text-xs text-green-600">בצע {3 - completedOrders} מכירות נוספות לפתיחת דוחות, ספקים ואינטגרציות</p>
            </div>
          </div>
        )}
      </nav>

      {/* Settings */}
      <div className="p-3 border-t border-gray-100">
        <NavLink
          to="/settings"
          className={({ isActive }) =>
            `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm transition-all ${
              isActive
                ? 'bg-green-50 text-green-700 font-semibold'
                : 'text-gray-600 hover:bg-gray-50'
            }`
          }
        >
          <Settings size={18} />
          הגדרות
        </NavLink>
      </div>
    </aside>
  );
}

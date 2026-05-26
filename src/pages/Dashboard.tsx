import { TrendingUp, ShoppingCart, Users, AlertTriangle, Clock, ArrowLeft } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useNavigate } from 'react-router-dom';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';

const DAYS_HE = ['א', 'ב', 'ג', 'ד', 'ה', 'ו', 'ש'];

function fmt(n: number) {
  return '₪' + n.toLocaleString('he-IL', { maximumFractionDigits: 0 });
}

export default function Dashboard() {
  const { orders, products, customers } = useApp();
  const navigate = useNavigate();

  const now = new Date();
  const todayStr = now.toISOString().split('T')[0];
  const todayOrders = orders.filter(o => o.createdAt.startsWith(todayStr) && o.status === 'completed');
  const todaySales = todayOrders.reduce((s, o) => s + o.total, 0);

  const weekStart = new Date(now); weekStart.setDate(now.getDate() - 7);
  const weekOrders = orders.filter(o => new Date(o.createdAt) >= weekStart && o.status === 'completed');
  const weekSales = weekOrders.reduce((s, o) => s + o.total, 0);

  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
  const monthOrders = orders.filter(o => new Date(o.createdAt) >= monthStart && o.status === 'completed');
  const monthSales = monthOrders.reduce((s, o) => s + o.total, 0);

  const lowStock = products.filter(p => p.isActive && p.stock <= p.minStock);
  const pendingOrders = orders.filter(o => o.status === 'pending');

  // Weekly chart data (last 7 days)
  const chartData = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(now); d.setDate(now.getDate() - (6 - i));
    const ds = d.toISOString().split('T')[0];
    const dayOrders = orders.filter(o => o.createdAt.startsWith(ds) && o.status === 'completed');
    const total = dayOrders.reduce((s, o) => s + o.total, 0);
    return { day: DAYS_HE[d.getDay()], total };
  });

  const recentOrders = [...orders].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()).slice(0, 5);

  return (
    <div className="space-y-6">
      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard
          label="מכירות היום"
          value={fmt(todaySales)}
          sub={`${todayOrders.length} עסקאות`}
          icon={<TrendingUp size={20} className="text-green-600" />}
          color="green"
        />
        <KpiCard
          label="מכירות השבוע"
          value={fmt(weekSales)}
          sub={`${weekOrders.length} עסקאות`}
          icon={<ShoppingCart size={20} className="text-blue-600" />}
          color="blue"
        />
        <KpiCard
          label="מכירות החודש"
          value={fmt(monthSales)}
          sub={`${monthOrders.length} עסקאות`}
          icon={<TrendingUp size={20} className="text-purple-600" />}
          color="purple"
        />
        <KpiCard
          label="סה״כ לקוחות"
          value={customers.length.toString()}
          sub={`${pendingOrders.length} הזמנות ממתינות`}
          icon={<Users size={20} className="text-orange-600" />}
          color="orange"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Sales Chart */}
        <div className="lg:col-span-2 bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-bold text-gray-900">מכירות שבועיות</h2>
            <span className="text-xs text-gray-400">7 ימים אחרונים</span>
          </div>
          <ResponsiveContainer width="100%" height={200}>
            <AreaChart data={chartData} margin={{ top: 5, right: 5, bottom: 5, left: 5 }}>
              <defs>
                <linearGradient id="greenGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#16a34a" stopOpacity={0.15} />
                  <stop offset="95%" stopColor="#16a34a" stopOpacity={0} />
                </linearGradient>
              </defs>
              <XAxis dataKey="day" tick={{ fontSize: 12, fill: '#9ca3af' }} axisLine={false} tickLine={false} reversed />
              <YAxis tick={{ fontSize: 11, fill: '#9ca3af' }} axisLine={false} tickLine={false} tickFormatter={v => `₪${v}`} width={55} />
              <Tooltip
                formatter={(v: unknown) => [`₪${Number(v).toLocaleString('he-IL')}`, 'מכירות']}
                contentStyle={{ borderRadius: '12px', border: '1px solid #e5e7eb', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)' }}
              />
              <Area type="monotone" dataKey="total" stroke="#16a34a" strokeWidth={2.5} fill="url(#greenGrad)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Quick Actions */}
        <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
          <h2 className="font-bold text-gray-900 mb-4">פעולות מהירות</h2>
          <div className="space-y-2">
            <ActionBtn label="פתח קופה" sub="מכירה חדשה" color="green" onClick={() => navigate('/pos')} />
            <ActionBtn label="הוסף מוצר" sub="עדכן מלאי" color="blue" onClick={() => navigate('/inventory')} />
            <ActionBtn label="לקוח חדש" sub="הוסף ללקוחות" color="purple" onClick={() => navigate('/customers')} />
            <ActionBtn label="הזמנות פתוחות" sub={`${pendingOrders.length} ממתינות`} color="orange" onClick={() => navigate('/orders')} />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Low Stock Alerts */}
        {lowStock.length > 0 && (
          <div className="bg-white rounded-2xl p-5 shadow-sm border border-amber-100">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <AlertTriangle size={18} className="text-amber-500" />
                <h2 className="font-bold text-gray-900">מלאי נמוך</h2>
              </div>
              <button onClick={() => navigate('/inventory')} className="text-xs text-green-600 hover:text-green-700 flex items-center gap-1">
                כל המלאי <ArrowLeft size={12} />
              </button>
            </div>
            <div className="space-y-2">
              {lowStock.slice(0, 5).map(p => (
                <div key={p.id} className="flex items-center justify-between py-2 border-b border-gray-50 last:border-0">
                  <span className="text-sm text-gray-800">{p.name}</span>
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-gray-400">מינ׳: {p.minStock}</span>
                    <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${p.stock === 0 ? 'bg-red-100 text-red-700' : 'bg-amber-100 text-amber-700'}`}>
                      {p.stock === 0 ? 'אזל' : `נשאר: ${p.stock}`}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Recent Orders */}
        <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Clock size={18} className="text-gray-400" />
              <h2 className="font-bold text-gray-900">עסקאות אחרונות</h2>
            </div>
            <button onClick={() => navigate('/orders')} className="text-xs text-green-600 hover:text-green-700 flex items-center gap-1">
              כל ההזמנות <ArrowLeft size={12} />
            </button>
          </div>
          <div className="space-y-2">
            {recentOrders.map(o => (
              <div key={o.id} className="flex items-center justify-between py-2 border-b border-gray-50 last:border-0">
                <div>
                  <div className="text-sm font-medium text-gray-800">{o.customerName || 'לקוח אנונימי'}</div>
                  <div className="text-xs text-gray-400">{new Date(o.createdAt).toLocaleDateString('he-IL')}</div>
                </div>
                <div className="text-left">
                  <div className="text-sm font-bold text-gray-900">{fmt(o.total)}</div>
                  <StatusBadge status={o.status} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function KpiCard({ label, value, sub, icon, color }: { label: string; value: string; sub: string; icon: React.ReactNode; color: string }) {
  const bg: Record<string, string> = { green: 'bg-green-50', blue: 'bg-blue-50', purple: 'bg-purple-50', orange: 'bg-orange-50' };
  return (
    <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
      <div className={`w-10 h-10 ${bg[color]} rounded-xl flex items-center justify-center mb-3`}>{icon}</div>
      <div className="text-2xl font-bold text-gray-900 mb-0.5">{value}</div>
      <div className="text-xs text-gray-500 font-medium">{label}</div>
      <div className="text-xs text-gray-400 mt-0.5">{sub}</div>
    </div>
  );
}

function ActionBtn({ label, sub, color, onClick }: { label: string; sub: string; color: string; onClick: () => void }) {
  const colors: Record<string, string> = {
    green: 'border-green-100 hover:bg-green-50 text-green-700',
    blue: 'border-blue-100 hover:bg-blue-50 text-blue-700',
    purple: 'border-purple-100 hover:bg-purple-50 text-purple-700',
    orange: 'border-orange-100 hover:bg-orange-50 text-orange-700',
  };
  return (
    <button onClick={onClick} className={`w-full flex items-center justify-between px-4 py-3 rounded-xl border ${colors[color]} transition-colors`}>
      <div className="text-right">
        <div className="text-sm font-semibold">{label}</div>
        <div className="text-xs opacity-70">{sub}</div>
      </div>
      <ArrowLeft size={16} className="opacity-50" />
    </button>
  );
}

function StatusBadge({ status }: { status: string }) {
  const cfg: Record<string, { label: string; class: string }> = {
    completed: { label: 'הושלם', class: 'bg-green-100 text-green-700' },
    pending: { label: 'ממתין', class: 'bg-amber-100 text-amber-700' },
    cancelled: { label: 'בוטל', class: 'bg-red-100 text-red-700' },
    refunded: { label: 'זוכה', class: 'bg-blue-100 text-blue-700' },
  };
  const s = cfg[status] ?? cfg.pending;
  return <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${s.class}`}>{s.label}</span>;
}

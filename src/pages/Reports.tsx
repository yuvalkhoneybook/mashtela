import { useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts';
import { useApp } from '../context/AppContext';
import { CATEGORY_LABELS } from '../types';

const COLORS = ['#16a34a', '#22c55e', '#4ade80', '#86efac', '#bbf7d0', '#059669', '#047857', '#065f46'];

export default function Reports() {
  const { orders, products } = useApp();
  const [period, setPeriod] = useState<'week' | 'month' | '3months'>('month');

  const now = new Date();
  const periodDays = { week: 7, month: 30, '3months': 90 };
  const days = periodDays[period];
  const start = new Date(now); start.setDate(now.getDate() - days);

  const periodOrders = orders.filter(o => new Date(o.createdAt) >= start && o.status === 'completed');
  const totalRevenue = periodOrders.reduce((s, o) => s + o.total, 0);
  const totalVat = periodOrders.reduce((s, o) => s + o.vatAmount, 0);
  const avgOrderValue = periodOrders.length ? totalRevenue / periodOrders.length : 0;

  // Daily sales chart
  const labels = period === 'week' ? 7 : period === 'month' ? 30 : 12;
  const chartData = Array.from({ length: period === '3months' ? 12 : labels }, (_, i) => {
    if (period === '3months') {
      const monthStart = new Date(now.getFullYear(), now.getMonth() - (11 - i), 1);
      const monthEnd = new Date(now.getFullYear(), now.getMonth() - (11 - i) + 1, 0);
      const mo = orders.filter(o => {
        const d = new Date(o.createdAt);
        return d >= monthStart && d <= monthEnd && o.status === 'completed';
      });
      return {
        label: monthStart.toLocaleDateString('he-IL', { month: 'short' }),
        total: parseFloat(mo.reduce((s, o) => s + o.total, 0).toFixed(0)),
      };
    } else {
      const d = new Date(now); d.setDate(now.getDate() - (labels - 1 - i));
      const ds = d.toISOString().split('T')[0];
      const dayOrders = orders.filter(o => o.createdAt.startsWith(ds) && o.status === 'completed');
      return {
        label: d.toLocaleDateString('he-IL', { day: 'numeric', month: 'numeric' }),
        total: parseFloat(dayOrders.reduce((s, o) => s + o.total, 0).toFixed(0)),
      };
    }
  });

  // Category revenue
  const catRevenue: Record<string, number> = {};
  periodOrders.forEach(o => {
    o.items.forEach(item => {
      const product = products.find(p => p.id === item.productId);
      if (product) {
        const cat = CATEGORY_LABELS[product.category] || 'אחר';
        catRevenue[cat] = (catRevenue[cat] || 0) + item.total;
      }
    });
  });
  const pieData = Object.entries(catRevenue)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 7)
    .map(([name, value]) => ({ name, value: parseFloat(value.toFixed(0)) }));

  // Payment methods
  const paymentData: Record<string, number> = {};
  periodOrders.forEach(o => {
    const labels: Record<string, string> = { credit: 'אשראי', cash: 'מזומן', bit: 'ביט', bank_transfer: 'העברה', check: "צ'ק" };
    const label = labels[o.paymentMethod] || o.paymentMethod;
    paymentData[label] = (paymentData[label] || 0) + 1;
  });
  const paymentChartData = Object.entries(paymentData).map(([name, value]) => ({ name, value }));

  // Top products
  const productRevenue: Record<string, { name: string; revenue: number; qty: number }> = {};
  periodOrders.forEach(o => {
    o.items.forEach(item => {
      if (!productRevenue[item.productId]) {
        productRevenue[item.productId] = { name: item.productName, revenue: 0, qty: 0 };
      }
      productRevenue[item.productId].revenue += item.total;
      productRevenue[item.productId].qty += item.quantity;
    });
  });
  const topProducts = Object.values(productRevenue).sort((a, b) => b.revenue - a.revenue).slice(0, 5);

  return (
    <div className="space-y-5">
      {/* Period Filter */}
      <div className="flex items-center gap-2">
        {([['week', 'שבוע אחרון'], ['month', 'חודש אחרון'], ['3months', '3 חודשים']] as const).map(([val, label]) => (
          <button key={val} onClick={() => setPeriod(val)}
            className={`px-4 py-2 rounded-xl text-sm font-medium transition-colors ${period === val ? 'bg-green-600 text-white' : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-50'}`}>
            {label}
          </button>
        ))}
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard label="סה״כ הכנסות" value={`₪${totalRevenue.toLocaleString('he-IL', { maximumFractionDigits: 0 })}`} color="green" />
        <KpiCard label="עסקאות" value={periodOrders.length.toString()} color="blue" />
        <KpiCard label="ממוצע לעסקה" value={`₪${avgOrderValue.toFixed(0)}`} color="purple" />
        <KpiCard label="מע״מ לתשלום" value={`₪${totalVat.toFixed(0)}`} color="orange" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Sales Chart */}
        <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm">
          <h3 className="font-bold text-gray-900 mb-4">מכירות לפי {period === '3months' ? 'חודש' : 'יום'}</h3>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={chartData} margin={{ top: 5, right: 5, bottom: 5, left: 5 }}>
              <XAxis dataKey="label" tick={{ fontSize: 10, fill: '#9ca3af' }} axisLine={false} tickLine={false} reversed />
              <YAxis tick={{ fontSize: 11, fill: '#9ca3af' }} axisLine={false} tickLine={false} tickFormatter={v => `₪${v}`} width={60} />
              <Tooltip formatter={(v: unknown) => [`₪${Number(v).toLocaleString('he-IL')}`, 'מכירות']}
                contentStyle={{ borderRadius: '12px', border: '1px solid #e5e7eb' }} />
              <Bar dataKey="total" fill="#16a34a" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Category Pie */}
        <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm">
          <h3 className="font-bold text-gray-900 mb-4">הכנסות לפי קטגוריה</h3>
          {pieData.length > 0 ? (
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie data={pieData} cx="50%" cy="50%" innerRadius={50} outerRadius={80} paddingAngle={3} dataKey="value">
                  {pieData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Pie>
                <Legend formatter={(v) => <span className="text-xs text-gray-600">{v}</span>} />
                <Tooltip formatter={(v: unknown) => [`₪${Number(v).toLocaleString('he-IL')}`, '']} contentStyle={{ borderRadius: '12px' }} />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex items-center justify-center h-52 text-gray-400 text-sm">אין נתונים לתקופה זו</div>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Top Products */}
        <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm">
          <h3 className="font-bold text-gray-900 mb-4">מוצרים מובילים</h3>
          {topProducts.length === 0 ? (
            <div className="text-center py-8 text-gray-400 text-sm">אין נתונים</div>
          ) : (
            <div className="space-y-3">
              {topProducts.map((p, i) => (
                <div key={i} className="flex items-center gap-3">
                  <div className="w-6 h-6 bg-green-100 rounded-full flex items-center justify-center text-xs font-bold text-green-700">{i + 1}</div>
                  <div className="flex-1">
                    <div className="text-sm font-medium text-gray-800">{p.name}</div>
                    <div className="text-xs text-gray-400">{p.qty} יח׳ נמכרו</div>
                  </div>
                  <div className="font-bold text-gray-900 text-sm">₪{p.revenue.toLocaleString('he-IL', { maximumFractionDigits: 0 })}</div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Payment Methods */}
        <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm">
          <h3 className="font-bold text-gray-900 mb-4">אמצעי תשלום</h3>
          {paymentChartData.length === 0 ? (
            <div className="text-center py-8 text-gray-400 text-sm">אין נתונים</div>
          ) : (
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={paymentChartData} layout="vertical" margin={{ top: 5, right: 20, bottom: 5, left: 30 }}>
                <XAxis type="number" tick={{ fontSize: 11, fill: '#9ca3af' }} axisLine={false} tickLine={false} />
                <YAxis type="category" dataKey="name" tick={{ fontSize: 12, fill: '#6b7280' }} axisLine={false} tickLine={false} width={55} />
                <Tooltip formatter={(v: unknown) => [Number(v) + ' עסקאות', '']} contentStyle={{ borderRadius: '12px' }} />
                <Bar dataKey="value" fill="#22c55e" radius={[0, 6, 6, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      {/* VAT Report */}
      <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm">
        <h3 className="font-bold text-gray-900 mb-4">סיכום מע״מ לדיווח</h3>
        <div className="grid grid-cols-3 gap-4">
          <div className="bg-blue-50 rounded-xl p-4">
            <div className="text-xl font-bold text-blue-800">₪{totalRevenue.toFixed(2)}</div>
            <div className="text-xs text-blue-600 mt-0.5">מחזור כולל</div>
          </div>
          <div className="bg-gray-50 rounded-xl p-4">
            <div className="text-xl font-bold text-gray-800">₪{(totalRevenue - totalVat).toFixed(2)}</div>
            <div className="text-xs text-gray-600 mt-0.5">לפני מע״מ</div>
          </div>
          <div className="bg-green-50 rounded-xl p-4">
            <div className="text-xl font-bold text-green-800">₪{totalVat.toFixed(2)}</div>
            <div className="text-xs text-green-600 mt-0.5">מע״מ לתשלום (18%)</div>
          </div>
        </div>
      </div>
    </div>
  );
}

function KpiCard({ label, value, color }: { label: string; value: string; color: string }) {
  const bg: Record<string, string> = { green: 'border-green-100 bg-green-50', blue: 'border-blue-100 bg-blue-50', purple: 'border-purple-100 bg-purple-50', orange: 'border-orange-100 bg-orange-50' };
  const text: Record<string, string> = { green: 'text-green-800', blue: 'text-blue-800', purple: 'text-purple-800', orange: 'text-orange-800' };
  return (
    <div className={`rounded-2xl p-4 border ${bg[color]}`}>
      <div className={`text-xl font-bold ${text[color]}`}>{value}</div>
      <div className="text-xs text-gray-500 mt-0.5 font-medium">{label}</div>
    </div>
  );
}

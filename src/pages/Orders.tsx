import { useState } from 'react';
import { Search, Eye, X, ClipboardList } from 'lucide-react';
import { useApp } from '../context/AppContext';
import type { Order, OrderStatus } from '../types';
import { ORDER_STATUS_LABELS, PAYMENT_METHOD_LABELS } from '../types';

export default function Orders() {
  const { orders, setOrders, showToast, settings } = useApp();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [sourceFilter, setSourceFilter] = useState<string>('all');
  const [viewOrder, setViewOrder] = useState<Order | null>(null);

  const filtered = orders.filter(o => {
    if (search && !o.orderNumber.toLowerCase().includes(search.toLowerCase()) && !(o.customerName ?? '').includes(search)) return false;
    if (statusFilter !== 'all' && o.status !== statusFilter) return false;
    if (sourceFilter !== 'all' && o.source !== sourceFilter) return false;
    return true;
  }).sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  const totalRevenue = orders.filter(o => o.status === 'completed').reduce((s, o) => s + o.total, 0);

  const statusCfg: Record<OrderStatus, { label: string; cls: string }> = {
    completed: { label: 'הושלם', cls: 'bg-green-100 text-green-700' },
    pending: { label: 'ממתין', cls: 'bg-amber-100 text-amber-700' },
    cancelled: { label: 'בוטל', cls: 'bg-red-100 text-red-700' },
    refunded: { label: 'זוכה', cls: 'bg-blue-100 text-blue-700' },
  };

  const sourceCfg: Record<string, string> = { pos: 'קופה', online: 'אונליין', phone: 'טלפון' };

  function markStatus(id: string, status: OrderStatus) {
    setOrders(prev => prev.map(o => o.id === id ? { ...o, status } : o));
    showToast(`הזמנה עודכנה ל${ORDER_STATUS_LABELS[status]}`);
    if (viewOrder?.id === id) setViewOrder(o => o ? { ...o, status } : null);
  }

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-4 gap-3">
        {(['completed', 'pending', 'cancelled', 'refunded'] as OrderStatus[]).map(s => (
          <div key={s} className="bg-white rounded-xl p-3.5 border border-gray-100 shadow-sm">
            <div className="text-2xl font-bold text-gray-900">{orders.filter(o => o.status === s).length}</div>
            <div className={`text-xs font-medium mt-0.5 ${statusCfg[s].cls.replace('bg-', 'text-').replace('-100', '-700')}`}>{statusCfg[s].label}</div>
          </div>
        ))}
      </div>

      <div className="flex items-center gap-3 flex-wrap">
        <div className="relative">
          <Search size={16} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="חיפוש לפי מספר הזמנה או שם..." className="pr-9 pl-4 py-2.5 rounded-xl border border-gray-200 text-sm w-64 focus:outline-none focus:ring-2 focus:ring-green-500 bg-white" />
        </div>
        <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)} className="px-3 py-2.5 rounded-xl border border-gray-200 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-green-500">
          <option value="all">כל הסטטוסים</option>
          {Object.entries(ORDER_STATUS_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
        </select>
        <select value={sourceFilter} onChange={e => setSourceFilter(e.target.value)} className="px-3 py-2.5 rounded-xl border border-gray-200 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-green-500">
          <option value="all">כל הערוצים</option>
          <option value="pos">קופה</option>
          <option value="online">אונליין</option>
          <option value="phone">טלפון</option>
        </select>
        <div className="mr-auto text-sm font-semibold text-gray-600">
          סה״כ הכנסות: <span className="text-green-700">₪{totalRevenue.toLocaleString('he-IL', { maximumFractionDigits: 0 })}</span>
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-gray-100 bg-gray-50">
              <th className="text-right px-4 py-3 font-semibold text-gray-500 text-xs uppercase tracking-wider">מס׳ הזמנה</th>
              <th className="text-right px-4 py-3 font-semibold text-gray-500 text-xs uppercase tracking-wider">לקוח</th>
              <th className="text-right px-4 py-3 font-semibold text-gray-500 text-xs uppercase tracking-wider">תאריך</th>
              <th className="text-right px-4 py-3 font-semibold text-gray-500 text-xs uppercase tracking-wider">ערוץ</th>
              <th className="text-right px-4 py-3 font-semibold text-gray-500 text-xs uppercase tracking-wider">תשלום</th>
              <th className="text-right px-4 py-3 font-semibold text-gray-500 text-xs uppercase tracking-wider">סה״כ</th>
              <th className="text-right px-4 py-3 font-semibold text-gray-500 text-xs uppercase tracking-wider">סטטוס</th>
              <th className="px-4 py-3"></th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr><td colSpan={8} className="text-center py-12 text-gray-400">
                <ClipboardList size={32} className="mx-auto mb-2 opacity-30" />
                לא נמצאו הזמנות
              </td></tr>
            ) : filtered.map(o => (
              <tr key={o.id} className="border-b border-gray-50 hover:bg-gray-50 transition-colors cursor-pointer" onClick={() => setViewOrder(o)}>
                <td className="px-4 py-3 font-mono font-semibold text-gray-700">{o.orderNumber}</td>
                <td className="px-4 py-3 font-medium text-gray-900">{o.customerName || 'לקוח אנונימי'}</td>
                <td className="px-4 py-3 text-gray-500 text-xs">{new Date(o.createdAt).toLocaleDateString('he-IL')} {new Date(o.createdAt).toLocaleTimeString('he-IL', { hour: '2-digit', minute: '2-digit' })}</td>
                <td className="px-4 py-3"><span className="bg-gray-100 text-gray-600 text-xs px-2 py-0.5 rounded-full">{sourceCfg[o.source]}</span></td>
                <td className="px-4 py-3 text-gray-600 text-xs">{PAYMENT_METHOD_LABELS[o.paymentMethod]}</td>
                <td className="px-4 py-3 font-bold text-gray-900">₪{o.total.toFixed(2)}</td>
                <td className="px-4 py-3"><span className={`text-xs px-2.5 py-1 rounded-full font-medium ${statusCfg[o.status].cls}`}>{statusCfg[o.status].label}</span></td>
                <td className="px-4 py-3" onClick={e => e.stopPropagation()}>
                  <button onClick={() => setViewOrder(o)} className="p-1.5 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors">
                    <Eye size={15} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Order Detail */}
      {viewOrder && (
        <div className="fixed inset-0 bg-black/30 z-50 flex justify-end" onClick={e => e.target === e.currentTarget && setViewOrder(null)}>
          <div className="w-full max-w-lg bg-white h-full shadow-2xl overflow-y-auto">
            <div className="p-5 border-b border-gray-100 flex items-center justify-between">
              <div>
                <h2 className="font-bold text-lg text-gray-900">{viewOrder.orderNumber}</h2>
                <div className="text-xs text-gray-400">{new Date(viewOrder.createdAt).toLocaleString('he-IL')}</div>
              </div>
              <button onClick={() => setViewOrder(null)}><X size={22} className="text-gray-400" /></button>
            </div>
            <div className="p-5 space-y-5">
              <div className="grid grid-cols-2 gap-3 text-sm">
                <Info label="לקוח" value={viewOrder.customerName || 'אנונימי'} />
                <Info label="ערוץ" value={sourceCfg[viewOrder.source]} />
                <Info label="תשלום" value={PAYMENT_METHOD_LABELS[viewOrder.paymentMethod]} />
                <Info label="סטטוס" value={<span className={`px-2.5 py-1 rounded-full text-xs font-medium ${statusCfg[viewOrder.status].cls}`}>{statusCfg[viewOrder.status].label}</span>} />
              </div>

              <div>
                <h3 className="font-bold text-gray-900 mb-3">פריטים</h3>
                <div className="space-y-2">
                  {viewOrder.items.map((item, i) => (
                    <div key={i} className="flex justify-between items-center p-3 bg-gray-50 rounded-xl">
                      <div>
                        <div className="text-sm font-medium text-gray-800">{item.productName}</div>
                        <div className="text-xs text-gray-400">{item.quantity} × ₪{item.unitPrice}{item.discount > 0 ? ` (הנחה ${item.discount}%)` : ''}</div>
                      </div>
                      <div className="font-bold text-gray-900">₪{item.total.toFixed(2)}</div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-gray-50 rounded-xl p-4 space-y-1.5 text-sm">
                <div className="flex justify-between text-gray-600"><span>לפני מע״מ</span><span>₪{viewOrder.subtotal.toFixed(2)}</span></div>
                <div className="flex justify-between text-gray-600"><span>מע״מ</span><span>₪{viewOrder.vatAmount.toFixed(2)}</span></div>
                <div className="h-px bg-gray-200 my-1" />
                <div className="flex justify-between font-bold text-base"><span>סה״כ</span><span className="text-green-700">₪{viewOrder.total.toFixed(2)}</span></div>
              </div>

              {viewOrder.status === 'pending' && (
                <div className="flex gap-2">
                  <button onClick={() => markStatus(viewOrder.id, 'completed')} className="flex-1 py-2.5 bg-green-600 hover:bg-green-700 text-white rounded-xl text-sm font-semibold transition-colors">אשר הזמנה</button>
                  <button onClick={() => markStatus(viewOrder.id, 'cancelled')} className="flex-1 py-2.5 bg-red-50 hover:bg-red-100 text-red-700 rounded-xl text-sm font-semibold transition-colors">בטל הזמנה</button>
                </div>
              )}
              {viewOrder.status === 'completed' && (
                <button onClick={() => markStatus(viewOrder.id, 'refunded')} className="w-full py-2.5 bg-blue-50 hover:bg-blue-100 text-blue-700 rounded-xl text-sm font-semibold transition-colors">בצע זיכוי</button>
              )}

              {settings.hashavshevet_connected && (
                <button className="w-full py-2.5 border border-green-200 text-green-700 rounded-xl text-sm font-medium hover:bg-green-50">
                  שלח לחשבונית ירוקה
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function Info({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="bg-gray-50 rounded-xl p-3">
      <div className="text-xs text-gray-400 mb-0.5">{label}</div>
      <div className="font-medium text-gray-900">{value}</div>
    </div>
  );
}

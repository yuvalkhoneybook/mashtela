import { useState } from 'react';
import { Plus, Search, Edit2, Phone, Mail, Star, X, Users, TrendingUp } from 'lucide-react';
import { useApp } from '../context/AppContext';
import type { Customer, CustomerType } from '../types';
import { CUSTOMER_TYPE_LABELS } from '../types';

function newCustomer(): Omit<Customer, 'id' | 'createdAt' | 'totalPurchases' | 'loyaltyPoints'> {
  return { name: '', phone: '', email: '', address: '', taxId: '', type: 'retail', notes: '' };
}

export default function Customers() {
  const { customers, orders, setCustomers, showToast, settings } = useApp();
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState<string>('all');
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState<Customer | null>(null);
  const [form, setForm] = useState<Omit<Customer, 'id' | 'createdAt' | 'totalPurchases' | 'loyaltyPoints'>>(newCustomer());
  const [viewCustomer, setViewCustomer] = useState<Customer | null>(null);

  const filtered = customers.filter(c => {
    if (search && !c.name.includes(search) && !c.phone.includes(search) && !(c.email ?? '').includes(search)) return false;
    if (typeFilter !== 'all' && c.type !== typeFilter) return false;
    return true;
  });

  function openAdd() {
    setEditing(null);
    setForm(newCustomer());
    setShowModal(true);
  }

  function openEdit(c: Customer) {
    setEditing(c);
    setForm({ name: c.name, phone: c.phone, email: c.email ?? '', address: c.address ?? '', taxId: c.taxId ?? '', type: c.type, notes: c.notes ?? '' });
    setShowModal(true);
  }

  function save() {
    if (!form.name.trim() || !form.phone.trim()) { showToast('נא למלא שם וטלפון', 'error'); return; }
    const now = new Date().toISOString().split('T')[0];
    if (editing) {
      setCustomers(prev => prev.map(c => c.id === editing.id ? { ...c, ...form } : c));
      showToast('הלקוח עודכן בהצלחה');
    } else {
      setCustomers(prev => [...prev, { ...form, id: 'c' + Date.now(), createdAt: now, loyaltyPoints: 0, totalPurchases: 0 }]);
      showToast('הלקוח נוסף בהצלחה');
    }
    setShowModal(false);
  }

  const typeColors: Record<CustomerType, string> = {
    retail: 'bg-blue-100 text-blue-700',
    contractor: 'bg-purple-100 text-purple-700',
    municipality: 'bg-green-100 text-green-700',
    wholesale: 'bg-orange-100 text-orange-700',
  };

  const customerOrders = viewCustomer ? orders.filter(o => o.customerId === viewCustomer.id) : [];

  return (
    <div className="space-y-5">
      <div className="flex items-center gap-3 justify-between flex-wrap">
        <div className="flex items-center gap-3 flex-1 flex-wrap">
          <div className="relative">
            <Search size={16} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input value={search} onChange={e => setSearch(e.target.value)} placeholder="שם, טלפון או אימייל..." className="pr-9 pl-4 py-2.5 rounded-xl border border-gray-200 text-sm w-60 focus:outline-none focus:ring-2 focus:ring-green-500 bg-white" />
          </div>
          <select value={typeFilter} onChange={e => setTypeFilter(e.target.value)} className="px-3 py-2.5 rounded-xl border border-gray-200 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-green-500">
            <option value="all">כל הסוגים</option>
            {Object.entries(CUSTOMER_TYPE_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </select>
        </div>
        <button onClick={openAdd} className="flex items-center gap-2 bg-green-600 hover:bg-green-700 text-white px-4 py-2.5 rounded-xl text-sm font-semibold transition-colors shadow-sm">
          <Plus size={18} />לקוח חדש
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-4 gap-3">
        {Object.entries(CUSTOMER_TYPE_LABELS).map(([type, label]) => (
          <div key={type} className="bg-white rounded-xl p-3.5 border border-gray-100 shadow-sm">
            <div className="text-2xl font-bold text-gray-900">{customers.filter(c => c.type === type).length}</div>
            <div className="text-xs text-gray-500 mt-0.5">{label}</div>
          </div>
        ))}
      </div>

      {/* Customer Table */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-gray-100 bg-gray-50">
              <th className="text-right px-4 py-3 font-semibold text-gray-500 text-xs uppercase tracking-wider">שם</th>
              <th className="text-right px-4 py-3 font-semibold text-gray-500 text-xs uppercase tracking-wider">טלפון</th>
              <th className="text-right px-4 py-3 font-semibold text-gray-500 text-xs uppercase tracking-wider">סוג</th>
              <th className="text-right px-4 py-3 font-semibold text-gray-500 text-xs uppercase tracking-wider">סה״כ רכישות</th>
              <th className="text-right px-4 py-3 font-semibold text-gray-500 text-xs uppercase tracking-wider">נקודות</th>
              <th className="text-right px-4 py-3 font-semibold text-gray-500 text-xs uppercase tracking-wider">רכישה אחרונה</th>
              <th className="px-4 py-3"></th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr><td colSpan={7} className="text-center py-12 text-gray-400">
                <Users size={32} className="mx-auto mb-2 opacity-30" />
                לא נמצאו לקוחות
              </td></tr>
            ) : filtered.map(c => (
              <tr key={c.id} className="border-b border-gray-50 hover:bg-gray-50 transition-colors cursor-pointer" onClick={() => setViewCustomer(c)}>
                <td className="px-4 py-3">
                  <div className="font-semibold text-gray-900">{c.name}</div>
                  {c.email && <div className="text-xs text-gray-400">{c.email}</div>}
                </td>
                <td className="px-4 py-3 text-gray-600 text-sm">{c.phone}</td>
                <td className="px-4 py-3">
                  <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${typeColors[c.type]}`}>{CUSTOMER_TYPE_LABELS[c.type]}</span>
                </td>
                <td className="px-4 py-3 font-semibold text-gray-900">₪{c.totalPurchases.toLocaleString('he-IL')}</td>
                <td className="px-4 py-3">
                  {settings.enableLoyalty && c.type === 'retail' ? (
                    <div className="flex items-center gap-1 text-amber-600"><Star size={13} fill="currentColor" /><span className="text-sm font-medium">{c.loyaltyPoints}</span></div>
                  ) : <span className="text-gray-300">—</span>}
                </td>
                <td className="px-4 py-3 text-gray-500 text-sm">
                  {c.lastPurchase ? new Date(c.lastPurchase).toLocaleDateString('he-IL') : '—'}
                </td>
                <td className="px-4 py-3" onClick={e => e.stopPropagation()}>
                  <button onClick={() => openEdit(c)} className="p-1.5 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors">
                    <Edit2 size={15} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Customer Detail Slide-Over */}
      {viewCustomer && (
        <div className="fixed inset-0 bg-black/30 z-50 flex justify-end" onClick={e => e.target === e.currentTarget && setViewCustomer(null)}>
          <div className="w-full max-w-md bg-white h-full shadow-2xl overflow-y-auto animate-slide-in">
            <div className="p-5 border-b border-gray-100 flex items-center justify-between">
              <h2 className="font-bold text-lg text-gray-900">{viewCustomer.name}</h2>
              <button onClick={() => setViewCustomer(null)}><X size={22} className="text-gray-400" /></button>
            </div>
            <div className="p-5 space-y-5">
              <div className="flex items-center gap-3">
                <span className={`text-sm px-3 py-1 rounded-full font-medium ${typeColors[viewCustomer.type]}`}>{CUSTOMER_TYPE_LABELS[viewCustomer.type]}</span>
                {viewCustomer.taxId && <span className="text-xs text-gray-400">ח.פ. {viewCustomer.taxId}</span>}
              </div>
              <div className="grid grid-cols-2 gap-3">
                <a href={`tel:${viewCustomer.phone}`} className="flex items-center gap-2 bg-gray-50 rounded-xl p-3 hover:bg-green-50 transition-colors">
                  <Phone size={16} className="text-green-600" />
                  <span className="text-sm">{viewCustomer.phone}</span>
                </a>
                {viewCustomer.email && (
                  <a href={`mailto:${viewCustomer.email}`} className="flex items-center gap-2 bg-gray-50 rounded-xl p-3 hover:bg-blue-50 transition-colors">
                    <Mail size={16} className="text-blue-600" />
                    <span className="text-sm truncate">{viewCustomer.email}</span>
                  </a>
                )}
              </div>
              {viewCustomer.address && <div className="text-sm text-gray-600 bg-gray-50 rounded-xl p-3">{viewCustomer.address}</div>}
              {viewCustomer.notes && (
                <div className="bg-amber-50 rounded-xl p-3 border border-amber-100">
                  <div className="text-xs font-semibold text-amber-700 mb-1">הערות</div>
                  <div className="text-sm text-amber-800">{viewCustomer.notes}</div>
                </div>
              )}

              <div className="grid grid-cols-2 gap-3">
                <div className="bg-green-50 rounded-xl p-4">
                  <div className="text-xl font-bold text-green-800">₪{viewCustomer.totalPurchases.toLocaleString('he-IL')}</div>
                  <div className="text-xs text-green-600 mt-0.5">סה״כ רכישות</div>
                </div>
                {settings.enableLoyalty && viewCustomer.type === 'retail' && (
                  <div className="bg-amber-50 rounded-xl p-4">
                    <div className="flex items-center gap-1.5">
                      <Star size={16} className="text-amber-500" fill="currentColor" />
                      <span className="text-xl font-bold text-amber-800">{viewCustomer.loyaltyPoints}</span>
                    </div>
                    <div className="text-xs text-amber-600 mt-0.5">נקודות נאמנות</div>
                  </div>
                )}
              </div>

              <div>
                <h3 className="font-bold text-gray-900 mb-3 flex items-center gap-2"><TrendingUp size={16} />היסטוריית רכישות</h3>
                {customerOrders.length === 0 ? (
                  <div className="text-center py-6 text-gray-400 text-sm">אין רכישות קודמות</div>
                ) : (
                  <div className="space-y-2">
                    {customerOrders.map(o => (
                      <div key={o.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-xl">
                        <div>
                          <div className="text-sm font-medium text-gray-800">{o.orderNumber}</div>
                          <div className="text-xs text-gray-400">{new Date(o.createdAt).toLocaleDateString('he-IL')} · {o.items.length} פריטים</div>
                        </div>
                        <div className="text-left">
                          <div className="text-sm font-bold text-gray-900">₪{o.total.toFixed(2)}</div>
                          <div className="text-xs text-gray-400">{CUSTOMER_TYPE_LABELS[viewCustomer.type]}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Add/Edit Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4" onClick={e => e.target === e.currentTarget && setShowModal(false)}>
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg">
            <div className="flex items-center justify-between p-5 border-b border-gray-100">
              <h2 className="text-lg font-bold text-gray-900">{editing ? 'עריכת לקוח' : 'לקוח חדש'}</h2>
              <button onClick={() => setShowModal(false)}><X size={22} className="text-gray-400" /></button>
            </div>
            <div className="p-5 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <Field label="שם מלא *">
                  <input value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} className={inp} placeholder="ישראל ישראלי" />
                </Field>
                <Field label="טלפון *">
                  <input value={form.phone} onChange={e => setForm(f => ({ ...f, phone: e.target.value }))} className={inp} placeholder="054-1234567" />
                </Field>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <Field label="אימייל">
                  <input value={form.email ?? ''} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} className={inp} placeholder="email@example.com" type="email" />
                </Field>
                <Field label="סוג לקוח">
                  <select value={form.type} onChange={e => setForm(f => ({ ...f, type: e.target.value as CustomerType }))} className={inp}>
                    {Object.entries(CUSTOMER_TYPE_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                  </select>
                </Field>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <Field label="כתובת">
                  <input value={form.address ?? ''} onChange={e => setForm(f => ({ ...f, address: e.target.value }))} className={inp} placeholder="רחוב, עיר" />
                </Field>
                <Field label="ח.פ. / ע.מ.">
                  <input value={form.taxId ?? ''} onChange={e => setForm(f => ({ ...f, taxId: e.target.value }))} className={inp} placeholder="514..." />
                </Field>
              </div>
              <Field label="הערות">
                <textarea value={form.notes ?? ''} onChange={e => setForm(f => ({ ...f, notes: e.target.value }))} className={inp + ' resize-none h-20'} placeholder="הערות על הלקוח..." />
              </Field>
            </div>
            <div className="flex gap-3 p-5 border-t border-gray-100 justify-end">
              <button onClick={() => setShowModal(false)} className="px-4 py-2.5 rounded-xl border border-gray-200 text-sm font-medium text-gray-600 hover:bg-gray-50">ביטול</button>
              <button onClick={save} className="px-6 py-2.5 rounded-xl bg-green-600 hover:bg-green-700 text-white text-sm font-semibold">{editing ? 'שמור שינויים' : 'הוסף לקוח'}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

const inp = "w-full px-3 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent bg-white";
function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return <div><label className="block text-xs font-semibold text-gray-600 mb-1.5">{label}</label>{children}</div>;
}

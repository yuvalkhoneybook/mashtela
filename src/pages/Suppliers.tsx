import { useState } from 'react';
import { Plus, Phone, Mail, Edit2, Truck, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import type { Supplier, ProductCategory } from '../types';
import { CATEGORY_LABELS } from '../types';

function newSupplier(): Omit<Supplier, 'id' | 'createdAt'> {
  return { name: '', contactName: '', phone: '', email: '', address: '', taxId: '', categories: [], paymentTerms: '', notes: '', isActive: true };
}

export default function Suppliers() {
  const { suppliers, setSuppliers, products, showToast } = useApp();
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState<Supplier | null>(null);
  const [form, setForm] = useState<Omit<Supplier, 'id' | 'createdAt'>>(newSupplier());

  const activeSuppliers = suppliers.filter(s => s.isActive);

  function openAdd() { setEditing(null); setForm(newSupplier()); setShowModal(true); }
  function openEdit(s: Supplier) { setEditing(s); setForm({ ...s }); setShowModal(true); }

  function save() {
    if (!form.name.trim() || !form.phone.trim()) { showToast('נא למלא שם וטלפון', 'error'); return; }
    if (editing) {
      setSuppliers(prev => prev.map(s => s.id === editing.id ? { ...form, id: editing.id, createdAt: editing.createdAt } : s));
      showToast('הספק עודכן');
    } else {
      setSuppliers(prev => [...prev, { ...form, id: 's' + Date.now(), createdAt: new Date().toISOString().split('T')[0] }]);
      showToast('הספק נוסף');
    }
    setShowModal(false);
  }

  function toggleCategory(cat: ProductCategory) {
    setForm(f => ({
      ...f,
      categories: f.categories.includes(cat) ? f.categories.filter(c => c !== cat) : [...f.categories, cat],
    }));
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div className="text-sm text-gray-500">{activeSuppliers.length} ספקים פעילים</div>
        <button onClick={openAdd} className="flex items-center gap-2 bg-green-600 hover:bg-green-700 text-white px-4 py-2.5 rounded-xl text-sm font-semibold transition-colors shadow-sm">
          <Plus size={18} />ספק חדש
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {activeSuppliers.map(s => {
          const supplierProducts = products.filter(p => p.supplier === s.id && p.isActive);
          return (
            <div key={s.id} className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm">
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-blue-100 rounded-xl flex items-center justify-center">
                    <Truck size={20} className="text-blue-600" />
                  </div>
                  <div>
                    <div className="font-bold text-gray-900">{s.name}</div>
                    {s.contactName && <div className="text-xs text-gray-400">{s.contactName}</div>}
                  </div>
                </div>
                <button onClick={() => openEdit(s)} className="p-1.5 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors">
                  <Edit2 size={15} />
                </button>
              </div>

              <div className="flex flex-wrap gap-2 mb-3">
                <a href={`tel:${s.phone}`} className="flex items-center gap-1.5 text-xs text-gray-600 bg-gray-50 px-2.5 py-1.5 rounded-lg hover:bg-green-50 hover:text-green-700 transition-colors">
                  <Phone size={12} />{s.phone}
                </a>
                {s.email && (
                  <a href={`mailto:${s.email}`} className="flex items-center gap-1.5 text-xs text-gray-600 bg-gray-50 px-2.5 py-1.5 rounded-lg hover:bg-blue-50 hover:text-blue-700 transition-colors">
                    <Mail size={12} />{s.email}
                  </a>
                )}
              </div>

              {s.categories.length > 0 && (
                <div className="flex flex-wrap gap-1.5 mb-3">
                  {s.categories.map(c => (
                    <span key={c} className="bg-green-50 text-green-700 text-xs px-2 py-0.5 rounded-full">{CATEGORY_LABELS[c]}</span>
                  ))}
                </div>
              )}

              <div className="flex items-center justify-between text-xs text-gray-500">
                <div>{supplierProducts.length} מוצרים ממשתלה זו</div>
                {s.paymentTerms && <div className="bg-gray-50 px-2 py-1 rounded-lg">{s.paymentTerms}</div>}
              </div>

              {s.notes && (
                <div className="mt-3 text-xs text-gray-500 bg-gray-50 rounded-lg p-2">{s.notes}</div>
              )}
            </div>
          );
        })}
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4" onClick={e => e.target === e.currentTarget && setShowModal(false)}>
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between p-5 border-b border-gray-100">
              <h2 className="text-lg font-bold text-gray-900">{editing ? 'עריכת ספק' : 'ספק חדש'}</h2>
              <button onClick={() => setShowModal(false)}><X size={22} className="text-gray-400" /></button>
            </div>
            <div className="p-5 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <F label="שם הספק *"><input value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} className={inp} /></F>
                <F label="איש קשר"><input value={form.contactName ?? ''} onChange={e => setForm(f => ({ ...f, contactName: e.target.value }))} className={inp} /></F>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <F label="טלפון *"><input value={form.phone} onChange={e => setForm(f => ({ ...f, phone: e.target.value }))} className={inp} /></F>
                <F label="אימייל"><input value={form.email ?? ''} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} className={inp} /></F>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <F label="כתובת"><input value={form.address ?? ''} onChange={e => setForm(f => ({ ...f, address: e.target.value }))} className={inp} /></F>
                <F label="תנאי תשלום"><input value={form.paymentTerms ?? ''} onChange={e => setForm(f => ({ ...f, paymentTerms: e.target.value }))} className={inp} placeholder="שוטף + 30" /></F>
              </div>
              <F label="קטגוריות אספקה">
                <div className="flex flex-wrap gap-2 mt-1">
                  {(Object.entries(CATEGORY_LABELS) as [ProductCategory, string][]).map(([k, v]) => (
                    <button key={k} type="button" onClick={() => toggleCategory(k)}
                      className={`text-xs px-2.5 py-1.5 rounded-full border transition-colors ${form.categories.includes(k) ? 'bg-green-600 text-white border-green-600' : 'bg-white text-gray-600 border-gray-200 hover:border-green-300'}`}>
                      {v}
                    </button>
                  ))}
                </div>
              </F>
              <F label="הערות"><textarea value={form.notes ?? ''} onChange={e => setForm(f => ({ ...f, notes: e.target.value }))} className={inp + ' resize-none h-16'} /></F>
            </div>
            <div className="flex gap-3 p-5 border-t border-gray-100 justify-end">
              <button onClick={() => setShowModal(false)} className="px-4 py-2.5 rounded-xl border border-gray-200 text-sm font-medium text-gray-600 hover:bg-gray-50">ביטול</button>
              <button onClick={save} className="px-6 py-2.5 rounded-xl bg-green-600 hover:bg-green-700 text-white text-sm font-semibold">{editing ? 'שמור' : 'הוסף ספק'}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

const inp = "w-full px-3 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-green-500 bg-white";
function F({ label, children }: { label: string; children: React.ReactNode }) {
  return <div><label className="block text-xs font-semibold text-gray-600 mb-1.5">{label}</label>{children}</div>;
}

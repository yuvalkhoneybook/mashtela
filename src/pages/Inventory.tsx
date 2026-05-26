import { useState } from 'react';
import { Plus, Search, Edit2, Trash2, AlertTriangle, X, Package } from 'lucide-react';
import { useApp } from '../context/AppContext';
import type { Product, ProductCategory, WateringLevel, SunExposure } from '../types';
import { CATEGORY_LABELS } from '../types';


function newProduct(): Omit<Product, 'id' | 'createdAt' | 'updatedAt'> {
  return {
    name: '', scientificName: '', category: 'shrubs', sku: '', barcode: '',
    price: 0, wholesalePrice: undefined, cost: undefined,
    stock: 0, minStock: 5, unit: 'unit',
    watering: 'medium', sunExposure: 'full', seasons: [],
    careInstructions: '', location: '', notes: '', isActive: true,
  };
}

export default function Inventory() {
  const { products, setProducts, showToast } = useApp();
  const [search, setSearch] = useState('');
  const [catFilter, setCatFilter] = useState<string>('all');
  const [showModal, setShowModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [form, setForm] = useState<Omit<Product, 'id' | 'createdAt' | 'updatedAt'>>(newProduct());
  const [showLowStockOnly, setShowLowStockOnly] = useState(false);

  const filtered = products.filter(p => {
    if (!p.isActive) return false;
    if (search && !p.name.toLowerCase().includes(search.toLowerCase()) && !p.sku.toLowerCase().includes(search.toLowerCase())) return false;
    if (catFilter !== 'all' && p.category !== catFilter) return false;
    if (showLowStockOnly && p.stock > p.minStock) return false;
    return true;
  });

  const categories = Array.from(new Set(products.map(p => p.category)));

  function openAdd() {
    setEditingProduct(null);
    setForm(newProduct());
    setShowModal(true);
  }

  function openEdit(p: Product) {
    setEditingProduct(p);
    setForm({ ...p });
    setShowModal(true);
  }

  function save() {
    if (!form.name.trim() || !form.sku.trim()) {
      showToast('נא למלא שם ומק"ט', 'error');
      return;
    }
    const now = new Date().toISOString().split('T')[0];
    if (editingProduct) {
      setProducts(prev => prev.map(p => p.id === editingProduct.id ? { ...form, id: editingProduct.id, createdAt: editingProduct.createdAt, updatedAt: now } : p));
      showToast('המוצר עודכן בהצלחה');
    } else {
      const id = 'p' + Date.now();
      setProducts(prev => [...prev, { ...form, id, createdAt: now, updatedAt: now }]);
      showToast('המוצר נוסף בהצלחה');
    }
    setShowModal(false);
  }

  function deleteProduct(id: string) {
    if (confirm('למחוק מוצר זה?')) {
      setProducts(prev => prev.map(p => p.id === id ? { ...p, isActive: false } : p));
      showToast('המוצר הוסר מהמלאי', 'info');
    }
  }

  const lowCount = products.filter(p => p.isActive && p.stock <= p.minStock).length;

  return (
    <div className="space-y-5">
      {/* Toolbar */}
      <div className="flex flex-wrap gap-3 items-center justify-between">
        <div className="flex items-center gap-3 flex-1 flex-wrap">
          <div className="relative">
            <Search size={16} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="חיפוש לפי שם או מק״ט..."
              className="pr-9 pl-4 py-2.5 rounded-xl border border-gray-200 text-sm w-64 focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent bg-white"
            />
          </div>
          <select
            value={catFilter}
            onChange={e => setCatFilter(e.target.value)}
            className="px-3 py-2.5 rounded-xl border border-gray-200 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-green-500"
          >
            <option value="all">כל הקטגוריות</option>
            {categories.map(c => <option key={c} value={c}>{CATEGORY_LABELS[c as ProductCategory]}</option>)}
          </select>
          {lowCount > 0 && (
            <button
              onClick={() => setShowLowStockOnly(o => !o)}
              className={`flex items-center gap-1.5 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors ${showLowStockOnly ? 'bg-amber-100 text-amber-800' : 'bg-white border border-gray-200 text-gray-600 hover:bg-amber-50'}`}
            >
              <AlertTriangle size={15} />
              מלאי נמוך ({lowCount})
            </button>
          )}
        </div>
        <button
          onClick={openAdd}
          className="flex items-center gap-2 bg-green-600 hover:bg-green-700 text-white px-4 py-2.5 rounded-xl text-sm font-semibold transition-colors shadow-sm"
        >
          <Plus size={18} />
          מוצר חדש
        </button>
      </div>

      {/* Stats bar */}
      <div className="grid grid-cols-3 gap-3">
        <StatCard label="סה״כ מוצרים פעילים" value={products.filter(p => p.isActive).length} color="gray" />
        <StatCard label="מלאי נמוך" value={lowCount} color="amber" />
        <StatCard label="ערך מלאי משוער" value={`₪${products.filter(p => p.isActive).reduce((s, p) => s + p.price * p.stock, 0).toLocaleString('he-IL')}`} color="green" />
      </div>

      {/* Product Table */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-gray-100 bg-gray-50">
              <th className="text-right px-4 py-3 font-semibold text-gray-500 text-xs uppercase tracking-wider">מוצר</th>
              <th className="text-right px-4 py-3 font-semibold text-gray-500 text-xs uppercase tracking-wider">קטגוריה</th>
              <th className="text-right px-4 py-3 font-semibold text-gray-500 text-xs uppercase tracking-wider">מחיר</th>
              <th className="text-right px-4 py-3 font-semibold text-gray-500 text-xs uppercase tracking-wider">מלאי</th>
              <th className="text-right px-4 py-3 font-semibold text-gray-500 text-xs uppercase tracking-wider">מיקום</th>
              <th className="px-4 py-3"></th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr><td colSpan={6} className="text-center py-12 text-gray-400">
                <Package size={32} className="mx-auto mb-2 opacity-30" />
                לא נמצאו מוצרים
              </td></tr>
            ) : filtered.map(p => (
              <tr key={p.id} className="border-b border-gray-50 hover:bg-gray-50 transition-colors">
                <td className="px-4 py-3">
                  <div className="font-medium text-gray-900">{p.name}</div>
                  {p.scientificName && <div className="text-xs text-gray-400 italic">{p.scientificName}</div>}
                  <div className="text-xs text-gray-400">מק"ט: {p.sku}</div>
                </td>
                <td className="px-4 py-3">
                  <span className="bg-gray-100 text-gray-600 text-xs px-2.5 py-1 rounded-full">
                    {CATEGORY_LABELS[p.category]}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <div className="font-semibold text-gray-900">₪{p.price}</div>
                  {p.wholesalePrice && <div className="text-xs text-gray-400">סיטון: ₪{p.wholesalePrice}</div>}
                </td>
                <td className="px-4 py-3">
                  <StockBadge stock={p.stock} minStock={p.minStock} />
                </td>
                <td className="px-4 py-3 text-gray-500 text-xs">{p.location || '—'}</td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-1 justify-end">
                    <button onClick={() => openEdit(p)} className="p-1.5 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors">
                      <Edit2 size={15} />
                    </button>
                    <button onClick={() => deleteProduct(p.id)} className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors">
                      <Trash2 size={15} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4" onClick={e => e.target === e.currentTarget && setShowModal(false)}>
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between p-5 border-b border-gray-100">
              <h2 className="text-lg font-bold text-gray-900">{editingProduct ? 'עריכת מוצר' : 'מוצר חדש'}</h2>
              <button onClick={() => setShowModal(false)} className="text-gray-400 hover:text-gray-600"><X size={22} /></button>
            </div>
            <div className="p-5 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <Field label="שם המוצר *">
                  <input value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} className={inputCls} placeholder="שם המוצר בעברית" />
                </Field>
                <Field label="שם מדעי">
                  <input value={form.scientificName ?? ''} onChange={e => setForm(f => ({ ...f, scientificName: e.target.value }))} className={inputCls} placeholder="Genus species" />
                </Field>
              </div>
              <div className="grid grid-cols-3 gap-4">
                <Field label='מק"ט *'>
                  <input value={form.sku} onChange={e => setForm(f => ({ ...f, sku: e.target.value }))} className={inputCls} placeholder="TREE-001" />
                </Field>
                <Field label="ברקוד">
                  <input value={form.barcode ?? ''} onChange={e => setForm(f => ({ ...f, barcode: e.target.value }))} className={inputCls} placeholder="729..." />
                </Field>
                <Field label="קטגוריה">
                  <select value={form.category} onChange={e => setForm(f => ({ ...f, category: e.target.value as ProductCategory }))} className={inputCls}>
                    {Object.entries(CATEGORY_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                  </select>
                </Field>
              </div>
              <div className="grid grid-cols-3 gap-4">
                <Field label="מחיר קמעוני (₪) *">
                  <input type="number" value={form.price || ''} onChange={e => setForm(f => ({ ...f, price: +e.target.value }))} className={inputCls} min="0" step="0.5" />
                </Field>
                <Field label="מחיר סיטונאי (₪)">
                  <input type="number" value={form.wholesalePrice ?? ''} onChange={e => setForm(f => ({ ...f, wholesalePrice: e.target.value ? +e.target.value : undefined }))} className={inputCls} min="0" step="0.5" />
                </Field>
                <Field label="עלות (₪)">
                  <input type="number" value={form.cost ?? ''} onChange={e => setForm(f => ({ ...f, cost: e.target.value ? +e.target.value : undefined }))} className={inputCls} min="0" step="0.5" />
                </Field>
              </div>
              <div className="grid grid-cols-3 gap-4">
                <Field label="כמות במלאי">
                  <input type="number" value={form.stock || ''} onChange={e => setForm(f => ({ ...f, stock: +e.target.value }))} className={inputCls} min="0" />
                </Field>
                <Field label="התראת מלאי מינימלי">
                  <input type="number" value={form.minStock || ''} onChange={e => setForm(f => ({ ...f, minStock: +e.target.value }))} className={inputCls} min="0" />
                </Field>
                <Field label="יחידה">
                  <select value={form.unit} onChange={e => setForm(f => ({ ...f, unit: e.target.value as 'unit' | 'kg' | 'liter' }))} className={inputCls}>
                    <option value="unit">יחידה</option>
                    <option value="kg">ק"ג</option>
                    <option value="liter">ליטר</option>
                  </select>
                </Field>
              </div>
              <div className="grid grid-cols-3 gap-4">
                <Field label="השקיה">
                  <select value={form.watering ?? 'medium'} onChange={e => setForm(f => ({ ...f, watering: e.target.value as WateringLevel }))} className={inputCls}>
                    <option value="low">מועטה</option>
                    <option value="medium">בינונית</option>
                    <option value="high">גבוהה</option>
                  </select>
                </Field>
                <Field label="חשיפה לשמש">
                  <select value={form.sunExposure ?? 'full'} onChange={e => setForm(f => ({ ...f, sunExposure: e.target.value as SunExposure }))} className={inputCls}>
                    <option value="full">שמש מלאה</option>
                    <option value="partial">חצי צל</option>
                    <option value="shade">צל</option>
                  </select>
                </Field>
                <Field label="מיקום">
                  <input value={form.location ?? ''} onChange={e => setForm(f => ({ ...f, location: e.target.value }))} className={inputCls} placeholder="חממה א׳" />
                </Field>
              </div>
              <Field label="הוראות טיפוח">
                <textarea value={form.careInstructions ?? ''} onChange={e => setForm(f => ({ ...f, careInstructions: e.target.value }))} className={inputCls + ' resize-none h-20'} placeholder="טיפים לטיפול בצמח..." />
              </Field>
            </div>
            <div className="flex gap-3 p-5 border-t border-gray-100 justify-end">
              <button onClick={() => setShowModal(false)} className="px-4 py-2.5 rounded-xl border border-gray-200 text-sm font-medium text-gray-600 hover:bg-gray-50">ביטול</button>
              <button onClick={save} className="px-6 py-2.5 rounded-xl bg-green-600 hover:bg-green-700 text-white text-sm font-semibold transition-colors">
                {editingProduct ? 'שמור שינויים' : 'הוסף מוצר'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

const inputCls = "w-full px-3 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent bg-white";

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="block text-xs font-semibold text-gray-600 mb-1.5">{label}</label>
      {children}
    </div>
  );
}

function StockBadge({ stock, minStock }: { stock: number; minStock: number }) {
  if (stock === 0) return <span className="bg-red-100 text-red-700 text-xs font-bold px-2.5 py-1 rounded-full">אזל המלאי</span>;
  if (stock <= minStock) return <span className="bg-amber-100 text-amber-700 text-xs font-bold px-2.5 py-1 rounded-full">{stock} ⚠</span>;
  return <span className="text-gray-700 text-sm font-medium">{stock}</span>;
}

function StatCard({ label, value, color }: { label: string; value: string | number; color: string }) {
  const c: Record<string, string> = { gray: 'bg-gray-50 text-gray-700', amber: 'bg-amber-50 text-amber-700', green: 'bg-green-50 text-green-700' };
  return (
    <div className={`${c[color]} rounded-xl p-4`}>
      <div className="text-xl font-bold">{value}</div>
      <div className="text-xs font-medium opacity-70 mt-0.5">{label}</div>
    </div>
  );
}

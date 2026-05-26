import { useState, useRef } from 'react';
import { Search, Plus, Minus, Trash2, CreditCard, Banknote, Smartphone, Building2, X, Check, Receipt, User, Tag } from 'lucide-react';
import { useApp } from '../context/AppContext';
import type { Order, OrderItem, PaymentMethod } from '../types';
import { PAYMENT_METHOD_LABELS } from '../types';

interface CartItem extends OrderItem {
  maxStock: number;
}

export default function POS() {
  const { products, customers, settings, addOrder, showToast, discoverFeature } = useApp();
  const [search, setSearch] = useState('');
  const [cart, setCart] = useState<CartItem[]>([]);
  const [selectedCustomer, setSelectedCustomer] = useState<string | null>(null);
  const [customerSearch, setCustomerSearch] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('credit');
  const [discount, setDiscount] = useState(0);
  const [showSuccess, setShowSuccess] = useState<Order | null>(null);
  const [showCustomerSearch, setShowCustomerSearch] = useState(false);
  const searchRef = useRef<HTMLInputElement>(null);

  const VAT = settings.vatRate / 100;

  const filteredProducts = products.filter(p => {
    if (!p.isActive || p.stock === 0) return false;
    if (!search) return true;
    return p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.sku.toLowerCase().includes(search.toLowerCase()) ||
      (p.barcode && p.barcode.includes(search));
  }).slice(0, 24);

  const customer = customers.find(c => c.id === selectedCustomer);
  const isWholesale = customer?.type === 'contractor' || customer?.type === 'municipality' || customer?.type === 'wholesale';

  function addToCart(p: typeof products[0]) {
    const price = isWholesale && p.wholesalePrice ? p.wholesalePrice : p.price;
    setCart(prev => {
      const existing = prev.find(i => i.productId === p.id);
      if (existing) {
        if (existing.quantity >= existing.maxStock) {
          showToast('הגעת למכסת המלאי הזמין', 'warning');
          return prev;
        }
        const qty = existing.quantity + 1;
        return prev.map(i => i.productId === p.id ? { ...i, quantity: qty, total: qty * i.unitPrice * (1 - i.discount / 100) } : i);
      }
      return [...prev, { productId: p.id, productName: p.name, sku: p.sku, quantity: 1, unitPrice: price, discount: 0, total: price, maxStock: p.stock }];
    });
    setSearch('');
    searchRef.current?.focus();
  }

  function updateQty(productId: string, delta: number) {
    setCart(prev => prev.map(i => {
      if (i.productId !== productId) return i;
      const qty = Math.max(1, Math.min(i.quantity + delta, i.maxStock));
      return { ...i, quantity: qty, total: qty * i.unitPrice * (1 - i.discount / 100) };
    }));
  }

  function setItemDiscount(productId: string, disc: number) {
    setCart(prev => prev.map(i => {
      if (i.productId !== productId) return i;
      const d = Math.max(0, Math.min(100, disc));
      return { ...i, discount: d, total: i.quantity * i.unitPrice * (1 - d / 100) };
    }));
  }

  function removeItem(productId: string) {
    setCart(prev => prev.filter(i => i.productId !== productId));
  }

  const subtotalBeforeDiscount = cart.reduce((s, i) => s + i.total, 0);
  const cartDiscount = subtotalBeforeDiscount * (discount / 100);
  const subtotal = subtotalBeforeDiscount - cartDiscount;
  const vatAmount = subtotal * VAT;
  const total = subtotal + vatAmount;

  function completeSale() {
    if (cart.length === 0) { showToast('העגלה ריקה', 'error'); return; }
    const orderNumber = `${settings.invoicePrefix}-${settings.nextInvoiceNumber}`;
    const order: Order = {
      id: 'o' + Date.now(),
      orderNumber,
      customerId: selectedCustomer ?? undefined,
      customerName: customer?.name ?? 'לקוח אנונימי',
      items: cart,
      subtotal: parseFloat(subtotal.toFixed(2)),
      vatAmount: parseFloat(vatAmount.toFixed(2)),
      total: parseFloat(total.toFixed(2)),
      paymentMethod,
      status: 'completed',
      source: 'pos',
      invoiceNumber: orderNumber,
      createdAt: new Date().toISOString(),
    };
    addOrder(order);
    discoverFeature('pos_sale');
    setShowSuccess(order);
    setCart([]);
    setSelectedCustomer(null);
    setDiscount(0);
    setSearch('');
  }

  function newSale() {
    setShowSuccess(null);
    searchRef.current?.focus();
  }

  if (showSuccess) {
    return <SuccessScreen order={showSuccess} settings={settings} onNew={newSale} />;
  }

  const filteredCustomers = customers.filter(c =>
    customerSearch && (c.name.includes(customerSearch) || c.phone.includes(customerSearch))
  ).slice(0, 5);

  return (
    <div className="flex gap-5 h-full" style={{ minHeight: 'calc(100vh - 120px)' }}>
      {/* Products Panel */}
      <div className="flex-1 flex flex-col gap-4">
        {/* Search */}
        <div className="relative">
          <Search size={16} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            ref={searchRef}
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="חפש מוצר, מק״ט או ברקוד..."
            className="w-full pr-9 pl-4 py-3 rounded-2xl border border-gray-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent shadow-sm"
            autoFocus
          />
        </div>

        {/* Product Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-3 overflow-y-auto flex-1">
          {filteredProducts.map(p => {
            const price = isWholesale && p.wholesalePrice ? p.wholesalePrice : p.price;
            const inCart = cart.find(i => i.productId === p.id);
            return (
              <button
                key={p.id}
                onClick={() => addToCart(p)}
                className={`bg-white rounded-2xl p-3 text-right border-2 transition-all hover:shadow-md ${inCart ? 'border-green-500 bg-green-50' : 'border-gray-100 hover:border-green-200'}`}
              >
                <div className="text-sm font-semibold text-gray-900 leading-tight mb-1">{p.name}</div>
                <div className="text-xs text-gray-400 mb-2">{p.sku}</div>
                <div className="flex items-end justify-between">
                  <span className={`text-xs px-1.5 py-0.5 rounded-full ${p.stock <= p.minStock ? 'bg-amber-100 text-amber-700' : 'bg-gray-100 text-gray-500'}`}>
                    מלאי: {p.stock}
                  </span>
                  <span className="text-base font-bold text-green-700">₪{price}</span>
                </div>
                {inCart && <div className="mt-1.5 text-xs text-center text-green-600 font-medium">✓ בעגלה ({inCart.quantity})</div>}
              </button>
            );
          })}
          {filteredProducts.length === 0 && search && (
            <div className="col-span-full text-center py-12 text-gray-400">
              לא נמצאו מוצרים עבור "{search}"
            </div>
          )}
          {!search && filteredProducts.length === 0 && (
            <div className="col-span-full text-center py-12 text-gray-400">כל המוצרים אזלו מהמלאי</div>
          )}
        </div>
      </div>

      {/* Cart Panel */}
      <div className="w-80 flex flex-col gap-3 bg-white rounded-2xl shadow-sm border border-gray-100 p-4">
        {/* Customer */}
        <div className="relative">
          <div className="flex items-center gap-2 mb-1.5">
            <User size={14} className="text-gray-400" />
            <span className="text-xs font-semibold text-gray-500">לקוח</span>
          </div>
          {customer ? (
            <div className="flex items-center justify-between bg-green-50 rounded-xl px-3 py-2 border border-green-200">
              <div>
                <div className="text-sm font-semibold text-green-800">{customer.name}</div>
                <div className="text-xs text-green-600">{customer.phone}</div>
              </div>
              <button onClick={() => setSelectedCustomer(null)} className="text-green-500 hover:text-green-700">
                <X size={16} />
              </button>
            </div>
          ) : (
            <div className="relative">
              <input
                value={customerSearch}
                onChange={e => { setCustomerSearch(e.target.value); setShowCustomerSearch(true); }}
                onFocus={() => setShowCustomerSearch(true)}
                placeholder="חיפוש לקוח... (אופציונלי)"
                className="w-full px-3 py-2 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-green-500 bg-gray-50"
              />
              {showCustomerSearch && filteredCustomers.length > 0 && (
                <div className="absolute top-10 right-0 left-0 bg-white border border-gray-200 rounded-xl shadow-lg z-20">
                  {filteredCustomers.map(c => (
                    <button key={c.id} onClick={() => { setSelectedCustomer(c.id); setCustomerSearch(''); setShowCustomerSearch(false); }} className="w-full text-right px-3 py-2 hover:bg-gray-50 text-sm border-b border-gray-50 last:border-0">
                      <div className="font-medium text-gray-800">{c.name}</div>
                      <div className="text-xs text-gray-400">{c.phone}</div>
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        <div className="h-px bg-gray-100" />

        {/* Cart Items */}
        <div className="flex-1 overflow-y-auto space-y-2 min-h-0">
          {cart.length === 0 ? (
            <div className="text-center text-gray-400 py-8 text-sm">
              <ShoppingCart size={32} className="mx-auto mb-2 opacity-30" />
              לחץ על מוצר להוספה לעגלה
            </div>
          ) : (
            cart.map(item => (
              <div key={item.productId} className="bg-gray-50 rounded-xl p-2.5 space-y-1.5">
                <div className="flex items-start justify-between gap-2">
                  <span className="text-xs font-semibold text-gray-800 leading-tight flex-1">{item.productName}</span>
                  <button onClick={() => removeItem(item.productId)} className="text-gray-300 hover:text-red-500 flex-shrink-0"><Trash2 size={14} /></button>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    <button onClick={() => updateQty(item.productId, -1)} className="w-6 h-6 bg-white rounded-lg border border-gray-200 flex items-center justify-center hover:bg-gray-100">
                      <Minus size={12} />
                    </button>
                    <span className="text-sm font-bold w-6 text-center">{item.quantity}</span>
                    <button onClick={() => updateQty(item.productId, 1)} className="w-6 h-6 bg-white rounded-lg border border-gray-200 flex items-center justify-center hover:bg-gray-100">
                      <Plus size={12} />
                    </button>
                  </div>
                  <div className="text-left">
                    <span className="text-sm font-bold text-gray-900">₪{item.total.toFixed(2)}</span>
                    <div className="text-xs text-gray-400">₪{item.unitPrice} × {item.quantity}</div>
                  </div>
                </div>
                <div className="flex items-center gap-1.5">
                  <Tag size={11} className="text-gray-400" />
                  <span className="text-xs text-gray-400">הנחה:</span>
                  <input
                    type="number" min="0" max="100"
                    value={item.discount || ''}
                    onChange={e => setItemDiscount(item.productId, +e.target.value)}
                    className="w-14 px-1.5 py-0.5 text-xs border border-gray-200 rounded-lg text-center focus:outline-none focus:ring-1 focus:ring-green-500"
                    placeholder="0%"
                  />
                </div>
              </div>
            ))
          )}
        </div>

        <div className="h-px bg-gray-100" />

        {/* Cart Discount */}
        {cart.length > 0 && (
          <div className="flex items-center gap-2">
            <Tag size={14} className="text-gray-400" />
            <span className="text-xs text-gray-500">הנחה כללית:</span>
            <input
              type="number" min="0" max="100"
              value={discount || ''}
              onChange={e => setDiscount(+e.target.value)}
              className="w-16 px-2 py-1 text-xs border border-gray-200 rounded-lg text-center focus:outline-none focus:ring-1 focus:ring-green-500"
              placeholder="0%"
            />
          </div>
        )}

        {/* Totals */}
        <div className="bg-gray-50 rounded-xl p-3 space-y-1.5 text-sm">
          <div className="flex justify-between text-gray-600"><span>סה״כ לפני מע״מ</span><span>₪{subtotal.toFixed(2)}</span></div>
          <div className="flex justify-between text-gray-600"><span>מע״מ ({settings.vatRate}%)</span><span>₪{vatAmount.toFixed(2)}</span></div>
          {cartDiscount > 0 && <div className="flex justify-between text-green-600"><span>הנחה</span><span>-₪{cartDiscount.toFixed(2)}</span></div>}
          <div className="h-px bg-gray-200" />
          <div className="flex justify-between font-bold text-gray-900 text-base"><span>סה״כ לתשלום</span><span>₪{total.toFixed(2)}</span></div>
        </div>

        {/* Payment Method */}
        <div>
          <div className="text-xs font-semibold text-gray-500 mb-2">אמצעי תשלום</div>
          <div className="grid grid-cols-2 gap-1.5">
            {(Object.entries(PAYMENT_METHOD_LABELS) as [PaymentMethod, string][]).map(([method, label]) => (
              <button
                key={method}
                onClick={() => setPaymentMethod(method)}
                className={`flex items-center gap-1.5 px-2.5 py-2 rounded-xl text-xs font-medium border-2 transition-all ${paymentMethod === method ? 'border-green-500 bg-green-50 text-green-700' : 'border-gray-100 bg-gray-50 text-gray-600 hover:border-gray-200'}`}
              >
                <PaymentIcon method={method} />
                {label}
              </button>
            ))}
          </div>
        </div>

        {/* Complete Sale */}
        <button
          onClick={completeSale}
          disabled={cart.length === 0}
          className="w-full py-3.5 rounded-xl bg-green-600 hover:bg-green-700 disabled:bg-gray-200 disabled:cursor-not-allowed text-white font-bold text-base transition-colors shadow-sm"
        >
          {cart.length === 0 ? 'עגלה ריקה' : `גבה ₪${total.toFixed(2)}`}
        </button>
      </div>
    </div>
  );
}

function PaymentIcon({ method }: { method: PaymentMethod }) {
  const icons: Record<PaymentMethod, React.ReactNode> = {
    credit: <CreditCard size={13} />,
    cash: <Banknote size={13} />,
    bit: <Smartphone size={13} />,
    bank_transfer: <Building2 size={13} />,
    check: <Receipt size={13} />,
  };
  return <>{icons[method]}</>;
}

function ShoppingCart({ size, className }: { size: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className={className}>
      <circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/>
      <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/>
    </svg>
  );
}

function SuccessScreen({ order, settings, onNew }: { order: Order; settings: any; onNew: () => void }) {
  return (
    <div className="flex items-center justify-center min-h-96">
      <div className="bg-white rounded-3xl shadow-xl border border-gray-100 p-8 max-w-md w-full text-center">
        <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <Check size={32} className="text-green-600" />
        </div>
        <h2 className="text-2xl font-bold text-gray-900 mb-1">תשלום התקבל!</h2>
        <p className="text-gray-500 mb-6">העסקה הושלמה בהצלחה</p>

        <div className="bg-gray-50 rounded-2xl p-4 text-right space-y-2 mb-6">
          <div className="flex justify-between text-sm"><span className="text-gray-500">מספר חשבונית</span><span className="font-bold">{order.invoiceNumber}</span></div>
          <div className="flex justify-between text-sm"><span className="text-gray-500">לקוח</span><span className="font-medium">{order.customerName}</span></div>
          <div className="flex justify-between text-sm"><span className="text-gray-500">אמצעי תשלום</span><span className="font-medium">{PAYMENT_METHOD_LABELS[order.paymentMethod]}</span></div>
          <div className="h-px bg-gray-200 my-1" />
          <div className="flex justify-between font-bold text-lg"><span>סה״כ שולם</span><span className="text-green-700">₪{order.total.toFixed(2)}</span></div>
        </div>

        <div className="flex gap-3">
          <button className="flex-1 py-3 rounded-xl border border-gray-200 text-sm font-medium text-gray-600 hover:bg-gray-50 flex items-center justify-center gap-2">
            <Receipt size={16} /> הדפס קבלה
          </button>
          <button onClick={onNew} className="flex-1 py-3 rounded-xl bg-green-600 hover:bg-green-700 text-white text-sm font-bold transition-colors">
            מכירה חדשה
          </button>
        </div>

        {settings.hashavshevet_connected && (
          <button className="mt-3 w-full py-2.5 rounded-xl border border-green-200 text-green-700 text-sm font-medium hover:bg-green-50">
            שלח לחשבונית ירוקה
          </button>
        )}
      </div>
    </div>
  );
}

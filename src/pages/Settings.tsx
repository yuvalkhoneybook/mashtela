import { useState } from 'react';
import { Save, Building2, Receipt, Star, CreditCard } from 'lucide-react';
import { useApp } from '../context/AppContext';

export default function Settings() {
  const { settings, setSettings, showToast } = useApp();
  const [form, setForm] = useState({ ...settings });

  function save() {
    setSettings(form);
    showToast('ההגדרות נשמרו בהצלחה');
  }

  function resetData() {
    if (confirm('האם אתה בטוח שברצונך לאפס את כל הנתונים? פעולה זו אינה הפיכה.')) {
      localStorage.clear();
      window.location.reload();
    }
  }

  return (
    <div className="space-y-6 max-w-2xl">
      {/* Business Info */}
      <Section icon={<Building2 size={18} className="text-green-600" />} title="פרטי העסק">
        <div className="grid grid-cols-2 gap-4">
          <F label="שם העסק">
            <input value={form.businessName} onChange={e => setForm(f => ({ ...f, businessName: e.target.value }))} className={inp} />
          </F>
          <F label="טלפון">
            <input value={form.businessPhone} onChange={e => setForm(f => ({ ...f, businessPhone: e.target.value }))} className={inp} />
          </F>
          <F label="כתובת" className="col-span-2">
            <input value={form.businessAddress} onChange={e => setForm(f => ({ ...f, businessAddress: e.target.value }))} className={inp} />
          </F>
          <F label='ח.פ. / ע.מ.'>
            <input value={form.businessTaxId} onChange={e => setForm(f => ({ ...f, businessTaxId: e.target.value }))} className={inp} />
          </F>
        </div>
      </Section>

      {/* Invoice Settings */}
      <Section icon={<Receipt size={18} className="text-blue-600" />} title="הגדרות חשבוניות">
        <div className="grid grid-cols-3 gap-4">
          <F label="קידומת חשבונית">
            <input value={form.invoicePrefix} onChange={e => setForm(f => ({ ...f, invoicePrefix: e.target.value }))} className={inp} placeholder="INV" />
          </F>
          <F label="מספר חשבונית הבא">
            <input type="number" value={form.nextInvoiceNumber} onChange={e => setForm(f => ({ ...f, nextInvoiceNumber: +e.target.value }))} className={inp} min="1" />
          </F>
          <F label="אחוז מע״מ">
            <input type="number" value={form.vatRate} onChange={e => setForm(f => ({ ...f, vatRate: +e.target.value }))} className={inp} min="0" max="100" />
          </F>
        </div>
        <div className="mt-3 p-3 bg-blue-50 rounded-xl text-sm text-blue-700">
          המספר הבא יהיה: <span className="font-bold">{form.invoicePrefix}-{form.nextInvoiceNumber}</span>
        </div>
      </Section>

      {/* Loyalty Program */}
      <Section icon={<Star size={18} className="text-amber-500" />} title="תוכנית נאמנות">
        <div className="space-y-3">
          <div className="flex items-center justify-between p-3 bg-gray-50 rounded-xl">
            <div>
              <div className="text-sm font-semibold text-gray-800">הפעל תוכנית נאמנות</div>
              <div className="text-xs text-gray-500">לקוחות פרטיים צוברים נקודות על כל רכישה</div>
            </div>
            <Toggle value={form.enableLoyalty} onChange={v => setForm(f => ({ ...f, enableLoyalty: v }))} />
          </div>
          {form.enableLoyalty && (
            <F label="נקודות לכל שקל">
              <input
                type="number"
                value={form.loyaltyPointsPerShekel}
                onChange={e => setForm(f => ({ ...f, loyaltyPointsPerShekel: +e.target.value }))}
                className={inp}
                min="0.1"
                step="0.5"
              />
            </F>
          )}
        </div>
      </Section>

      {/* Payment */}
      <Section icon={<CreditCard size={18} className="text-purple-600" />} title="עיבוד תשלומים">
        <div className="p-4 bg-purple-50 rounded-xl border border-purple-100">
          <div className="font-semibold text-purple-800 text-sm mb-1">Cardcom / Tranzila</div>
          <p className="text-xs text-purple-600 mb-3">לחיבור עיבוד תשלומים אמיתי, הכנס את פרטי הסוחר שלך:</p>
          <div className="grid grid-cols-2 gap-3">
            <F label="מספר טרמינל">
              <input placeholder="12345" className={inp} />
            </F>
            <F label="מפתח API">
              <input placeholder="..." type="password" className={inp} />
            </F>
          </div>
          <button className="mt-3 px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-xl text-sm font-medium transition-colors">
            חבר עיבוד תשלומים
          </button>
        </div>
      </Section>

      {/* Advanced */}
      <Section icon={null} title="הגדרות מתקדמות">
        <div className="space-y-3">
          <div className="flex items-center justify-between p-3 bg-gray-50 rounded-xl">
            <div>
              <div className="text-sm font-semibold text-gray-800">פתח כלים מתקדמים</div>
              <div className="text-xs text-gray-500">הצג דוחות, ספקים ואינטגרציות בתפריט הצד</div>
            </div>
            <Toggle value={form.advancedFeaturesUnlocked} onChange={v => setForm(f => ({ ...f, advancedFeaturesUnlocked: v }))} />
          </div>
        </div>
      </Section>

      <div className="flex items-center justify-between">
        <button onClick={resetData} className="px-4 py-2.5 border border-red-200 text-red-600 rounded-xl text-sm font-medium hover:bg-red-50 transition-colors">
          איפוס נתונים
        </button>
        <button onClick={save} className="flex items-center gap-2 px-6 py-2.5 bg-green-600 hover:bg-green-700 text-white rounded-xl text-sm font-bold transition-colors shadow-sm">
          <Save size={16} />שמור הגדרות
        </button>
      </div>
    </div>
  );
}

const inp = "w-full px-3 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-green-500 bg-white";

function Section({ icon, title, children }: { icon: React.ReactNode; title: string; children: React.ReactNode }) {
  return (
    <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm">
      <div className="flex items-center gap-2 mb-4">
        {icon}
        <h2 className="font-bold text-gray-900">{title}</h2>
      </div>
      {children}
    </div>
  );
}

function F({ label, children, className = '' }: { label: string; children: React.ReactNode; className?: string }) {
  return (
    <div className={className}>
      <label className="block text-xs font-semibold text-gray-600 mb-1.5">{label}</label>
      {children}
    </div>
  );
}

function Toggle({ value, onChange }: { value: boolean; onChange: (v: boolean) => void }) {
  return (
    <button
      onClick={() => onChange(!value)}
      className={`relative w-11 h-6 rounded-full transition-colors ${value ? 'bg-green-500' : 'bg-gray-300'}`}
    >
      <span className={`absolute top-1 w-4 h-4 bg-white rounded-full shadow-sm transition-all ${value ? 'right-1' : 'left-1'}`} />
    </button>
  );
}

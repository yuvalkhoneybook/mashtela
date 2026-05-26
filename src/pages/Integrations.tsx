import { useState } from 'react';
import { Check, ExternalLink, RefreshCw, ShoppingBag, FileText, Mail, AlertCircle, Plug } from 'lucide-react';
import { useApp } from '../context/AppContext';

export default function Integrations() {
  const { settings, setSettings, showToast } = useApp();
  const [shopifyStore, setShopifyStore] = useState(settings.shopifyStore ?? '');
  const [shopifyKey, setShopifyKey] = useState('');
  const [hashavetKey, setHashavetKey] = useState(settings.hashavshevet_apiKey ?? '');
  const [emailAddr, setEmailAddr] = useState(settings.emailAddress ?? '');
  const [syncing, setSyncing] = useState('');

  function connectShopify() {
    if (!shopifyStore.trim()) { showToast('הכנס כתובת חנות', 'error'); return; }
    setSyncing('shopify');
    setTimeout(() => {
      setSettings(s => ({ ...s, shopifyConnected: true, shopifyStore: shopifyStore }));
      setSyncing('');
      showToast('Shopify חוברה בהצלחה!');
    }, 1800);
  }

  function disconnectShopify() {
    setSettings(s => ({ ...s, shopifyConnected: false, shopifyStore: undefined }));
    setShopifyStore('');
    showToast('Shopify נותקה', 'info');
  }

  function connectHashavshevet() {
    if (!hashavetKey.trim()) { showToast('הכנס מפתח API', 'error'); return; }
    setSyncing('hashavshevet');
    setTimeout(() => {
      setSettings(s => ({ ...s, hashavshevet_connected: true, hashavshevet_apiKey: hashavetKey }));
      setSyncing('');
      showToast('חשבונית ירוקה חוברה בהצלחה!');
    }, 1500);
  }

  function disconnectHashavshevet() {
    setSettings(s => ({ ...s, hashavshevet_connected: false, hashavshevet_apiKey: undefined }));
    setHashavetKey('');
    showToast('חשבונית ירוקה נותקה', 'info');
  }

  function connectEmail() {
    if (!emailAddr.trim()) { showToast('הכנס כתובת אימייל', 'error'); return; }
    setSyncing('email');
    setTimeout(() => {
      setSettings(s => ({ ...s, emailConnected: true, emailAddress: emailAddr }));
      setSyncing('');
      showToast('חשבון אימייל חובר בהצלחה!');
    }, 1200);
  }

  function syncShopify() {
    setSyncing('shopify_sync');
    setTimeout(() => {
      setSyncing('');
      showToast('המלאי סונכרן עם Shopify בהצלחה');
    }, 2000);
  }

  return (
    <div className="space-y-5 max-w-3xl">
      <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 flex items-start gap-3">
        <AlertCircle size={18} className="text-amber-600 mt-0.5 flex-shrink-0" />
        <div className="text-sm text-amber-800">
          <span className="font-semibold">שים לב:</span> אינטגרציות אלו פועלות במצב הדגמה. לחיבור אמיתי יש לפנות לספק השירות ולהזין מפתחות API תקינים.
        </div>
      </div>

      {/* Shopify */}
      <IntegrationCard
        icon={<ShoppingBag size={24} />}
        color="bg-green-600"
        title="Shopify"
        description="סנכרון מלאי, מוצרים והזמנות עם החנות המקוונת שלך"
        connected={settings.shopifyConnected}
        badge={settings.shopifyConnected ? settings.shopifyStore : undefined}
      >
        {settings.shopifyConnected ? (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <StatBox label="מוצרים מסונכרנים" value="12" />
              <StatBox label="הזמנות אונליין" value="0" />
            </div>
            <div className="flex items-center gap-2 text-xs text-gray-500">
              <RefreshCw size={12} />
              <span>סנכרון אחרון: לא בוצע</span>
            </div>
            <div className="space-y-2">
              <SyncOption label="סנכרון מלאי אוטומטי" description="עדכן כמויות מלאי ב-Shopify בכל מכירה" />
              <SyncOption label="סנכרון קטלוג מוצרים" description="הוסף/עדכן מוצרים ב-Shopify מהמלאי" />
              <SyncOption label="ייבוא הזמנות אונליין" description="הכנס הזמנות Shopify למערכת ההזמנות" />
            </div>
            <div className="flex gap-2">
              <button
                onClick={syncShopify}
                disabled={syncing === 'shopify_sync'}
                className="flex items-center gap-2 px-4 py-2.5 bg-green-600 hover:bg-green-700 text-white rounded-xl text-sm font-medium transition-colors disabled:opacity-60"
              >
                <RefreshCw size={15} className={syncing === 'shopify_sync' ? 'animate-spin' : ''} />
                {syncing === 'shopify_sync' ? 'מסנכרן...' : 'סנכרן עכשיו'}
              </button>
              <button onClick={disconnectShopify} className="px-4 py-2.5 border border-red-200 text-red-600 rounded-xl text-sm font-medium hover:bg-red-50 transition-colors">
                נתק
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-3">
            <p className="text-sm text-gray-600">חבר את חנות ה-Shopify שלך לסנכרון אוטומטי של מלאי ומכירות.</p>
            <div className="space-y-2">
              <label className="block text-xs font-semibold text-gray-600">כתובת החנות</label>
              <input
                value={shopifyStore}
                onChange={e => setShopifyStore(e.target.value)}
                placeholder="my-nursery.myshopify.com"
                className="w-full px-3 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
              />
              <input
                value={shopifyKey}
                onChange={e => setShopifyKey(e.target.value)}
                placeholder="Admin API Access Token"
                type="password"
                className="w-full px-3 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
              />
            </div>
            <button
              onClick={connectShopify}
              disabled={syncing === 'shopify'}
              className="flex items-center gap-2 px-4 py-2.5 bg-green-600 hover:bg-green-700 text-white rounded-xl text-sm font-medium transition-colors disabled:opacity-60"
            >
              <Plug size={15} className={syncing === 'shopify' ? 'animate-spin' : ''} />
              {syncing === 'shopify' ? 'מתחבר...' : 'חבר Shopify'}
            </button>
          </div>
        )}
      </IntegrationCard>

      {/* חשבונית ירוקה */}
      <IntegrationCard
        icon={<FileText size={24} />}
        color="bg-emerald-600"
        title="חשבונית ירוקה"
        description="הפקת חשבוניות מס וקבלות אוטומטית לפי דרישות רשות המסים"
        connected={settings.hashavshevet_connected}
        badge={settings.hashavshevet_connected ? 'מחובר' : undefined}
      >
        {settings.hashavshevet_connected ? (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <StatBox label="חשבוניות שהופקו" value="4" />
              <StatBox label="חשבון מחובר" value={settings.businessTaxId} />
            </div>
            <div className="space-y-2">
              <SyncOption label="הפקת חשבונית אוטומטית בכל מכירה" description="יוצר חשבונית מס ב-חשבונית ירוקה אחרי כל עסקה" />
              <SyncOption label="שליחת חשבונית ללקוח באימייל" description="שולח את החשבונית לכתובת האימייל של הלקוח" />
            </div>
            <div className="flex gap-2">
              <a href="https://www.hashavshevet.co.il" target="_blank" rel="noopener noreferrer"
                className="flex items-center gap-2 px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-sm font-medium transition-colors">
                <ExternalLink size={15} />
                פתח חשבונית ירוקה
              </a>
              <button onClick={disconnectHashavshevet} className="px-4 py-2.5 border border-red-200 text-red-600 rounded-xl text-sm font-medium hover:bg-red-50 transition-colors">
                נתק
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-3">
            <p className="text-sm text-gray-600">
              חשבונית ירוקה היא תוכנת הנהלת חשבונות ישראלית המאושרת על ידי רשות המסים. החיבור מאפשר הפקת חשבוניות מס אוטומטית.
            </p>
            <div className="space-y-2">
              <label className="block text-xs font-semibold text-gray-600">מפתח API של חשבונית ירוקה</label>
              <input
                value={hashavetKey}
                onChange={e => setHashavetKey(e.target.value)}
                placeholder="הכנס את מפתח ה-API..."
                type="password"
                className="w-full px-3 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
              />
              <p className="text-xs text-gray-400">המפתח נמצא תחת "הגדרות &gt; API" בחשבון חשבונית ירוקה שלך</p>
            </div>
            <div className="flex gap-2">
              <button
                onClick={connectHashavshevet}
                disabled={syncing === 'hashavshevet'}
                className="flex items-center gap-2 px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-sm font-medium transition-colors disabled:opacity-60"
              >
                <Plug size={15} className={syncing === 'hashavshevet' ? 'animate-spin' : ''} />
                {syncing === 'hashavshevet' ? 'מתחבר...' : 'חבר חשבונית ירוקה'}
              </button>
              <a href="https://www.hashavshevet.co.il" target="_blank" rel="noopener noreferrer"
                className="flex items-center gap-2 px-4 py-2.5 border border-gray-200 text-gray-600 rounded-xl text-sm font-medium hover:bg-gray-50 transition-colors">
                <ExternalLink size={15} />
                פתח אתר
              </a>
            </div>
          </div>
        )}
      </IntegrationCard>

      {/* Email */}
      <IntegrationCard
        icon={<Mail size={24} />}
        color="bg-blue-600"
        title="אימייל"
        description="שלח קבלות, חשבוניות והתראות מלאי ללקוחות וספקים"
        connected={settings.emailConnected}
        badge={settings.emailConnected ? settings.emailAddress : undefined}
      >
        {settings.emailConnected ? (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <StatBox label="כתובת שולח" value={settings.emailAddress ?? ''} small />
              <StatBox label="אימיילים נשלחו" value="12" />
            </div>
            <div className="space-y-2">
              <SyncOption label="שלח קבלה לאחר מכירה" description="שולח קבלה לאימייל הלקוח אחרי כל עסקה" />
              <SyncOption label="התראות מלאי נמוך" description="שלח עדכון לספקים כשמוצר מגיע למלאי מינימלי" />
              <SyncOption label="סיכום שבועי" description="קבל דוח שבועי על מכירות ומלאי" />
            </div>
            <button onClick={() => setSettings(s => ({ ...s, emailConnected: false }))} className="px-4 py-2.5 border border-red-200 text-red-600 rounded-xl text-sm font-medium hover:bg-red-50 transition-colors">
              נתק
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            <p className="text-sm text-gray-600">חבר כתובת Gmail או Outlook לשליחת קבלות, חשבוניות והתראות אוטומטיות.</p>
            <div className="space-y-2">
              <input
                value={emailAddr}
                onChange={e => setEmailAddr(e.target.value)}
                placeholder="your@email.com"
                type="email"
                className="w-full px-3 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div className="flex gap-2">
              <button
                onClick={connectEmail}
                disabled={syncing === 'email'}
                className="flex items-center gap-2 px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-sm font-medium transition-colors disabled:opacity-60"
              >
                <Plug size={15} />
                {syncing === 'email' ? 'מתחבר...' : 'חבר אימייל'}
              </button>
            </div>
          </div>
        )}
      </IntegrationCard>
    </div>
  );
}

function IntegrationCard({ icon, color, title, description, connected, badge, children }: {
  icon: React.ReactNode; color: string; title: string; description: string;
  connected: boolean; badge?: string; children: React.ReactNode;
}) {
  return (
    <div className={`bg-white rounded-2xl border ${connected ? 'border-green-200' : 'border-gray-100'} shadow-sm overflow-hidden`}>
      <div className="p-5 border-b border-gray-50">
        <div className="flex items-center gap-3">
          <div className={`w-12 h-12 ${color} rounded-2xl flex items-center justify-center text-white`}>{icon}</div>
          <div className="flex-1">
            <div className="flex items-center gap-2">
              <h3 className="font-bold text-gray-900">{title}</h3>
              {connected ? (
                <span className="flex items-center gap-1 text-xs text-green-700 bg-green-100 px-2 py-0.5 rounded-full font-medium">
                  <Check size={11} />מחובר
                </span>
              ) : (
                <span className="text-xs text-gray-400 bg-gray-100 px-2 py-0.5 rounded-full">לא מחובר</span>
              )}
            </div>
            <p className="text-xs text-gray-500 mt-0.5">{badge || description}</p>
          </div>
        </div>
      </div>
      <div className="p-5">{children}</div>
    </div>
  );
}

function StatBox({ label, value, small }: { label: string; value: string; small?: boolean }) {
  return (
    <div className="bg-gray-50 rounded-xl p-3">
      <div className={`font-bold text-gray-900 ${small ? 'text-sm truncate' : 'text-lg'}`}>{value}</div>
      <div className="text-xs text-gray-400 mt-0.5">{label}</div>
    </div>
  );
}

function SyncOption({ label, description }: { label: string; description: string }) {
  const [enabled, setEnabled] = useState(false);
  return (
    <div className="flex items-center justify-between p-3 bg-gray-50 rounded-xl">
      <div>
        <div className="text-sm font-medium text-gray-800">{label}</div>
        <div className="text-xs text-gray-400">{description}</div>
      </div>
      <button
        onClick={() => setEnabled(e => !e)}
        className={`relative w-10 h-5 rounded-full transition-colors ${enabled ? 'bg-green-500' : 'bg-gray-300'}`}
      >
        <span className={`absolute top-0.5 w-4 h-4 bg-white rounded-full shadow-sm transition-all ${enabled ? 'right-0.5' : 'left-0.5'}`} />
      </button>
    </div>
  );
}

import { Bell, AlertTriangle } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { useState } from 'react';

export default function Header({ title }: { title: string }) {
  const { products } = useApp();
  const lowStock = products.filter(p => p.isActive && p.stock <= p.minStock);
  const [showAlerts, setShowAlerts] = useState(false);

  return (
    <header className="bg-white border-b border-gray-100 px-6 py-3.5 flex items-center justify-between sticky top-0 z-30">
      <h1 className="text-lg font-bold text-gray-900">{title}</h1>
      <div className="flex items-center gap-3">
        {lowStock.length > 0 && (
          <div className="relative">
            <button
              onClick={() => setShowAlerts(o => !o)}
              className="relative flex items-center gap-1.5 bg-amber-50 text-amber-700 px-3 py-1.5 rounded-lg text-sm font-medium hover:bg-amber-100 transition-colors"
            >
              <AlertTriangle size={15} />
              <span>{lowStock.length} מוצרים במלאי נמוך</span>
            </button>
            {showAlerts && (
              <div className="absolute left-0 top-10 bg-white rounded-xl shadow-xl border border-gray-100 w-72 z-50 py-2">
                <div className="px-4 py-2 text-xs font-semibold text-gray-500 uppercase tracking-wider border-b border-gray-100 mb-1">
                  התראות מלאי
                </div>
                {lowStock.slice(0, 8).map(p => (
                  <div key={p.id} className="px-4 py-2 hover:bg-gray-50 flex justify-between items-center">
                    <span className="text-sm text-gray-800">{p.name}</span>
                    <span className="text-xs font-semibold text-red-600 bg-red-50 px-2 py-0.5 rounded-full">
                      נשאר: {p.stock}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
        <button
          onClick={() => setShowAlerts(false)}
          className="w-9 h-9 bg-gray-100 rounded-xl flex items-center justify-center text-gray-500 hover:bg-gray-200 transition-colors"
        >
          <Bell size={17} />
        </button>
      </div>
    </header>
  );
}

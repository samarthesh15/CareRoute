import { DashboardStats, CONTROL_MEDICINES } from '../types';
import { ShieldAlert, Info, Pill } from 'lucide-react';
import { getTranslation } from '../translation';

interface StockHeatmapProps {
  stats: DashboardStats[];
  loading: boolean;
  lang: 'en' | 'hi';
}

export default function StockHeatmap({ stats, loading, lang }: StockHeatmapProps) {
  if (loading) {
    return (
      <div className="flex items-center justify-center h-full text-slate-500">
        <div className="animate-pulse">{getTranslation("Loading stock database...", lang)}</div>
      </div>
    );
  }

  // Get status color based on quantity
  const getStockColor = (qty: number) => {
    if (qty === 0) return 'bg-rose-100 text-rose-700 border-rose-200 shadow-sm';
    if (qty < 50) return 'bg-amber-100 text-amber-700 border-amber-200 shadow-sm';
    return 'bg-emerald-100 text-emerald-700 border-emerald-200 shadow-sm';
  };

  return (
    <div className="p-4 md:p-8 space-y-6 md:space-y-8 overflow-y-auto h-full max-w-7xl mx-auto text-slate-800 font-sans">
      
      {/* Header */}
      <div>
        <h2 className="text-3xl font-display font-semibold tracking-tight text-slate-900">{getTranslation("Medicine Stock Heatmap", lang)}</h2>
        <p className="text-slate-500 text-sm mt-1 font-medium">{getTranslation("Real-time stock quantities across all facilities in Palghar district", lang)}</p>
      </div>

      {/* Legend */}
      <div className="flex flex-wrap items-center gap-6 bg-white border border-slate-200 shadow-sm rounded-xl p-4 text-xs font-semibold text-slate-600">
        <span className="flex items-center space-x-2">
          <span className="w-5 h-5 rounded bg-rose-100 border border-rose-200 flex items-center justify-center text-[10px] text-rose-700 font-bold">0</span>
          <span>{getTranslation("Below critical threshold", lang)}</span>
        </span>
        <span className="flex items-center space-x-2">
          <span className="w-5 h-5 rounded bg-amber-100 border border-amber-200 flex items-center justify-center text-[10px] text-amber-700 font-bold">&lt;50</span>
          <span>{getTranslation("Low Stock Level", lang)}</span>
        </span>
        <span className="flex items-center space-x-2">
          <span className="w-5 h-5 rounded bg-emerald-100 border border-emerald-200 flex items-center justify-center text-[10px] text-emerald-700 font-bold">50+</span>
          <span>{getTranslation("Adequate stock", lang)}</span>
        </span>
      </div>

      {/* Grid Heatmap Container */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-100 text-slate-500 text-[10px] font-bold uppercase tracking-wider">
                <th className="py-4 px-6 min-w-[200px]">{getTranslation("Facility Name", lang)}</th>
                {CONTROL_MEDICINES.slice(0, 6).map((med) => (
                  <th key={med} className="py-4 px-4 text-center whitespace-normal min-w-[120px]">
                    <span className="block font-bold text-slate-600">{getTranslation(med, lang)}</span>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {stats.map((fac) => (
                <tr key={fac.facilityId} className="hover:bg-slate-50/50 transition">
                  <td className="py-5 px-6 font-semibold text-slate-900 border-r border-slate-100">
                    <span className="block">{fac.facilityName}</span>
                    <span className="text-[10px] text-slate-400 font-mono mt-0.5 block">{fac.facilityId.toUpperCase()}</span>
                  </td>
                  {CONTROL_MEDICINES.slice(0, 6).map((med) => {
                    const qty = fac.currentStock[med] || 0;
                    return (
                      <td key={med} className="p-3 border-r border-slate-50">
                        <div className={`mx-auto w-16 h-10 rounded-lg flex flex-col items-center justify-center border font-mono ${getStockColor(qty)} transition duration-150`}>
                          <span className="text-sm font-bold">{qty}</span>
                        </div>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Diagnostics Test Kit Availability Grid */}
      <div className="bg-white border border-slate-200 shadow-sm rounded-xl overflow-hidden p-6 space-y-4 text-slate-800">
        <div className="flex items-center space-x-3">
          <div className="w-8 h-8 rounded-lg bg-indigo-50 border border-indigo-100 flex items-center justify-center text-indigo-600">
            <Pill className="w-4 h-4" />
          </div>
          <h3 className="text-lg font-bold text-slate-800">{getTranslation("Rapid Diagnostics & Test Kit Stock", lang)}</h3>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {stats.map((fac) => {
            const pregQty = fac.currentStock['Pregnancy Test Kit'] || 0;
            const malariaQty = fac.currentStock['Malaria Rapid Test Kit'] || 0;
            return (
              <div key={fac.facilityId} className="border border-slate-100 rounded-lg p-4 bg-slate-50/50 space-y-3">
                <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700">{fac.facilityName}</h4>
                  <span className="text-[10px] bg-white border border-slate-200 px-1.5 py-0.5 rounded text-slate-500 font-mono font-bold">{fac.type}</span>
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-500 font-medium">{getTranslation("Pregnancy Test Kit", lang)}</span>
                  <span className={`px-2 py-0.5 font-mono font-bold rounded ${pregQty < 10 ? 'bg-rose-50 text-rose-700 border border-rose-100' : 'text-slate-700'}`}>
                    {pregQty} units
                  </span>
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-500 font-medium">{getTranslation("Malaria Rapid Test Kit", lang)}</span>
                  <span className={`px-2 py-0.5 font-mono font-bold rounded ${malariaQty < 10 ? 'bg-rose-50 text-rose-700 border border-rose-100' : 'text-slate-700'}`}>
                    {malariaQty} units
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

    </div>
  );
}

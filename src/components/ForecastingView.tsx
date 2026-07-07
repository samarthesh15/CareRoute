import { useState } from 'react';
import { DashboardStats, CONTROL_MEDICINES } from '../types';
import { Sparkles, Calendar, TrendingDown, HelpCircle, ShieldAlert, Search, ArrowUpDown } from 'lucide-react';
import { getTranslation } from '../translation';

interface ForecastingViewProps {
  stats: DashboardStats[];
  loading: boolean;
  lang: 'en' | 'hi';
}

export default function ForecastingView({ stats, loading, lang }: ForecastingViewProps) {
  const [selectedFacility, setSelectedFacility] = useState<string>(stats[0]?.facilityId || '');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<'name' | 'qty' | 'days' | 'confidence'>('days');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');
  const [riskFilter, setRiskFilter] = useState<'all' | 'imminent' | 'attention' | 'healthy'>('all');

  if (loading || stats.length === 0) {
    return (
      <div className="flex items-center justify-center h-full text-slate-500" role="status" aria-live="polite">
        <div className="animate-pulse font-semibold">{getTranslation("Loading forecasting statistics...", lang)}</div>
      </div>
    );
  }

  const activeFac = stats.find(f => f.facilityId === selectedFacility) || stats[0];

  const getStatusBadge = (days: number) => {
    if (days <= 0) return 'bg-rose-50 text-rose-700 border border-rose-100';
    if (days <= 7) return 'bg-rose-50 text-rose-700 border border-rose-100 animate-pulse';
    if (days <= 14) return 'bg-amber-50 text-amber-700 border border-amber-100';
    return 'bg-emerald-50 text-emerald-700 border border-emerald-100';
  };

  const getConfidenceLevel = (confidence: number, confidenceLevel?: 'Low' | 'Medium' | 'High') => {
    const level = confidenceLevel || (confidence >= 80 ? 'High' : (confidence >= 50 ? 'Medium' : 'Low'));
    if (level === 'High') return <span className="text-emerald-700 font-bold">{getTranslation("High", lang)} ({confidence}%)</span>;
    if (level === 'Medium') return <span className="text-amber-700 font-bold">{getTranslation("Medium", lang)} ({confidence}%)</span>;
    return <span className="text-rose-700 font-bold">{getTranslation("Low", lang)} ({confidence}%)</span>;
  };

  const handleSort = (field: 'name' | 'qty' | 'days' | 'confidence') => {
    if (sortBy === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(field);
      setSortOrder('asc');
    }
  };

  const processedMedicines = CONTROL_MEDICINES.map((med) => {
    const qty = activeFac.currentStock[med] || 0;
    const forecast = activeFac.forecasts[med];
    const days = forecast ? forecast.days_to_stockout : 999;
    const confidence = forecast ? forecast.confidence : 75;
    const confidenceLevel = forecast ? forecast.confidence_level : undefined;
    return { med, qty, days, confidence, confidenceLevel };
  })
  .filter((item) => {
    // Search query filter
    const nameMatch = getTranslation(item.med, lang).toLowerCase().includes(searchQuery.toLowerCase());
    if (!nameMatch) return false;

    // Risk filter
    if (riskFilter === 'imminent') return item.days <= 7;
    if (riskFilter === 'attention') return item.days > 7 && item.days <= 14;
    if (riskFilter === 'healthy') return item.days > 14;
    return true;
  })
  .sort((a, b) => {
    let valueA: any;
    let valueB: any;

    if (sortBy === 'name') {
      valueA = getTranslation(a.med, lang);
      valueB = getTranslation(b.med, lang);
    } else if (sortBy === 'qty') {
      valueA = a.qty;
      valueB = b.qty;
    } else if (sortBy === 'days') {
      valueA = a.days;
      valueB = b.days;
    } else if (sortBy === 'confidence') {
      valueA = a.confidence;
      valueB = b.confidence;
    }

    if (valueA < valueB) return sortOrder === 'asc' ? -1 : 1;
    if (valueA > valueB) return sortOrder === 'asc' ? 1 : -1;
    return 0;
  });

  return (
    <div className="p-8 space-y-8 overflow-y-auto h-full max-w-7xl mx-auto text-slate-800 font-sans" role="region" aria-label={getTranslation("Supply Forecasting", lang)}>
      
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h2 className="text-3xl font-display font-semibold tracking-tight text-slate-900 flex items-center space-x-2">
            <span>{getTranslation("Supply Forecasting", lang)}</span>
          </h2>
          <p className="text-slate-500 text-sm mt-1 font-medium">
            {getTranslation("Linear demand regression & machine learning stock depletion forecasting (Prophet v2.4)", lang)}
          </p>
        </div>
        
        {/* Selector */}
        <div className="flex items-center space-x-3">
          <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">{getTranslation("Facility Name", lang)}:</label>
          <select
            value={selectedFacility}
            onChange={(e) => setSelectedFacility(e.target.value)}
            className="bg-white border border-slate-200 text-sm font-semibold text-slate-800 py-2 px-4 rounded-lg outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 shadow-sm transition duration-150 cursor-pointer"
            aria-label={getTranslation("Select Facility", lang)}
          >
            {stats.map((fac) => (
              <option key={fac.facilityId} value={fac.facilityId}>
                {fac.facilityName}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Overview stats for selected facility */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm flex items-center space-x-4">
          <div className="w-10 h-10 bg-indigo-50 border border-indigo-100 rounded-lg flex items-center justify-center text-indigo-600">
            <TrendingDown className="w-5 h-5" />
          </div>
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">{getTranslation("Imminent Stockout", lang)}</h4>
            <p className="text-2xl font-display font-bold text-slate-900 mt-1">
              {CONTROL_MEDICINES.filter(med => {
                const days = activeFac.forecasts[med]?.days_to_stockout;
                return days !== undefined && days <= 7;
              }).length} / {CONTROL_MEDICINES.length} {getTranslation("Medicine Stock Level", lang)}
            </p>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm flex items-center space-x-4">
          <div className="w-10 h-10 bg-emerald-50 border border-emerald-100 rounded-lg flex items-center justify-center text-emerald-600">
            <Calendar className="w-5 h-5" />
          </div>
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">{getTranslation("Last Updated", lang)}</h4>
            <p className="text-2xl font-display font-bold text-slate-900 mt-1">30 {getTranslation("Days to Stockout", lang)}</p>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm flex items-center space-x-4">
          <div className="w-10 h-10 bg-cyan-50 border border-cyan-100 rounded-lg flex items-center justify-center text-cyan-600">
            <HelpCircle className="w-5 h-5" />
          </div>
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">{getTranslation("Status", lang)}</h4>
            <p className="text-sm font-mono font-bold text-cyan-700 mt-1">
              {CONTROL_MEDICINES.some(med => (activeFac.forecasts[med]?.days_to_stockout ?? 999) <= 7) 
                ? getTranslation("Action Required", lang) 
                : getTranslation("Healthy", lang)}
            </p>
          </div>
        </div>
      </div>

      {/* Forecast Table */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm">
        <div className="p-6 border-b border-slate-100 space-y-4">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div>
              <h3 className="text-lg font-bold text-slate-800">{getTranslation("Estimated Stock Longevity", lang)}</h3>
              <p className="text-xs text-slate-500 mt-0.5 font-medium">
                {getTranslation("Real-time stock quantities across all facilities in Palghar district", lang)}: {activeFac.facilityName}
              </p>
            </div>
            <span className="text-[10px] text-indigo-600 bg-indigo-50 border border-indigo-100 px-2 py-0.5 rounded-full font-mono font-bold uppercase tracking-wider self-start md:self-auto">
              {getTranslation("LIVESTREAMING", lang)}
            </span>
          </div>

          {/* Controls: Search, Filter */}
          <div className="flex flex-col sm:flex-row gap-3 pt-2">
            {/* Search Input */}
            <div className="relative flex-1">
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
              <input
                type="text"
                placeholder={getTranslation("Search medicine...", lang)}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9 pr-4 py-2 w-full text-xs font-medium bg-slate-50/50 hover:bg-slate-50 focus:bg-white border border-slate-200 rounded-lg outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition duration-150"
                aria-label={getTranslation("Search medicine...", lang)}
              />
            </div>

            {/* Filter Buttons */}
            <div className="flex gap-1.5 overflow-x-auto pb-1 sm:pb-0">
              <button
                onClick={() => setRiskFilter('all')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition whitespace-nowrap ${
                  riskFilter === 'all'
                    ? 'bg-slate-900 text-white shadow-sm'
                    : 'bg-slate-50 text-slate-600 border border-slate-200 hover:bg-slate-100'
                }`}
              >
                {getTranslation("All", lang)}
              </button>
              <button
                onClick={() => setRiskFilter('imminent')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition whitespace-nowrap flex items-center space-x-1 ${
                  riskFilter === 'imminent'
                    ? 'bg-rose-600 text-white shadow-sm'
                    : 'bg-rose-50 text-rose-700 border border-rose-100 hover:bg-rose-100'
                }`}
              >
                <span className="w-1.5 h-1.5 rounded-full bg-current animate-pulse mr-1"></span>
                {getTranslation("Imminent Stockout", lang)}
              </button>
              <button
                onClick={() => setRiskFilter('attention')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition whitespace-nowrap ${
                  riskFilter === 'attention'
                    ? 'bg-amber-500 text-white shadow-sm'
                    : 'bg-amber-50 text-amber-700 border border-amber-100 hover:bg-amber-100'
                }`}
              >
                {getTranslation("Needs Attention", lang)}
              </button>
              <button
                onClick={() => setRiskFilter('healthy')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition whitespace-nowrap ${
                  riskFilter === 'healthy'
                    ? 'bg-emerald-600 text-white shadow-sm'
                    : 'bg-emerald-50 text-emerald-700 border border-emerald-100 hover:bg-emerald-100'
                }`}
              >
                {getTranslation("Healthy", lang)}
              </button>
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-100 text-slate-500 text-[10px] font-bold uppercase tracking-wider select-none">
                <th 
                  onClick={() => handleSort('name')}
                  className="py-4 px-6 font-bold cursor-pointer hover:bg-slate-100 hover:text-slate-700 transition"
                >
                  <div className="flex items-center space-x-1">
                    <span>{getTranslation("Medicine Name", lang)}</span>
                    <ArrowUpDown className="w-3 h-3 text-slate-400" />
                  </div>
                </th>
                <th 
                  onClick={() => handleSort('qty')}
                  className="py-4 px-6 text-center font-bold cursor-pointer hover:bg-slate-100 hover:text-slate-700 transition"
                >
                  <div className="flex items-center justify-center space-x-1">
                    <span>{getTranslation("Quantity", lang)}</span>
                    <ArrowUpDown className="w-3 h-3 text-slate-400" />
                  </div>
                </th>
                <th 
                  onClick={() => handleSort('days')}
                  className="py-4 px-6 text-center font-bold cursor-pointer hover:bg-slate-100 hover:text-slate-700 transition"
                >
                  <div className="flex items-center justify-center space-x-1">
                    <span>{getTranslation("Days to Stockout", lang)}</span>
                    <ArrowUpDown className="w-3 h-3 text-slate-400" />
                  </div>
                </th>
                <th 
                  onClick={() => handleSort('confidence')}
                  className="py-4 px-6 text-center font-bold cursor-pointer hover:bg-slate-100 hover:text-slate-700 transition"
                >
                  <div className="flex items-center justify-center space-x-1">
                    <span>{getTranslation("Confidence", lang)}</span>
                    <ArrowUpDown className="w-3 h-3 text-slate-400" />
                  </div>
                </th>
                <th className="py-4 px-6 font-bold">{getTranslation("Status", lang)}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {processedMedicines.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-10 text-center text-slate-400 font-medium">
                    {getTranslation("No matching medicines found", lang)}
                  </td>
                </tr>
              ) : (
                processedMedicines.map(({ med, qty, days, confidence, confidenceLevel }) => {
                  return (
                    <tr key={med} className="hover:bg-slate-50/50 transition">
                      <td className="py-4 px-6 font-semibold text-slate-900">{getTranslation(med, lang)}</td>
                      <td className="py-4 px-6 text-center font-mono font-bold text-slate-700">{qty}</td>
                      <td className="py-4 px-6 text-center font-mono font-bold text-lg">
                        {days === 999 ? (
                          <span className="text-slate-400">{getTranslation("Secure (30+ days)", lang)}</span>
                        ) : days <= 0 ? (
                          <span className="text-rose-600">0 {getTranslation("Days to Stockout", lang)}</span>
                        ) : (
                          <span className={days <= 7 ? 'text-rose-600' : 'text-amber-600'}>
                            {days} {days === 1 ? 'day' : 'days'}
                          </span>
                        )}
                      </td>
                      <td className="py-4 px-6 text-center text-xs">
                        {getConfidenceLevel(confidence, confidenceLevel)}
                      </td>
                      <td className="py-4 px-6">
                        <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider border ${getStatusBadge(days)}`}>
                          {days <= 7 ? getTranslation("Imminent Stockout", lang) : days <= 14 ? getTranslation("needs attention", lang) : getTranslation("Healthy", lang)}
                        </span>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
}


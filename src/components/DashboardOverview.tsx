import { DashboardStats } from '../types';
import { Users, Bed, CheckCircle2, AlertTriangle, ShieldAlert, HelpCircle, Activity, TrendingUp, Bot } from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { getTranslation } from '../translation';

interface DashboardOverviewProps {
  stats: DashboardStats[];
  loading: boolean;
  onNavigate: (tab: string) => void;
  lang: 'en' | 'hi';
}

export default function DashboardOverview({ stats, loading, onNavigate, lang }: DashboardOverviewProps) {
  if (loading) {
    return (
      <div className="flex items-center justify-center h-full text-slate-500">
        <div className="animate-pulse flex flex-col items-center space-y-3">
          <div className="w-8 h-8 rounded-full border-4 border-indigo-600 border-t-transparent animate-spin" />
          <span className="text-sm font-semibold">{getTranslation("Aggregating real-time district statistics...", lang)}</span>
        </div>
      </div>
    );
  }

  // Calculate high-level aggregates
  const totalFacilities = stats.length;
  const flaggedFacilitiesCount = stats.filter(s => s.isFlagged).length;
  
  let totalFootfall = 0;
  let totalBedsAvailable = 0;
  let totalBedsOccupied = 0;
  let totalDoctorsPresent = 0;
  let totalDoctorsRegistered = 0;

  stats.forEach(s => {
    totalFootfall += s.latestFootfall;
    totalBedsAvailable += s.latestBedOccupancy.total;
    totalBedsOccupied += s.latestBedOccupancy.occupied;
    totalDoctorsPresent += s.latestAttendance.presentCount;
    totalDoctorsRegistered += s.latestAttendance.totalCount;
  });

  const bedOccupancyRate = totalBedsAvailable > 0 ? Math.round((totalBedsOccupied / totalBedsAvailable) * 100) : 0;
  const doctorAttendanceRate = totalDoctorsRegistered > 0 ? Math.round((totalDoctorsPresent / totalDoctorsRegistered) * 100) : 0;

  // Chart Data: Mocking historical trend aggregated across district
  const trendData = [
    { date: 'Jun 30', Patients: 380, BedOccupied: 45 },
    { date: 'Jul 01', Patients: 420, BedOccupied: 48 },
    { date: 'Jul 02', Patients: 410, BedOccupied: 52 },
    { date: 'Jul 03', Patients: 450, BedOccupied: 58 },
    { date: 'Jul 04', Patients: 490, BedOccupied: 65 },
    { date: 'Jul 05', Patients: 520, BedOccupied: 72 },
    { date: 'Jul 06', Patients: totalFootfall, BedOccupied: totalBedsOccupied }
  ];

  return (
    <div className="p-4 md:p-8 space-y-6 md:space-y-8 overflow-y-auto h-full max-w-7xl mx-auto text-slate-800">
      
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h2 className="text-3xl font-display font-semibold tracking-tight text-slate-900">{getTranslation("District Overview", lang)}</h2>
          <p className="text-slate-500 text-sm mt-1 font-medium">{getTranslation("Real-time health center operations monitoring • Palghar District", lang)}</p>
        </div>
        <div className="flex items-center space-x-3 bg-white border border-slate-200 shadow-sm rounded-lg py-1.5 px-3">
          <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse shrink-0" />
          <span className="text-xs font-mono font-bold text-emerald-600 tracking-wider">{getTranslation("LIVESTREAMING", lang)}</span>
        </div>
      </div>

      {/* Executive Briefing / How It Works Panel */}
      <div className="bg-slate-50 border border-slate-200 rounded-xl p-6 shadow-sm space-y-4">
        <div className="flex items-center space-x-2 text-indigo-700">
          <HelpCircle className="w-5 h-5 shrink-0" />
          <h3 className="text-base font-bold text-slate-900">
            {getTranslation("Executive Briefing: Health Infrastructure Optimization", lang)}
          </h3>
        </div>
        <p className="text-xs text-slate-600 leading-relaxed max-w-5xl">
          {getTranslation("CareRoute Central is a real-time command center optimizing medical stock-outs and healthcare operations across Palghar District's rural health networks. Here is how it functions:", lang)}
        </p>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 pt-2">
          
          {/* Box 1 */}
          <div className="bg-white border border-slate-150 rounded-lg p-4 space-y-2">
            <div className="flex items-center space-x-2 text-indigo-600">
              <Activity className="w-4 h-4" />
              <h4 className="text-xs font-bold text-slate-800">
                {getTranslation("Low-Connectivity Intake (WhatsApp)", lang)}
              </h4>
            </div>
            <p className="text-[11px] text-slate-500 leading-normal">
              {getTranslation("Bypasses internet dependency. Remote healthcare workers report medicine levels, bed counts, and doctor presence using simple offline numerical menu bots.", lang)}
            </p>
          </div>

          {/* Box 2 */}
          <div className="bg-white border border-slate-150 rounded-lg p-4 space-y-2">
            <div className="flex items-center space-x-2 text-indigo-600">
              <TrendingUp className="w-4 h-4" />
              <h4 className="text-xs font-bold text-slate-800">
                {getTranslation("Predictive AI Stock Forecasting", lang)}
              </h4>
            </div>
            <p className="text-[11px] text-slate-500 leading-normal">
              {getTranslation("Uses exponential smoothing to compute exact daily consumption rates and project 'Days to Stockout' with Low, Medium, or High confidence in real-time.", lang)}
            </p>
          </div>

          {/* Box 3 */}
          <div className="bg-white border border-slate-150 rounded-lg p-4 space-y-2">
            <div className="flex items-center space-x-2 text-indigo-600">
              <Bot className="w-4 h-4" />
              <h4 className="text-xs font-bold text-slate-800">
                {getTranslation("Geospatial AI Redistribution", lang)}
              </h4>
            </div>
            <p className="text-[11px] text-slate-500 leading-normal">
              {getTranslation("Balances local surpluses/deficits. Gemini analyzes distance, stock counts, and urgency to recommend direct stock routing with plain-language administrative justifications.", lang)}
            </p>
          </div>

        </div>
      </div>

      {/* Metric Cards Bento Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        
        {/* Footfall */}
        <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm flex flex-col justify-between min-h-[140px] text-slate-800">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">{getTranslation("Daily Patient Footfall", lang)}</span>
            <div className="w-8 h-8 rounded-lg bg-indigo-50 border border-indigo-100 flex items-center justify-center text-indigo-600">
              <Users className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-4">
            <h3 className="text-4xl font-display font-bold tracking-tight text-slate-900">{totalFootfall}</h3>
            <p className="text-xs text-indigo-600 font-semibold mt-1">{getTranslation("▲ 12% increase vs last week", lang)}</p>
          </div>
        </div>

        {/* Beds */}
        <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm flex flex-col justify-between min-h-[140px] text-slate-800">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">{getTranslation("Bed Occupancy", lang)}</span>
            <div className="w-8 h-8 rounded-lg bg-cyan-50 border border-cyan-100 flex items-center justify-center text-cyan-600">
              <Bed className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-4">
            <h3 className="text-4xl font-display font-bold tracking-tight text-slate-900">{bedOccupancyRate}%</h3>
            <p className="text-xs text-slate-500 mt-1 font-medium">{totalBedsOccupied} / {totalBedsAvailable} {getTranslation("beds occupied", lang)}</p>
          </div>
        </div>

        {/* Attendance */}
        <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm flex flex-col justify-between min-h-[140px] text-slate-800">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">{getTranslation("Doctor Attendance", lang)}</span>
            <div className="w-8 h-8 rounded-lg bg-emerald-50 border border-emerald-100 flex items-center justify-center text-emerald-600">
              <CheckCircle2 className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-4">
            <h3 className="text-4xl font-display font-bold tracking-tight text-slate-900">{doctorAttendanceRate}%</h3>
            <p className="text-xs text-emerald-600 font-semibold mt-1">{totalDoctorsPresent} / {totalDoctorsRegistered} {getTranslation("registered doctors present today", lang)}</p>
          </div>
        </div>

        {/* Flagged Centers */}
        <button
          onClick={() => onNavigate('flagged')}
          className="bg-white border border-slate-200 hover:border-rose-300 rounded-xl p-6 shadow-sm flex flex-col justify-between min-h-[140px] text-left transition duration-150 group cursor-pointer"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">{getTranslation("Flagged Centers", lang)}</span>
            <div className="w-8 h-8 rounded-lg bg-rose border border-rose-100 flex items-center justify-center text-rose-500 group-hover:scale-105 transition">
              <AlertTriangle className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-4">
            <h3 className="text-4xl font-display font-bold tracking-tight text-rose-600">
              {flaggedFacilitiesCount}
            </h3>
            <p className="text-xs text-rose-500 font-semibold mt-1 flex items-center space-x-1">
              <ShieldAlert className="w-3 h-3" />
              <span>{flaggedFacilitiesCount} {getTranslation("centers require intervention", lang)}</span>
            </p>
          </div>
        </button>

      </div>

      {/* Chart Section */}
      <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm space-y-4 text-slate-800">
        <div>
          <h3 className="text-lg font-bold text-slate-800">{getTranslation("District Aggregated Footfall & Bed Trends", lang)}</h3>
          <p className="text-xs text-slate-500 mt-0.5">{getTranslation("Aggregated hourly footprint statistics for Palghar District", lang)}</p>
        </div>
        <div className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={trendData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="colorPatients" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#4f46e5" stopOpacity={0.2}/>
                  <stop offset="95%" stopColor="#4f46e5" stopOpacity={0}/>
                </linearGradient>
                <linearGradient id="colorBeds" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#0891b2" stopOpacity={0.2}/>
                  <stop offset="95%" stopColor="#0891b2" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="date" stroke="#64748b" fontSize={11} tickLine={false} />
              <YAxis stroke="#64748b" fontSize={11} tickLine={false} />
              <Tooltip contentStyle={{ backgroundColor: '#ffffff', borderColor: '#e2e8f0', color: '#1e293b' }} />
              <Area type="monotone" dataKey="Patients" stroke="#4f46e5" strokeWidth={2.5} fillOpacity={1} fill="url(#colorPatients)" />
              <Area type="monotone" dataKey="BedOccupied" stroke="#0891b2" strokeWidth={2.5} fillOpacity={1} fill="url(#colorBeds)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Facility Operations Log */}
      <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden text-slate-800">
        <div className="p-6 border-b border-slate-100">
          <h3 className="text-lg font-bold text-slate-800">{getTranslation("Facility Operational Status", lang)}</h3>
          <p className="text-xs text-slate-500 mt-0.5">{getTranslation("Real-time indicators across Palghar primary health networks", lang)}</p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="bg-slate-50 text-[10px] uppercase text-slate-500 sticky top-0 border-b border-slate-100">
                <th className="py-4 px-6 font-bold">{getTranslation("Facility Name", lang)}</th>
                <th className="py-4 px-6 font-bold">{getTranslation("Type", lang)}</th>
                <th className="py-4 px-6 text-center font-bold">{getTranslation("Daily Patients", lang)}</th>
                <th className="py-4 px-6 text-center font-bold">{getTranslation("Bed Occupancy Status", lang)}</th>
                <th className="py-4 px-6 text-center font-bold">{getTranslation("Doctor Presence", lang)}</th>
                <th className="py-4 px-6 font-bold">{getTranslation("Status", lang)}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {stats.map((fac) => (
                <tr key={fac.facilityId} className="hover:bg-slate-50/80 transition-colors">
                  <td className="py-4 px-6 font-semibold text-slate-900">{fac.facilityName}</td>
                  <td className="py-4 px-6">
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${
                      fac.type === 'CHC' ? 'bg-indigo-50 text-indigo-700 border border-indigo-100' : 'bg-amber-50 text-amber-700 border border-amber-100'
                    }`}>
                      {fac.type}
                    </span>
                  </td>
                  <td className="py-4 px-6 text-center text-slate-600 font-medium">{fac.latestFootfall}</td>
                  <td className="py-4 px-6 text-center text-slate-600">
                    <span className="font-mono font-bold text-slate-800">{fac.latestBedOccupancy.occupied}</span> / <span className="text-slate-400 font-mono">{fac.latestBedOccupancy.total}</span>
                  </td>
                  <td className="py-4 px-6 text-center">
                    <span className="text-emerald-600 font-semibold text-xs">
                      {fac.latestAttendance.presentCount} / {fac.latestAttendance.totalCount} {getTranslation("Doctor Presence", lang)}
                    </span>
                  </td>
                  <td className="py-4 px-6">
                    {fac.isFlagged ? (
                      <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-rose-100 text-rose-700 uppercase">
                        {getTranslation("Critical", lang)}
                      </span>
                    ) : (
                      <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-700 uppercase">
                        {getTranslation("Healthy", lang)}
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      
    </div>
  );
}

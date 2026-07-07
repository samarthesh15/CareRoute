import { DashboardStats } from '../types';
import { AlertTriangle, HelpCircle, CheckCircle, ShieldAlert, UserX, PackageMinus } from 'lucide-react';
import { getTranslation } from '../translation';

interface FlaggedCentersProps {
  stats: DashboardStats[];
  loading: boolean;
  lang: 'en' | 'hi';
}

export default function FlaggedCenters({ stats, loading, lang }: FlaggedCentersProps) {
  if (loading) {
    return (
      <div className="flex items-center justify-center h-full text-slate-500">
        <div className="animate-pulse font-semibold">{getTranslation("Loading center reviews...", lang)}</div>
      </div>
    );
  }

  const flagged = stats.filter(s => s.isFlagged);

  return (
    <div className="p-8 space-y-8 overflow-y-auto h-full max-w-7xl mx-auto text-slate-800 font-sans">
      
      {/* Header */}
      <div>
        <h2 className="text-3xl font-display font-semibold tracking-tight text-slate-900 flex items-center space-x-2">
          <span>{getTranslation("Automated Operations Flagging", lang)}</span>
        </h2>
        <p className="text-slate-500 text-sm mt-1 font-medium">
          {getTranslation("Rule-based detection of underperforming health networks based on strict operational thresholds", lang)}
        </p>
      </div>

      {/* Rules Indicator */}
      <div className="bg-white border border-slate-200 shadow-sm rounded-xl p-5 space-y-3">
        <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center space-x-1.5">
          <HelpCircle className="w-4 h-4 text-indigo-600" />
          <span>{getTranslation("Active Flagging Algorithms (Rule-Based, Non-ML)", lang)}</span>
        </h4>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs text-slate-600 font-semibold">
          <div className="bg-slate-50 p-3 rounded-lg border border-slate-100 flex items-start space-x-2.5">
            <PackageMinus className="w-4 h-4 text-rose-500 mt-0.5 shrink-0" />
            <span>
              <strong className="text-slate-900">{getTranslation("Inventory Deficit Threshold:", lang)}</strong> {getTranslation("Triggered if 3 or more stock-outs (quantity = 0) are reported in the past 30 days.", lang)}
            </span>
          </div>
          <div className="bg-slate-50 p-3 rounded-lg border border-slate-100 flex items-start space-x-2.5">
            <UserX className="w-4 h-4 text-rose-500 mt-0.5 shrink-0" />
            <span>
              <strong className="text-slate-900">{getTranslation("Doctor Absenteeism Threshold:", lang)}</strong> {getTranslation("Triggered if doctor absenteeism rate exceeds 20% over recent reports.", lang)}
            </span>
          </div>
        </div>
      </div>

      {/* Flagged Centers List */}
      {flagged.length === 0 ? (
        <div className="text-center py-16 border-2 border-dashed border-slate-200 rounded-2xl bg-white max-w-lg mx-auto shadow-sm">
          <div className="w-12 h-12 bg-emerald-50 rounded-full border border-emerald-100 flex items-center justify-center text-emerald-500 mx-auto mb-4">
            <CheckCircle className="w-6 h-6" />
          </div>
          <h3 className="text-lg font-bold text-slate-800 mb-1">{getTranslation("District Health Network Perfect", lang)}</h3>
          <p className="text-slate-500 text-xs px-6 font-medium leading-relaxed">
            {getTranslation("All facilities are operating inside stable thresholds. No absenteeism or high-volume stockouts detected.", lang)}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {flagged.map((fac) => (
            <div key={fac.facilityId} className="bg-white border border-slate-200 rounded-xl p-6 relative overflow-hidden flex flex-col justify-between hover:border-indigo-200 transition duration-150 shadow-sm">
              {/* Top Warning Glow */}
              <div className="absolute top-0 left-0 right-0 h-1 bg-rose-500" />

              <div className="space-y-4">
                <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                  <div>
                    <h3 className="text-lg font-bold text-slate-900">{fac.facilityName}</h3>
                    <p className="text-[10px] text-slate-400 font-mono mt-0.5 font-bold">{fac.facilityId.toUpperCase()} • {fac.type}</p>
                  </div>
                  <span className="px-2.5 py-1 bg-rose-50 border border-rose-200 text-rose-700 text-xs font-bold rounded-md uppercase flex items-center space-x-1">
                    <ShieldAlert className="w-3.5 h-3.5 shrink-0" />
                    <span>{getTranslation("FLAGGED", lang)}</span>
                  </span>
                </div>

                <div className="space-y-2.5">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">{getTranslation("Failure Rationale:", lang)}</h4>
                  {fac.flagReasons.map((reason, idx) => (
                    <div key={idx} className="bg-rose-50/50 border border-rose-100 p-3 rounded-lg text-xs text-rose-700 font-semibold flex items-start space-x-2.5">
                      <AlertTriangle className="w-4 h-4 mt-0.5 shrink-0 text-rose-500" />
                      <span>{getTranslation(reason, lang)}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="mt-6 border-t border-slate-100 pt-4 flex items-center justify-between text-xs text-slate-400 font-mono font-bold">
                <span>{getTranslation("Daily Patients", lang)}: {fac.latestFootfall}</span>
                <span>{getTranslation("Bed Occupancy Status", lang)}: {fac.latestBedOccupancy.occupied}/{fac.latestBedOccupancy.total}</span>
              </div>
            </div>
          ))}
        </div>
      )}

    </div>
  );
}

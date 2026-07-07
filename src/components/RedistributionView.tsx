import { useState, useEffect } from 'react';
import { Recommendation, Facility } from '../types';
import { RefreshCw, Check, X, Sparkles, Send, MapPin, AlertCircle } from 'lucide-react';
import { getTranslation } from '../translation';

interface RedistributionViewProps {
  facilities: Facility[];
  onActionComplete: () => void;
  lang: 'en' | 'hi';
}

export default function RedistributionView({ facilities, onActionComplete, lang }: RedistributionViewProps) {
  const [recommendations, setRecommendations] = useState<Recommendation[]>([]);
  const [loading, setLoading] = useState(false);
  const [optimizing, setOptimizing] = useState(false);
  const [error, setError] = useState('');

  // Fetch recommendations
  const fetchRecommendations = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/recommendations');
      if (res.ok) {
        const data = await res.json();
        // Sort chronologically (latest first)
        data.sort((a: any, b: any) => new Date(b.generated_at).getTime() - new Date(a.generated_at).getTime());
        setRecommendations(data);
      } else {
        setError(getTranslation("Failed to fetch recommendations list.", lang));
      }
    } catch (err: any) {
      setError(err.message || getTranslation("Error loading recommendations.", lang));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRecommendations();
  }, []);

  // Trigger Gemini Optimizer
  const triggerOptimizer = async () => {
    setOptimizing(true);
    setError('');
    try {
      // In Express server, it maps to /api/recommend
      const response = await fetch('/api/recommend', { method: 'POST' });
      if (response.ok) {
        const data = await response.json();
        if (data.success) {
          fetchRecommendations();
          onActionComplete();
        } else {
          setError(data.error || getTranslation("Optimizer returned empty result.", lang));
        }
      } else {
        setError(getTranslation("Failed to run AI Optimization. Ensure GEMINI_API_KEY is configured.", lang));
      }
    } catch (err: any) {
      setError(err.message || getTranslation("Error running AI Optimization.", lang));
    } finally {
      setOptimizing(false);
    }
  };

  // Approve / Reject action
  const handleAction = async (id: string, action: 'approve' | 'reject') => {
    try {
      const res = await fetch(`/api/recommendations/${id}/action`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action })
      });
      if (res.ok) {
        // Update local state status instantly
        setRecommendations(prev => prev.map(rec => rec.id === id ? { ...rec, status: action === 'approve' ? 'approved' : 'rejected' } : rec));
        onActionComplete();
      } else {
        setError(getTranslation("Failed to execute action on recommendation.", lang));
      }
    } catch (err: any) {
      setError(err.message || getTranslation("Error processing request.", lang));
    }
  };

  const getFacilityName = (id: string) => {
    return facilities.find(f => f.id === id)?.name || id;
  };

  return (
    <div className="p-8 space-y-8 overflow-y-auto h-full max-w-7xl mx-auto text-slate-800 font-sans">
      
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h2 className="text-3xl font-display font-semibold tracking-tight text-slate-900 flex items-center space-x-2">
            <span>{getTranslation("AI Redistribution Planner", lang)}</span>
          </h2>
          <p className="text-slate-500 text-sm mt-1 font-medium">
            {getTranslation("Gemini-powered supply chain optimization balancing surplus/deficit with geospatial intelligence", lang)}
          </p>
        </div>

        <button
          onClick={triggerOptimizer}
          disabled={optimizing}
          className="bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 active:bg-indigo-800 text-white font-semibold py-2.5 px-5 rounded-lg text-sm flex items-center space-x-2 transition cursor-pointer shadow-md shadow-indigo-600/15"
        >
          <Sparkles className={`w-4 h-4 ${optimizing ? 'animate-spin' : ''}`} />
          <span>{optimizing ? getTranslation("Analyzing Inventory...", lang) : getTranslation("Generate AI Redistribution Recommendations", lang)}</span>
        </button>
      </div>

      {error && (
        <div className="bg-rose-50 border border-rose-200 text-rose-700 text-xs p-4 rounded-xl flex items-center space-x-3">
          <AlertCircle className="w-5 h-5 shrink-0" />
          <span className="font-semibold">{error}</span>
        </div>
      )}

      {/* Recommendations List */}
      {loading ? (
        <div className="text-center py-12 text-slate-500">
          <RefreshCw className="w-6 h-6 animate-spin mx-auto mb-3 text-indigo-600" />
          <span className="font-semibold">{getTranslation("Retrieving planner recommendations...", lang)}</span>
        </div>
      ) : recommendations.length === 0 ? (
        <div className="text-center py-16 border-2 border-dashed border-slate-200 rounded-2xl bg-white max-w-lg mx-auto shadow-sm">
          <div className="w-12 h-12 bg-indigo-50 rounded-full flex items-center justify-center text-indigo-500 mx-auto mb-4 border border-indigo-100">
            <Sparkles className="w-6 h-6" />
          </div>
          <h3 className="text-lg font-bold text-slate-800 mb-1">{getTranslation("No Active Recommendations", lang)}</h3>
          <p className="text-slate-500 text-xs px-6 font-medium leading-relaxed">
            {getTranslation("Click the button above to trigger the Gemini AI reasoning model. It will inspect forecasted stockouts and recommend transfers.", lang)}
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          {recommendations.map((rec) => (
            <div
              key={rec.id}
              className={`border rounded-xl p-6 bg-white relative overflow-hidden flex flex-col lg:flex-row gap-6 lg:items-center lg:justify-between shadow-sm transition duration-150 ${
                rec.status === 'approved'
                  ? 'border-emerald-300 bg-emerald-50/20'
                  : rec.status === 'rejected'
                  ? 'border-slate-200 opacity-60'
                  : 'border-slate-200 hover:border-indigo-200'
              }`}
            >
              <div className="flex-1 space-y-4">
                {/* Medicine / Status Badge */}
                <div className="flex items-center gap-3">
                  <span className="px-3 py-1 bg-indigo-50 border border-indigo-100 text-indigo-700 font-mono text-xs font-bold rounded-full">
                    {getTranslation(rec.medicine_name, lang)}
                  </span>
                  
                  <span className={`px-2.5 py-0.5 text-[10px] uppercase tracking-wider font-bold rounded-md border ${
                    rec.status === 'approved'
                      ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                      : rec.status === 'rejected'
                      ? 'bg-rose-50 text-rose-700 border-rose-200'
                      : 'bg-amber-50 text-amber-700 border-amber-200'
                  }`}>
                    {getTranslation(rec.status, lang)}
                  </span>
                </div>

                {/* Transfer Diagram */}
                <div className="flex flex-wrap items-center gap-4 text-sm font-semibold text-slate-700">
                  <div className="flex items-center space-x-2 bg-slate-50 px-3.5 py-2 rounded-lg border border-slate-200">
                    <MapPin className="w-3.5 h-3.5 text-rose-500" />
                    <span>{getFacilityName(rec.from_facility)}</span>
                    <span className="text-[10px] text-emerald-700 font-bold ml-1 uppercase">({getTranslation("surplus", lang)})</span>
                  </div>

                  <div className="flex flex-col items-center shrink-0">
                    <span className="text-[10px] text-slate-500 font-mono font-bold">{rec.quantity} {getTranslation("units", lang)}</span>
                    <Send className="w-4 h-4 text-indigo-600 my-0.5" />
                  </div>

                  <div className="flex items-center space-x-2 bg-slate-50 px-3.5 py-2 rounded-lg border border-slate-200">
                    <MapPin className="w-3.5 h-3.5 text-indigo-600" />
                    <span>{getFacilityName(rec.to_facility)}</span>
                    <span className="text-[10px] text-rose-700 font-bold ml-1 uppercase">({getTranslation("deficit", lang)})</span>
                  </div>
                </div>

                {/* AI Rationale (Security requirement: 2 sentence plain language justification) */}
                <div className="text-sm bg-indigo-50/20 border border-indigo-100 p-4 rounded-xl space-y-1.5 relative overflow-hidden">
                  <div className="absolute top-0 left-0 bottom-0 w-1 bg-indigo-600" />
                  <span className="text-[10px] uppercase font-bold tracking-wider text-indigo-700 flex items-center space-x-1 font-mono">
                    <Sparkles className="w-3 h-3" />
                    <span>{getTranslation("Gemini AI Rationale", lang)}</span>
                  </span>
                  <p className="text-slate-700 leading-relaxed italic font-medium">
                    "{rec.reasoning_text}"
                  </p>
                </div>
              </div>

              {/* Action Buttons */}
              {rec.status === 'pending' && (
                <div className="flex sm:flex-row gap-3 lg:shrink-0 lg:border-l lg:border-slate-100 lg:pl-6">
                  <button
                    onClick={() => rec.id && handleAction(rec.id, 'approve')}
                    className="flex-1 sm:flex-initial bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-2 px-4 rounded-lg text-xs flex items-center justify-center space-x-1.5 transition cursor-pointer shadow-sm"
                  >
                    <Check className="w-4 h-4" />
                    <span>{getTranslation("Approve Move", lang)}</span>
                  </button>
                  <button
                    onClick={() => rec.id && handleAction(rec.id, 'reject')}
                    className="flex-1 sm:flex-initial bg-white hover:bg-rose-50 hover:text-rose-600 hover:border-rose-200 text-slate-700 font-bold py-2 px-4 border border-slate-200 rounded-lg text-xs flex items-center justify-center space-x-1.5 transition cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                    <span>{getTranslation("Decline", lang)}</span>
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

    </div>
  );
}

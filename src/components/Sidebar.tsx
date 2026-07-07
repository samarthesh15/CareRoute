import { LayoutDashboard, Flame, LineChart, RefreshCw, AlertTriangle, MessageSquare, LogOut, Activity } from 'lucide-react';
import { signOut } from 'firebase/auth';
import { auth } from '../firebase';
import { getTranslation } from '../translation';

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  onLogout: () => void;
  flaggedCount: number;
  recommendationsCount: number;
  lang: 'en' | 'hi';
}

export default function Sidebar({ activeTab, setActiveTab, onLogout, flaggedCount, recommendationsCount, lang }: SidebarProps) {
  const handleSignOut = async () => {
    try {
      await signOut(auth);
      onLogout();
    } catch (err) {
      console.error("Sign out failed:", err);
    }
  };

  const menuItems = [
    { id: 'overview', name: 'Facility Monitoring', icon: LayoutDashboard },
    { id: 'heatmap', name: 'Stock Heatmap', icon: Flame },
    { id: 'forecasting', name: 'Stock Forecasting', icon: LineChart },
    {
      id: 'recommendations',
      name: 'AI Redistribution',
      icon: RefreshCw,
      badge: recommendationsCount > 0 ? recommendationsCount : undefined
    },
    {
      id: 'flagged',
      name: 'Threshold Alerts',
      icon: AlertTriangle,
      badge: flaggedCount > 0 ? flaggedCount : undefined,
      badgeColor: 'bg-rose-500 text-white'
    },
    { id: 'simulator', name: 'WhatsApp Sandbox', icon: MessageSquare }
  ];

  return (
    <aside className="w-60 bg-slate-900 text-slate-400 flex flex-col p-4 flex-shrink-0 h-full">
      {/* Navigation Header Group */}
      <div className="bg-indigo-600 text-white p-3 rounded-lg flex items-center mb-6 shadow-sm">
        <div className="w-5 h-5 border-2 border-white rounded-sm mr-2.5 flex items-center justify-center">
          <div className="w-1.5 h-1.5 bg-white rounded-sm"></div>
        </div>
        <span className="text-xs font-bold uppercase tracking-wider">{getTranslation("Command Center", lang)}</span>
      </div>

      {/* Nav Menu */}
      <nav className="flex-1 space-y-1 overflow-y-auto">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              id={`sidebar-tab-${item.id}`}
              onClick={() => setActiveTab(item.id)}
              className={`w-full flex items-center justify-between p-3 rounded-lg text-left transition-colors duration-150 cursor-pointer ${
                isActive
                  ? 'bg-slate-800 text-white font-semibold'
                  : 'hover:bg-slate-800/60 text-slate-400 hover:text-slate-200'
              }`}
            >
              <div className="flex items-center space-x-3">
                <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-indigo-400' : 'text-slate-500'}`} />
                <span className="text-xs font-semibold uppercase tracking-wider">{getTranslation(item.name, lang)}</span>
              </div>
              {item.badge !== undefined && (
                <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${item.badgeColor || 'bg-indigo-600 text-white'}`}>
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Intake Stats Widget */}
      <div className="mt-auto p-4 bg-slate-800/40 rounded-lg border border-slate-800">
        <p className="text-[10px] uppercase font-bold tracking-widest text-slate-500 mb-2">{getTranslation("Intake Stats", lang)}</p>
        <div className="flex justify-between text-xs text-slate-400 mb-1.5">
          <span>{getTranslation("Active Sources", lang)}</span>
          <span className="text-white font-mono">{getTranslation("6 Facilities", lang)}</span>
        </div>
        <div className="h-1 w-full bg-slate-800 rounded-full overflow-hidden">
          <div className="h-full bg-indigo-500 w-full"></div>
        </div>
      </div>

      {/* Sign Out Section */}
      <div className="mt-4 pt-4 border-t border-slate-800">
        <button
          id="btn-signout"
          onClick={handleSignOut}
          className="w-full flex items-center space-x-3 p-2.5 text-slate-400 hover:text-rose-400 hover:bg-rose-500/5 rounded-lg text-xs font-semibold uppercase tracking-wider transition duration-150 cursor-pointer"
        >
          <LogOut className="w-4 h-4 text-slate-500 hover:text-rose-400 shrink-0" />
          <span>{getTranslation("Sign Out", lang)}</span>
        </button>
      </div>
    </aside>
  );
}


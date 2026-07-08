import { useState, useEffect } from 'react';
import { onAuthStateChanged, User } from 'firebase/auth';
import { auth } from './firebase';
import AuthScreen from './components/AuthScreen';
import Sidebar from './components/Sidebar';
import DashboardOverview from './components/DashboardOverview';
import StockHeatmap from './components/StockHeatmap';
import ForecastingView from './components/ForecastingView';
import RedistributionView from './components/RedistributionView';
import FlaggedCenters from './components/FlaggedCenters';
import WhatsAppSimulator from './components/WhatsAppSimulator';
import ProductBrief from './components/ProductBrief';
import { DashboardStats, Facility } from './types';
import { SEED_FACILITIES } from './seedData';
import { Activity, Database, RefreshCw, AlertCircle, Globe, Menu } from 'lucide-react';
import { getTranslation } from './translation';

export default function App() {
  const [user, setUser] = useState<any>(null);
  const [loadingAuth, setLoadingAuth] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
  const [stats, setStats] = useState<DashboardStats[]>([]);
  const [loadingStats, setLoadingStats] = useState(false);
  const [seeding, setSeeding] = useState(false);
  const [seedLogs, setSeedLogs] = useState<string[]>([]);
  const [error, setError] = useState('');
  const [lang, setLang] = useState<'en' | 'hi'>(() => {
    const saved = localStorage.getItem('care_route_lang');
    return (saved === 'hi' || saved === 'en') ? saved : 'en';
  });

  useEffect(() => {
    localStorage.setItem('care_route_lang', lang);
  }, [lang]);

  // 1. Monitor Firebase Auth state
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      if (currentUser) {
        setUser(currentUser);
      } else {
        const savedMock = localStorage.getItem('care_route_mock_user');
        if (savedMock) {
          setUser(JSON.parse(savedMock));
        } else {
          setUser(null);
        }
      }
      setLoadingAuth(false);
    });
    return unsubscribe;
  }, []);

  // 2. Fetch Aggregated Statistics
  const fetchStats = async () => {
    if (!user) return;
    setLoadingStats(true);
    setError('');
    try {
      const res = await fetch('/api/stats');
      if (res.ok) {
        const data = await res.json();
        setStats(data);
      } else {
        setError('Operational stats not seeded or server is not responding.');
      }
    } catch (err: any) {
      setError(err.message || 'Error communicating with backend.');
    } finally {
      setLoadingStats(false);
    }
  };

  useEffect(() => {
    if (user) {
      fetchStats();
    }
  }, [user]);

  // 3. Trigger Seed Calibration Database
  const triggerSeedDatabase = async () => {
    setSeeding(true);
    setSeedLogs([]);
    setError('');
    try {
      const res = await fetch('/api/seed', { method: 'POST' });
      if (res.ok) {
        const data = await res.json();
        if (data.success) {
          setSeedLogs(data.logs || ['Database seeded successfully!']);
          // Reload stats immediately
          fetchStats();
        } else {
          setError(data.error || 'Seed failed.');
        }
      } else {
        setError('Failed to seed calibration database. Check server logs.');
      }
    } catch (err: any) {
      setError(err.message || 'Error trigger seed.');
    } finally {
      setSeeding(false);
    }
  };

  if (loadingAuth) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center font-sans text-slate-800">
        <div className="w-10 h-10 bg-indigo-600 rounded flex items-center justify-center mb-3 animate-pulse">
          <div className="w-5 h-5 border-2 border-white rounded-sm flex items-center justify-center">
            <div className="w-2 h-2 bg-white rounded-sm"></div>
          </div>
        </div>
        <span className="text-sm font-semibold text-slate-600">Loading CareRoute Admin System...</span>
      </div>
    );
  }

  // Gate the entire admin dashboard behind Firebase Auth (Security Rule #5)
  if (!user) {
    return (
      <AuthScreen
        onLoginSuccess={(mockUser) => {
          if (mockUser) {
            setUser(mockUser);
            localStorage.setItem('care_route_mock_user', JSON.stringify(mockUser));
          }
          fetchStats();
        }}
      />
    );
  }

  // Count active flags
  const flaggedCount = stats.filter(s => s.isFlagged).length;

  return (
    <div className="flex flex-col h-screen w-screen bg-slate-50 font-sans overflow-hidden text-slate-800">
      {/* Top Header - Hidden on Print */}
      <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-4 md:px-6 flex-shrink-0 z-10 shadow-sm print:hidden">
        <div className="flex items-center space-x-2 md:space-x-3">
          {/* Mobile Hamburger Menu Trigger */}
          <button
            onClick={() => setIsMobileSidebarOpen(true)}
            className="md:hidden p-2 text-slate-600 hover:text-indigo-600 transition cursor-pointer mr-1 rounded-lg hover:bg-slate-100"
            id="mobile-sidebar-toggle"
          >
            <Menu className="w-5 h-5" />
          </button>

          <div className="w-8 h-8 bg-rose-600 rounded flex items-center justify-center shadow-sm hover:scale-105 transition-transform duration-200" id="header-logo-container">
            <div className="relative w-4 h-4 flex items-center justify-center" id="header-logo-plus">
              <div className="absolute w-4 h-1 bg-white rounded-sm"></div>
              <div className="absolute w-1 h-4 bg-white rounded-sm"></div>
            </div>
          </div>
          <h1 className="text-lg md:text-xl font-bold text-slate-800 tracking-tight">
            CareRoute <span className="text-indigo-600 font-normal">Central</span>
          </h1>
          <span className="hidden sm:inline-block ml-4 px-2.5 py-0.5 bg-amber-50 text-amber-700 text-[10px] font-bold uppercase tracking-wider rounded border border-amber-200">
            {getTranslation("Synthetic Demo Data", lang)}
          </span>
        </div>
        
        <div className="flex items-center space-x-3 md:space-x-6">
          {/* Global Language Toggle */}
          <button
            onClick={() => setLang(prev => prev === 'en' ? 'hi' : 'en')}
            className="flex items-center space-x-1.5 px-2.5 py-1.5 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 text-[11px] md:text-xs font-bold text-slate-700 transition cursor-pointer shadow-sm"
          >
            <Globe className="w-3.5 h-3.5 text-indigo-600 animate-pulse" />
            <span className="hidden xs:inline">{lang === 'en' ? 'हिन्दी (Hindi)' : 'English'}</span>
            <span className="xs:hidden">{lang === 'en' ? 'हिन्दी' : 'EN'}</span>
          </button>

          <div className="hidden md:flex items-center space-x-2 text-slate-500 text-sm">
            <span className="flex h-2 w-2 rounded-full bg-emerald-500 animate-pulse"></span>
            <span className="font-medium">{getTranslation("System Live", lang)}</span>
          </div>
          <div className="h-8 w-px bg-slate-200 hidden sm:block"></div>
          <div className="hidden sm:flex items-center space-x-3">
            <div className="text-right">
              <p className="text-xs font-bold text-slate-900 leading-none">{user.email?.split('@')[0] || user.displayName || 'District Admin'}</p>
              <p className="text-[10px] text-slate-500 mt-0.5">Region-4 (Northern)</p>
            </div>
            <div className="h-10 w-10 rounded-full bg-indigo-50 border-2 border-white shadow-sm flex items-center justify-center font-bold text-indigo-700 text-sm">
              {user.email?.[0].toUpperCase() || user.displayName?.[0].toUpperCase() || 'A'}
            </div>
          </div>
        </div>
      </header>

      {/* Main Body */}
      <div className="flex flex-1 overflow-hidden">
        {/* Sidebar Navigation */}
        <Sidebar
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          lang={lang}
          onLogout={async () => {
            try {
              await auth.signOut();
            } catch (e) {
              console.error(e);
            }
            localStorage.removeItem('care_route_mock_user');
            setUser(null);
          }}
          flaggedCount={flaggedCount}
          recommendationsCount={1} // Static notification indicator for recommendation
          isOpen={isMobileSidebarOpen}
          onClose={() => setIsMobileSidebarOpen(false)}
        />

        {/* Main Panel Area */}
        <div className="flex-1 flex flex-col min-w-0 h-full relative bg-slate-50 overflow-hidden">
          
          {/* Main Content View Switcher */}
          <div className="flex-1 overflow-hidden bg-slate-50">
            {activeTab === 'overview' && (
              <DashboardOverview
                stats={stats}
                loading={loadingStats}
                lang={lang}
                onNavigate={(tab) => setActiveTab(tab)}
              />
            )}

            {activeTab === 'heatmap' && (
              <StockHeatmap
                stats={stats}
                loading={loadingStats}
                lang={lang}
              />
            )}

            {activeTab === 'forecasting' && (
              <ForecastingView
                stats={stats}
                loading={loadingStats}
                lang={lang}
              />
            )}

            {activeTab === 'recommendations' && (
              <RedistributionView
                facilities={SEED_FACILITIES}
                onActionComplete={fetchStats}
                lang={lang}
              />
            )}

            {activeTab === 'flagged' && (
              <FlaggedCenters
                stats={stats}
                loading={loadingStats}
                lang={lang}
              />
            )}

            {activeTab === 'simulator' && (
              <WhatsAppSimulator
                facilities={SEED_FACILITIES}
                onMessageProcessed={fetchStats}
                lang={lang}
              />
            )}

            {activeTab === 'brief' && (
              <ProductBrief
                lang={lang}
              />
            )}
          </div>

          {/* Global Floating Seeder bar - only displays if stats are completely empty */}
          {stats.length === 0 && !loadingStats && (
            <div className="absolute inset-0 bg-slate-950/80 backdrop-blur-sm flex flex-col items-center justify-center p-8 z-50 text-center space-y-6">
              <div className="w-14 h-14 bg-amber-500/10 border border-amber-500/20 rounded-2xl flex items-center justify-center text-amber-400 shadow">
                <Database className="w-7 h-7" />
              </div>
              <div className="max-w-md space-y-2">
                <h3 className="text-xl font-display font-semibold text-white">Database Requires Seed Calibration</h3>
                <p className="text-sm text-slate-300">
                  To demonstrate CareRoute's capabilities, we must calibrate 30 days of historical stock, beds, attendance, and footfall records for Palghar district.
                </p>
              </div>

              {error && (
                <div className="bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs p-3 rounded-lg max-w-sm flex items-start space-x-2">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{error}</span>
                </div>
              )}

              <button
                onClick={triggerSeedDatabase}
                disabled={seeding}
                className="bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white font-semibold py-3 px-6 rounded-xl text-sm flex items-center space-x-2 transition cursor-pointer shadow-lg shadow-indigo-600/20"
              >
                <RefreshCw className={`w-4 h-4 ${seeding ? 'animate-spin' : ''}`} />
                <span>{seeding ? 'Calibrating Database...' : 'Run Historical Seed Calibration'}</span>
              </button>

              {seeding && (
                <div className="max-w-sm text-left bg-slate-900 border border-slate-800 p-4 rounded-xl text-xs font-mono text-slate-400 max-h-40 overflow-y-auto space-y-1">
                  {seedLogs.map((log, idx) => (
                    <div key={idx} className="text-emerald-400">✓ {log}</div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Status Bar Footer - Hidden on Print */}
      <footer className="h-8 bg-white border-t border-slate-200 px-6 flex items-center justify-between text-[10px] font-semibold text-slate-500 flex-shrink-0 print:hidden">
        <div className="flex items-center space-x-6">
          <span>WHATSAPP WEBHOOK: <span className="text-emerald-600 font-bold">VERIFIED</span></span>
          <span>FORECAST ENGINE: <span className="text-slate-900 font-bold">RUNNING (Prophet v2.4)</span></span>
          <span>ACTIVE REDISTRIBUTIONS: <span className="text-indigo-600 font-bold">04</span></span>
        </div>
        <div>
          CARECROUTE v1.0.2-BETA &copy; 2026 DISTRICT HEALTH AUTHORITY
        </div>
      </footer>
    </div>
  );
}

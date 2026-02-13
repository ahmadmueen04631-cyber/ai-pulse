
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Search, Filter, RefreshCw, Activity, Terminal, Shield, Cpu, Binary, Globe, Clock, Zap, BellRing } from 'lucide-react';
import Layout from './components/Layout.tsx';
import NewsCard from './components/NewsCard.tsx';
import AiAssistant from './components/AiAssistant.tsx';
import { fetchAiNews } from './services/geminiService.ts';
import { NewsArticle, NewsCategory } from './types.ts';

const CATEGORIES = [
  { id: NewsCategory.LATEST, label: 'All Intelligence', icon: <Globe className="w-3.5 h-3.5" /> },
  { id: NewsCategory.LLM, label: 'Neural Models', icon: <Binary className="w-3.5 h-3.5" /> },
  { id: NewsCategory.ROBOTICS, label: 'Physical AI', icon: <Activity className="w-3.5 h-3.5" /> },
  { id: NewsCategory.IMAGE_GEN, label: 'Generative', icon: <Filter className="w-3.5 h-3.5" /> },
  { id: NewsCategory.AI_POLICY, label: 'Safety/Policy', icon: <Shield className="w-3.5 h-3.5" /> },
  { id: NewsCategory.HARDWARE, label: 'Compute/Silicon', icon: <Cpu className="w-3.5 h-3.5" /> },
];

const SYNC_INTERVAL = 3600000; // 1 Hour in milliseconds

const App: React.FC = () => {
  const [articles, setArticles] = useState<NewsArticle[]>([]);
  const [activeCategory, setActiveCategory] = useState<NewsCategory>(NewsCategory.LATEST);
  const [loading, setLoading] = useState(true);
  const [backgroundSyncing, setBackgroundSyncing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lastSync, setLastSync] = useState<number>(Date.now());
  const [nextSyncCountdown, setNextSyncCountdown] = useState<number>(SYNC_INTERVAL / 1000);
  const [newUpdateAlert, setNewUpdateAlert] = useState(false);
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    return (localStorage.getItem('theme') as 'light' | 'dark') || 'dark';
  });

  // Fixed: Use ReturnType<typeof setInterval> instead of NodeJS.Timeout to avoid namespace errors
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const countdownRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const toggleTheme = () => {
    const newTheme = theme === 'dark' ? 'light' : 'dark';
    setTheme(newTheme);
    localStorage.setItem('theme', newTheme);
  };

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [theme]);

  const loadNews = useCallback(async (category: NewsCategory, isBackground = false) => {
    if (isBackground) {
      setBackgroundSyncing(true);
    } else {
      setLoading(true);
    }
    setError(null);
    
    try {
      const data = await fetchAiNews(category);
      if (data && data.length > 0) {
        // Simple comparison: check if the first title is different
        if (isBackground && articles.length > 0 && data[0].title !== articles[0].title) {
          setNewUpdateAlert(true);
          setTimeout(() => setNewUpdateAlert(false), 8000);
        }
        setArticles(data);
        setLastSync(Date.now());
        setNextSyncCountdown(SYNC_INTERVAL / 1000);
      }
    } catch (err) {
      if (!isBackground) setError('Communication sync failure. Please verify connection and retry.');
    } finally {
      setLoading(false);
      setBackgroundSyncing(false);
    }
  }, [articles]);

  // Initial Load & Autonomous Poller Setup
  useEffect(() => {
    loadNews(activeCategory);

    // Background poller: Checks every hour
    timerRef.current = setInterval(() => {
      loadNews(activeCategory, true);
    }, SYNC_INTERVAL);

    // Visual Countdown: Updates every second
    countdownRef.current = setInterval(() => {
      setNextSyncCountdown(prev => (prev > 0 ? prev - 1 : SYNC_INTERVAL / 1000));
    }, 1000);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
      if (countdownRef.current) clearInterval(countdownRef.current);
    };
  }, [activeCategory, loadNews]);

  const formatCountdown = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <Layout currentTheme={theme} onToggleTheme={toggleTheme}>
      <div className="bg-[#fcfcfc] dark:bg-[#030712] min-h-screen transition-colors duration-300">
        
        {/* Update Notification Toast */}
        {newUpdateAlert && (
          <div className="fixed top-20 right-6 z-[100] animate-in slide-in-from-right duration-500">
            <div className="bg-[#3b82f6] text-white p-4 shadow-2xl border border-white/20 rounded flex items-center gap-4">
              <div className="bg-white/20 p-2 rounded">
                <BellRing className="w-5 h-5 animate-bounce" />
              </div>
              <div>
                <div className="text-[10px] font-black uppercase tracking-widest">Autonomous Sync Success</div>
                <div className="text-xs font-medium">New intelligence detected and indexed.</div>
              </div>
            </div>
          </div>
        )}

        {/* Page Header */}
        <div className="border-b border-gray-200 dark:border-[#1f2937] bg-gray-50/50 dark:bg-black/20">
          <div className="max-w-screen-2xl mx-auto px-6 py-10 flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-[10px] font-black text-[#3b82f6] uppercase tracking-[0.2em]">
                <div className="w-3 h-[1px] bg-[#3b82f6]"></div>
                Sector Intelligence Update Engine
              </div>
              <h1 className="text-3xl font-black text-gray-900 dark:text-white tracking-tighter uppercase sm:text-4xl">
                Real-Time <span className="text-gray-400 dark:text-gray-500">Silicon</span> Tracking
              </h1>
            </div>
            
            {/* Autonomous Status HUD */}
            <div className="flex items-center gap-8 text-[10px] font-bold text-gray-500 uppercase tracking-widest border-l border-gray-200 dark:border-[#1f2937] pl-8 h-12">
              <div className="flex flex-col">
                <span className="flex items-center gap-2">
                  <Clock className="w-3 h-3 text-[#3b82f6]" /> Next Autonomous Check
                </span>
                <span className="text-gray-900 dark:text-white font-mono text-xs">{formatCountdown(nextSyncCountdown)}</span>
              </div>
              <div className="flex flex-col">
                <span className="flex items-center gap-2">
                   <div className={`w-1.5 h-1.5 rounded-full ${backgroundSyncing ? 'bg-blue-500 animate-pulse' : 'bg-green-500'}`}></div>
                   Uplink Status
                </span>
                <span className={`${backgroundSyncing ? 'text-blue-500' : 'text-green-600 dark:text-green-500'} font-mono text-xs`}>
                  {backgroundSyncing ? 'SYNCING...' : 'LISTENING'}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Categories Bar */}
        <div className="sticky top-16 z-40 bg-white/95 dark:bg-[#030712]/95 backdrop-blur-xl border-b border-gray-200 dark:border-[#1f2937]">
          <div className="max-w-screen-2xl mx-auto px-6">
            <div className="flex items-center gap-1 overflow-x-auto py-3 no-scrollbar">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat.id}
                  onClick={() => setActiveCategory(cat.id)}
                  className={`flex items-center gap-2.5 px-5 py-2.5 text-[10px] font-black uppercase tracking-widest transition-all whitespace-nowrap border-b-2 ${
                    activeCategory === cat.id
                      ? 'text-[#3b82f6] dark:text-white border-[#3b82f6] bg-[#3b82f6]/5'
                      : 'text-gray-500 border-transparent hover:text-gray-900 dark:hover:text-gray-300 hover:bg-gray-100 dark:hover:bg-white/5'
                  }`}
                >
                  {cat.icon}
                  {cat.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Grid Content */}
        <div className="max-w-screen-2xl mx-auto px-6 py-12">
          {error && (
            <div className="border border-red-200 dark:border-red-900/30 bg-red-50 dark:bg-red-900/5 p-12 text-center max-w-2xl mx-auto">
              <Terminal className="w-10 h-10 text-red-500 mx-auto mb-6" />
              <h3 className="text-red-900 dark:text-white font-black uppercase tracking-widest mb-2 text-sm">System Malfunction</h3>
              <p className="text-gray-600 dark:text-gray-500 text-xs mb-8">{error}</p>
              <button 
                onClick={() => loadNews(activeCategory)}
                className="bg-red-600 text-white px-8 py-3 text-[10px] font-black uppercase tracking-[0.2em] hover:bg-red-500 transition-colors"
              >
                Reconnect Neural Link
              </button>
            </div>
          )}

          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-0">
              {[1, 2, 3, 4, 5, 6].map((i) => (
                <div key={i} className="animate-pulse border border-gray-200 dark:border-[#1f2937] h-[480px]">
                  <div className="h-12 border-b border-gray-200 dark:border-[#1f2937] bg-gray-100/50 dark:bg-gray-900/20"></div>
                  <div className="p-8 space-y-6">
                    <div className="h-6 bg-gray-200/50 dark:bg-gray-900/40 rounded w-3/4"></div>
                    <div className="space-y-3">
                      <div className="h-4 bg-gray-200/50 dark:bg-gray-900/20 rounded"></div>
                      <div className="h-4 bg-gray-200/50 dark:bg-gray-900/20 rounded w-5/6"></div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <>
              {articles.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-px bg-gray-200 dark:bg-[#1f2937] border border-gray-200 dark:border-[#1f2937]">
                  {articles.map((article) => (
                    <NewsCard key={article.id} article={article} />
                  ))}
                </div>
              ) : (
                <div className="text-center py-40 border border-gray-200 dark:border-[#1f2937] bg-gray-50 dark:bg-black/10">
                  <Binary className="w-12 h-12 text-gray-300 dark:text-gray-800 mx-auto mb-6" />
                  <p className="text-gray-400 dark:text-gray-500 text-xs font-bold uppercase tracking-widest">No Sector Signal Detected</p>
                </div>
              )}
            </>
          )}

          {/* Manual Override Controls */}
          {!loading && (
            <div className="mt-20 flex flex-col items-center gap-4">
              <button 
                onClick={() => loadNews(activeCategory)}
                disabled={loading}
                className="group flex items-center gap-4 border border-gray-900 dark:border-[#1f2937] px-10 py-4 text-[11px] font-black text-gray-900 dark:text-white uppercase tracking-[0.3em] hover:bg-gray-900 hover:text-white dark:hover:bg-white dark:hover:text-black transition-all disabled:opacity-30"
              >
                {loading ? <RefreshCw className="w-4 h-4 animate-spin" /> : <RefreshCw className="w-4 h-4 group-hover:rotate-180 transition-transform duration-700" />}
                Manual Intelligence Sync
              </button>
              <div className="flex items-center gap-2 text-[9px] font-bold text-gray-400 uppercase tracking-widest italic">
                <Zap className="w-3 h-3 text-yellow-500" /> Auto-sync active (Cycle: 60m)
              </div>
            </div>
          )}
        </div>
      </div>
      
      <AiAssistant currentNews={articles} />
    </Layout>
  );
};

export default App;

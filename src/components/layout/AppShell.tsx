import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  Bookmark,
  ChevronRight,
  Clock,
  LogIn,
  LogOut,
  Menu,
  Moon,
  Search,
  Settings,
  Shield,
  SlidersHorizontal,
  Sun,
  User as UserIcon,
  UserPlus,
  X,
} from 'lucide-react';
import { ALL_ORGANS, searchOrgans } from '../../data/organs';
import { BODY_SYSTEMS } from '../../data/systemsAndSpecialties';
import { ColorTheme, FontSizeScale, useHumanMap } from '../../context/HumanMapContext';

const ACCENT_PRESETS = ['#FF1744', '#FF2D95', '#E50936', '#7900FF', '#168BFF', '#00D9FF'];

export const AppShell: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const {
    accountProfile,
    isAuthenticated,
    isEmailVerified,
    dbUser,
    authError,
    clearAuthError,
    signOutUser,
    themeMode,
    setThemeMode,
    colorTheme,
    setColorTheme,
    accentColor,
    setAccentColor,
    fontSize,
    setFontSize,
    bookmarks,
    recentOrgans,
    searchHistory,
    recordSearchQuery,
    sidebarOpen,
    setSidebarOpen,
  } = useHumanMap();

  const location = useLocation();
  const navigate = useNavigate();

  const [searchQuery, setSearchQuery] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);
  const [systemFilter, setSystemFilter] = useState<string>('all');
  const [customizerOpen, setCustomizerOpen] = useState(false);
  const [now, setNow] = useState(() => new Date());
  const [mousePos, setMousePos] = useState({ x: 50, y: 20 });
  const containerRef = useRef<HTMLDivElement | null>(null);
  const sidebarSearchRef = useRef<HTMLInputElement | null>(null);
  const searchBlurTimerRef = useRef<number | null>(null);

  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 30000);
    return () => {
      window.clearInterval(id);
      if (searchBlurTimerRef.current !== null) {
        window.clearTimeout(searchBlurTimerRef.current);
      }
    };
  }, []);

  // Close drawer sidebar on route change
  useEffect(() => {
    setSidebarOpen(false);
  }, [location.pathname, setSidebarOpen]);

  // Lock body scroll on small viewports & handle Escape when atlas drawer is open
  useEffect(() => {
    if (!sidebarOpen) return;
    const isMobileViewport = window.innerWidth < 1024;
    const prevOverflow = document.body.style.overflow;
    if (isMobileViewport) {
      document.body.style.overflow = 'hidden';
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSidebarOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => {
      if (isMobileViewport) {
        document.body.style.overflow = prevOverflow;
      }
      window.removeEventListener('keydown', onKey);
    };
  }, [sidebarOpen, setSidebarOpen]);

  // Close Customizer modal on Escape
  useEffect(() => {
    if (!customizerOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setCustomizerOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [customizerOpen]);

  const filteredOrgans = useMemo(() => {
    const base = systemFilter === 'all' ? ALL_ORGANS : ALL_ORGANS.filter((o) => o.systemSlug === systemFilter);
    const q = searchQuery.trim().toLowerCase();
    if (!q) return base;
    return base.filter(
      (o) =>
        o.name.toLowerCase().includes(q) ||
        o.specialty.toLowerCase().includes(q) ||
        o.system.toLowerCase().includes(q),
    );
  }, [searchQuery, systemFilter]);

  const suggestions = useMemo(() => {
    if (!searchQuery.trim()) return [];
    return searchOrgans(searchQuery).slice(0, 6);
  }, [searchQuery]);

  const breadcrumbs = useMemo(() => {
    const parts = location.pathname.split('/').filter(Boolean);
    const crumbs: { label: string; to: string }[] = [{ label: 'Home', to: '/' }];
    let acc = '';
    for (const part of parts) {
      acc += `/${part}`;
      const organMatch = ALL_ORGANS.find((o) => o.slug === part);
      const label = organMatch
        ? organMatch.name
        : part
            .split('-')
            .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
            .join(' ');
      crumbs.push({ label, to: acc });
    }
    return crumbs;
  }, [location.pathname]);

  const themeBgClass =
    themeMode === 'light'
      ? 'bg-[#fff6f8] text-[#16050d]'
      : colorTheme === 'midnight'
        ? 'bg-[#070412] text-[#f8eff4]'
        : colorTheme === 'emerald'
          ? 'bg-[#030d0b] text-[#e9f1ff]'
          : 'bg-[#030307] text-[#f8eff4]';

  const handleOpenSearchDrawer = () => {
    setSidebarOpen(true);
    window.setTimeout(() => {
      sidebarSearchRef.current?.focus();
    }, 120);
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    recordSearchQuery(searchQuery);
    const match = suggestions[0];
    if (match) {
      navigate(`/organs/${match.slug}`);
      setSearchFocused(false);
    }
  };

  return (
    <div
      ref={containerRef}
      onMouseMove={(e) => {
        if (themeMode !== 'dark' || !containerRef.current) return;
        if (typeof window !== 'undefined' && window.matchMedia('(pointer: coarse)').matches) return;
        const rect = containerRef.current.getBoundingClientRect();
        if (rect.width <= 0 || rect.height <= 0) return;
        setMousePos({
          x: ((e.clientX - rect.left) / rect.width) * 100,
          y: ((e.clientY - rect.top) / rect.height) * 100,
        });
      }}
      className={`min-h-screen relative bv-ambient-canvas transition-colors duration-200 ${themeBgClass}`}
    >
      {/* Ambient BioVerse Red-Neon Atmospheric Glow & Cursor Spotlight */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
      >
        <div className="hidden dark:block absolute -top-24 -right-24 w-[560px] h-[560px] rounded-full bg-[#FF1744]/16 blur-[130px]" />
        <div className="hidden dark:block absolute top-1/3 -left-24 w-[500px] h-[500px] rounded-full bg-[#8B0000]/22 blur-[140px]" />
        <div className="hidden dark:block absolute bottom-0 right-1/4 w-[420px] h-[420px] rounded-full bg-[#FF2D95]/10 blur-[130px]" />
        {themeMode === 'dark' && (
          <div
            className="hidden lg:block absolute inset-0 opacity-85 transition-opacity"
            style={{
              background: `radial-gradient(620px circle at ${mousePos.x}% ${mousePos.y}%, rgba(255, 23, 68, 0.12), rgba(255, 0, 110, 0.04) 38%, transparent 68%)`,
            }}
          />
        )}
      </div>

      {/* Red-Neon BioVerse Top Bar (Strict 3-Zone Contract) */}
      <header className="sticky top-0 z-40 h-16 border-b border-[#E50936]/15 dark:border-[#FF1744]/28 bg-white/88 dark:bg-[#030307]/82 backdrop-blur-2xl">
        <div className="max-w-[1440px] mx-auto h-full px-3 sm:px-6 lg:px-8 flex items-center justify-between gap-2 sm:gap-4">
          {/* Zone 1: Brand emblem + wordmark + Atlas Index drawer toggle */}
          <div className="flex items-center gap-2.5 sm:gap-3 min-w-0 shrink-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(!sidebarOpen)}
              aria-expanded={sidebarOpen}
              aria-controls="anatomy-sidebar"
              className="w-10 h-10 inline-flex items-center justify-center rounded-xl border border-[#E50936]/20 dark:border-[#FF1744]/32 bg-rose-50/80 dark:bg-[#16000D]/80 text-slate-800 dark:text-[#F8EFF4] hover:border-[#FF1744] transition-colors"
              aria-label="Toggle anatomy atlas directory"
              title="Open Complete Atlas Directory"
            >
              {sidebarOpen ? <X className="w-4.5 h-4.5" /> : <Menu className="w-4.5 h-4.5" />}
            </button>
            <Link
              to="/"
              className="font-display text-base sm:text-lg font-bold tracking-tight text-[#16050D] dark:text-white whitespace-nowrap shrink-0 flex items-center gap-2.5 py-1"
            >
              <span
                aria-hidden="true"
                className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0 border border-[#FF2D95]/55"
                style={{
                  background: 'linear-gradient(135deg, #FF1744 0%, #E50936 48%, #7900FF 100%)',
                  boxShadow: '0 0 20px rgba(255, 23, 68, 0.58)',
                }}
              >
                <span className="w-2.5 h-2.5 rotate-45 rounded-[2px] bg-white/95" />
              </span>
              <span>HUMAN MAP</span>
            </Link>
          </div>

          {/* Zone 2: Clean centered single-line navigation links */}
          <nav
            aria-label="Primary navigation"
            className="hidden lg:flex items-center gap-5 xl:gap-7 text-[13px] xl:text-sm font-medium text-slate-600 dark:text-[#CCA9B8]"
          >
            {[
              { to: '/', label: 'Home' },
              { to: '/organs', label: 'Organs' },
              { to: '/systems', label: 'Systems' },
              { to: '/human-map', label: '3D Body Map' },
              { to: '/academy', label: 'Learn' },
              { to: '/comparison', label: 'Healthy vs Ill' },
            ].map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                className={({ isActive }) =>
                  `relative py-2 whitespace-nowrap shrink-0 transition-colors hover:text-[#FF1744] dark:hover:text-white ${
                    isActive ? 'text-[#E50936] dark:text-white font-semibold' : ''
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <span>{item.label}</span>
                    {isActive && (
                      <span
                        aria-hidden="true"
                        className="absolute inset-x-0 -bottom-[11px] h-[2.5px] rounded-full bg-gradient-to-r from-[#FF1744] via-[#FF2D95] to-[#168BFF] shadow-[0_0_14px_rgba(255,23,68,0.85)]"
                      />
                    )}
                  </>
                )}
              </NavLink>
            ))}
          </nav>

          {/* Zone 3: Quick Search trigger + Theme toggle + Glowing Primary Pill CTA */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleOpenSearchDrawer}
              aria-label="Search anatomy atlas"
              title="Search organs, systems & anatomy"
              className="w-10 h-10 inline-flex items-center justify-center rounded-full border border-[#E50936]/20 dark:border-[#FF1744]/32 bg-rose-50/75 dark:bg-[#16000D]/75 text-slate-700 dark:text-[#F8EFF4] hover:border-[#FF1744] hover:shadow-[0_0_16px_rgba(255,23,68,0.3)] transition-all shrink-0"
            >
              <Search className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setThemeMode(themeMode === 'dark' ? 'light' : 'dark')}
              aria-label={themeMode === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              title={themeMode === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
              className="hidden sm:inline-flex w-10 h-10 items-center justify-center rounded-full border border-[#E50936]/20 dark:border-[#FF1744]/32 bg-rose-50/75 dark:bg-[#16000D]/75 text-slate-700 dark:text-[#F8EFF4] hover:border-[#FF1744] transition-colors shrink-0"
            >
              {themeMode === 'dark' ? (
                <Sun className="w-4 h-4 text-amber-300" />
              ) : (
                <Moon className="w-4 h-4 text-slate-700" />
              )}
            </button>
            <button
              type="button"
              onClick={() => navigate('/healthy-habits')}
              className="bv-btn-primary min-h-[40px] sm:min-h-[42px] px-4 sm:px-5 py-2 rounded-full text-xs font-semibold whitespace-nowrap shrink-0"
            >
              Keep Body Healthy
            </button>
          </div>
        </div>
      </header>

      {/* Main Workspace: Slide-Over BioVerse Atlas Directory Drawer + Full-Bleed Main Viewport */}
      <div className="relative z-10 flex min-h-[calc(100vh-4rem)]">
        {/* Atlas Drawer Backdrop */}
        {sidebarOpen && (
          <div
            onClick={() => setSidebarOpen(false)}
            className="fixed inset-0 z-40 bg-[#030307]/78 backdrop-blur-xs hm-backdrop-in"
            aria-hidden="true"
          />
        )}

        {/* Collapsible Glassmorphic Atlas Sidebar Drawer: All 28 Organs + Search + Utility Links */}
        <aside
          id="anatomy-sidebar"
          aria-label="Anatomy Atlas Directory"
          className={`fixed top-16 left-0 z-50 h-[calc(100dvh-4rem)] w-[min(88vw,328px)] border-r border-[#E50936]/20 dark:border-[#FF1744]/30 bg-white/95 dark:bg-[#0b030a]/95 backdrop-blur-2xl flex flex-col transition-transform duration-200 ease-out shadow-2xl ${
            sidebarOpen ? 'translate-x-0' : '-translate-x-full'
          }`}
        >
          {/* Global Search & Suggestions */}
          <div className="p-3.5 border-b border-[#E50936]/15 dark:border-[#FF1744]/25 relative space-y-2.5">
            <div className="flex items-center justify-between px-0.5">
              <span className="text-[11px] font-mono uppercase tracking-wider text-[#E50936] dark:text-[#FF2D95] font-semibold">
                Complete Atlas Directory
              </span>
              <button
                type="button"
                onClick={() => setSidebarOpen(false)}
                className="w-7 h-7 inline-flex items-center justify-center rounded-lg text-slate-400 hover:text-slate-900 dark:hover:text-white"
                aria-label="Close atlas directory"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleSearchSubmit} className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                ref={sidebarSearchRef}
                type="text"
                value={searchQuery}
                onFocus={() => {
                  if (searchBlurTimerRef.current !== null) {
                    window.clearTimeout(searchBlurTimerRef.current);
                    searchBlurTimerRef.current = null;
                  }
                  setSearchFocused(true);
                }}
                onBlur={() => {
                  if (searchBlurTimerRef.current !== null) {
                    window.clearTimeout(searchBlurTimerRef.current);
                  }
                  searchBlurTimerRef.current = window.setTimeout(() => setSearchFocused(false), 180);
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Escape') {
                    setSearchFocused(false);
                  }
                }}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search any organ or system..."
                aria-label="Search any organ or system"
                className="w-full min-h-[42px] pl-9 pr-3 py-2 text-xs rounded-xl bg-rose-50/70 dark:bg-[#16000D] border border-[#E50936]/20 dark:border-[#FF1744]/32 text-slate-900 dark:text-[#F8EFF4] placeholder:text-slate-400 focus:outline-none focus:border-[#FF1744] focus:ring-2 focus:ring-[#FF1744]/25 transition-all"
              />

              {searchFocused && (suggestions.length > 0 || searchHistory.length > 0) && (
                <div className="absolute left-0 right-0 top-full mt-1.5 z-50 rounded-xl bg-white dark:bg-[#100615] border border-slate-200 dark:border-[#FF1744]/35 shadow-2xl p-2 text-xs hm-modal-in">
                  {suggestions.length > 0 ? (
                    <div className="space-y-1">
                      <p className="px-2 py-1 text-[11px] font-medium text-slate-400">Matching Organs</p>
                      {suggestions.map((item) => (
                        <button
                          key={item.slug}
                          type="button"
                          onMouseDown={(e) => {
                            e.preventDefault();
                            recordSearchQuery(item.name);
                            navigate(`/organs/${item.slug}`);
                            setSearchQuery('');
                            setSearchFocused(false);
                          }}
                          className="w-full min-h-[40px] flex items-center justify-between px-2.5 py-2 rounded-lg hover:bg-rose-50 dark:hover:bg-[#FF1744]/15 text-left transition-colors"
                        >
                          <span className="font-medium text-slate-900 dark:text-white">{item.name}</span>
                          <span className="text-[11px] text-slate-400">{item.specialty}</span>
                        </button>
                      ))}
                    </div>
                  ) : (
                    <div className="space-y-1">
                      <p className="px-2 py-1 text-[11px] font-medium text-slate-400">Recent Searches</p>
                      {searchHistory.slice(0, 4).map((q) => (
                        <button
                          key={q}
                          type="button"
                          onMouseDown={(e) => {
                            e.preventDefault();
                            setSearchQuery(q);
                          }}
                          className="w-full min-h-[38px] text-left px-2.5 py-1.5 rounded-lg hover:bg-rose-50 dark:hover:bg-[#FF1744]/15 text-slate-600 dark:text-[#CCA9B8] transition-colors"
                        >
                          {q}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </form>

            {/* System Filter Select */}
            <div className="flex items-center gap-2">
              <SlidersHorizontal className="w-3.5 h-3.5 text-[#FF2D95] shrink-0" />
              <select
                value={systemFilter}
                onChange={(e) => setSystemFilter(e.target.value)}
                aria-label="Filter organs by body system"
                className="w-full min-h-[38px] text-xs py-1.5 px-2.5 rounded-lg bg-rose-50/70 dark:bg-[#16000D] border border-[#E50936]/20 dark:border-[#FF1744]/30 text-slate-700 dark:text-[#F8EFF4] focus:outline-none focus:border-[#FF1744]"
              >
                <option value="all">All Body Systems ({ALL_ORGANS.length})</option>
                {BODY_SYSTEMS.map((sys) => (
                  <option key={sys.slug} value={sys.slug}>
                    {sys.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Scrollable Atlas Directory */}
          <div className="flex-1 overflow-y-auto px-3 py-3 space-y-5">
            {/* Quick Section Links */}
            <div>
              <p className="px-2 mb-1.5 text-[11px] font-medium text-slate-400">Platform Sections</p>
              <div className="grid grid-cols-2 gap-1.5 text-xs">
                {[
                  { to: '/', label: 'Home' },
                  { to: '/human-map', label: '3D Human Map' },
                  { to: '/comparison', label: 'Healthy vs Ill' },
                  { to: '/specialties', label: 'Specialties' },
                  { to: '/healthy-habits', label: 'Healthy Habits' },
                  { to: '/academy', label: 'Academy' },
                  { to: '/videos', label: 'Videos' },
                  { to: '/about', label: 'About & Sources' },
                ].map((link) => (
                  <NavLink
                    key={link.to}
                    to={link.to}
                    className={({ isActive }) =>
                      `min-h-[38px] flex items-center px-2.5 py-1.5 rounded-lg border text-xs truncate transition-colors ${
                        isActive
                          ? 'border-[#FF1744]/65 bg-[#FF1744]/15 text-[#E50936] dark:text-[#FF8FA3] font-semibold shadow-[0_0_12px_rgba(255,23,68,0.2)]'
                          : 'border-slate-200 dark:border-[#FF1744]/20 text-slate-600 dark:text-[#CCA9B8] hover:border-[#FF1744]/55'
                      }`
                    }
                  >
                    <span className="truncate">{link.label}</span>
                  </NavLink>
                ))}
              </div>
            </div>

            {/* Bookmarks & Recently Viewed */}
            {(bookmarks.length > 0 || recentOrgans.length > 0) && (
              <div className="space-y-2.5">
                {bookmarks.length > 0 && (
                  <div>
                    <p className="px-2 mb-1 text-[11px] font-medium text-slate-400 flex items-center gap-1">
                      <Bookmark className="w-3 h-3" /> Bookmarked Organs
                    </p>
                    <div className="flex flex-wrap gap-1.5 px-1">
                      {bookmarks.map((slug) => {
                        const o = ALL_ORGANS.find((item) => item.slug === slug);
                        if (!o) return null;
                        return (
                          <Link
                            key={slug}
                            to={`/organs/${slug}`}
                            className="min-h-[32px] inline-flex items-center px-2.5 py-1 rounded-lg text-[11px] font-medium bg-slate-100 dark:bg-[#1a0510] border border-slate-200 dark:border-[#FF1744]/25 hover:border-[#FF1744] transition-colors"
                            style={{ color: o.theme.primary }}
                          >
                            {o.name}
                          </Link>
                        );
                      })}
                    </div>
                  </div>
                )}

                {recentOrgans.length > 0 && (
                  <div>
                    <p className="px-2 mb-1 text-[11px] font-medium text-slate-400 flex items-center gap-1">
                      <Clock className="w-3 h-3" /> Recently Viewed
                    </p>
                    <div className="flex flex-wrap gap-1.5 px-1">
                      {recentOrgans.slice(0, 4).map((slug) => {
                        const o = ALL_ORGANS.find((item) => item.slug === slug);
                        if (!o) return null;
                        return (
                          <Link
                            key={slug}
                            to={`/organs/${slug}`}
                            className="min-h-[32px] inline-flex items-center px-2.5 py-1 rounded-lg text-[11px] bg-slate-100 dark:bg-[#1a0510] border border-transparent dark:border-[#FF1744]/15 text-slate-600 dark:text-[#C8AECB] hover:text-[#FF85A1] hover:border-[#FF1744]/40 transition-colors"
                          >
                            {o.name}
                          </Link>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Complete Glowing Organ Navigation List */}
            <div>
              <p className="px-2 mb-2 text-[11px] font-medium text-slate-400">
                Organs &amp; Body Parts (<span className="font-mono-tabular">{filteredOrgans.length}</span>)
              </p>
              <div className="space-y-1">
                {filteredOrgans.map((organ) => {
                  const isActive = location.pathname === `/organs/${organ.slug}`;
                  return (
                    <Link
                      key={organ.slug}
                      to={`/organs/${organ.slug}`}
                      className={`group min-h-[42px] flex items-center justify-between px-2.5 py-2 rounded-xl text-xs transition-all border ${
                        isActive
                          ? 'bg-slate-100 dark:bg-slate-900 font-semibold text-slate-950 dark:text-white'
                          : 'border-transparent text-slate-700 dark:text-slate-300 hover:bg-slate-100/75 dark:hover:bg-slate-900/75'
                      }`}
                      style={{
                        borderColor: isActive ? organ.theme.primary : undefined,
                        boxShadow: isActive ? `0 0 14px ${organ.theme.glow}` : undefined,
                      }}
                    >
                      <span className="flex items-center gap-2.5 truncate">
                        <span
                          className="w-2.5 h-2.5 rounded-sm shrink-0 transition-transform group-hover:scale-110"
                          style={{
                            backgroundColor: organ.theme.primary,
                            boxShadow: `0 0 10px ${organ.theme.primary}`,
                          }}
                        />
                        <span className="truncate">{organ.name}</span>
                      </span>
                      <span className="text-[10px] text-slate-400 shrink-0 ml-2">{organ.specialty.split(' ')[0]}</span>
                    </Link>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Sidebar Footer: Date/Time, Theme Switch, Account, Admin */}
          <div className="p-3 border-t border-slate-200 dark:border-[#FF1744]/25 space-y-2 text-xs">
            <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-rose-200/70 font-mono-tabular">
              <span>{now.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}</span>
              <span>{now.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' })}</span>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setThemeMode(themeMode === 'dark' ? 'light' : 'dark')}
                className="flex-1 min-h-[40px] flex items-center justify-center gap-1.5 py-1.5 px-2.5 rounded-xl border border-slate-200 dark:border-[#FF1744]/25 hover:border-[#FF1744]/65 transition-colors"
              >
                {themeMode === 'dark' ? <Sun className="w-3.5 h-3.5 text-amber-400" /> : <Moon className="w-3.5 h-3.5 text-slate-700" />}
                <span>{themeMode === 'dark' ? 'Light' : 'Dark'}</span>
              </button>
              <button
                type="button"
                onClick={() => setCustomizerOpen(true)}
                className="flex-1 min-h-[40px] flex items-center justify-center gap-1.5 py-1.5 px-2.5 rounded-xl border border-slate-200 dark:border-[#FF1744]/25 hover:border-[#FF1744]/65 transition-colors"
              >
                <Settings className="w-3.5 h-3.5 text-[#FF1744]" />
                <span>Customize</span>
              </button>
            </div>

            <div className="flex items-center justify-between gap-1.5">
              {isAuthenticated && accountProfile ? (
                <>
                  <Link
                    to={isEmailVerified ? '/account' : '/verify-email'}
                    className="flex-1 min-w-0 min-h-[40px] flex items-center gap-1.5 py-1.5 px-2.5 rounded-xl bg-slate-100 dark:bg-[#16040e] border border-slate-200 dark:border-[#FF1744]/25 text-slate-800 dark:text-rose-100 hover:border-[#FF1744]/65 transition-colors"
                    title={isEmailVerified ? 'Open Account Dashboard' : 'Email verification pending'}
                  >
                    <UserIcon className="w-3.5 h-3.5 shrink-0 text-[#FF1744]" />
                    <span className="truncate font-medium">
                      {accountProfile.fullName || accountProfile.email.split('@')[0]}
                    </span>
                    <span
                      className={`w-1.5 h-1.5 rounded-full shrink-0 ml-auto ${
                        isEmailVerified ? 'bg-emerald-500' : 'bg-amber-500'
                      }`}
                    />
                  </Link>
                  <button
                    type="button"
                    onClick={signOutUser}
                    className="w-10 h-10 inline-flex items-center justify-center rounded-xl border border-slate-200 dark:border-[#FF1744]/25 text-slate-500 dark:text-rose-200/75 hover:text-[#FF1744] hover:border-[#FF1744]/55 transition-colors shrink-0"
                    title="Sign Out"
                    aria-label="Sign out"
                  >
                    <LogOut className="w-4 h-4" />
                  </button>
                </>
              ) : (
                <>
                  <Link
                    to="/login"
                    className="bv-btn-primary flex-1 min-h-[40px] flex items-center justify-center gap-1.5 py-1.5 px-2.5 rounded-xl transition-colors"
                  >
                    <LogIn className="w-3.5 h-3.5" />
                    <span>Sign In</span>
                  </Link>
                  <Link
                    to="/register"
                    className="min-h-[40px] flex items-center justify-center gap-1 py-1.5 px-3 rounded-xl border border-slate-200 dark:border-[#FF1744]/30 text-slate-700 dark:text-rose-100 hover:border-[#FF1744]/65 transition-colors"
                    title="Create Account"
                  >
                    <UserPlus className="w-3.5 h-3.5" />
                    <span>Join</span>
                  </Link>
                </>
              )}

              <Link
                to="/admin"
                className={`w-10 h-10 inline-flex items-center justify-center rounded-xl border transition-colors shrink-0 ${
                  dbUser?.role === 'admin'
                    ? 'border-[#FF1744]/65 text-[#E50936] dark:text-[#FF85A1] bg-[#FF1744]/15'
                    : 'border-slate-200 dark:border-[#FF1744]/25 text-slate-500 dark:text-rose-200/75 hover:text-slate-900 dark:hover:text-white'
                }`}
                title="Admin Content Studio"
                aria-label="Admin Content Studio"
              >
                <Shield className="w-4 h-4" />
              </Link>
            </div>
            {authError && (
              <div className="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg bg-amber-500/10 border border-amber-500/30 text-[11px] text-amber-800 dark:text-amber-300">
                <span className="truncate">{authError}</span>
                <button
                  type="button"
                  onClick={clearAuthError}
                  className="w-7 h-7 inline-flex items-center justify-center rounded-md text-amber-700 hover:text-amber-950 dark:text-amber-200 dark:hover:text-white shrink-0"
                  aria-label="Dismiss auth notice"
                >
                  ×
                </button>
              </div>
            )}
          </div>
        </aside>

        {/* Main Content Viewport */}
        <main className="flex-1 min-w-0 flex flex-col">
          {/* Breadcrumbs */}
          {location.pathname !== '/' && (
            <nav
              aria-label="Breadcrumb"
              className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-4 pb-1 flex items-center flex-wrap gap-1.5 text-xs text-slate-500 dark:text-rose-200/70"
            >
              {breadcrumbs.map((crumb, idx) => (
                <React.Fragment key={crumb.to}>
                  {idx > 0 && <ChevronRight className="w-3.5 h-3.5 text-rose-400/60 shrink-0" aria-hidden="true" />}
                  {idx === breadcrumbs.length - 1 ? (
                    <span className="font-medium text-slate-900 dark:text-white truncate max-w-[220px] sm:max-w-none">
                      {crumb.label}
                    </span>
                  ) : (
                    <Link to={crumb.to} className="py-1 hover:text-[#FF1744] dark:hover:text-[#FF85A1] transition-colors">
                      {crumb.label}
                    </Link>
                  )}
                </React.Fragment>
              ))}
            </nav>
          )}

          <div className="flex-1">{children}</div>

          {/* BioVerse Red-Neon Institutional Footer */}
          <footer className="mt-16 border-t border-[#E50936]/15 dark:border-[#FF1744]/25 bg-white/60 dark:bg-[#0b030a]/78 backdrop-blur-xl px-4 sm:px-6 lg:px-8 py-8 text-xs text-slate-500 dark:text-[#CCA9B8]">
            <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-start md:items-center justify-between gap-5">
              <div className="max-w-2xl">
                <p className="font-display font-semibold text-sm text-[#16050D] dark:text-white">
                  HUMAN MAP — Interactive Medical Education Platform
                </p>
                <p className="mt-1 leading-relaxed">
                  Educational anatomical reference aligned with NIH, MedlinePlus, WHO, Cleveland Clinic, MSD Manual, and NCBI Bookshelf. Not for clinical diagnosis.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
                <Link to="/organs" className="py-1 hover:text-[#FF1744] dark:hover:text-[#FF2D95] transition-colors">All Organs</Link>
                <Link to="/human-map" className="py-1 hover:text-[#FF1744] dark:hover:text-[#FF2D95] transition-colors">3D Map</Link>
                <Link to="/comparison" className="py-1 hover:text-[#FF1744] dark:hover:text-[#FF2D95] transition-colors">Healthy vs Unhealthy</Link>
                <Link to="/academy" className="py-1 hover:text-[#FF1744] dark:hover:text-[#FF2D95] transition-colors">Medical Academy</Link>
                <Link to="/about" className="py-1 hover:text-[#FF1744] dark:hover:text-[#FF2D95] transition-colors">About &amp; Sources</Link>
                <Link to="/admin" className="py-1 hover:text-[#FF1744] dark:hover:text-[#FF2D95] transition-colors">Admin Studio</Link>
              </div>
            </div>
          </footer>
        </main>
      </div>

      {/* Dynamic Display & Theme Customizer Modal */}
      {customizerOpen && (
        <div
          onClick={() => setCustomizerOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-labelledby="customizer-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 backdrop-blur-sm p-4 hm-backdrop-in"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md max-h-[90dvh] overflow-y-auto rounded-2xl bv-glass border border-[#FF1744]/35 p-5 sm:p-6 shadow-[0_0_50px_rgba(255,23,68,0.28)] space-y-5 hm-modal-in"
          >
            <div className="flex items-center justify-between">
              <h3 id="customizer-modal-title" className="font-display text-lg font-semibold text-slate-950 dark:text-white">
                Customize Experience
              </h3>
              <button
                type="button"
                onClick={() => setCustomizerOpen(false)}
                aria-label="Close customize modal"
                className="w-10 h-10 inline-flex items-center justify-center rounded-xl hover:bg-rose-100 dark:hover:bg-[#FF1744]/20 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-2">
              <p className="text-xs font-medium text-slate-500 dark:text-rose-200/75">Day / Night Mode</p>
              <div className="grid grid-cols-2 gap-2">
                {(['dark', 'light'] as const).map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setThemeMode(m)}
                    className={`min-h-[44px] py-2 px-3 rounded-xl border text-xs font-semibold capitalize transition-colors ${
                      themeMode === m
                        ? 'border-[#FF1744] bg-[#FF1744]/15 text-[#E50936] dark:text-[#FF85A1]'
                        : 'border-slate-200 dark:border-[#FF1744]/25 hover:border-slate-300 dark:hover:border-[#FF1744]/55'
                    }`}
                  >
                    {m} Mode
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <p className="text-xs font-medium text-slate-500 dark:text-rose-200/75">Laboratory Theme Palette</p>
              <div className="grid grid-cols-2 gap-2">
                {(
                  [
                    { id: 'obsidian', label: 'Obsidian Crimson' },
                    { id: 'midnight', label: 'Midnight Violet' },
                    { id: 'emerald', label: 'Bio Emerald' },
                    { id: 'clinical', label: 'Clinical Daylight' },
                  ] as { id: ColorTheme; label: string }[]
                ).map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setColorTheme(t.id)}
                    className={`min-h-[44px] py-2 px-3 rounded-xl border text-xs font-medium transition-colors ${
                      colorTheme === t.id
                        ? 'border-[#FF1744] bg-[#FF1744]/15 text-[#E50936] dark:text-[#FF85A1]'
                        : 'border-slate-200 dark:border-[#FF1744]/25 hover:border-slate-300 dark:hover:border-[#FF1744]/55'
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <p className="text-xs font-medium text-slate-500 dark:text-rose-200/75">Accent Color</p>
              <div className="flex flex-wrap items-center gap-2.5">
                {ACCENT_PRESETS.map((hex) => (
                  <button
                    key={hex}
                    type="button"
                    onClick={() => setAccentColor(hex)}
                    className={`w-9 h-9 rounded-xl transition-transform ${
                      accentColor === hex
                        ? 'scale-110 ring-2 ring-slate-900 dark:ring-white ring-offset-2 ring-offset-white dark:ring-offset-[#14040c]'
                        : 'hover:scale-105'
                    }`}
                    style={{ backgroundColor: hex }}
                    aria-label={`Select accent color ${hex}`}
                  />
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <p className="text-xs font-medium text-slate-500 dark:text-rose-200/75">Readable Font Size</p>
              <div className="grid grid-cols-3 gap-2">
                {(
                  [
                    { id: 'sm', label: 'Compact' },
                    { id: 'base', label: 'Standard' },
                    { id: 'lg', label: 'Large' },
                  ] as { id: FontSizeScale; label: string }[]
                ).map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setFontSize(f.id)}
                    className={`min-h-[44px] py-2 px-3 rounded-xl border text-xs font-medium transition-colors ${
                      fontSize === f.id
                        ? 'border-[#FF1744] bg-[#FF1744]/15 text-[#E50936] dark:text-[#FF85A1]'
                        : 'border-slate-200 dark:border-[#FF1744]/25 hover:border-slate-300 dark:hover:border-[#FF1744]/55'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

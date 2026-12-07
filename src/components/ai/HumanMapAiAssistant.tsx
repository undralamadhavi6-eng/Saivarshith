import React, { Suspense, lazy, useEffect, useState } from 'react';
import { Sparkles, X } from 'lucide-react';
import { useHumanMap } from '../../context/HumanMapContext';

const AiAssistantDrawer = lazy(() =>
  import('./AiAssistantDrawer').then((m) => ({ default: m.AiAssistantDrawer })),
);

export const HumanMapAiAssistant: React.FC = () => {
  const { aiOpen, setAiOpen, accentColor } = useHumanMap();
  const [minimized, setMinimized] = useState(false);
  const [hasLoadedDrawer, setHasLoadedDrawer] = useState(false);
  const [aiOnline, setAiOnline] = useState(true);

  useEffect(() => {
    if (aiOpen) {
      setHasLoadedDrawer(true);
      setMinimized(false);
    }
  }, [aiOpen]);

  // Subtle status check for launcher indicator
  useEffect(() => {
    let cancelled = false;
    fetch('/api/ai/status')
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (!cancelled && data && typeof data.configured === 'boolean') {
          setAiOnline(data.configured);
        }
      })
      .catch(() => {
        // Non-blocking status check
      });
    return () => {
      cancelled = true;
    };
  }, []);

  // Global keyboard shortcut: Alt + A
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.altKey && (e.key === 'a' || e.key === 'A')) {
        e.preventDefault();
        if (aiOpen && !minimized) {
          setMinimized(true);
          setAiOpen(false);
        } else {
          setMinimized(false);
          setAiOpen(true);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [aiOpen, minimized, setAiOpen]);

  const handleLauncherClick = () => {
    setHasLoadedDrawer(true);
    if (aiOpen && !minimized) {
      setMinimized(true);
      setAiOpen(false);
    } else {
      setMinimized(false);
      setAiOpen(true);
    }
  };

  const handleClose = () => {
    setMinimized(false);
    setAiOpen(false);
  };

  const handleMinimize = () => {
    setMinimized(true);
    setAiOpen(false);
  };

  return (
    <>
      {/* 3D-Inspired Floating Glowing AI Orb Launcher */}
      <div className="fixed bottom-[max(1rem,env(safe-area-inset-bottom))] right-4 sm:bottom-5 sm:right-5 z-50 group">
        {/* Hover Tooltip (desktop) */}
        <div className="hidden sm:block pointer-events-none absolute bottom-full right-0 mb-2.5 opacity-0 translate-y-1 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-200 whitespace-nowrap">
          <div className="px-3 py-1.5 rounded-xl bg-[#14040c]/95 border border-[#FF1744]/40 text-[11px] font-medium text-slate-100 shadow-xl flex items-center gap-2 backdrop-blur-md">
            <span>Ask AI Assistant</span>
            <kbd className="px-1.5 py-0.5 rounded bg-[#260715] text-[10px] font-mono text-[#FF85A1] border border-[#FF1744]/30">
              Alt+A
            </kbd>
          </div>
        </div>

        <button
          type="button"
          onClick={handleLauncherClick}
          onMouseEnter={() => {
            // Preload drawer bundle quietly on hover
            void import('./AiAssistantDrawer');
          }}
          aria-label={aiOpen ? 'Close AI Assistant' : 'Ask AI Assistant'}
          className="relative flex items-center justify-center w-13 h-13 sm:w-14 sm:h-14 rounded-full cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FF1744]"
          style={{
            animation: aiOpen ? 'none' : 'hmOrbFloat 4s ease-in-out infinite',
          }}
        >
          {/* Ambient Animated Energy Ring */}
          <span
            className="absolute inset-0 rounded-full blur-md pointer-events-none"
            style={{
              background: `radial-gradient(circle, ${accentColor}99 0%, #FF2D9544 65%, transparent 100%)`,
              animation: 'hmOrbPulse 3.2s ease-in-out infinite',
            }}
          />

          {/* Outer Glass Ring */}
          <span
            className="absolute inset-0.5 rounded-full border border-[#FF1744]/55 bg-[#14040c]/90 shadow-[0_12px_32px_rgba(255,23,68,0.42)] transition-transform duration-200 group-hover:scale-105 group-active:scale-95"
          />

          {/* Layered 3D Sphere Core */}
          <span
            className="relative w-9 h-9 sm:w-10 sm:h-10 rounded-full flex items-center justify-center shadow-inner overflow-hidden transition-transform duration-200 group-hover:scale-105"
            style={{
              background: `radial-gradient(circle at 32% 28%, #ffffff 0%, ${accentColor} 38%, #1a030d 95%)`,
              boxShadow: `inset -4px -5px 10px rgba(0,0,0,0.55), 0 0 18px ${accentColor}88`,
            }}
          >
            {aiOpen ? (
              <X className="w-4 h-4 text-white drop-shadow" />
            ) : (
              <Sparkles className="w-4 h-4 text-white drop-shadow" />
            )}
          </span>

          {/* Availability / Minimized Dot */}
          <span
            className={`absolute top-1 right-1 w-3 h-3 rounded-full ring-2 ring-[#070208] ${
              minimized
                ? 'bg-[#FF2D95] animate-pulse'
                : aiOnline
                  ? 'bg-emerald-400'
                  : 'bg-amber-400'
            }`}
          />
        </button>
      </div>

      {/* Lazy-Loaded Futuristic AI Chat Drawer */}
      {(aiOpen || (hasLoadedDrawer && minimized)) && (
        <div className={aiOpen ? 'block' : 'hidden'}>
          <Suspense
            fallback={
              <div className="fixed bottom-20 sm:bottom-24 right-4 sm:right-5 z-50 w-[calc(100vw-2rem)] max-w-[420px] p-5 rounded-2xl bg-[#14040c]/95 backdrop-blur-xl border border-[#FF1744]/35 shadow-2xl flex items-center gap-3 text-xs text-slate-200">
                <div className="w-5 h-5 rounded-full border-2 border-[#3b0b1f] border-t-[#FF1744] animate-spin" />
                <span>Initializing AI Assistant...</span>
              </div>
            }
          >
            <AiAssistantDrawer
              accentColor={accentColor}
              onMinimize={handleMinimize}
              onClose={handleClose}
            />
          </Suspense>
        </div>
      )}
    </>
  );
};

import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Move,
  RotateCcw,
  ShieldCheck,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { HEALTHY_VS_UNHEALTHY } from '../data/systemsAndSpecialties';
import { ImageWithFallback } from '../components/common/ImageWithFallback';
import healthyVsUnhealthyImg from '../assets/images/healthy_vs_unhealthy_organs_1796224176131.jpg';

export const ComparisonPage: React.FC = () => {
  const [selectedId, setSelectedId] = useState<string>(HEALTHY_VS_UNHEALTHY[0].id);
  const [zoom, setZoom] = useState<number>(1);
  const [pan, setPan] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const dragStartRef = React.useRef<{ x: number; y: number; panX: number; panY: number } | null>(null);

  const activeItem = useMemo(
    () => HEALTHY_VS_UNHEALTHY.find((item) => item.id === selectedId) || HEALTHY_VS_UNHEALTHY[0],
    [selectedId],
  );

  const resetView = () => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
  };

  const adjustZoom = (delta: number) => {
    setZoom((prev) => {
      const next = Math.min(2.4, Math.max(1, Number((prev + delta).toFixed(2))));
      if (next === 1) setPan({ x: 0, y: 0 });
      return next;
    });
  };

  return (
    <div className="px-4 sm:px-6 lg:px-8 py-8 max-w-7xl mx-auto space-y-8 hm-animate-in">
      <div className="space-y-2">
        <p className="text-xs font-mono uppercase tracking-wider text-[#FF1744] font-semibold">
          Physiology vs. Pathophysiology Atlas
        </p>
        <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold text-[#07152F] dark:text-white">
          HEALTHY VS. UNHEALTHY <span className="bv-title-gradient">HUMAN BODY</span>
        </h1>
        <p className="text-sm text-slate-600 dark:text-rose-100/80 max-w-3xl">
          Compare healthy organ structure and function against common disease mechanisms. Zoom into the split anatomical plate or click any organ marker below.
        </p>
      </div>

      {/* Medical Accuracy Disclaimer Banner */}
      <div className="bv-glass rounded-2xl border-amber-500/40 bg-amber-500/10 px-5 py-3.5 text-xs text-amber-800 dark:text-amber-200 flex items-start gap-2.5">
        <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
        <p>
          <strong>Clinical Educational Note:</strong> Medical conditions do not all produce the same visible appearance. Some conditions (such as early hypertension, microscopic nephropathy, or metabolic stress) show subtle or cellular changes long before outward tissue changes appear.
        </p>
      </div>

      {/* Split Visual Header Labels & Zoom Toolbar */}
      <div className="bv-glass rounded-[1.75rem] border border-[#FF1744]/30 p-4 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2 sm:gap-4 text-xs font-bold tracking-wider uppercase">
            <span className="text-emerald-400">Left Side · Healthy Body</span>
            <span className="text-rose-200/40" aria-hidden="true">|</span>
            <span className="text-[#FF1744]">Right Side · Unhealthy Body</span>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 text-xs">
            <button
              type="button"
              onClick={() => adjustZoom(0.25)}
              className="bv-btn-secondary min-h-[38px] px-3.5 py-1.5 rounded-full flex items-center gap-1.5 font-semibold"
            >
              <ZoomIn className="w-3.5 h-3.5 text-[#FF1744]" />
              <span className="font-mono-tabular">Zoom In ({zoom}×)</span>
            </button>
            <button
              type="button"
              onClick={() => adjustZoom(-0.25)}
              className="bv-btn-secondary min-h-[38px] px-3.5 py-1.5 rounded-full flex items-center gap-1.5 font-semibold"
            >
              <ZoomOut className="w-3.5 h-3.5 text-[#FF1744]" />
              <span>Zoom Out</span>
            </button>
            <button
              type="button"
              onClick={() => setPan((p) => ({ ...p, x: Math.max(-180, p.x - 45) }))}
              className="bv-btn-secondary min-h-[38px] min-w-[38px] rounded-full inline-flex items-center justify-center"
              title="Pan Left"
              aria-label="Pan Left"
            >
              ←
            </button>
            <button
              type="button"
              onClick={() => setPan((p) => ({ ...p, x: Math.min(180, p.x + 45) }))}
              className="bv-btn-secondary min-h-[38px] min-w-[38px] rounded-full inline-flex items-center justify-center"
              title="Pan Right"
              aria-label="Pan Right"
            >
              →
            </button>
            <button
              type="button"
              onClick={() => setPan((p) => ({ ...p, y: Math.min(140, p.y + 45) }))}
              className="bv-btn-secondary min-h-[38px] min-w-[38px] rounded-full inline-flex items-center justify-center"
              title="Pan Up"
              aria-label="Pan Up"
            >
              ↑
            </button>
            <button
              type="button"
              onClick={() => setPan((p) => ({ ...p, y: Math.max(-140, p.y - 45) }))}
              className="bv-btn-secondary min-h-[38px] min-w-[38px] rounded-full inline-flex items-center justify-center"
              title="Pan Down"
              aria-label="Pan Down"
            >
              ↓
            </button>
            <button
              type="button"
              onClick={resetView}
              className="bv-btn-secondary min-h-[38px] px-3.5 py-1.5 rounded-full flex items-center gap-1.5 font-semibold"
            >
              <RotateCcw className="w-3.5 h-3.5 text-[#FF1744]" />
              <span>Reset</span>
            </button>
          </div>
        </div>

        {/* Zoomable Split Anatomical Plate with Clickable Organ Markers */}
        <div
          onPointerDown={(e) => {
            if (zoom <= 1) return;
            if ((e.target as HTMLElement).closest('button')) return;
            dragStartRef.current = { x: e.clientX, y: e.clientY, panX: pan.x, panY: pan.y };
            setIsDragging(true);
            e.currentTarget.setPointerCapture(e.pointerId);
          }}
          onPointerMove={(e) => {
            if (!dragStartRef.current) return;
            const dx = e.clientX - dragStartRef.current.x;
            const dy = e.clientY - dragStartRef.current.y;
            setPan({
              x: Math.max(-200, Math.min(200, dragStartRef.current.panX + dx)),
              y: Math.max(-150, Math.min(150, dragStartRef.current.panY + dy)),
            });
          }}
          onPointerUp={(e) => {
            if (dragStartRef.current) {
              dragStartRef.current = null;
              setIsDragging(false);
              if (e.currentTarget.hasPointerCapture(e.pointerId)) {
                e.currentTarget.releasePointerCapture(e.pointerId);
              }
            }
          }}
          onPointerCancel={() => {
            dragStartRef.current = null;
            setIsDragging(false);
          }}
          className={`relative overflow-hidden rounded-2xl border border-[#FF1744]/35 bg-[#080206] min-h-[260px] sm:min-h-[340px] sm:aspect-[16/9] max-h-[540px] w-full shadow-[inset_0_0_40px_rgba(255,23,68,0.18)] ${
            zoom > 1 ? (isDragging ? 'cursor-grabbing touch-none' : 'cursor-grab touch-none') : ''
          }`}
        >
          <div
            className={`w-full h-full relative ${isDragging ? '' : 'transition-transform duration-200 ease-out'}`}
            style={{
              transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
              transformOrigin: 'center center',
            }}
          >
            <ImageWithFallback
              src={healthyVsUnhealthyImg}
              alt="Split anatomical illustration comparing healthy body organs on the left with disease-affected organs on the right"
              className="w-full h-full object-cover opacity-90"
              fallbackTitle="Healthy vs Unhealthy Anatomical Plate"
            />

            {/* Split Center Divider */}
            <div className="pointer-events-none absolute inset-y-0 left-1/2 w-0.5 bg-[#FF1744]/85 shadow-[0_0_12px_rgba(255,23,68,0.85)]" />
            <div className="pointer-events-none absolute top-3 left-3 px-3.5 py-1 rounded-full bg-emerald-950/90 border border-emerald-400/60 text-[11px] font-bold text-emerald-300 uppercase shadow-lg">
              HEALTHY BODY
            </div>
            <div className="pointer-events-none absolute top-3 right-3 px-3.5 py-1 rounded-full bg-[#2b0511]/90 border border-[#FF1744]/65 text-[11px] font-bold text-rose-200 uppercase shadow-lg">
              UNHEALTHY BODY
            </div>

            {/* Interactive Clickable Organ Labels */}
            {HEALTHY_VS_UNHEALTHY.map((item) => {
              const active = item.id === activeItem.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSelectedId(item.id)}
                  style={{ left: `${item.xPct}%`, top: `${item.yPct}%` }}
                  className={`absolute -translate-x-1/2 -translate-y-1/2 px-3 py-1 rounded-full text-[11px] font-semibold transition-all border shadow-lg whitespace-nowrap ${
                    active
                      ? 'bg-[#12030c] text-white scale-110 z-20 border-[#FF1744] shadow-[0_0_18px_rgba(255,23,68,0.75)]'
                      : 'bg-[#1a0510]/90 text-[#FFF0F5] border-[#FF1744]/40 hover:scale-105 hover:border-[#FF2D95] z-10'
                  }`}
                >
                  <span
                    className="inline-block w-2 h-2 rounded-full mr-1.5"
                    style={{ backgroundColor: item.accent }}
                  />
                  {item.organName.split(' ')[0]}
                </button>
              );
            })}
          </div>
        </div>

        {/* Organ Comparison Tabs */}
        <div className="flex flex-wrap items-center gap-2 pt-1">
          <span className="text-xs text-slate-500 dark:text-rose-200/75 flex items-center gap-1 mr-1">
            <Move className="w-3.5 h-3.5 text-[#FF1744]" /> Select Organ Comparison:
          </span>
          {HEALTHY_VS_UNHEALTHY.map((item) => {
            const active = item.id === activeItem.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setSelectedId(item.id)}
                className={`min-h-[40px] px-4 py-2 rounded-full text-xs font-semibold transition-all ${
                  active
                    ? 'bv-btn-primary'
                    : 'bv-btn-secondary'
                }`}
              >
                {item.organName}
              </button>
            );
          })}
        </div>
      </div>

      {/* Detailed Side-by-Side Comparison Panels */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* LEFT: HEALTHY */}
        <div className="bv-glass rounded-[1.5rem] border border-emerald-500/45 p-6 space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono uppercase tracking-wider font-bold text-emerald-400">
              Healthy State
            </span>
            <CheckCircle2 className="w-5 h-5 text-emerald-400" />
          </div>
          <h2 className="font-display text-2xl font-bold text-[#07152F] dark:text-white">
            {activeItem.healthyState.title}
          </h2>
          <p className="text-xs text-slate-600 dark:text-rose-100/80 leading-relaxed">
            <strong className="text-[#07152F] dark:text-white">Typical Structural State:</strong>{' '}
            {activeItem.healthyState.appearance}
          </p>

          <div className="space-y-2 pt-2">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-rose-200/70">
              Healthy Physiology
            </h3>
            <ul className="space-y-2">
              {activeItem.healthyState.physiology.map((pt) => (
                <li
                  key={pt}
                  className="flex items-start gap-2.5 text-xs text-slate-700 dark:text-[#FFF0F5] bg-emerald-500/10 border border-emerald-500/25 p-3 rounded-xl"
                >
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                  <span>{pt}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* RIGHT: UNHEALTHY / AFFECTED */}
        <div className="bv-glass rounded-[1.5rem] border border-[#FF1744]/50 p-6 space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono uppercase tracking-wider font-bold text-[#FF1744]">
              Affected State · {activeItem.affectedState.conditionExample}
            </span>
            <AlertTriangle className="w-5 h-5 text-[#FF1744]" />
          </div>
          <h2 className="font-display text-2xl font-bold text-[#07152F] dark:text-white">
            {activeItem.affectedState.title}
          </h2>
          <p className="text-xs text-slate-600 dark:text-rose-100/80 leading-relaxed">
            <strong className="text-[#07152F] dark:text-white">Appearance &amp; Variability:</strong>{' '}
            {activeItem.affectedState.appearanceNote}
          </p>

          <div className="space-y-2 pt-2">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-rose-200/70">
              Altered Function &amp; Mechanisms
            </h3>
            <ul className="space-y-2">
              {activeItem.affectedState.pathophysiology.map((pt) => (
                <li
                  key={pt}
                  className="flex items-start gap-2.5 text-xs text-slate-700 dark:text-[#FFF0F5] bg-rose-500/10 border border-[#FF1744]/30 p-3 rounded-xl"
                >
                  <AlertTriangle className="w-4 h-4 text-[#FF1744] shrink-0 mt-0.5" />
                  <span>{pt}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      {/* Prevention & Direct Organ Link */}
      <div className="bv-glass rounded-[1.5rem] border border-[#FF1744]/30 p-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#E50936] dark:text-[#FF85A1]">
            <ShieldCheck className="w-4 h-4" />
            <span>Evidence-Based Prevention for {activeItem.organName}</span>
          </div>
          <ul className="space-y-1 text-xs sm:text-sm text-slate-700 dark:text-rose-100/85">
            {activeItem.prevention.map((hab) => (
              <li key={hab}>• {hab}</li>
            ))}
          </ul>
        </div>
        <Link
          to={`/organs/${activeItem.organSlug}`}
          className="bv-btn-primary min-h-[44px] px-5 py-2.5 rounded-full text-xs font-semibold inline-flex items-center gap-2 whitespace-nowrap shrink-0"
        >
          <span>Study {activeItem.organName} Module</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>
    </div>
  );
};

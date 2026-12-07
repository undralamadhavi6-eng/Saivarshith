import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Compass, Info } from 'lucide-react';
import { ALL_ORGANS } from '../data/organs';
import { BODY_SYSTEMS } from '../data/systemsAndSpecialties';
import { HumanBody3D } from '../components/three/HumanBody3D';

export const HumanMapPage: React.FC = () => {
  const navigate = useNavigate();
  const [selectedSlug, setSelectedSlug] = useState<string>('heart');
  const [sex, setSex] = useState<'male' | 'female'>('male');
  const [systemFilter, setSystemFilter] = useState<string>('all');

  const selectedOrgan = useMemo(
    () => ALL_ORGANS.find((o) => o.slug === selectedSlug) || ALL_ORGANS[0],
    [selectedSlug],
  );

  const visibleOrgans = useMemo(() => {
    if (systemFilter === 'all') return ALL_ORGANS;
    return ALL_ORGANS.filter((o) => o.systemSlug === systemFilter);
  }, [systemFilter]);

  return (
    <div className="px-4 sm:px-6 lg:px-8 py-6 max-w-7xl mx-auto space-y-6 hm-animate-in">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-1">
          <p className="text-xs font-mono uppercase tracking-wider text-[#FF1744] font-semibold">
            Interactive Spatial Anatomy Laboratory
          </p>
          <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold text-[#07152F] dark:text-white tracking-tight">
            3D Body <span className="bv-title-gradient">Explorer</span>
          </h1>
          <p className="text-sm text-slate-600 dark:text-rose-100/80 mt-1 max-w-2xl">
            Rotate, zoom, pan, compare male and female proportions, hover any organ for its name, or click to inspect and open its study page.
          </p>
        </div>

        <div className="w-full sm:w-auto bv-glass flex items-center gap-1 rounded-full p-1 text-xs border border-[#FF1744]/30">
          {(['male', 'female'] as const).map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setSex(s)}
              className={`flex-1 sm:flex-initial min-h-[38px] px-4 py-1.5 rounded-full font-semibold capitalize transition-all ${
                sex === s
                  ? 'bv-btn-primary'
                  : 'text-slate-600 dark:text-rose-100/80 hover:text-[#07152F] dark:hover:text-white'
              }`}
            >
              {s} Anatomy
            </button>
          ))}
        </div>
      </div>

      {/* Main Holographic 3D Stage + Right Floating Inspector */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-8 h-[460px] sm:h-[580px] lg:h-[680px] rounded-[1.5rem] shadow-[0_0_52px_rgba(255,23,68,0.26)]">
          <HumanBody3D
            sex={sex}
            highlightedSlug={selectedSlug}
            onSexChange={setSex}
            onSelectOrgan={(slug) => setSelectedSlug(slug)}
            onNavigateOrgan={(slug) => navigate(`/organs/${slug}`)}
          />
        </div>

        {/* Right Side BioVerse Anatomical Inspector & Organ Highlighter */}
        <div className="lg:col-span-4 space-y-4">
          {/* Active Organ Summary Card */}
          <div
            className="bv-glass rounded-[1.5rem] p-5 space-y-4 transition-all border border-[#FF1744]/35"
            style={{
              borderColor: `${selectedOrgan.theme.primary}75`,
              boxShadow: `0 0 32px ${selectedOrgan.theme.glow}`,
            }}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold uppercase tracking-wider" style={{ color: selectedOrgan.theme.primary }}>
                {selectedOrgan.specialty} · {selectedOrgan.system}
              </span>
              <Compass className="w-4 h-4 shrink-0" style={{ color: selectedOrgan.theme.primary }} />
            </div>

            <div>
              <h2 className="font-display text-2xl font-bold text-[#07152F] dark:text-white">
                {selectedOrgan.name}
              </h2>
              <p className="text-xs text-slate-600 dark:text-rose-100/80 mt-1.5 leading-relaxed">
                {selectedOrgan.introduction}
              </p>
            </div>

            <div className="rounded-xl bg-white/75 dark:bg-[#14040c]/80 border border-[#FF1744]/25 p-3.5 text-xs space-y-1">
              <p className="font-semibold text-[#07152F] dark:text-white flex items-center gap-1.5">
                <Info className="w-3.5 h-3.5 text-[#FF1744]" />
                Anatomical Location
              </p>
              <p className="text-slate-600 dark:text-rose-100/80">{selectedOrgan.location.region}</p>
              <p className="text-slate-500 dark:text-rose-200/70">{selectedOrgan.location.landmarks}</p>
            </div>

            {selectedOrgan.slug === 'reproductive' && (
              <div className="rounded-xl bg-pink-500/10 border border-[#FF2D95]/35 p-3.5 text-xs text-slate-700 dark:text-pink-200">
                <strong className="block mb-1">
                  {sex === 'female' ? 'Female Reproductive Focus:' : 'Male Reproductive Focus:'}
                </strong>
                {sex === 'female'
                  ? 'Ovaries produce oocytes, estrogen, and progesterone; fallopian tubes transport the oocyte; the muscular uterus supports implantation and fetal gestation.'
                  : 'Testes inside the scrotum regulate temperature for spermatogenesis (~34 °C) and secrete testosterone; vas deferens, seminal vesicles, and prostate transport and nourish sperm.'}
              </div>
            )}

            <button
              type="button"
              onClick={() => navigate(`/organs/${selectedOrgan.slug}`)}
              className="w-full min-h-[46px] py-2.5 px-5 rounded-full text-xs font-semibold text-white flex items-center justify-center gap-2 transition-transform hover:scale-[1.01] active:scale-[0.98]"
              style={{
                background: `linear-gradient(95deg, ${selectedOrgan.theme.primary}, #FF2D95)`,
                boxShadow: `0 0 22px ${selectedOrgan.theme.glow}`,
              }}
            >
              <span>Open Full {selectedOrgan.name} Study Page</span>
              <ArrowRight className="w-4 h-4 shrink-0" />
            </button>
          </div>

          {/* Organ Highlighter Directory */}
          <div className="bv-glass rounded-[1.5rem] p-4 space-y-3 border border-[#FF1744]/25">
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-display text-sm font-semibold text-[#07152F] dark:text-white">
                Highlight Organ (<span className="font-mono-tabular">{visibleOrgans.length}</span>)
              </h3>
              <select
                value={systemFilter}
                onChange={(e) => setSystemFilter(e.target.value)}
                aria-label="Filter organ highlight list"
                className="min-h-[36px] text-xs px-3 py-1 rounded-full bg-white/80 dark:bg-[#14040c]/90 border border-[#FF1744]/30 text-[#07152F] dark:text-[#FFF0F5] focus:outline-none focus:border-[#FF1744]"
              >
                <option value="all">All Systems</option>
                {BODY_SYSTEMS.map((sys) => (
                  <option key={sys.slug} value={sys.slug}>
                    {sys.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="max-h-64 overflow-y-auto grid grid-cols-2 gap-1.5 pr-1">
              {visibleOrgans.map((organ) => {
                const active = organ.slug === selectedSlug;
                return (
                  <button
                    key={organ.slug}
                    type="button"
                    onClick={() => setSelectedSlug(organ.slug)}
                    onDoubleClick={() => navigate(`/organs/${organ.slug}`)}
                    className={`min-h-[38px] px-2.5 py-1.5 rounded-xl text-left text-xs border transition-all flex items-center gap-2 ${
                      active
                        ? 'bg-gradient-to-r from-[#E50936] to-[#FF2D95] text-white font-semibold shadow-[0_0_16px_rgba(255,23,68,0.45)]'
                        : 'border-[#FF1744]/20 bg-white/60 dark:bg-[#14040c]/75 text-slate-700 dark:text-rose-100/80 hover:border-[#FF1744]/60'
                    }`}
                    style={active ? { borderColor: organ.theme.primary } : undefined}
                  >
                    <span
                      className="w-2 h-2 rounded-full shrink-0"
                      style={{ backgroundColor: organ.theme.primary }}
                    />
                    <span className="truncate">{organ.name}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

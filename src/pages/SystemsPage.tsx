import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Activity, ArrowLeft, ArrowRight, Stethoscope } from 'lucide-react';
import { BODY_SYSTEMS, MEDICAL_SPECIALTIES } from '../data/systemsAndSpecialties';
import { ALL_ORGANS } from '../data/organs';
import { Organ3DViewer } from '../components/three/Organ3DViewer';

export const SystemsPage: React.FC = () => {
  const { slug } = useParams<{ slug?: string }>();
  const system = slug ? BODY_SYSTEMS.find((s) => s.slug === slug) : undefined;
  const organs = system
    ? ALL_ORGANS.filter((o) => o.systemSlug === system.slug || system.keyOrgans.includes(o.slug))
    : [];

  const [focalOrganSlug, setFocalOrganSlug] = useState<string>('');

  useEffect(() => {
    if (organs.length > 0) {
      setFocalOrganSlug(organs[0].slug);
    }
  }, [slug]);

  const activeOrgan = organs.find((o) => o.slug === focalOrganSlug) || organs[0];

  const scrollToOrgans = () => {
    const el = document.getElementById('system-organs');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  if (slug && !system) {
    return (
      <div className="px-4 lg:px-8 py-16 max-w-2xl mx-auto text-center space-y-4 hm-animate-in">
        <h1 className="font-display text-3xl font-bold text-[#07152F] dark:text-white">
          Body System Not Found
        </h1>
        <p className="text-sm text-slate-600 dark:text-[#C8DAF8]">
          We could not find a body system module for &ldquo;{slug}&rdquo;. Browse all {BODY_SYSTEMS.length} body systems or launch the 3D Explorer.
        </p>
        <div className="flex flex-wrap justify-center gap-3 pt-2">
          <Link to="/systems" className="bv-btn-primary min-h-[44px] px-5 py-2.5 rounded-full text-xs font-semibold inline-flex items-center">
            Browse All Systems
          </Link>
          <Link to="/human-map" className="bv-btn-secondary min-h-[44px] px-5 py-2.5 rounded-full text-xs font-semibold inline-flex items-center">
            Open 3D Explorer
          </Link>
        </div>
      </div>
    );
  }

  if (slug && system) {
    return (
      <div className="px-4 sm:px-6 lg:px-8 py-6 lg:py-8 max-w-7xl mx-auto space-y-10 hm-animate-in">
        {/* Compact Top Bar with <- Back Pill */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link
            to="/systems"
            className="bv-btn-secondary min-h-[38px] px-4 py-1.5 rounded-full text-xs font-semibold inline-flex items-center gap-2"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back</span>
          </Link>

          <span
            className="text-xs font-mono uppercase tracking-wider font-bold"
            style={{ color: system.accent }}
          >
            Human Body System Module · {organs.length} Core Organs
          </span>
        </div>

        {/* 1. BIOVERSE 3-COLUMN SYSTEM HERO (Title/CTA Left · Orbital 3D Showcase Center · Key Parts & How It Works Right) */}
        <section className="relative grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          {/* Left Column */}
          <div className="lg:col-span-4 space-y-5 relative z-10">
            <div className="space-y-2">
              <h1 className="font-display text-4xl sm:text-5xl font-bold tracking-tight text-[#07152F] dark:text-white leading-[1.04]">
                {system.name}
              </h1>
              <p className="text-base sm:text-lg font-semibold leading-snug" style={{ color: system.accent }}>
                {system.summary}
              </p>
            </div>

            <p className="text-sm text-slate-600 dark:text-rose-100/80 leading-relaxed">
              {system.overview}
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={scrollToOrgans}
                className="bv-btn-primary min-h-[44px] px-6 py-2.5 rounded-full text-xs font-semibold inline-flex items-center gap-2"
              >
                <span>Explore System</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>

              <Link
                to="/human-map"
                className="bv-btn-secondary min-h-[44px] px-4 py-2.5 rounded-full text-xs font-semibold inline-flex items-center gap-2"
              >
                <span>Open 3D Explorer</span>
              </Link>
            </div>
          </div>

          {/* Center Column: Luminous Orbital System 3D Stage */}
          <div className="lg:col-span-4 relative flex flex-col items-center justify-center space-y-3">
            <div className="relative w-full flex items-center justify-center">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-hidden rounded-3xl"
              >
                <div
                  className="w-[270px] h-[270px] sm:w-[330px] sm:h-[330px] rounded-full blur-3xl opacity-45"
                  style={{
                    background: `radial-gradient(circle, #FF1744 0%, #FF2D95 48%, rgba(22,139,255,0.22) 72%, transparent 82%)`,
                  }}
                />
                <div className="bv-orbit-spin absolute w-[285px] h-[285px] sm:w-[350px] sm:h-[350px] rounded-full border border-[#FF1744]/40 border-dashed" />
                <div
                  className="bv-orbit-spin-reverse absolute w-[225px] h-[225px] sm:w-[285px] sm:h-[285px] rounded-full border"
                  style={{ borderColor: 'rgba(255, 45, 149, 0.45)' }}
                />
              </div>

              {activeOrgan ? (
                <div
                  className="relative w-full bv-glass-stage rounded-3xl p-1"
                  style={{ boxShadow: `0 0 42px rgba(255, 23, 68, 0.28)` }}
                >
                  <Organ3DViewer organ={activeOrgan} />
                </div>
              ) : (
                <div className="relative w-full bv-glass rounded-3xl p-12 text-center">
                  <Activity className="w-12 h-12 mx-auto text-[#FF1744]" />
                </div>
              )}
            </div>

            {organs.length > 1 && (
              <div className="flex flex-wrap items-center justify-center gap-1.5 relative z-10">
                {organs.map((o) => {
                  const selected = activeOrgan?.slug === o.slug;
                  return (
                    <button
                      key={o.slug}
                      type="button"
                      onClick={() => setFocalOrganSlug(o.slug)}
                      className={`px-3 py-1.5 rounded-full text-[11px] font-semibold transition-all ${
                        selected
                          ? 'bv-btn-primary'
                          : 'bv-btn-secondary'
                      }`}
                    >
                      {o.name}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Right Column: Translucent BioVerse Key Parts + How It Works Card */}
          <aside className="lg:col-span-4 bv-glass rounded-[1.5rem] p-5 sm:p-6 space-y-5 relative z-10 border border-[#FF1744]/30">
            <div className="space-y-3">
              <h2 className="font-display text-lg font-bold text-[#07152F] dark:text-white">
                Key Parts
              </h2>
              <div className="space-y-2">
                {organs.map((o) => (
                  <Link
                    key={o.slug}
                    to={`/organs/${o.slug}`}
                    className="flex items-center justify-between gap-3 px-3 py-2 rounded-xl border border-[#FF1744]/20 bg-white/60 dark:bg-[#14040c]/75 hover:border-[#FF1744]/65 hover:bg-rose-50/70 dark:hover:bg-[#230614]/85 transition-all group"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span
                        className="w-2.5 h-2.5 rounded-full shrink-0"
                        style={{ backgroundColor: o.theme.primary, boxShadow: `0 0 10px ${o.theme.primary}` }}
                      />
                      <span className="text-xs font-semibold text-[#07152F] dark:text-[#FFF0F5] truncate">
                        {o.name}
                      </span>
                    </div>
                    <span className="bv-arrow-circle shrink-0 !w-6 !h-6 text-[10px]" aria-hidden="true">
                      <ArrowRight className="w-3 h-3" />
                    </span>
                  </Link>
                ))}
              </div>
            </div>

            <div className="pt-4 border-t border-[#FF1744]/25 space-y-3">
              <h2 className="font-display text-lg font-bold text-[#07152F] dark:text-white">
                How It Works?
              </h2>
              <ol className="space-y-2.5 text-xs text-slate-700 dark:text-[#FFE4EE]">
                {system.physiologicalProcesses.map((proc, index) => (
                  <li key={proc} className="flex items-start gap-2.5">
                    <span
                      className="w-5 h-5 rounded-full shrink-0 inline-flex items-center justify-center text-[10px] font-mono-tabular font-bold text-white shadow-[0_0_10px_rgba(255,23,68,0.45)]"
                      style={{
                        background: `linear-gradient(135deg, #FF1744, #FF2D95)`,
                      }}
                    >
                      {index + 1}
                    </span>
                    <span className="leading-relaxed pt-0.5">{proc}</span>
                  </li>
                ))}
              </ol>
            </div>

            <div className="pt-3 border-t border-[#FF1744]/25 text-xs text-slate-600 dark:text-rose-100/80 leading-relaxed">
              <strong className="text-[#07152F] dark:text-white">Homeostatic Role:</strong> {system.homeostasisRole}
            </div>
          </aside>
        </section>

        {/* 2. Clinical Conditions & References */}
        <section className="bv-glass rounded-[1.5rem] p-6 space-y-4 border border-[#FF1744]/25">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-display text-lg font-bold text-[#07152F] dark:text-white">
              Common Clinical Conditions
            </h2>
            <span className="text-xs text-slate-500 dark:text-rose-200/70">
              References: {system.references.join(' · ')}
            </span>
          </div>
          <div className="flex flex-wrap gap-2">
            {system.commonConditions.map((c) => (
              <span
                key={c}
                className="px-3.5 py-1.5 rounded-full border border-[#FF1744]/30 bg-white/75 dark:bg-[#14040c]/80 text-xs font-medium text-[#07152F] dark:text-[#FFEBF1]"
              >
                {c}
              </span>
            ))}
          </div>
        </section>

        {/* 3. Organs in This System */}
        <section id="system-organs" className="space-y-4 scroll-mt-24">
          <h2 className="font-display text-2xl font-bold text-[#07152F] dark:text-white">
            Organs in the {system.name} ({organs.length})
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {organs.map((o) => (
              <Link
                key={o.slug}
                to={`/organs/${o.slug}`}
                className="group bv-glass hm-card-interactive rounded-2xl p-5 flex flex-col justify-between gap-4 border border-[#FF1744]/25 hover:border-[#FF1744]/70"
              >
                <div className="flex items-start gap-3">
                  <div
                    className="w-11 h-11 rounded-2xl shrink-0 flex items-center justify-center border border-white/25"
                    style={{
                      background: `radial-gradient(circle at 30% 30%, ${o.theme.secondary}, ${o.theme.primary})`,
                      boxShadow: `0 0 18px ${o.theme.glow}`,
                    }}
                    aria-hidden="true"
                  >
                    <span className="text-xs font-display font-bold text-white uppercase tracking-wider">
                      {o.name.slice(0, 2)}
                    </span>
                  </div>
                  <div className="min-w-0">
                    <div className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: o.theme.primary }}>
                      {o.specialty}
                    </div>
                    <h3 className="font-display text-lg font-bold text-[#07152F] dark:text-white mt-0.5 group-hover:text-[#FF85A1] transition-colors">
                      {o.name}
                    </h3>
                    <p className="text-xs text-slate-600 dark:text-rose-100/75 mt-1 line-clamp-2">{o.tagline}</p>
                  </div>
                </div>

                <div className="pt-3 border-t border-[#FF1744]/20 flex items-center justify-between">
                  <span className="text-[11px] font-semibold" style={{ color: o.theme.primary }}>
                    Open Organ Module
                  </span>
                  <span className="bv-arrow-circle" aria-hidden="true">
                    <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </section>
      </div>
    );
  }

  return (
    <div className="px-4 sm:px-6 lg:px-8 py-8 max-w-7xl mx-auto space-y-10 hm-animate-in">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-1.5">
          <p className="text-xs font-mono uppercase tracking-wider text-[#FF1744] font-semibold">
            Integrated Human Physiology
          </p>
          <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold text-[#07152F] dark:text-white">
            11 Human Body <span className="bv-title-gradient">Systems</span>
          </h1>
          <p className="text-sm text-slate-600 dark:text-rose-100/80 mt-1 max-w-2xl">
            Explore how organs work together as coordinated physiological systems to sustain homeostasis.
          </p>
        </div>

        <Link
          to="/specialties"
          className="bv-btn-secondary min-h-[42px] px-5 py-2 rounded-full text-xs font-semibold inline-flex items-center gap-2"
        >
          <Stethoscope className="w-4 h-4 text-[#FF1744]" />
          <span>View {MEDICAL_SPECIALTIES.length} Medical Specialties</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {BODY_SYSTEMS.map((sys) => (
          <Link
            key={sys.slug}
            to={`/systems/${sys.slug}`}
            className="group bv-glass hm-card-interactive rounded-2xl p-6 flex flex-col justify-between border border-[#FF1744]/25 hover:border-[#FF1744]/70"
          >
            <div>
              <div className="flex items-center justify-between gap-2 mb-4">
                <div
                  className="w-10 h-10 rounded-xl flex items-center justify-center border border-[#FF1744]/30 bg-white/75 dark:bg-[#19040d]/85"
                  style={{ boxShadow: `0 0 18px ${sys.accent}40` }}
                >
                  <Activity className="w-5 h-5" style={{ color: sys.accent }} />
                </div>
                <span className="text-xs font-mono-tabular px-2.5 py-1 rounded-full bg-white/70 dark:bg-[#14040c]/80 border border-[#FF1744]/25 text-slate-600 dark:text-rose-100/85">
                  {sys.keyOrgans.length} Core Organs
                </span>
              </div>
              <h2 className="font-display text-xl font-bold text-[#07152F] dark:text-white group-hover:text-[#FF85A1] transition-colors">
                {sys.name}
              </h2>
              <p className="text-xs text-slate-600 dark:text-rose-100/75 mt-2 leading-relaxed">
                {sys.summary}
              </p>
            </div>
            <div className="mt-5 pt-3 border-t border-[#FF1744]/20 flex items-center justify-between">
              <span className="text-xs font-semibold" style={{ color: sys.accent }}>
                Explore System &amp; Organs
              </span>
              <span className="bv-arrow-circle" aria-hidden="true">
                <ArrowRight className="w-3.5 h-3.5" />
              </span>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
};

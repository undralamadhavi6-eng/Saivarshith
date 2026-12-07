import React from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, FlaskConical, Stethoscope } from 'lucide-react';
import { BODY_SYSTEMS, MEDICAL_SPECIALTIES } from '../data/systemsAndSpecialties';
import { ALL_ORGANS } from '../data/organs';

export const SpecialtiesPage: React.FC = () => {
  const { slug } = useParams<{ slug?: string }>();
  const specialty = slug ? MEDICAL_SPECIALTIES.find((s) => s.slug === slug) : undefined;

  if (slug && !specialty) {
    return (
      <div className="px-4 lg:px-8 py-16 max-w-2xl mx-auto text-center space-y-4 hm-animate-in">
        <h1 className="font-display text-3xl font-bold text-[#07152F] dark:text-white">
          Medical Specialty Not Found
        </h1>
        <p className="text-sm text-slate-600 dark:text-[#C8DAF8]">
          We could not find a medical specialty for &ldquo;{slug}&rdquo;. Browse all {MEDICAL_SPECIALTIES.length} specialties or return to the 3D Explorer.
        </p>
        <div className="flex flex-wrap justify-center gap-3 pt-2">
          <Link to="/specialties" className="bv-btn-primary min-h-[44px] px-5 py-2.5 rounded-full text-xs font-semibold inline-flex items-center">
            Browse All Specialties
          </Link>
          <Link to="/human-map" className="bv-btn-secondary min-h-[44px] px-5 py-2.5 rounded-full text-xs font-semibold inline-flex items-center">
            Open 3D Explorer
          </Link>
        </div>
      </div>
    );
  }

  if (slug && specialty) {
    const organs = ALL_ORGANS.filter((o) => specialty.organsInvolved.includes(o.slug));
    const systems = BODY_SYSTEMS.filter((s) => specialty.systemsInvolved.includes(s.slug));

    return (
      <div className="px-4 sm:px-6 lg:px-8 py-6 lg:py-8 max-w-7xl mx-auto space-y-8 hm-animate-in">
        {/* Compact Top Bar with <- Back Pill */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link
            to="/specialties"
            className="bv-btn-secondary min-h-[38px] px-4 py-1.5 rounded-full text-xs font-semibold inline-flex items-center gap-2"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back</span>
          </Link>

          <span
            className="text-xs font-mono uppercase tracking-wider font-bold"
            style={{ color: specialty.accent }}
          >
            Medical Specialty · {specialty.specialistTitle}
          </span>
        </div>

        {/* Hero Glass Card */}
        <div
          className="bv-glass rounded-[1.75rem] p-6 sm:p-8 lg:p-10 relative overflow-hidden space-y-5"
          style={{
            borderColor: `${specialty.accent}55`,
            boxShadow: `0 0 38px ${specialty.accent}22`,
          }}
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-24 -right-24 w-72 h-72 rounded-full blur-3xl opacity-25"
            style={{ backgroundColor: specialty.accent }}
          />

          <div className="relative z-10 max-w-4xl space-y-4">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/75 dark:bg-[#14040c]/85 border border-[#FF1744]/30 text-xs font-semibold" style={{ color: specialty.accent }}>
              <Stethoscope className="w-3.5 h-3.5" />
              <span>{specialty.specialistTitle}</span>
            </div>

            <h1 className="font-display text-3xl sm:text-5xl font-bold text-[#07152F] dark:text-white tracking-tight">
              {specialty.name}
            </h1>

            <p className="text-base sm:text-lg font-medium text-slate-700 dark:text-[#FFF0F5]">
              {specialty.summary}
            </p>

            <p className="text-sm text-slate-600 dark:text-rose-100/80 leading-relaxed">
              <strong className="text-[#07152F] dark:text-white">What Specialists Study:</strong> {specialty.whatTheyStudy}
            </p>

            <p className="text-xs text-slate-500 dark:text-rose-200/70">
              <strong className="text-[#07152F] dark:text-[#FFF0F5]">Training Pathway:</strong> {specialty.trainingFocus}
            </p>
          </div>
        </div>

        {/* Diagnostic Tools & Conditions Managed */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bv-glass rounded-[1.5rem] border border-[#FF1744]/25 p-6 space-y-4">
            <h2 className="font-display text-lg font-bold text-[#07152F] dark:text-white flex items-center gap-2.5">
              <span
                className="w-8 h-8 rounded-xl inline-flex items-center justify-center bg-white/75 dark:bg-[#14040c]/85 border border-[#FF1744]/30"
                style={{ boxShadow: `0 0 14px ${specialty.accent}33` }}
              >
                <FlaskConical className="w-4 h-4" style={{ color: specialty.accent }} />
              </span>
              <span>Diagnostic &amp; Clinical Tools</span>
            </h2>
            <ul className="space-y-2.5 text-xs sm:text-sm text-slate-700 dark:text-[#FFF0F5]">
              {specialty.diagnosticTools.map((tool, index) => (
                <li key={tool} className="flex items-start gap-2.5">
                  <span
                    className="w-5 h-5 rounded-full shrink-0 inline-flex items-center justify-center text-[10px] font-mono-tabular font-bold text-white shadow-[0_0_10px_rgba(255,23,68,0.45)]"
                    style={{ background: `linear-gradient(135deg, #FF1744, #FF2D95)` }}
                  >
                    {index + 1}
                  </span>
                  <span className="leading-relaxed">{tool}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="bv-glass rounded-[1.5rem] border border-[#FF1744]/25 p-6 space-y-4 flex flex-col justify-between">
            <div className="space-y-3">
              <h2 className="font-display text-lg font-bold text-[#07152F] dark:text-white">
                Common Conditions Managed
              </h2>
              <div className="flex flex-wrap gap-2">
                {specialty.commonConditionsManaged.map((cond) => (
                  <span
                    key={cond}
                    className="px-3.5 py-1.5 rounded-full border border-[#FF1744]/30 bg-white/75 dark:bg-[#14040c]/80 text-xs font-medium text-[#07152F] dark:text-[#FFF0F5]"
                  >
                    {cond}
                  </span>
                ))}
              </div>
            </div>

            {systems.length > 0 && (
              <div className="pt-4 border-t border-[#FF1744]/20 flex flex-wrap items-center gap-2 text-xs">
                <span className="text-slate-500 dark:text-rose-200/70">Body Systems:</span>
                {systems.map((sys) => (
                  <Link
                    key={sys.slug}
                    to={`/systems/${sys.slug}`}
                    className="px-3 py-1 rounded-full bv-btn-secondary font-semibold text-[#E50936] dark:text-[#FF85A1]"
                  >
                    {sys.name}
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Organs Studied Grid */}
        <section className="space-y-4">
          <h2 className="font-display text-2xl font-bold text-[#07152F] dark:text-white">
            Organs Studied in {specialty.name}
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {organs.map((o) => (
              <Link
                key={o.slug}
                to={`/organs/${o.slug}`}
                className="group bv-glass hm-card-interactive rounded-2xl border border-[#FF1744]/25 p-5 flex flex-col justify-between gap-4 hover:border-[#FF1744]/70"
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
                    <h3 className="font-display text-lg font-bold text-[#07152F] dark:text-white group-hover:text-[#FF85A1] transition-colors">
                      {o.name}
                    </h3>
                    <p className="text-xs text-slate-600 dark:text-rose-100/80 mt-1 line-clamp-2">{o.tagline}</p>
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
            Clinical Disciplines Directory
          </p>
          <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold text-[#07152F] dark:text-white">
            Medical <span className="bv-title-gradient">Specialties</span> ({MEDICAL_SPECIALTIES.length})
          </h1>
          <p className="text-sm text-slate-600 dark:text-rose-100/80 mt-1 max-w-2xl">
            Discover what each medical specialist studies, the organs and systems they care for, and their primary diagnostic tools.
          </p>
        </div>

        <Link
          to="/systems"
          className="bv-btn-secondary min-h-[42px] px-5 py-2 rounded-full text-xs font-semibold inline-flex items-center gap-2"
        >
          <span>View 11 Body Systems</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {MEDICAL_SPECIALTIES.map((sp) => (
          <Link
            key={sp.slug}
            to={`/specialties/${sp.slug}`}
            className="group bv-glass hm-card-interactive rounded-2xl border border-[#FF1744]/25 hover:border-[#FF1744]/70 p-6 flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between gap-2 mb-4">
                <div
                  className="w-10 h-10 rounded-xl flex items-center justify-center border border-[#FF1744]/30 bg-white/75 dark:bg-[#19040d]/85"
                  style={{ boxShadow: `0 0 18px ${sp.accent}33` }}
                >
                  <Stethoscope className="w-5 h-5" style={{ color: sp.accent }} />
                </div>
                <span className="text-xs font-medium px-2.5 py-1 rounded-full bg-white/70 dark:bg-[#14040c]/80 border border-[#FF1744]/25 text-slate-600 dark:text-rose-100/85">
                  {sp.specialistTitle}
                </span>
              </div>
              <h2 className="font-display text-xl font-bold text-[#07152F] dark:text-white group-hover:text-[#FF85A1] transition-colors">
                {sp.name}
              </h2>
              <p className="text-xs text-slate-600 dark:text-rose-100/80 mt-2 leading-relaxed">
                {sp.summary}
              </p>
            </div>
            <div className="mt-5 pt-3 border-t border-[#FF1744]/20 flex items-center justify-between">
              <span className="text-xs font-semibold" style={{ color: sp.accent }}>
                Explore Specialty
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

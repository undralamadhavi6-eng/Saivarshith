import React, { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Activity,
  ArrowRight,
  BookOpen,
  Bot,
  Brain,
  CheckCircle2,
  Compass,
  HeartPulse,
  Microscope,
  Play,
  Search,
  Sparkles,
  Stethoscope,
} from 'lucide-react';
import { ALL_ORGANS, searchOrgans } from '../data/organs';
import {
  BODY_SYSTEMS,
  DAILY_MEDICAL_FACTS,
  HUMAN_DEVELOPMENT_STAGES,
  MEDICAL_DISCOVERIES,
} from '../data/systemsAndSpecialties';
import { useHumanMap } from '../context/HumanMapContext';
import { HumanBody3D } from '../components/three/HumanBody3D';
import { ImageWithFallback } from '../components/common/ImageWithFallback';

const FEATURED_SLUGS = ['heart', 'brain', 'lungs', 'kidneys', 'stomach', 'liver', 'pancreas', 'eyes'];

const HERO_PARTICLES = [
  { top: '12%', left: '8%', size: 6, color: '#FF1744', delay: '0s' },
  { top: '26%', left: '86%', size: 7, color: '#FF2D95', delay: '1.2s' },
  { top: '62%', left: '92%', size: 5, color: '#FF1744', delay: '2.1s' },
  { top: '76%', left: '11%', size: 6, color: '#FF006E', delay: '0.7s' },
  { top: '44%', left: '4%', size: 5, color: '#00D9FF', delay: '1.8s' },
  { top: '18%', left: '54%', size: 4, color: '#FF2D95', delay: '2.6s' },
];

export const HomePage: React.FC = () => {
  const navigate = useNavigate();
  const {
    openAiWithQuestion,
    recordSearchQuery,
    siteSettings,
    customContent,
    bookmarks,
    quizScores,
  } = useHumanMap();

  const [query, setQuery] = useState('');
  const [activeStage, setActiveStage] = useState(0);
  const [highlightedOrgan, setHighlightedOrgan] = useState<string | null>('heart');

  const rawHeadline = siteSettings?.homepage?.headline;
  const rawSubtitle = siteSettings?.homepage?.subtitle;
  const rawAnnouncement = siteSettings?.homepage?.announcement;
  const rawDailyFact = siteSettings?.dailyFact?.text;

  const headline = typeof rawHeadline === 'string' && rawHeadline ? rawHeadline : 'DISCOVER THE HUMAN BODY';
  const subtitle =
    typeof rawSubtitle === 'string' && rawSubtitle
      ? rawSubtitle
      : 'Explore every organ. Understand every function. Discover the science of life.';
  const announcement = typeof rawAnnouncement === 'string' ? rawAnnouncement : '';
  const isDefaultHeadline = headline.trim().toUpperCase() === 'DISCOVER THE HUMAN BODY';

  const dailyFact = useMemo(() => {
    if (typeof rawDailyFact === 'string' && rawDailyFact.trim()) return rawDailyFact;
    const dayIndex = new Date().getDate() % DAILY_MEDICAL_FACTS.length;
    return DAILY_MEDICAL_FACTS[dayIndex];
  }, [rawDailyFact]);

  const featuredOrgans = useMemo(
    () => FEATURED_SLUGS.map((slug) => ALL_ORGANS.find((o) => o.slug === slug)).filter(Boolean),
    [],
  );

  const searchResults = useMemo(() => {
    if (!query.trim()) return [];
    return searchOrgans(query).slice(0, 6);
  }, [query]);

  const customArticles = useMemo(
    () => customContent.filter((c) => c.contentType === 'article'),
    [customContent],
  );

  const currentStage = HUMAN_DEVELOPMENT_STAGES[activeStage] || HUMAN_DEVELOPMENT_STAGES[0];
  const quizzesTaken = Object.keys(quizScores).length;

  return (
    <div className="px-4 sm:px-6 lg:px-8 py-6 lg:py-10 space-y-14 sm:space-y-16 max-w-7xl mx-auto hm-animate-in">
      {/* Optional Live CMS Announcement */}
      {announcement && (
        <div className="bv-glass rounded-2xl border-[#FF1744]/40 px-4 py-3 text-xs md:text-sm text-[#C00035] dark:text-[#FFB3C4] flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <Sparkles className="w-4 h-4 text-[#FF1744] shrink-0" />
            <span>{announcement}</span>
          </div>
          <Link to="/academy" className="min-h-[36px] inline-flex items-center font-semibold underline whitespace-nowrap shrink-0">
            Start Studying
          </Link>
        </div>
      )}

      {/* RED-NEON BIOVERSE CINEMATIC HERO SECTION */}
      <section className="relative grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
        <div className="lg:col-span-6 space-y-5 sm:space-y-6 relative z-10">
          <div className="text-[11px] sm:text-xs font-mono uppercase tracking-[0.18em] text-[#E50936] dark:text-[#FF2D95] font-semibold">
            HUMAN MAP · Interactive Medical Research Atlas
          </div>

          <h1 className="font-display text-[clamp(2.45rem,5.4vw,4.15rem)] font-bold tracking-tight text-[#16050D] dark:text-white leading-[1.03]">
            {isDefaultHeadline ? (
              <>
                <span>Discover the </span>
                <span className="bv-title-gradient block">Human Body</span>
              </>
            ) : (
              headline
            )}
          </h1>

          <p className="text-base sm:text-lg text-slate-600 dark:text-[#E6D5DF] leading-relaxed max-w-xl">
            {subtitle}
          </p>

          {/* Primary & Secondary Red-Neon Pill CTAs */}
          <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3.5 pt-1">
            <button
              type="button"
              onClick={() => navigate('/human-map')}
              className="bv-btn-primary min-h-[48px] px-6 py-3 rounded-full text-sm font-semibold flex items-center justify-center gap-2.5"
            >
              <Compass className="w-4 h-4 shrink-0" />
              <span>Explore Human Anatomy</span>
              <span className="w-6 h-6 rounded-full bg-white/15 border border-white/30 flex items-center justify-center shrink-0">
                <ArrowRight className="w-3.5 h-3.5" />
              </span>
            </button>

            <button
              type="button"
              onClick={() => openAiWithQuestion('Give me a guided tour of the heart, brain, and lungs.')}
              className="bv-btn-secondary min-h-[48px] pl-3 pr-5 py-2.5 rounded-full text-sm font-semibold flex items-center justify-center gap-2.5"
            >
              <span className="w-7 h-7 rounded-full border border-[#FF1744]/60 bg-[#FF1744]/15 flex items-center justify-center shrink-0 shadow-[0_0_14px_rgba(255,23,68,0.4)]">
                <Play className="w-3.5 h-3.5 text-[#E50936] dark:text-[#FF2D95] fill-current ml-0.5" />
              </span>
              <Bot className="w-4 h-4 text-[#FF2D95] shrink-0" />
              <span>Meet Your AI Medical Tutor</span>
            </button>

            <Link
              to="/videos"
              className="min-h-[44px] px-4 py-2 rounded-full border border-[#E50936]/25 dark:border-[#FF1744]/35 bg-white/80 dark:bg-[#16000D]/70 text-xs font-semibold text-[#C00035] dark:text-[#FFB3C4] hover:border-[#FF1744] hover:shadow-[0_0_16px_rgba(255,23,68,0.28)] inline-flex items-center justify-center gap-2 transition-all"
            >
              <Play className="w-3.5 h-3.5 fill-current" />
              <span>Watch Video</span>
            </Link>
          </div>

          {/* Red-Neon Glassmorphic Organ Search Bar */}
          <div className="relative max-w-lg pt-1">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (searchResults[0]) {
                  recordSearchQuery(query);
                  navigate(`/organs/${searchResults[0].slug}`);
                }
              }}
              className="relative"
            >
              <Search className="w-4 h-4 text-slate-400 dark:text-[#CCA9B8] absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search any organ, structure, or specialty (e.g., Heart, Nephron, Cardiology)..."
                aria-label="Search any organ, structure, or specialty"
                className="w-full min-h-[48px] pl-11 pr-24 py-3 rounded-2xl bg-white/92 dark:bg-[#16000D]/80 backdrop-blur-xl border border-[#E50936]/22 dark:border-[#FF1744]/38 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-[#A88294] focus:outline-none focus:border-[#FF1744] focus:ring-2 focus:ring-[#FF1744]/25 shadow-sm transition-all"
              />
              <button
                type="submit"
                className="bv-btn-primary min-h-[36px] absolute right-1.5 top-1/2 -translate-y-1/2 px-4 py-1.5 rounded-xl text-xs font-semibold"
              >
                Search
              </button>
            </form>

            {searchResults.length > 0 && (
              <div className="absolute left-0 right-0 top-14 z-30 rounded-2xl bv-glass p-2 space-y-1 hm-modal-in">
                {searchResults.map((organ) => (
                  <button
                    key={organ.slug}
                    type="button"
                    onClick={() => {
                      recordSearchQuery(organ.name);
                      navigate(`/organs/${organ.slug}`);
                    }}
                    className="w-full min-h-[44px] flex items-center justify-between gap-2 px-3 py-2 rounded-xl hover:bg-rose-50 dark:hover:bg-[#FF1744]/18 text-left text-xs transition-colors"
                  >
                    <span className="flex items-center gap-2.5 min-w-0">
                      <span
                        className="w-2.5 h-2.5 rounded-sm shrink-0"
                        style={{ backgroundColor: organ.theme.primary, boxShadow: `0 0 8px ${organ.theme.primary}` }}
                      />
                      <span className="font-semibold text-slate-900 dark:text-white truncate">{organ.name}</span>
                    </span>
                    <span className="text-slate-500 dark:text-[#CCA9B8] truncate">
                      {organ.specialty} · {organ.system}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Interactive Body-System Indicators with Neon Red Selection Glow */}
          <div className="space-y-2.5 pt-1">
            <p className="text-xs font-medium text-slate-500 dark:text-[#CCA9B8]">
              Interactive Body-System Indicators (Click to highlight or open)
            </p>
            <div className="flex flex-wrap gap-2">
              {[
                { label: 'Cardiovascular · Heart', slug: 'heart', color: '#FF1744' },
                { label: 'Nervous · Brain', slug: 'brain', color: '#FF2D95' },
                { label: 'Respiratory · Lungs', slug: 'lungs', color: '#E50936' },
                { label: 'Renal · Kidneys', slug: 'kidneys', color: '#00D9FF' },
                { label: 'Digestive · Stomach', slug: 'stomach', color: '#FF006E' },
              ].map((sys) => {
                const active = highlightedOrgan === sys.slug;
                return (
                  <button
                    key={sys.slug}
                    type="button"
                    onMouseEnter={() => setHighlightedOrgan(sys.slug)}
                    onClick={() => navigate(`/organs/${sys.slug}`)}
                    className={`min-h-[38px] px-3 py-1.5 rounded-xl text-xs font-medium border transition-all flex items-center gap-2 ${
                      active
                        ? 'bg-[#16000D] text-white border-transparent'
                        : 'bg-white/88 dark:bg-[#16000D]/70 border-[#E50936]/20 dark:border-[#FF1744]/30 text-slate-700 dark:text-[#E6D5DF] hover:border-[#FF1744]'
                    }`}
                    style={
                      active
                        ? { borderColor: sys.color, boxShadow: `0 0 18px ${sys.color}66` }
                        : undefined
                    }
                  >
                    <span
                      className="w-2 h-2 rounded-full shrink-0"
                      style={{ backgroundColor: sys.color, boxShadow: `0 0 8px ${sys.color}` }}
                    />
                    <span>{sys.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right Hero Column: 3D Rotating Human Anatomical Model Framed by Crimson Aura, Orbital Rings, Floating DNA & Scientific Particles */}
        <div className="lg:col-span-6 relative flex items-center justify-center">
          {/* Decorative Ambient Crimson/Pink Bio-Orbital Backdrop, DNA Helix & Particles */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -inset-2 sm:-inset-4 flex items-center justify-center overflow-hidden rounded-3xl"
          >
            <div className="w-[340px] h-[340px] sm:w-[460px] sm:h-[460px] rounded-full bg-gradient-to-tr from-[#FF1744]/28 via-[#FF006E]/22 to-[#168BFF]/14 blur-3xl" />
            <div className="bv-orbit-spin absolute w-[330px] h-[330px] sm:w-[440px] sm:h-[440px] rounded-full border border-[#FF1744]/40 border-dashed" />
            <div className="bv-orbit-spin-reverse absolute w-[270px] h-[270px] sm:w-[370px] sm:h-[370px] rounded-full border border-[#FF2D95]/38" />

            {/* Floating Glowing Double-Helix DNA Structure (right flank, matching BioVerse reference) */}
            <svg
              viewBox="0 0 140 380"
              className="bv-dna-float hidden sm:block absolute -right-2 top-8 w-28 sm:w-36 h-[320px] opacity-65"
              fill="none"
            >
              <defs>
                <linearGradient id="bvDnaStrandA" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#FF1744" />
                  <stop offset="50%" stopColor="#FF2D95" />
                  <stop offset="100%" stopColor="#7900FF" />
                </linearGradient>
                <linearGradient id="bvDnaStrandB" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#FF2D95" />
                  <stop offset="55%" stopColor="#FF1744" />
                  <stop offset="100%" stopColor="#168BFF" />
                </linearGradient>
              </defs>
              <path
                d="M28 18 C110 62, 110 112, 28 156 C-26 196, 118 242, 28 292 C-18 320, 96 348, 70 368"
                stroke="url(#bvDnaStrandA)"
                strokeWidth="3.2"
                strokeLinecap="round"
              />
              <path
                d="M112 18 C30 62, 30 112, 112 156 C166 196, 22 242, 112 292 C158 320, 44 348, 70 368"
                stroke="url(#bvDnaStrandB)"
                strokeWidth="3.2"
                strokeLinecap="round"
              />
              {[42, 74, 108, 140, 178, 212, 246, 280, 316].map((y, idx) => (
                <line
                  key={y}
                  x1={idx % 2 === 0 ? 44 : 52}
                  y1={y}
                  x2={idx % 2 === 0 ? 96 : 88}
                  y2={y}
                  stroke={idx % 3 === 0 ? '#FF1744' : '#FF2D95'}
                  strokeOpacity="0.65"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
              ))}
            </svg>

            {/* Animated Floating Scientific Particles */}
            {HERO_PARTICLES.map((p, i) => (
              <span
                key={i}
                className="bv-particle-float absolute rounded-full"
                style={{
                  top: p.top,
                  left: p.left,
                  width: `${p.size}px`,
                  height: `${p.size}px`,
                  backgroundColor: p.color,
                  boxShadow: `0 0 12px ${p.color}`,
                  animationDelay: p.delay,
                }}
              />
            ))}
          </div>

          <div className="relative w-full h-[390px] sm:h-[480px] lg:h-[560px] rounded-3xl p-1 bv-glass-stage shadow-[0_0_54px_rgba(255,23,68,0.26)]">
            <HumanBody3D
              compact
              highlightedSlug={highlightedOrgan}
              onSelectOrgan={(slug) => setHighlightedOrgan(slug)}
              onNavigateOrgan={(slug) => navigate(`/organs/${slug}`)}
            />
          </div>
        </div>
      </section>

      {/* BIOVERSE RED-NEON GLASSMORPHIC STAT BAR + DAILY MEDICAL SCIENCE FACT */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-7 bv-glass rounded-3xl p-4 sm:p-5 grid grid-cols-2 sm:grid-cols-4 gap-4 sm:divide-x sm:divide-[#FF1744]/22">
          {[
            { label: 'Dedicated Organ Modules', value: `${ALL_ORGANS.length}`, sub: 'Unique Color Themes', icon: HeartPulse, color: '#FF1744' },
            { label: 'Human Body Systems', value: `${BODY_SYSTEMS.length}`, sub: 'Physiological Networks', icon: Activity, color: '#FF2D95' },
            { label: 'Medical Subjects', value: '10', sub: 'School to MBBS', icon: BookOpen, color: '#7900FF' },
            { label: 'Your Study Progress', value: `${bookmarks.length + quizzesTaken}`, sub: `${bookmarks.length} Saved · ${quizzesTaken} Quizzes`, icon: CheckCircle2, color: '#00D9FF' },
          ].map((stat, idx) => (
            <div
              key={stat.label}
              className={`flex flex-col justify-between ${idx > 0 ? 'sm:pl-4' : ''}`}
            >
              <div className="flex items-center gap-2.5">
                <span
                  className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0 border border-white/15"
                  style={{
                    backgroundColor: `${stat.color}24`,
                    boxShadow: `0 0 18px ${stat.color}40`,
                  }}
                >
                  <stat.icon className="w-4.5 h-4.5" style={{ color: stat.color }} />
                </span>
                <div className="font-display text-2xl sm:text-3xl font-bold font-mono-tabular text-[#16050D] dark:text-white">
                  {stat.value}
                </div>
              </div>
              <div className="mt-3">
                <div className="text-xs font-semibold text-slate-800 dark:text-[#F8EFF4]">
                  {stat.label}
                </div>
                <div className="text-[11px] text-slate-500 dark:text-[#CCA9B8] mt-0.5">{stat.sub}</div>
              </div>
            </div>
          ))}
        </div>

        <div className="lg:col-span-5 bv-glass rounded-3xl border-[#FF1744]/40 p-5 sm:p-6 flex flex-col justify-between">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-mono uppercase tracking-wider text-[#E50936] dark:text-[#FF2D95] font-semibold">
              Daily Medical Science Fact
            </span>
            <Brain className="w-4 h-4 text-[#FF1744] shrink-0" />
          </div>
          <p className="text-sm text-slate-700 dark:text-[#F8EFF4] leading-relaxed my-3">
            {dailyFact}
          </p>
          <div className="flex items-center justify-between gap-3 text-xs">
            <span className="text-slate-500 dark:text-[#CCA9B8]">Source: NIH / NCBI Physiology</span>
            <button
              type="button"
              onClick={() => openAiWithQuestion(`Explain the physiology behind this fact: ${dailyFact}`)}
              className="min-h-[36px] inline-flex items-center font-semibold text-[#E50936] dark:text-[#FF2D95] hover:underline whitespace-nowrap"
            >
              Ask AI Why →
            </button>
          </div>
        </div>
      </section>

      {/* FEATURED ORGAN MODULES (Red-Neon Glowing Cards with Circular Arrow Action) */}
      <section className="space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#16050D] dark:text-white">
              Featured Organ Modules
            </h2>
            <p className="text-sm text-slate-600 dark:text-[#CCA9B8] mt-1">
              Every organ opens a dedicated interactive module with its own 3D viewer, physiological pathways, and quiz.
            </p>
          </div>
          <Link
            to="/organs"
            className="bv-btn-secondary min-h-[40px] px-4 py-2 rounded-full inline-flex items-center gap-2 text-xs font-semibold"
          >
            <span>Browse all {ALL_ORGANS.length} organs</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {featuredOrgans.map((organ) => {
            if (!organ) return null;
            return (
              <Link
                key={organ.slug}
                to={`/organs/${organ.slug}`}
                className="group bv-glass hm-card-interactive rounded-2xl p-5 flex flex-col justify-between relative overflow-hidden"
              >
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -top-10 -right-10 w-28 h-28 rounded-full opacity-25 blur-2xl transition-opacity group-hover:opacity-55"
                  style={{ backgroundColor: '#FF1744' }}
                />
                <div className="relative">
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span
                      className="text-xs font-semibold uppercase tracking-wider"
                      style={{ color: organ.theme.primary }}
                    >
                      {organ.specialty}
                    </span>
                    <span
                      className="w-3 h-3 rounded-sm shrink-0"
                      style={{
                        backgroundColor: organ.theme.primary,
                        boxShadow: `0 0 12px ${organ.theme.primary}`,
                      }}
                    />
                  </div>
                  <h3 className="font-display text-lg font-bold text-[#16050D] dark:text-white group-hover:text-[#FF2D95] transition-colors">
                    {organ.name}
                  </h3>
                  <p className="text-xs text-slate-600 dark:text-[#CCA9B8] mt-1.5 leading-relaxed line-clamp-2">
                    {organ.tagline}
                  </p>
                </div>

                <div className="relative mt-4 pt-3 border-t border-[#E50936]/15 dark:border-[#FF1744]/22 flex items-center justify-between text-xs text-slate-500 dark:text-[#CCA9B8]">
                  <span className="truncate pr-2">{organ.system}</span>
                  <span className="inline-flex items-center gap-1.5 font-semibold shrink-0 text-[#E50936] dark:text-[#FF2D95]">
                    <span>Explore</span>
                    <span className="bv-arrow-circle">
                      <ArrowRight className="w-3.5 h-3.5" />
                    </span>
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* HUMAN DEVELOPMENT TIMELINE (9 STAGES) */}
      <section className="bv-glass rounded-3xl p-5 sm:p-6 lg:p-8 space-y-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-7 space-y-2">
            <p className="text-xs font-mono uppercase tracking-wider text-[#E50936] dark:text-[#FF2D95] font-semibold">
              Lifespan Embryology &amp; Physiology
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#16050D] dark:text-white">
              Human Development From First Cell to Ageing
            </h2>
            <p className="text-sm text-slate-600 dark:text-[#E6D5DF]">
              Select any of the 9 stages of human biological development to explore organogenesis, growth milestones, and physiological transitions.
            </p>
          </div>
          <div className="lg:col-span-5 h-44 rounded-2xl overflow-hidden border border-[#E50936]/22 dark:border-[#FF1744]/35 shadow-lg">
            <ImageWithFallback
              src="/src/assets/images/human_development_stages_1796224177389.jpg"
              alt="Human development timeline medical illustration from fertilization through ageing"
              fallbackTitle="Human Development Atlas"
            />
          </div>
        </div>

        {/* 9 Interactive Timeline Stage Buttons */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 lg:grid-cols-9 gap-2">
          {HUMAN_DEVELOPMENT_STAGES.map((st, idx) => {
            const isActive = idx === activeStage;
            return (
              <button
                key={st.stage}
                type="button"
                onClick={() => setActiveStage(idx)}
                className={`min-h-[54px] p-2.5 rounded-xl border text-left transition-all ${
                  isActive
                    ? 'bg-[#16000D] text-white border-[#FF1744] shadow-[0_0_18px_rgba(255,23,68,0.42)]'
                    : 'bg-white/75 dark:bg-[#100615]/80 border-[#E50936]/15 dark:border-[#FF1744]/25 text-slate-700 dark:text-[#E6D5DF] hover:border-[#FF1744]'
                }`}
              >
                <div className="font-mono-tabular text-[11px] font-semibold" style={{ color: isActive ? '#FF2D95' : st.accent }}>
                  0{st.stage}
                </div>
                <div className="text-xs font-semibold truncate mt-0.5">{st.title}</div>
              </button>
            );
          })}
        </div>

        {/* Active Stage Detail Card */}
        <div className="rounded-2xl border border-[#E50936]/20 dark:border-[#FF1744]/30 bg-rose-50/70 dark:bg-[#100615]/85 p-5 lg:p-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 space-y-3">
            <div className="flex flex-wrap items-center gap-3">
              <span className="font-mono text-xs font-bold text-[#E50936] dark:text-[#FF1744]">
                STAGE {currentStage.stage} OF 9
              </span>
              <span className="text-slate-400">·</span>
              <span className="text-xs font-medium text-slate-500 dark:text-[#CCA9B8]">
                {currentStage.timeframe}
              </span>
            </div>
            <h3 className="font-display text-2xl font-bold text-[#16050D] dark:text-white">
              {currentStage.title}
            </h3>
            <p className="text-sm text-slate-600 dark:text-[#E6D5DF] leading-relaxed">
              {currentStage.summary}
            </p>
            <div className="pt-2 text-xs text-slate-600 dark:text-[#E6D5DF]">
              <span className="font-semibold text-slate-900 dark:text-white">Organ &amp; Tissue Focus: </span>
              {currentStage.organogenesisFocus}
            </div>
          </div>

          <div className="lg:col-span-5 space-y-2.5">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-[#CCA9B8]">
              Key Developmental Milestones
            </h4>
            <ul className="space-y-2">
              {currentStage.keyMilestones.map((m) => (
                <li
                  key={m}
                  className="flex items-start gap-2.5 text-xs text-slate-700 dark:text-[#F8EFF4] bg-white dark:bg-[#16000D]/85 p-2.5 rounded-xl border border-[#E50936]/15 dark:border-[#FF1744]/25"
                >
                  <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-[#FF1744]" />
                  <span>{m}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* QUICK PORTALS: HEALTHY VS UNHEALTHY + ATLAS VISUAL */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
        <div className="bv-glass hm-card-interactive rounded-3xl overflow-hidden grid grid-cols-1 sm:grid-cols-12">
          <div className="sm:col-span-5 min-h-[210px]">
            <ImageWithFallback
              src="/src/assets/images/hero_human_anatomy_atlas_1796224175870.jpg"
              alt="Human anatomy holographic atlas visual"
              fallbackTitle="3D Human Body Atlas"
            />
          </div>
          <div className="sm:col-span-7 p-5 sm:p-6 flex flex-col justify-between space-y-4">
            <div>
              <span className="text-xs font-mono text-[#E50936] dark:text-[#FF1744] font-semibold">INTERACTIVE 3D LABORATORY</span>
              <h3 className="font-display text-xl font-bold text-[#16050D] dark:text-white mt-1">
                Explore the Full 3D Human Map
              </h3>
              <p className="text-xs text-slate-600 dark:text-[#E6D5DF] mt-2 leading-relaxed">
                Rotate, zoom, pan, switch Front/Back/Side views, compare male and female proportions, and click live organs to launch study modules.
              </p>
            </div>
            <Link
              to="/human-map"
              className="group min-h-[38px] inline-flex items-center gap-2 text-xs font-semibold text-[#E50936] dark:text-[#FF2D95]"
            >
              <span>Launch 3D Human Map</span>
              <span className="bv-arrow-circle">
                <ArrowRight className="w-3.5 h-3.5" />
              </span>
            </Link>
          </div>
        </div>

        <div className="bv-glass hm-card-interactive rounded-3xl overflow-hidden grid grid-cols-1 sm:grid-cols-12">
          <div className="sm:col-span-5 min-h-[210px]">
            <ImageWithFallback
              src="/src/assets/images/healthy_vs_unhealthy_organs_1796224176131.jpg"
              alt="Healthy versus affected human organ comparison illustration"
              fallbackTitle="Healthy vs Unhealthy Comparison"
            />
          </div>
          <div className="sm:col-span-7 p-5 sm:p-6 flex flex-col justify-between space-y-4">
            <div>
              <span className="text-xs font-mono text-[#E50936] dark:text-[#FF006E] font-semibold">PATHOPHYSIOLOGY COMPARISON</span>
              <h3 className="font-display text-xl font-bold text-[#16050D] dark:text-white mt-1">
                Healthy vs. Unhealthy Body
              </h3>
              <p className="text-xs text-slate-600 dark:text-[#E6D5DF] mt-2 leading-relaxed">
                Zoom into side-by-side comparisons of healthy lungs, heart, liver, kidneys, and brain versus common disease mechanisms and prevention habits.
              </p>
            </div>
            <Link
              to="/comparison"
              className="group min-h-[38px] inline-flex items-center gap-2 text-xs font-semibold text-[#E50936] dark:text-[#FF1744]"
            >
              <span>Inspect Split Body Comparison</span>
              <span className="bv-arrow-circle">
                <ArrowRight className="w-3.5 h-3.5" />
              </span>
            </Link>
          </div>
        </div>
      </section>

      {/* LATEST MEDICAL DISCOVERIES & INTERESTING FACTS */}
      <section className="space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="font-display text-2xl font-bold text-[#16050D] dark:text-white">
              Latest Medical Science &amp; Research Perspectives
            </h2>
            <p className="text-sm text-slate-600 dark:text-[#CCA9B8] mt-1">
              Highlighting active biomedical research areas and evidence-based physiology.
            </p>
          </div>
          <Link to="/specialties" className="bv-btn-secondary min-h-[38px] px-4 py-1.5 rounded-full inline-flex items-center gap-1.5 text-xs font-semibold">
            <Stethoscope className="w-3.5 h-3.5 text-[#FF1744]" />
            <span>Explore 15 Medical Specialties</span>
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {MEDICAL_DISCOVERIES.map((disc) => (
            <div
              key={disc.title}
              className="bv-glass hm-card-interactive rounded-2xl p-5 space-y-3"
            >
              <div className="flex items-center justify-between text-xs text-[#E50936] dark:text-[#FF2D95] font-medium">
                <span>{disc.field}</span>
                <Microscope className="w-4 h-4 shrink-0 text-[#FF1744]" />
              </div>
              <h3 className="font-display text-base font-bold text-[#16050D] dark:text-white">
                {disc.title}
              </h3>
              <p className="text-xs text-slate-600 dark:text-[#E6D5DF] leading-relaxed">
                {disc.summary}
              </p>
              <p className="text-[11px] text-slate-500 dark:text-[#CCA9B8] pt-1">
                Reference: {disc.source}
              </p>
            </div>
          ))}

          {customArticles.map((art) => (
            <div
              key={art.slug}
              className="bv-glass hm-card-interactive rounded-2xl border-[#FF2D95]/40 p-5 space-y-3"
            >
              <div className="text-xs text-[#E50936] dark:text-[#FF2D95] font-medium">
                {typeof art.data?.category === 'string' && art.data.category ? art.data.category : 'Medical Feature'}
              </div>
              <h3 className="font-display text-base font-bold text-[#16050D] dark:text-white">
                {art.title}
              </h3>
              <p className="text-xs text-slate-600 dark:text-[#E6D5DF] leading-relaxed">
                {typeof art.data?.summary === 'string' ? art.data.summary : ''}
              </p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};

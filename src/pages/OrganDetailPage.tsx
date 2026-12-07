import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  Activity,
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Bookmark,
  BookOpen,
  Bot,
  CheckCircle2,
  ExternalLink,
  FlaskConical,
  HeartPulse,
  Lightbulb,
  MapPin,
  Network,
  Play,
  Search,
  ShieldCheck,
  Sparkles,
  Stethoscope,
  X,
} from 'lucide-react';
import { ALL_ORGANS, getOrganBySlug, searchOrgans } from '../data/organs';
import { extractYouTubeId, VIDEO_LIBRARY } from '../data/curriculumAndMedia';
import { BODY_SYSTEMS } from '../data/systemsAndSpecialties';
import { useHumanMap } from '../context/HumanMapContext';
import { Organ3DViewer } from '../components/three/Organ3DViewer';
import { HumanLocationMap } from '../components/anatomy/HumanLocationMap';
import { OrganIllustrationSVG } from '../components/anatomy/OrganIllustrationSVG';
import { ImageWithFallback } from '../components/common/ImageWithFallback';
import { getContrastTextColor } from '../lib/colorUtils';
import { VideoEntry } from '../types/medical';

export const OrganDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug?: string }>();
  const navigate = useNavigate();
  const {
    bookmarks,
    toggleBookmark,
    recordOrganVisit,
    recordQuizScore,
    quizScores,
    openAiWithQuestion,
    customContent,
  } = useHumanMap();

  const [dirSearch, setDirSearch] = useState('');
  const [dirSystem, setDirSystem] = useState('all');
  const [hoveredDirOrganSlug, setHoveredDirOrganSlug] = useState<string>('heart');
  const [activeStep, setActiveStep] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, number>>({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);
  const [activeVideo, setActiveVideo] = useState<VideoEntry | null>(null);
  const [activeSection, setActiveSection] = useState('organ-overview-visuals');

  const baseOrgan = getOrganBySlug(slug);

  // Merge optional live Admin CMS organ_override
  const organ = useMemo(() => {
    if (!baseOrgan) return undefined;
    const override = customContent.find(
      (c) => c.contentType === 'organ_override' && c.slug === baseOrgan.slug,
    );
    if (!override) return baseOrgan;
    const extraFacts = Array.isArray(override.data?.extraFacts)
      ? override.data.extraFacts.filter((f: unknown): f is string => typeof f === 'string' && f.trim().length > 0)
      : [];
    return {
      ...baseOrgan,
      tagline:
        typeof override.data?.tagline === 'string' && override.data.tagline.trim()
          ? override.data.tagline
          : baseOrgan.tagline,
      introduction:
        typeof override.data?.introduction === 'string' && override.data.introduction.trim()
          ? override.data.introduction
          : baseOrgan.introduction,
      interestingFacts:
        extraFacts.length > 0
          ? [...extraFacts, ...baseOrgan.interestingFacts]
          : baseOrgan.interestingFacts,
    };
  }, [baseOrgan, customContent]);

  useEffect(() => {
    if (organ?.slug) {
      recordOrganVisit(organ.slug);
    }
  }, [organ?.slug, recordOrganVisit]);

  useEffect(() => {
    setActiveStep(0);
    setSelectedAnswers({});
    setQuizSubmitted(false);
    setActiveVideo(null);
    setActiveSection('organ-overview-visuals');
  }, [organ?.slug]);

  useEffect(() => {
    if (!activeVideo) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActiveVideo(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [activeVideo]);

  const relatedVideos = useMemo(() => {
    if (!organ) return [];
    const customVids: VideoEntry[] = customContent
      .filter((c) => c.contentType === 'video')
      .map((v) => ({
        id: v.slug,
        title: v.title,
        channel: typeof v.data?.channel === 'string' && v.data.channel ? v.data.channel : 'HUMAN MAP Curated',
        category: typeof v.data?.category === 'string' && v.data.category ? v.data.category : organ.specialty,
        duration: typeof v.data?.duration === 'string' && v.data.duration ? v.data.duration : '5:00',
        youtubeId: extractYouTubeId(typeof v.data?.youtubeId === 'string' ? v.data.youtubeId : '') || '',
        description: typeof v.data?.description === 'string' ? v.data.description : '',
        relatedOrgans: Array.isArray(v.data?.relatedOrgans)
          ? v.data.relatedOrgans.filter((s: unknown): s is string => typeof s === 'string')
          : [],
      }))
      .filter((v) => Boolean(v.youtubeId) && v.relatedOrgans.includes(organ.slug));

    const staticVids = VIDEO_LIBRARY.filter(
      (v) => organ.relatedVideoIds.includes(v.id) || v.relatedOrgans.includes(organ.slug),
    );
    return [...customVids, ...staticVids].slice(0, 4);
  }, [organ, customContent]);

  // Directory View when visiting /organs without a slug (BioVerse Explore Organs Layout)
  if (!slug) {
    const list = (dirSearch ? searchOrgans(dirSearch) : ALL_ORGANS).filter(
      (o) => dirSystem === 'all' || o.systemSlug === dirSystem,
    );
    const activePreviewOrgan =
      ALL_ORGANS.find((o) => o.slug === hoveredDirOrganSlug) || list[0] || ALL_ORGANS[0];

    return (
      <div className="px-4 sm:px-6 lg:px-8 py-8 max-w-7xl mx-auto space-y-8 hm-animate-in">
        {/* Header & Filter Bar */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <p className="text-xs font-mono uppercase tracking-[0.18em] text-[#E50936] dark:text-[#FF2D95] font-semibold">
              Complete Anatomical Atlas
            </p>
            <h1 className="font-display text-3xl sm:text-4xl lg:text-[2.65rem] font-bold tracking-tight text-[#16050D] dark:text-white leading-tight">
              All <span className="bv-title-gradient">{ALL_ORGANS.length} Human Organ</span> &amp; Structure Modules
            </h1>
            <p className="text-sm text-slate-600 dark:text-[#E6D5DF] leading-relaxed">
              Every organ features its own dedicated color theme, 3D model, physiological walkthrough, clinical disease comparison, medical glossary, and quiz.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 w-full lg:w-auto lg:min-w-[440px]">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 dark:text-[#CCA9B8] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={dirSearch}
                onChange={(e) => setDirSearch(e.target.value)}
                placeholder="Filter organs by name, specialty, or anatomy..."
                aria-label="Filter organs by name, specialty, or anatomy"
                className="hm-input pl-10 pr-4 py-2.5 bg-white/92 dark:bg-[#16000D]/80 border-[#E50936]/22 dark:border-[#FF1744]/38"
              />
            </div>
            <select
              value={dirSystem}
              onChange={(e) => setDirSystem(e.target.value)}
              aria-label="Filter directory by body system"
              className="hm-input w-full sm:w-52 px-3.5 py-2.5 bg-white/92 dark:bg-[#16000D]/80 border-[#E50936]/22 dark:border-[#FF1744]/38"
            >
              <option value="all">All Body Systems ({BODY_SYSTEMS.length})</option>
              {BODY_SYSTEMS.map((sys) => (
                <option key={sys.slug} value={sys.slug}>
                  {sys.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* BioVerse Two-Zone Split: Glowing Crimson Organ Cards Grid Left + Tall Luminous Full-Body Visual Right */}
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
          <div className="xl:col-span-9">
            {list.length === 0 ? (
              <div className="bv-glass rounded-3xl p-10 text-center space-y-3">
                <p className="font-display text-lg font-semibold text-[#16050D] dark:text-white">
                  No matching organ modules found
                </p>
                <p className="text-xs text-slate-500 dark:text-[#CCA9B8]">
                  Try clearing your search query or selecting All Body Systems.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setDirSearch('');
                    setDirSystem('all');
                  }}
                  className="bv-btn-primary min-h-[40px] px-5 py-2 rounded-full text-xs font-semibold"
                >
                  Reset Filters
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                {list.map((item) => (
                  <Link
                    key={item.slug}
                    to={`/organs/${item.slug}`}
                    onMouseEnter={() => setHoveredDirOrganSlug(item.slug)}
                    onFocus={() => setHoveredDirOrganSlug(item.slug)}
                    className="group bv-glass hm-card-interactive rounded-2xl p-4 sm:p-5 flex flex-col justify-between relative overflow-hidden"
                  >
                    {/* Subtle neon crimson top glow inside each BioVerse organ tile */}
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute -top-8 left-1/2 -translate-x-1/2 w-28 h-20 rounded-full opacity-25 blur-2xl transition-opacity group-hover:opacity-60"
                      style={{ backgroundColor: '#FF1744' }}
                    />

                    <div className="relative space-y-3">
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className="text-[11px] font-semibold uppercase tracking-wider truncate"
                          style={{ color: item.theme.primary }}
                        >
                          {item.specialty}
                        </span>
                        <span
                          className="w-8 h-8 rounded-xl flex items-center justify-center shrink-0 border border-white/15 transition-transform duration-200 group-hover:scale-110"
                          style={{
                            background: `radial-gradient(circle at 35% 30%, ${item.theme.secondary}, ${item.theme.primary} 70%)`,
                            boxShadow: `0 0 18px ${item.theme.glow}`,
                          }}
                        >
                          <span className="w-2 h-2 rounded-full bg-white/95" />
                        </span>
                      </div>

                      <div>
                        <h2 className="font-display text-lg font-bold text-[#16050D] dark:text-white group-hover:text-[#FF2D95] transition-colors">
                          {item.name}
                        </h2>
                        <p className="text-xs text-slate-600 dark:text-[#CCA9B8] mt-1.5 line-clamp-2 leading-relaxed">
                          {item.tagline}
                        </p>
                      </div>
                    </div>

                    <div className="relative mt-4 pt-3 border-t border-[#E50936]/15 dark:border-[#FF1744]/22 flex items-center justify-between text-xs text-slate-500 dark:text-[#CCA9B8]">
                      <span className="truncate pr-2">{item.system}</span>
                      <span className="bv-arrow-circle shrink-0" aria-label={`Open ${item.name}`}>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </span>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>

          {/* Right Luminous Full-Body Anatomical Anchor Panel (sticky on xl viewports) */}
          <aside className="xl:col-span-3 xl:sticky xl:top-24 bv-glass rounded-3xl p-4 sm:p-5 space-y-4 overflow-hidden relative">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-12 inset-x-0 h-44 rounded-full blur-3xl opacity-35"
              style={{ backgroundColor: '#FF1744' }}
            />
            <div className="relative h-64 sm:h-72 xl:h-80 rounded-2xl overflow-hidden border border-[#FF1744]/35 bg-[#030307] shadow-[0_0_28px_rgba(255,23,68,0.22)]">
              <ImageWithFallback
                src="/src/assets/images/hero_human_anatomy_atlas_1796224175870.jpg"
                alt="Full human anatomy holographic atlas reference"
                fallbackTitle="Full Human Body Atlas"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#030307] via-[#16000D]/25 to-transparent"
              />
              <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between gap-2 text-xs">
                <span className="font-mono uppercase tracking-wider text-[11px] font-semibold text-[#FF2D95]">
                  Active Focus
                </span>
                <span
                  className="w-2.5 h-2.5 rounded-full"
                  style={{
                    backgroundColor: activePreviewOrgan.theme.primary,
                    boxShadow: `0 0 12px ${activePreviewOrgan.theme.primary}`,
                  }}
                />
              </div>
            </div>

            <div className="relative space-y-2">
              <div className="text-[11px] font-mono uppercase tracking-wider" style={{ color: activePreviewOrgan.theme.primary }}>
                {activePreviewOrgan.specialty} · {activePreviewOrgan.system}
              </div>
              <h3 className="font-display text-xl font-bold text-[#16050D] dark:text-white">
                {activePreviewOrgan.name}
              </h3>
              <p className="text-xs text-slate-600 dark:text-[#E6D5DF] leading-relaxed">
                {activePreviewOrgan.location.region} — {activePreviewOrgan.location.landmarks}
              </p>
            </div>

            <div className="relative flex flex-col gap-2 pt-1">
              <Link
                to={`/organs/${activePreviewOrgan.slug}`}
                className="bv-btn-primary min-h-[42px] px-4 py-2 rounded-full text-xs font-semibold inline-flex items-center justify-center gap-2"
              >
                <span>Open {activePreviewOrgan.name} Module</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
              <Link
                to="/human-map"
                className="bv-btn-secondary min-h-[40px] px-4 py-2 rounded-full text-xs font-semibold inline-flex items-center justify-center"
              >
                Open Full 3D Body Explorer
              </Link>
            </div>
          </aside>
        </div>
      </div>
    );
  }

  if (!organ) {
    return (
      <div className="px-4 lg:px-8 py-16 max-w-2xl mx-auto text-center space-y-4">
        <h1 className="font-display text-3xl font-bold text-[#07152F] dark:text-white">
          Organ Module Not Found
        </h1>
        <p className="text-sm text-slate-600 dark:text-[#C8DAF8]">
          We could not find an anatomical module for "{slug}". Browse all {ALL_ORGANS.length} organs or open the 3D Human Map.
        </p>
        <div className="flex flex-wrap justify-center gap-3 pt-2">
          <button
            type="button"
            onClick={() => navigate('/organs')}
            className="bv-btn-primary min-h-[44px] px-5 py-2.5 rounded-full text-xs font-semibold"
          >
            Browse All Organs
          </button>
          <button
            type="button"
            onClick={() => navigate('/human-map')}
            className="bv-btn-secondary min-h-[44px] px-5 py-2.5 rounded-full text-xs font-semibold"
          >
            Open 3D Map
          </button>
        </div>
      </div>
    );
  }

  const isBookmarked = bookmarks.includes(organ.slug);
  const { primary, secondary, glow } = organ.theme;
  const savedScore = quizScores[`organ-${organ.slug}`];
  const latestQuizScore = organ.quiz.reduce(
    (acc, q) => acc + (selectedAnswers[q.id] === q.correctIndex ? 1 : 0),
    0,
  );

  const handleSubmitQuiz = () => {
    setQuizSubmitted(true);
    recordQuizScore(`organ-${organ.slug}`, latestQuizScore, organ.quiz.length);
  };

  const scrollToSection = (id: string) => {
    if (id !== 'organ-3d-stage') {
      setActiveSection(id);
    }
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div className="px-4 sm:px-6 lg:px-8 py-6 lg:py-8 max-w-7xl mx-auto space-y-10 hm-animate-in">
      {/* Compact Top Bar with <- Back Pill + Specialty & System Meta */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          to="/organs"
          className="bv-btn-secondary min-h-[38px] px-4 py-1.5 rounded-full text-xs font-semibold inline-flex items-center gap-2"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back</span>
        </Link>

        <div className="flex flex-wrap items-center gap-2 text-xs font-mono uppercase tracking-wider">
          <Link to={`/specialties/${organ.specialtySlug}`} className="font-bold hover:underline" style={{ color: primary }}>
            {organ.specialty}
          </Link>
          <span className="text-slate-400">·</span>
          <Link to={`/systems/${organ.systemSlug}`} className="text-slate-600 dark:text-[#C8AECB] hover:text-[#FF85A1]">
            {organ.system}
          </Link>
        </div>
      </div>

      {/* 1. BIOVERSE RED-NEON 3-COLUMN HERO STAGE (Title/CTA Left · Orbital 3D Organ Center · Quick Facts & Functions Right) */}
      <section className="relative grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
        {/* Left Column: Massive Organ Title, Subtitle, Intro & Glowing Actions */}
        <div className="lg:col-span-4 space-y-5 relative z-10">
          <div className="space-y-2">
            <h1 className="font-display text-4xl sm:text-5xl lg:text-[3.35rem] font-bold tracking-tight text-[#16050D] dark:text-white leading-[1.03]">
              {organ.name}
            </h1>
            <p className="text-base sm:text-lg font-semibold" style={{ color: secondary }}>
              {organ.tagline}
            </p>
          </div>

          <p className="text-sm text-slate-600 dark:text-[#E6D5DF] leading-relaxed">
            {organ.introduction}
          </p>

          <div className="flex flex-col sm:flex-row lg:flex-col xl:flex-row flex-wrap items-stretch sm:items-center gap-2.5 pt-1">
            <button
              type="button"
              onClick={() => scrollToSection('organ-3d-stage')}
              className="bv-btn-primary min-h-[44px] px-5 py-2.5 rounded-full text-xs font-semibold inline-flex items-center justify-center gap-2"
            >
              <span>Explore 3D Model</span>
              <Play className="w-3.5 h-3.5 fill-current" />
            </button>

            <button
              type="button"
              onClick={() => openAiWithQuestion(`Explain the ${organ.name} (${organ.specialty}) step-by-step and give me a quick practice question.`)}
              className="bv-btn-secondary min-h-[44px] px-4 py-2.5 rounded-full text-xs font-semibold inline-flex items-center justify-center gap-2"
            >
              <Bot className="w-3.5 h-3.5 text-[#FF2D95]" />
              <span>Ask AI Tutor About {organ.name}</span>
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 pt-1">
            <button
              type="button"
              onClick={() => toggleBookmark(organ.slug)}
              className="min-h-[40px] px-4 py-2 rounded-full text-xs font-semibold border transition-colors inline-flex items-center gap-2"
              style={{
                borderColor: primary,
                backgroundColor: isBookmarked ? primary : 'rgba(22, 0, 13, 0.78)',
                color: isBookmarked ? getContrastTextColor(primary) : '#FFFFFF',
                boxShadow: isBookmarked ? `0 0 18px ${glow}` : undefined,
              }}
            >
              <Bookmark className="w-3.5 h-3.5" />
              <span>{isBookmarked ? 'Bookmarked' : 'Bookmark Organ'}</span>
            </button>

            <Link
              to="/human-map"
              className="bv-btn-secondary min-h-[40px] px-4 py-2 rounded-full text-xs font-semibold inline-flex items-center"
            >
              View in Full 3D Body
            </Link>
          </div>

          {organ.imageUrl && (
            <div className="h-36 rounded-2xl overflow-hidden border border-[#FF1744]/32 bg-[#030307] shadow-lg">
              <ImageWithFallback
                src={organ.imageUrl}
                alt={`${organ.name} medical anatomy visualization`}
                fallbackTitle={`${organ.name} Medical Atlas`}
                accentColor={primary}
              />
            </div>
          )}
        </div>

        {/* Center Column: Interactive 3D Organ Model with Crimson/Pink Orbital Bio-Glow Halo */}
        <div id="organ-3d-stage" className="lg:col-span-5 relative flex items-center justify-center scroll-mt-24">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-hidden rounded-3xl"
          >
            <div
              className="w-[300px] h-[300px] sm:w-[370px] sm:h-[370px] rounded-full blur-3xl opacity-40"
              style={{ background: `radial-gradient(circle, #FF1744 0%, ${primary} 48%, #168BFF 82%, transparent 92%)` }}
            />
            <div className="bv-orbit-spin absolute w-[300px] h-[300px] sm:w-[380px] sm:h-[380px] rounded-full border border-[#FF1744]/40 border-dashed" />
            <div
              className="bv-orbit-spin-reverse absolute w-[240px] h-[240px] sm:w-[310px] sm:h-[310px] rounded-full border"
              style={{ borderColor: '#FF2D9566' }}
            />
          </div>

          <div
            className="relative w-full bv-glass-stage rounded-3xl p-1"
            style={{ boxShadow: `0 0 44px rgba(255, 23, 68, 0.25), 0 0 22px ${glow}` }}
          >
            <Organ3DViewer organ={organ} />
          </div>
        </div>

        {/* Right Column: Floating Glassmorphic Quick Facts & Functions Card */}
        <aside className="lg:col-span-3 bv-glass rounded-3xl p-5 space-y-5 relative overflow-hidden">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-10 -right-10 w-32 h-32 rounded-full opacity-30 blur-2xl"
            style={{ backgroundColor: '#FF1744' }}
          />
          <div className="relative space-y-3">
            <h2 className="font-display text-base font-bold text-[#16050D] dark:text-white flex items-center gap-2">
              <HeartPulse className="w-4 h-4 shrink-0 text-[#FF1744]" />
              <span>Quick Facts</span>
            </h2>

            <div className="space-y-2.5 text-xs">
              <div className="rounded-xl border border-[#E50936]/15 dark:border-[#FF1744]/28 bg-white/80 dark:bg-[#100615]/80 p-3 space-y-1">
                <div className="flex items-center gap-1.5 font-semibold" style={{ color: primary }}>
                  <MapPin className="w-3.5 h-3.5 shrink-0" />
                  <span>Anatomical Region</span>
                </div>
                <p className="text-slate-700 dark:text-[#F8EFF4] font-medium">{organ.location.region}</p>
                <p className="text-[11px] text-slate-500 dark:text-[#CCA9B8]">{organ.location.landmarks}</p>
              </div>

              <div className="rounded-xl border border-[#E50936]/15 dark:border-[#FF1744]/28 bg-white/80 dark:bg-[#100615]/80 p-3 space-y-1">
                <div className="font-semibold text-[#E50936] dark:text-[#FF2D95]">Clinical Discipline</div>
                <p className="text-slate-700 dark:text-[#F8EFF4] font-medium">{organ.specialty}</p>
                <p className="text-[11px] text-slate-500 dark:text-[#CCA9B8]">{organ.system}</p>
              </div>
            </div>
          </div>

          <div className="relative pt-3 border-t border-[#E50936]/15 dark:border-[#FF1744]/25 space-y-2.5">
            <h3 className="font-display text-sm font-bold text-[#16050D] dark:text-white">
              Functions
            </h3>
            <ul className="space-y-2 text-xs text-slate-700 dark:text-[#F8EFF4]">
              {organ.functions.map((fn) => (
                <li key={fn} className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                  <span>{fn}</span>
                </li>
              ))}
            </ul>
          </div>
        </aside>
      </section>

      {/* BioVerse Centered Pill Quick-Navigation Dock */}
      <div className="flex justify-center">
        <div className="bv-glass rounded-full p-1.5 inline-flex flex-wrap items-center justify-center gap-1 text-xs">
          {[
            { id: 'organ-overview-visuals', label: 'Overview' },
            { id: 'organ-anatomy-parts', label: 'Anatomy' },
            { id: 'organ-steps', label: 'How It Works' },
            { id: 'organ-pathology', label: 'Pathology' },
            { id: 'organ-care-facts', label: 'Fun Facts & Care' },
            { id: 'organ-quiz', label: 'Quiz' },
          ].map((tab) => {
            const isActiveTab = activeSection === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                aria-current={isActiveTab ? 'true' : undefined}
                onClick={() => scrollToSection(tab.id)}
                className={`min-h-[36px] px-4 py-1.5 rounded-full font-semibold transition-all whitespace-nowrap ${
                  isActiveTab
                    ? 'bv-btn-primary'
                    : 'text-slate-700 dark:text-[#E6D5DF] hover:text-[#E50936] dark:hover:text-white hover:bg-[#FF1744]/12'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* 2 & 3: EXACT LOCATION MAP + INTERACTIVE SVG DIAGRAM */}
      <section id="organ-overview-visuals" className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start scroll-mt-24">
        <div className="lg:col-span-8 bv-glass rounded-3xl p-2">
          <OrganIllustrationSVG organ={organ} />
        </div>
        <div className="lg:col-span-4 bv-glass rounded-3xl p-2">
          <HumanLocationMap activeOrgan={organ} />
        </div>
      </section>

      {/* 5 & 6: DETAILED ANATOMY & MAIN PARTS */}
      <section id="organ-anatomy-parts" className="grid grid-cols-1 lg:grid-cols-12 gap-6 scroll-mt-24">
        <div className="lg:col-span-5 bv-glass rounded-3xl p-6 space-y-3">
          <h2 className="font-display text-xl font-bold text-[#16050D] dark:text-white">
            Detailed Macroscopic &amp; Microscopic Anatomy
          </h2>
          <p className="text-sm text-slate-600 dark:text-[#E6D5DF] leading-relaxed">
            {organ.detailedAnatomy}
          </p>
        </div>

        <div className="lg:col-span-7 bv-glass rounded-3xl p-6 space-y-4">
          <h2 className="font-display text-xl font-bold text-[#16050D] dark:text-white">
            Main Anatomical Parts &amp; Sub-Structures
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {organ.mainParts.map((part) => (
              <div
                key={part.name}
                className="rounded-2xl border border-[#E50936]/15 dark:border-[#FF1744]/25 bg-white/80 dark:bg-[#100615]/82 p-4 space-y-1.5"
              >
                <div className="flex items-start justify-between gap-2">
                  <h3 className="text-sm font-bold text-[#16050D] dark:text-white">{part.name}</h3>
                </div>
                {part.latinName && (
                  <p className="font-mono text-[11px] text-slate-500 dark:text-[#CCA9B8] italic">
                    {part.latinName}
                  </p>
                )}
                <p className="text-xs font-semibold" style={{ color: primary }}>
                  {part.role}
                </p>
                <p className="text-xs text-slate-600 dark:text-[#C8DAF8] leading-relaxed">
                  {part.details}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 8: STEP-BY-STEP HOW IT WORKS */}
      <section id="organ-steps" className="bv-glass rounded-3xl p-6 space-y-5 scroll-mt-24">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-xl font-bold text-[#07152F] dark:text-white flex items-center gap-2">
              <Activity className="w-5 h-5" style={{ color: primary }} />
              How the {organ.name} Works — Step by Step
            </h2>
            <p className="text-xs text-slate-500 dark:text-[#98B1DC] mt-1">
              Click any physiological phase to trace the mechanism sequentially
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3">
          {organ.howItWorksSteps.map((st, idx) => {
            const active = idx === activeStep;
            return (
              <button
                key={st.step}
                type="button"
                onClick={() => setActiveStep(idx)}
                className={`p-4 rounded-2xl border text-left transition-all ${
                  active
                    ? 'bg-[#16000D] text-white border-[#FF1744] shadow-[0_0_20px_rgba(255,23,68,0.45)]'
                    : 'bg-white/75 dark:bg-[#100615]/80 border-[#E50936]/15 dark:border-[#FF1744]/25 text-slate-700 dark:text-[#E6D5DF] hover:border-[#FF1744]'
                }`}
              >
                <div className="font-mono-tabular text-xs font-bold" style={{ color: active ? '#FF2D95' : primary }}>
                  STEP {String(st.step).padStart(2, '0')}
                </div>
                <div className="text-sm font-semibold mt-1">{st.title}</div>
                <p className={`text-xs mt-2 leading-relaxed ${active ? 'text-[#F8EFF4]' : 'text-slate-500 dark:text-[#CCA9B8]'}`}>
                  {st.detail}
                </p>
              </button>
            );
          })}
        </div>
      </section>

      {/* 9: CONNECTED ORGANS & BODY SYSTEMS */}
      <section className="bv-glass rounded-3xl p-6 space-y-4">
        <h2 className="font-display text-xl font-bold text-[#16050D] dark:text-white flex items-center gap-2">
          <Network className="w-5 h-5 text-[#FF1744]" />
          Connected Organs &amp; Physiological Integration
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {organ.connectedOrgans.map((conn) => (
            <Link
              key={conn.slug}
              to={`/organs/${conn.slug}`}
              className="group hm-card-interactive rounded-2xl border border-[#E50936]/15 dark:border-[#FF1744]/25 bg-white/80 dark:bg-[#100615]/82 p-4 hover:border-[#FF1744] flex flex-col justify-between"
            >
              <div>
                <h3 className="text-sm font-bold text-[#16050D] dark:text-white group-hover:text-[#FF2D95] transition-colors">
                  {conn.name}
                </h3>
                <p className="text-xs text-slate-600 dark:text-[#E6D5DF] mt-1.5 leading-relaxed">
                  {conn.relationship}
                </p>
              </div>
              <span className="text-xs font-semibold text-[#E50936] dark:text-[#FF2D95] mt-3 inline-flex items-center justify-between gap-2">
                <span>Explore {conn.name}</span>
                <span className="bv-arrow-circle">
                  <ArrowRight className="w-3.5 h-3.5" />
                </span>
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* 10, 11, 12, 13: CLINICAL PATHOLOGY (CLEARLY SEPARATED FROM GENERAL ANATOMY) */}
      <section id="organ-pathology" className="bv-glass rounded-3xl border-[#FF1744]/40 p-6 lg:p-8 space-y-6 scroll-mt-24">
        <div className="border-b border-[#E50936]/15 dark:border-[#FF1744]/25 pb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <span className="text-xs font-mono uppercase tracking-wider text-[#E50936] dark:text-[#FF1744] font-semibold">
              Clinical Pathology &amp; Diagnostics Section
            </span>
            <h2 className="font-display text-2xl font-bold text-[#16050D] dark:text-white mt-1">
              Common {organ.name} Diseases, Symptoms &amp; Medical Testing
            </h2>
          </div>
          <span className="text-xs text-slate-500 dark:text-[#CCA9B8]">
            Educational overview · Consult clinicians for personal care
          </span>
        </div>

        {/* Diseases & Symptoms */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="space-y-3">
            <h3 className="text-sm font-bold text-[#16050D] dark:text-white flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-[#FF1744]" />
              Common Conditions &amp; Mechanisms
            </h3>
            <div className="space-y-2.5">
              {organ.diseases.map((dis) => (
                <div
                  key={dis.name}
                  className="rounded-2xl border border-[#E50936]/15 dark:border-[#FF1744]/25 bg-white/80 dark:bg-[#100615]/82 p-4 space-y-1"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-bold text-[#16050D] dark:text-white">{dis.name}</span>
                    <span className="text-[11px] font-medium text-[#E50936] dark:text-[#FF2D95]">{dis.category}</span>
                  </div>
                  <p className="text-xs text-slate-600 dark:text-[#E6D5DF] leading-relaxed">
                    {dis.mechanism}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-3">
            <h3 className="text-sm font-bold text-[#16050D] dark:text-white flex items-center gap-2">
              <Stethoscope className="w-4 h-4 text-[#FF2D95]" />
              Symptoms Explained Simply
            </h3>
            <div className="space-y-2.5">
              {organ.symptomsExplained.map((sym) => (
                <div
                  key={sym.symptom}
                  className="rounded-2xl border border-[#E50936]/15 dark:border-[#FF1744]/25 bg-white/80 dark:bg-[#100615]/82 p-4 space-y-1"
                >
                  <p className="text-sm font-bold text-[#16050D] dark:text-white">{sym.symptom}</p>
                  <p className="text-xs text-slate-600 dark:text-[#E6D5DF] leading-relaxed">
                    {sym.physiologicalCause}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Diagnosis Methods & Medical Tests */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 pt-2">
          <div className="lg:col-span-5 rounded-2xl border border-[#E50936]/15 dark:border-[#FF1744]/25 bg-white/75 dark:bg-[#100615]/80 p-5 space-y-3">
            <h3 className="text-sm font-bold text-[#16050D] dark:text-white">
              How Clinicians Evaluate the {organ.name}
            </h3>
            <ul className="space-y-2 text-xs text-slate-700 dark:text-[#E6D5DF]">
              {organ.diagnosisMethods.map((dm) => (
                <li key={dm} className="flex items-start gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-[#FF1744] shrink-0 mt-0.5" />
                  <span>{dm}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-7 rounded-2xl border border-[#E50936]/15 dark:border-[#FF1744]/25 bg-white/75 dark:bg-[#100615]/80 p-5 space-y-3">
            <h3 className="text-sm font-bold text-[#16050D] dark:text-white flex items-center gap-2">
              <FlaskConical className="w-4 h-4 text-[#FF2D95]" />
              Common Medical &amp; Diagnostic Tests
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {organ.medicalTests.map((t) => (
                <div
                  key={t.test}
                  className="rounded-xl border border-[#E50936]/15 dark:border-[#FF1744]/25 bg-white dark:bg-[#16000D]/80 p-3 text-xs"
                >
                  <p className="font-bold text-[#16050D] dark:text-white">{t.test}</p>
                  <p className="text-slate-600 dark:text-[#E6D5DF] mt-1 leading-relaxed">{t.purpose}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 14 & 15: PREVENTION HABITS + INTERESTING FACTS */}
      <section id="organ-care-facts" className="grid grid-cols-1 lg:grid-cols-2 gap-6 scroll-mt-24">
        <div className="bv-glass rounded-3xl border-emerald-500/35 p-6 space-y-3">
          <h2 className="font-display text-xl font-bold text-[#16050D] dark:text-white flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-emerald-400" />
            Prevention &amp; Healthy Habits for {organ.name}
          </h2>
          <ul className="space-y-2.5 text-xs sm:text-sm text-slate-700 dark:text-[#F8EFF4]">
            {organ.preventionHabits.map((hab) => (
              <li key={hab} className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <span>{hab}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="bv-glass rounded-3xl p-6 space-y-3">
          <h2 className="font-display text-xl font-bold text-[#16050D] dark:text-white flex items-center gap-2">
            <Lightbulb className="w-5 h-5 text-[#FF2D95]" />
            Fascinating {organ.name} Facts
          </h2>
          <ul className="space-y-2.5 text-xs sm:text-sm text-slate-700 dark:text-[#F8EFF4]">
            {organ.interestingFacts.map((fact) => (
              <li key={fact} className="flex items-start gap-2.5">
                <Sparkles className="w-4 h-4 text-[#FF1744] shrink-0 mt-0.5" />
                <span>{fact}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* 16: MEDICAL TERMINOLOGY GLOSSARY */}
      <section className="bv-glass rounded-3xl p-6 space-y-4">
        <h2 className="font-display text-xl font-bold text-[#16050D] dark:text-white flex items-center gap-2">
          <BookOpen className="w-5 h-5 text-[#FF1744]" />
          {organ.name} Medical Terminology
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {organ.terminology.map((mt) => (
            <div
              key={mt.term}
              className="rounded-2xl border border-[#E50936]/15 dark:border-[#FF1744]/25 bg-white/80 dark:bg-[#100615]/82 p-4 space-y-1 text-xs"
            >
              <div className="flex items-baseline justify-between gap-2">
                <span className="font-bold text-sm text-[#16050D] dark:text-white">{mt.term}</span>
                {mt.pronunciation && (
                  <span className="font-mono text-[11px] text-slate-400">{mt.pronunciation}</span>
                )}
              </div>
              <p className="text-slate-600 dark:text-[#E6D5DF] leading-relaxed">{mt.definition}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 17: RELATED EDUCATIONAL VIDEOS */}
      {relatedVideos.length > 0 && (
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-xl font-bold text-[#16050D] dark:text-white">
              Related Educational Videos
            </h2>
            <Link to="/videos" className="text-xs font-semibold text-[#E50936] dark:text-[#FF2D95] hover:underline">
              Full Video Library →
            </Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {relatedVideos.map((vid) => (
              <div
                key={vid.id}
                className="bv-glass hm-card-interactive rounded-2xl p-5 flex items-start justify-between gap-4"
              >
                <div className="space-y-1.5">
                  <div className="text-[11px] font-mono-tabular text-[#E50936] dark:text-[#FF2D95]">
                    {vid.channel} · {vid.duration}
                  </div>
                  <h3 className="font-display text-base font-bold text-[#16050D] dark:text-white">
                    {vid.title}
                  </h3>
                  <p className="text-xs text-slate-600 dark:text-[#E6D5DF] leading-relaxed">
                    {vid.description}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveVideo(vid)}
                  className="bv-btn-primary min-h-[42px] px-4 py-2 rounded-full text-xs font-semibold flex items-center gap-1.5 shrink-0"
                >
                  <Play className="w-3.5 h-3.5 fill-current" />
                  <span>Watch</span>
                </button>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* 18: INTERACTIVE KNOWLEDGE-CHECK QUIZ */}
      <section id="organ-quiz" className="bv-glass rounded-3xl p-6 space-y-5 scroll-mt-24">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-xl font-bold text-[#16050D] dark:text-white">
              {organ.name} Knowledge Check
            </h2>
            <p className="text-xs text-slate-500 dark:text-[#CCA9B8]">
              Test your mastery from School to MBBS level
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 text-xs font-mono-tabular font-semibold">
            {quizSubmitted && (
              <span className="text-[#FF1744]">
                Your Score: {latestQuizScore}/{organ.quiz.length}
              </span>
            )}
            {savedScore && (
              <span className="text-emerald-400">
                Best Recorded: {savedScore.score}/{savedScore.total}
              </span>
            )}
          </div>
        </div>

        <div className="space-y-4">
          {organ.quiz.map((q, qIdx) => (
            <div
              key={q.id}
              className="rounded-2xl border border-[#E50936]/15 dark:border-[#FF1744]/25 bg-white/80 dark:bg-[#100615]/82 p-4 space-y-3"
            >
              <div className="flex items-center justify-between gap-2">
                <p className="text-sm font-semibold text-[#16050D] dark:text-white">
                  Q{qIdx + 1}. {q.question}
                </p>
                <span className="text-[11px] font-mono text-slate-400 shrink-0">{q.difficulty}</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {q.options.map((opt, oIdx) => {
                  const picked = selectedAnswers[q.id] === oIdx;
                  const isCorrect = oIdx === q.correctIndex;
                  let styleCls =
                    'border-[#E50936]/15 dark:border-[#FF1744]/25 bg-white dark:bg-[#16000D] text-slate-700 dark:text-[#F8EFF4] hover:border-[#FF1744]';
                  if (quizSubmitted) {
                    if (isCorrect) styleCls = 'border-emerald-500 bg-emerald-500/15 text-emerald-500 dark:text-emerald-300 font-semibold';
                    else if (picked) styleCls = 'border-rose-500 bg-rose-500/15 text-rose-500 dark:text-rose-300';
                  } else if (picked) {
                    styleCls = 'border-[#FF1744] bg-[#FF1744]/18 text-[#E50936] dark:text-[#FF8FA3] font-semibold';
                  }

                  return (
                    <button
                      key={opt}
                      type="button"
                      disabled={quizSubmitted}
                      onClick={() => setSelectedAnswers((prev) => ({ ...prev, [q.id]: oIdx }))}
                      className={`min-h-[44px] px-3.5 py-2.5 rounded-xl border text-left text-xs transition-colors ${styleCls}`}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>

              {quizSubmitted && (
                <p className="text-xs text-slate-600 dark:text-[#E6D5DF] bg-white dark:bg-[#030307] p-3 rounded-xl border border-[#E50936]/15 dark:border-[#FF1744]/25">
                  <strong>Explanation:</strong> {q.explanation}
                </p>
              )}
            </div>
          ))}
        </div>

        <div className="flex items-center gap-3">
          {!quizSubmitted ? (
            <button
              type="button"
              onClick={handleSubmitQuiz}
              className="bv-btn-primary min-h-[44px] px-6 py-2.5 rounded-full text-xs font-semibold"
            >
              Submit Answers
            </button>
          ) : (
            <button
              type="button"
              onClick={() => {
                setSelectedAnswers({});
                setQuizSubmitted(false);
              }}
              className="bv-btn-secondary min-h-[44px] px-5 py-2.5 rounded-full text-xs font-semibold"
            >
              Retake Quiz
            </button>
          )}
        </div>
      </section>

      {/* 19: RELATED SPECIALTIES & TRUSTED MEDICAL REFERENCES */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bv-glass rounded-3xl p-6 space-y-3">
          <h2 className="font-display text-lg font-bold text-[#16050D] dark:text-white">
            Related Medical Specialties
          </h2>
          <div className="flex flex-wrap gap-2">
            {organ.relatedSpecialties.map((sp) => (
              <Link
                key={sp.slug}
                to={`/specialties/${sp.slug}`}
                className="bv-btn-secondary min-h-[40px] px-4 py-2 rounded-full text-xs font-semibold inline-flex items-center"
              >
                {sp.name} →
              </Link>
            ))}
          </div>
        </div>

        <div className="bv-glass rounded-3xl p-6 space-y-3">
          <h2 className="font-display text-lg font-bold text-[#16050D] dark:text-white">
            Trusted Medical References
          </h2>
          <div className="space-y-2">
            {organ.references.map((ref) => (
              <a
                key={ref.url}
                href={ref.url}
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-[42px] flex items-center justify-between gap-2 p-3 rounded-xl border border-[#E50936]/15 dark:border-[#FF1744]/25 bg-white/75 dark:bg-[#100615]/80 hover:border-[#FF1744] transition-colors text-xs"
              >
                <span>
                  <strong className="text-[#16050D] dark:text-white">{ref.source}</strong> ·{' '}
                  <span className="text-slate-500 dark:text-[#CCA9B8]">{ref.title}</span>
                </span>
                <ExternalLink className="w-3.5 h-3.5 text-[#FF2D95] shrink-0" />
              </a>
            ))}
          </div>
        </div>
      </section>

      {/* Video Modal */}
      {activeVideo && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={activeVideo.title}
          onClick={() => setActiveVideo(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#030307]/88 backdrop-blur-sm p-4 hm-backdrop-in"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-3xl max-h-[90dvh] flex flex-col rounded-3xl bv-glass overflow-hidden shadow-2xl hm-modal-in"
          >
            <div className="px-4 py-3 border-b border-[#FF1744]/28 flex items-center justify-between gap-3 text-white shrink-0">
              <div className="min-w-0">
                <h3 className="font-display text-sm font-bold truncate">{activeVideo.title}</h3>
                <p className="text-xs text-[#CCA9B8] truncate">{activeVideo.channel}</p>
              </div>
              <button
                type="button"
                onClick={() => setActiveVideo(null)}
                aria-label="Close video player"
                className="w-10 h-10 flex items-center justify-center rounded-xl hover:bg-[#FF1744]/20 text-slate-300 transition-colors shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="aspect-video bg-black shrink-0">
              <iframe
                src={`https://www.youtube.com/embed/${encodeURIComponent(activeVideo.youtubeId)}?autoplay=1`}
                title={activeVideo.title}
                className="w-full h-full"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen"
                allowFullScreen
              />
            </div>
            <div className="px-4 py-3 bg-[#030307] flex flex-wrap items-center justify-between gap-2 text-xs text-[#CCA9B8] overflow-y-auto">
              <span>{activeVideo.description}</span>
              <a
                href={`https://www.youtube.com/watch?v=${encodeURIComponent(activeVideo.youtubeId)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#FF2D95] hover:underline whitespace-nowrap shrink-0"
              >
                Open on YouTube ↗
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

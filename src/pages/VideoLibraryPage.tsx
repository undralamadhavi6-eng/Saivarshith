import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ExternalLink, Play, Search, Video, X } from 'lucide-react';
import { extractYouTubeId, VIDEO_LIBRARY } from '../data/curriculumAndMedia';
import { useHumanMap } from '../context/HumanMapContext';
import { VideoEntry } from '../types/medical';

export const VideoLibraryPage: React.FC = () => {
  const { customContent } = useHumanMap();
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [activeVideo, setActiveVideo] = useState<VideoEntry | null>(null);

  useEffect(() => {
    if (!activeVideo) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActiveVideo(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [activeVideo]);

  const allVideos = useMemo(() => {
    const customVids: VideoEntry[] = customContent
      .filter((c) => c.contentType === 'video')
      .map((v) => ({
        id: v.slug,
        title: v.title,
        channel: typeof v.data?.channel === 'string' && v.data.channel ? v.data.channel : 'HUMAN MAP Curated',
        category: typeof v.data?.category === 'string' && v.data.category ? v.data.category : 'General Medicine',
        duration: typeof v.data?.duration === 'string' && v.data.duration ? v.data.duration : '6:00',
        youtubeId: extractYouTubeId(typeof v.data?.youtubeId === 'string' ? v.data.youtubeId : '') || '',
        description: typeof v.data?.description === 'string' ? v.data.description : '',
        relatedOrgans: Array.isArray(v.data?.relatedOrgans)
          ? v.data.relatedOrgans.filter((s: unknown): s is string => typeof s === 'string')
          : [],
      }))
      .filter((v) => Boolean(v.youtubeId));
    return [...customVids, ...VIDEO_LIBRARY];
  }, [customContent]);

  const categories = useMemo(
    () => ['All', ...Array.from(new Set(allVideos.map((v) => v.category)))],
    [allVideos],
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return allVideos.filter((v) => {
      const catOk = category === 'All' || v.category === category;
      const qOk =
        !q ||
        v.title.toLowerCase().includes(q) ||
        v.description.toLowerCase().includes(q) ||
        v.category.toLowerCase().includes(q);
      return catOk && qOk;
    });
  }, [allVideos, category, search]);

  return (
    <div className="px-4 sm:px-6 lg:px-8 py-8 max-w-7xl mx-auto space-y-8 hm-animate-in">
      <div className="space-y-2">
        <p className="text-xs font-mono uppercase tracking-wider text-[#FF1744] font-semibold">
          Curated Visual Physiology Cinema
        </p>
        <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold text-[#07152F] dark:text-white flex items-center gap-3">
          <span className="w-10 h-10 rounded-2xl bv-glass border border-[#FF1744]/35 inline-flex items-center justify-center shrink-0">
            <Video className="w-5 h-5 text-[#FF1744]" />
          </span>
          <span>
            MEDICAL <span className="bv-title-gradient">VIDEO LIBRARY</span>
          </span>
        </h1>
        <p className="text-sm text-slate-600 dark:text-rose-100/80 max-w-2xl">
          Watch curated anatomy and physiology lectures covering heart flow, neural action potentials, breathing mechanics, kidney nephrons, digestion, and human development.
        </p>
      </div>

      {/* Filter Bar */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[240px]">
          <Search className="w-4 h-4 text-[#FF1744] absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search medical videos..."
            className="w-full min-h-[44px] pl-11 pr-4 py-2.5 rounded-full bv-glass border border-[#FF1744]/30 text-sm text-[#07152F] dark:text-white placeholder:text-slate-400 dark:placeholder:text-rose-200/50 focus:outline-none focus:border-[#FF1744]"
          />
        </div>
        <div className="flex flex-wrap gap-1.5">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`min-h-[40px] px-4 py-1.5 rounded-full text-xs font-semibold transition-all ${
                category === cat
                  ? 'bv-btn-primary'
                  : 'bv-btn-secondary'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Video Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filtered.map((vid) => (
          <div
            key={vid.id}
            className="bv-glass hm-card-interactive rounded-[1.5rem] border border-[#FF1744]/25 hover:border-[#FF1744]/65 overflow-hidden flex flex-col justify-between"
          >
            <button
              type="button"
              onClick={() => setActiveVideo(vid)}
              aria-label={`Play ${vid.title}`}
              className="block w-full text-left relative aspect-video bg-[#080206] group cursor-pointer overflow-hidden"
            >
              <img
                src={`https://img.youtube.com/vi/${encodeURIComponent(vid.youtubeId)}/hqdefault.jpg`}
                alt={vid.title}
                referrerPolicy="no-referrer"
                loading="lazy"
                onError={(e) => {
                  e.currentTarget.style.display = 'none';
                }}
                className="w-full h-full object-cover opacity-85 group-hover:opacity-100 transition-opacity"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#080206]/90 via-transparent to-transparent flex items-center justify-center">
                <span className="bv-btn-primary w-13 h-13 rounded-full flex items-center justify-center group-hover:scale-110 transition-transform">
                  <Play className="w-5 h-5 fill-current ml-0.5" />
                </span>
              </div>
              <span className="absolute bottom-2.5 right-2.5 px-2.5 py-0.5 rounded-full bg-[#12030c]/90 border border-[#FF1744]/40 text-[#FFF0F5] font-mono-tabular text-[11px]">
                {vid.duration}
              </span>
            </button>

            <div className="p-5 space-y-3 flex-1 flex flex-col justify-between">
              <div className="space-y-1.5">
                <div className="text-[11px] font-mono text-[#E50936] dark:text-[#FF85A1] font-semibold">
                  {vid.category} · {vid.channel}
                </div>
                <h2 className="font-display text-base font-bold text-[#07152F] dark:text-white">
                  {vid.title}
                </h2>
                <p className="text-xs text-slate-600 dark:text-rose-100/80 leading-relaxed">
                  {vid.description}
                </p>
              </div>

              <div className="pt-3 border-t border-[#FF1744]/20 flex flex-wrap items-center justify-between gap-2 text-xs">
                <div className="flex flex-wrap gap-1.5">
                  {vid.relatedOrgans.map((slug) => (
                    <Link
                      key={slug}
                      to={`/organs/${slug}`}
                      className="px-2.5 py-0.5 rounded-full border border-[#FF1744]/25 bg-white/70 dark:bg-[#14040c]/80 text-slate-700 dark:text-rose-100/85 hover:text-[#FF1744] hover:border-[#FF1744]/60 capitalize transition-colors"
                    >
                      {slug}
                    </Link>
                  ))}
                </div>
                <a
                  href={`https://www.youtube.com/watch?v=${encodeURIComponent(vid.youtubeId)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#E50936] dark:text-[#FF85A1] hover:underline inline-flex items-center gap-1 font-medium"
                >
                  <span>YouTube</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Theater Modal */}
      {activeVideo && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={activeVideo.title}
          onClick={() => setActiveVideo(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#060105]/90 backdrop-blur-md p-4 hm-backdrop-in"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-4xl max-h-[90dvh] flex flex-col rounded-3xl bv-glass border border-[#FF1744]/45 overflow-hidden shadow-[0_0_55px_rgba(255,23,68,0.38)] hm-modal-in"
          >
            <div className="px-5 py-3.5 border-b border-[#FF1744]/25 flex items-center justify-between gap-3 shrink-0 bg-[#12030c]/95 text-white">
              <div className="min-w-0">
                <h3 className="font-display text-sm font-bold truncate">{activeVideo.title}</h3>
                <p className="text-xs text-rose-200/75 truncate">
                  {activeVideo.channel} · {activeVideo.category}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveVideo(null)}
                aria-label="Close video modal"
                className="w-9 h-9 flex items-center justify-center rounded-full bg-white/10 hover:bg-[#FF1744]/25 text-[#FFF0F5] transition-colors shrink-0"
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
            <div className="px-5 py-3.5 bg-[#12030c]/95 flex flex-wrap items-center justify-between gap-2 text-xs text-rose-100/85 overflow-y-auto">
              <span>{activeVideo.description}</span>
              <a
                href={`https://www.youtube.com/watch?v=${encodeURIComponent(activeVideo.youtubeId)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#FF85A1] hover:underline inline-flex items-center gap-1 shrink-0 font-semibold"
              >
                <span>Open directly on YouTube</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

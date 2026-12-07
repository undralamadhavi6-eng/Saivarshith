import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, LogIn, Plus, Shield, Trash2 } from 'lucide-react';
import { useHumanMap } from '../context/HumanMapContext';
import { ALL_ORGANS } from '../data/organs';

export const AdminPage: React.FC = () => {
  const {
    accountProfile,
    dbUser,
    idToken,
    authLoading,
    authError,
    signInWithGoogle,
    siteSettings,
    customContent,
    refreshPublicContent,
  } = useHumanMap();

  const [headline, setHeadline] = useState('DISCOVER THE HUMAN BODY');
  const [subtitle, setSubtitle] = useState(
    'Explore every organ. Understand every function. Discover the science of life.',
  );
  const [announcement, setAnnouncement] = useState('');
  const [dailyFact, setDailyFact] = useState('');

  const [contentType, setContentType] = useState<'article' | 'video' | 'organ_override'>('article');
  const [slug, setSlug] = useState('');
  const [title, setTitle] = useState('');
  const [summary, setSummary] = useState('');
  const [youtubeId, setYoutubeId] = useState('');
  const [category, setCategory] = useState('Cardiology');

  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (siteSettings?.homepage) {
      if (typeof siteSettings.homepage.headline === 'string' && siteSettings.homepage.headline) {
        setHeadline(siteSettings.homepage.headline);
      }
      if (typeof siteSettings.homepage.subtitle === 'string' && siteSettings.homepage.subtitle) {
        setSubtitle(siteSettings.homepage.subtitle);
      }
      if (typeof siteSettings.homepage.announcement === 'string') {
        setAnnouncement(siteSettings.homepage.announcement);
      }
    }
    if (typeof siteSettings?.dailyFact?.text === 'string' && siteSettings.dailyFact.text) {
      setDailyFact(siteSettings.dailyFact.text);
    }
  }, [siteSettings]);

  const saveSetting = async (key: string, value: Record<string, unknown>) => {
    if (!idToken) return;
    setSaving(true);
    setStatusMsg(null);
    try {
      const res = await fetch('/api/admin/settings', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${idToken}`,
        },
        body: JSON.stringify({ key, value }),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.error || 'Failed to save setting');
      }
      await refreshPublicContent();
      setStatusMsg(`Saved ${key} to Cloud SQL database.`);
    } catch (e: any) {
      setStatusMsg(e.message || 'Save failed');
    } finally {
      setSaving(false);
    }
  };

  const handleSaveContent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!idToken || !slug.trim() || !title.trim()) return;
    setSaving(true);
    setStatusMsg(null);
    try {
      const payloadData =
        contentType === 'video'
          ? { youtubeId: youtubeId.trim(), category, description: summary, relatedOrgans: [] }
          : contentType === 'organ_override'
            ? { tagline: title.trim(), introduction: summary }
            : { category, summary };

      const res = await fetch('/api/admin/content', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${idToken}`,
        },
        body: JSON.stringify({
          contentType,
          slug: slug.trim(),
          title: title.trim(),
          data: payloadData,
        }),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.error || 'Failed to publish content');
      }
      await refreshPublicContent();
      setSlug('');
      setTitle('');
      setSummary('');
      setYoutubeId('');
      setStatusMsg('Published dynamic content to Cloud SQL.');
    } catch (err: any) {
      setStatusMsg(err.message || 'Publish failed');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteContent = async (targetSlug: string) => {
    if (!idToken) return;
    setSaving(true);
    setStatusMsg(null);
    try {
      const res = await fetch(`/api/admin/content/${encodeURIComponent(targetSlug)}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${idToken}` },
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.error || 'Failed to delete content entry');
      }
      await refreshPublicContent();
      setStatusMsg(`Deleted ${targetSlug}.`);
    } catch (err: any) {
      setStatusMsg(err.message || 'Delete failed');
    } finally {
      setSaving(false);
    }
  };

  if (authLoading) {
    return (
      <div className="px-4 py-16 text-center text-sm text-slate-400">
        Checking session permissions...
      </div>
    );
  }

  if (!accountProfile) {
    return (
      <div className="px-4 py-16 max-w-md mx-auto text-center space-y-4 hm-animate-in">
        <div className="bv-glass rounded-[1.75rem] border border-[#FF1744]/30 p-8 space-y-4">
          <Shield className="w-10 h-10 text-[#FF1744] mx-auto" />
          <h1 className="font-display text-2xl font-bold text-[#07152F] dark:text-white">
            Admin Content Studio
          </h1>
          <p className="text-sm text-slate-600 dark:text-rose-100/80">
            Sign in with your authorized account to manage HUMAN MAP homepage banners, daily facts, organ overrides, and curated videos.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-2.5">
            <Link
              to="/login"
              state={{ from: '/admin' }}
              className="bv-btn-primary min-h-[44px] px-5 py-2.5 rounded-full text-xs font-semibold inline-flex items-center gap-2"
            >
              <LogIn className="w-4 h-4" />
              <span>Sign In</span>
            </Link>
            <button
              type="button"
              onClick={signInWithGoogle}
              className="bv-btn-secondary min-h-[44px] px-4 py-2.5 rounded-full text-xs font-semibold"
            >
              Sign in with Google
            </button>
          </div>
        </div>
        {authError && (
          <p className="text-xs text-amber-400">{authError}</p>
        )}
      </div>
    );
  }

  if (dbUser?.role !== 'admin') {
    return (
      <div className="px-4 py-16 max-w-lg mx-auto text-center space-y-3 hm-animate-in">
        <Shield className="w-10 h-10 text-amber-500 mx-auto" />
        <h1 className="font-display text-2xl font-bold text-slate-950 dark:text-white">
          Student Account Active
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-300">
          Signed in as <strong>{accountProfile.email}</strong> (role: <code>{dbUser?.role || 'student'}</code>). Only designated administrators can modify live platform content. Your study bookmarks, habits, and academy scores are synced automatically.
        </p>
      </div>
    );
  }

  return (
    <div className="px-4 sm:px-6 lg:px-8 py-8 max-w-6xl mx-auto space-y-8 hm-animate-in">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-mono uppercase tracking-wider text-[#FF1744] font-semibold">
            Live PostgreSQL CMS
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#07152F] dark:text-white">
            HUMAN MAP <span className="bv-title-gradient">Admin Studio</span>
          </h1>
          <p className="text-xs text-slate-500 dark:text-rose-200/75 mt-1">
            Signed in as Admin ({dbUser.email})
          </p>
        </div>
        {statusMsg && (
          <div className="px-4 py-2.5 rounded-full bg-emerald-500/15 border border-emerald-500/40 text-xs text-emerald-500 flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{statusMsg}</span>
          </div>
        )}
      </div>

      {/* Homepage & Daily Fact Editor */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bv-glass rounded-[1.5rem] p-6 space-y-4">
          <h2 className="font-display text-lg font-bold text-[#07152F] dark:text-white">
            Homepage Copy &amp; Announcement
          </h2>
          <div className="space-y-3 text-xs">
            <label className="block space-y-1.5">
              <span className="text-slate-500 dark:text-slate-400 font-medium">Main Headline</span>
              <input
                type="text"
                value={headline}
                onChange={(e) => setHeadline(e.target.value)}
                className="hm-input px-3.5 py-2.5"
              />
            </label>
            <label className="block space-y-1.5">
              <span className="text-slate-500 dark:text-slate-400 font-medium">Hero Subtitle</span>
              <textarea
                rows={2}
                value={subtitle}
                onChange={(e) => setSubtitle(e.target.value)}
                className="hm-input min-h-[76px] px-3.5 py-2.5"
              />
            </label>
            <label className="block space-y-1.5">
              <span className="text-slate-500 dark:text-slate-400 font-medium">Optional Top Announcement Banner</span>
              <input
                type="text"
                value={announcement}
                onChange={(e) => setAnnouncement(e.target.value)}
                placeholder="Leave blank to hide banner"
                className="hm-input px-3.5 py-2.5"
              />
            </label>
            <button
              type="button"
              disabled={saving}
              onClick={() => saveSetting('homepage', { headline, subtitle, announcement })}
              className="bv-btn-primary min-h-[44px] px-5 py-2.5 rounded-full font-semibold disabled:opacity-60"
            >
              Save Homepage Settings
            </button>
          </div>
        </div>

        <div className="bv-glass rounded-[1.5rem] border border-[#FF1744]/25 p-6 space-y-4">
          <h2 className="font-display text-lg font-bold text-[#07152F] dark:text-white">
            Daily Medical Science Fact Override
          </h2>
          <div className="space-y-3 text-xs">
            <label className="block space-y-1.5">
              <span className="text-slate-500 dark:text-rose-200/75 font-medium">Featured Fact Text</span>
              <textarea
                rows={4}
                value={dailyFact}
                onChange={(e) => setDailyFact(e.target.value)}
                placeholder="Enter a verified medical science fact to display on Home..."
                className="hm-input min-h-[116px] px-3.5 py-2.5"
              />
            </label>
            <button
              type="button"
              disabled={saving}
              onClick={() => saveSetting('dailyFact', { text: dailyFact })}
              className="bv-btn-primary min-h-[44px] px-5 py-2.5 rounded-full font-semibold disabled:opacity-60"
            >
              Update Daily Fact
            </button>
          </div>
        </div>
      </div>

      {/* Add Dynamic Content (Article / Video / Organ Override) */}
      <form
        onSubmit={handleSaveContent}
        className="bv-glass rounded-[1.5rem] border border-[#FF1744]/25 p-6 space-y-4"
      >
        <h2 className="font-display text-lg font-bold text-[#07152F] dark:text-white flex items-center gap-2">
          <Plus className="w-4 h-4 text-[#FF1744]" />
          Publish Dynamic Article, Video, or Organ Override
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
          <label className="block space-y-1.5">
            <span className="text-slate-500 dark:text-slate-400 font-medium">Content Type</span>
            <select
              value={contentType}
              onChange={(e) => setContentType(e.target.value as any)}
              className="hm-input px-3.5 py-2.5"
            >
              <option value="article">Research Discovery Article</option>
              <option value="video">Curated YouTube Video</option>
              <option value="organ_override">Organ Module Intro Override</option>
            </select>
          </label>

          {contentType === 'organ_override' ? (
            <label className="block space-y-1.5">
              <span className="text-slate-500 dark:text-slate-400 font-medium">Target Organ Slug</span>
              <select
                value={slug}
                onChange={(e) => setSlug(e.target.value)}
                className="hm-input px-3.5 py-2.5"
              >
                <option value="">Choose an organ...</option>
                {ALL_ORGANS.map((o) => (
                  <option key={o.slug} value={o.slug}>
                    {o.name} ({o.slug})
                  </option>
                ))}
              </select>
            </label>
          ) : (
            <label className="block space-y-1.5">
              <span className="text-slate-500 dark:text-slate-400 font-medium">Unique Slug</span>
              <input
                type="text"
                required
                value={slug}
                onChange={(e) => setSlug(e.target.value)}
                placeholder="e.g. cardiac-imaging-2026"
                className="hm-input px-3.5 py-2.5"
              />
            </label>
          )}

          <label className="block space-y-1.5">
            <span className="text-slate-500 dark:text-slate-400 font-medium">
              {contentType === 'organ_override' ? 'Custom Tagline' : 'Title'}
            </span>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Enter concise title or tagline"
              className="hm-input px-3.5 py-2.5"
            />
          </label>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
          {contentType === 'video' ? (
            <label className="block space-y-1.5">
              <span className="text-slate-500 dark:text-slate-400 font-medium">YouTube Video ID (e.g., 7XaftdE_h60)</span>
              <input
                type="text"
                value={youtubeId}
                onChange={(e) => setYoutubeId(e.target.value)}
                className="hm-input px-3.5 py-2.5"
              />
            </label>
          ) : (
            <label className="block space-y-1.5">
              <span className="text-slate-500 dark:text-slate-400 font-medium">Category</span>
              <input
                type="text"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="hm-input px-3.5 py-2.5"
              />
            </label>
          )}

          <label className="block space-y-1.5">
            <span className="text-slate-500 dark:text-slate-400 font-medium">Summary / Custom Introduction</span>
            <input
              type="text"
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              className="hm-input px-3.5 py-2.5"
            />
          </label>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="bv-btn-primary min-h-[44px] px-5 py-2.5 rounded-full text-xs font-semibold disabled:opacity-60"
        >
          Publish Content Item
        </button>
      </form>

      {/* Existing Custom Content Table */}
      {customContent.length > 0 && (
        <div className="bv-glass rounded-[1.5rem] p-6 space-y-3">
          <h2 className="font-display text-lg font-bold text-[#07152F] dark:text-white">
            Published Dynamic Entries (<span className="font-mono-tabular">{customContent.length}</span>)
          </h2>
          <div className="space-y-2 text-xs">
            {customContent.map((entry) => (
              <div
                key={entry.slug}
                className="flex items-center justify-between gap-3 p-3.5 rounded-xl border border-[#FF1744]/25 bg-white/70 dark:bg-[#14040c]/80"
              >
                <div className="min-w-0">
                  <span className="font-mono text-[11px] text-[#FF1744] uppercase mr-2">
                    {entry.contentType}
                  </span>
                  <strong className="text-[#07152F] dark:text-white">{entry.title}</strong>
                  <span className="text-slate-400 ml-2">({entry.slug})</span>
                </div>
                <button
                  type="button"
                  onClick={() => handleDeleteContent(entry.slug)}
                  className="w-10 h-10 flex items-center justify-center rounded-xl text-rose-500 hover:bg-rose-500/10 transition-colors shrink-0"
                  title="Delete entry"
                  aria-label={`Delete ${entry.title}`}
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

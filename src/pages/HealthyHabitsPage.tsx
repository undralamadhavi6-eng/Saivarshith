import React from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  ArrowRight,
  CheckCircle2,
  HeartHandshake,
  ShieldAlert,
  ShieldCheck,
} from 'lucide-react';
import { DAILY_HEALTHY_HABITS, ORGAN_HABIT_CARDS } from '../data/curriculumAndMedia';
import { useHumanMap } from '../context/HumanMapContext';
import healthyAtlasImg from '../assets/images/hero_human_anatomy_atlas_1796224175870.jpg';

export const HealthyHabitsPage: React.FC = () => {
  const { habitsChecked, toggleHabit, accentColor } = useHumanMap();

  const completedCount = DAILY_HEALTHY_HABITS.filter((h) => Boolean(habitsChecked[h.id])).length;
  const pct = Math.round((completedCount / DAILY_HEALTHY_HABITS.length) * 100);

  const scrollToChecklist = () => {
    const el = document.getElementById('daily-habits-checklist');
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className="px-4 sm:px-6 lg:px-8 py-8 max-w-7xl mx-auto space-y-12 hm-animate-in">
      {/* BioVerse "Stay Healthy" Hero + Habit Progress + Luminous Vitality Stage */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        <div className="lg:col-span-6 space-y-5">
          <div className="space-y-2">
            <p className="text-xs font-mono uppercase tracking-wider text-[#FF1744] font-semibold">
              Preventive Physiology &amp; Daily Wellness
            </p>
            <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold text-[#07152F] dark:text-white leading-tight">
              KEEP YOUR BODY <span className="bv-title-gradient">HEALTHY</span>
            </h1>
            <p className="text-sm text-slate-600 dark:text-rose-100/80 max-w-2xl leading-relaxed">
              Track the 12 core evidence-based daily habits that protect cardiovascular, neurological, pulmonary, renal, metabolic, and musculoskeletal health.
            </p>
          </div>

          <div className="bv-glass rounded-[1.5rem] border border-[#FF1744]/35 p-5 space-y-3">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-[#07152F] dark:text-white flex items-center gap-2">
                <HeartHandshake className="w-4 h-4 text-[#FF1744]" />
                Today&apos;s Habit Tracker
              </span>
              <span className="font-mono-tabular font-bold text-emerald-400">
                {completedCount} / {DAILY_HEALTHY_HABITS.length} ({pct}%)
              </span>
            </div>
            <div className="h-3 w-full rounded-full bg-slate-200 dark:bg-[#14040c] overflow-hidden border border-[#FF1744]/25">
              <div
                className="h-full rounded-full transition-all duration-300"
                style={{
                  width: `${pct}%`,
                  background: `linear-gradient(90deg, ${accentColor}, #FF2D95, #10B981)`,
                  boxShadow: '0 0 12px rgba(255, 23, 68, 0.5)',
                }}
              />
            </div>
            <p className="text-[11px] text-slate-500 dark:text-rose-200/70">
              Check off each habit below as you complete it—progress saves automatically to your profile.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={scrollToChecklist}
              className="bv-btn-primary min-h-[44px] px-6 py-2.5 rounded-full text-xs font-semibold inline-flex items-center gap-2"
            >
              <span>Track 12 Daily Habits</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>

            <Link
              to="/comparison"
              className="bv-btn-secondary min-h-[44px] px-5 py-2.5 rounded-full text-xs font-semibold inline-flex items-center gap-2"
            >
              <span>Healthy vs. Unhealthy Atlas</span>
            </Link>
          </div>
        </div>

        {/* Right Column: Illuminated Bio-Vitality Orbital Showcase */}
        <div className="lg:col-span-6 relative flex items-center justify-center">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 flex items-center justify-center"
          >
            <div
              className="w-72 h-72 sm:w-88 sm:h-88 rounded-full blur-3xl opacity-45"
              style={{
                background: 'radial-gradient(circle, rgba(255,23,68,0.52) 0%, rgba(255,45,149,0.38) 48%, rgba(22,139,255,0.2) 72%, transparent 82%)',
              }}
            />
            <div className="bv-orbit-spin absolute w-[300px] h-[300px] sm:w-[370px] sm:h-[370px] rounded-full border border-[#FF1744]/40 border-dashed" />
            <div className="bv-orbit-spin-reverse absolute w-[240px] h-[240px] sm:w-[300px] sm:h-[300px] rounded-full border border-[#FF2D95]/45" />
          </div>

          <div className="relative w-full max-w-md bv-glass rounded-[1.75rem] border border-[#FF1744]/35 p-2 shadow-[0_0_44px_rgba(255,23,68,0.28)]">
            <div className="relative h-72 sm:h-80 rounded-[1.35rem] overflow-hidden bg-[#080206]">
              <img
                src={healthyAtlasImg}
                alt="Healthy physiological human body anatomy showcase"
                className="w-full h-full object-cover opacity-90"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#080206] via-transparent to-transparent" />
              <div className="absolute bottom-3 left-3 right-3 bv-glass rounded-xl border border-[#FF1744]/30 px-4 py-2.5 flex items-center justify-between text-xs">
                <div className="flex items-center gap-2">
                  <Activity className="w-4 h-4 text-[#FF1744]" />
                  <span className="font-semibold text-[#07152F] dark:text-white">Daily Wellness Score</span>
                </div>
                <span className="font-mono-tabular font-bold text-emerald-400">{pct}% Complete</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 12 Interactive Habit Checklist */}
      <section id="daily-habits-checklist" className="space-y-4 scroll-mt-24">
        <h2 className="font-display text-2xl font-bold text-[#07152F] dark:text-white">
          12 Essential Daily Habits
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {DAILY_HEALTHY_HABITS.map((habit) => {
            const done = Boolean(habitsChecked[habit.id]);
            return (
              <button
                key={habit.id}
                type="button"
                onClick={() => toggleHabit(habit.id)}
                className={`text-left rounded-[1.35rem] p-5 hm-card-interactive flex flex-col justify-between gap-3 transition-all border ${
                  done
                    ? 'bv-glass border-emerald-500/70 bg-emerald-500/10 shadow-[0_0_24px_rgba(16,185,129,0.22)]'
                    : 'bv-glass border-[#FF1744]/25 hover:border-[#FF1744]/65'
                }`}
              >
                <div className="space-y-2 w-full">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-mono uppercase tracking-wider text-emerald-400 font-semibold">
                      {habit.category}
                    </span>
                    <CheckCircle2
                      className={`w-5 h-5 shrink-0 transition-colors ${
                        done ? 'text-emerald-400' : 'text-slate-300 dark:text-rose-200/35'
                      }`}
                    />
                  </div>
                  <h3 className="font-display text-base font-bold text-[#07152F] dark:text-white">
                    {habit.title}
                  </h3>
                  <p className="text-xs text-slate-600 dark:text-rose-100/80 leading-relaxed">
                    {habit.impact}
                  </p>
                </div>
                <div className="w-full pt-2.5 border-t border-[#FF1744]/20 text-[11px] text-slate-500 dark:text-rose-200/70">
                  <strong className="text-[#07152F] dark:text-white">Daily Target:</strong> {habit.dailyGoal}
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* 9 Organ-Specific Habit Cards */}
      <section className="space-y-4">
        <div>
          <h2 className="font-display text-2xl font-bold text-[#07152F] dark:text-white">
            Organ-Specific Preventive Guides
          </h2>
          <p className="text-sm text-slate-600 dark:text-rose-100/80 mt-1">
            Targeted lifestyle protection for 9 vital organ systems.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {ORGAN_HABIT_CARDS.map((card) => (
            <div
              key={card.organSlug}
              className="group bv-glass hm-card-interactive rounded-[1.5rem] p-6 space-y-4 flex flex-col justify-between border border-[#FF1744]/25 hover:border-[#FF1744]/65"
              style={{ borderColor: `${card.accent}60` }}
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-display text-xl font-bold text-[#07152F] dark:text-white">
                    {card.organName}
                  </h3>
                  <span
                    className="w-3.5 h-3.5 rounded-full"
                    style={{ backgroundColor: card.accent, boxShadow: `0 0 12px ${card.accent}` }}
                  />
                </div>
                <p className="text-xs font-mono font-medium" style={{ color: card.accent }}>
                  {card.keyMetric}
                </p>

                <div className="space-y-1.5">
                  <p className="text-xs font-semibold text-emerald-400 flex items-center gap-1.5">
                    <ShieldCheck className="w-3.5 h-3.5" /> Protective Habits
                  </p>
                  <ul className="space-y-1 text-xs text-slate-700 dark:text-[#FFF0F5]">
                    {card.topHabits.map((h) => (
                      <li key={h}>• {h}</li>
                    ))}
                  </ul>
                </div>

                <div className="space-y-1.5 pt-1">
                  <p className="text-xs font-semibold text-[#FF1744] flex items-center gap-1.5">
                    <ShieldAlert className="w-3.5 h-3.5" /> Minimize / Avoid
                  </p>
                  <ul className="space-y-1 text-xs text-slate-600 dark:text-rose-200/75">
                    {card.avoidList.map((a) => (
                      <li key={a}>• {a}</li>
                    ))}
                  </ul>
                </div>
              </div>

              <Link
                to={`/organs/${card.organSlug}`}
                className="min-h-[40px] pt-3 border-t border-[#FF1744]/20 flex items-center justify-between text-xs font-semibold"
                style={{ color: card.accent }}
              >
                <span>Open {card.organName.replace(' Health', '')} Anatomy Module</span>
                <span className="bv-arrow-circle" aria-hidden="true">
                  <ArrowRight className="w-3.5 h-3.5" />
                </span>
              </Link>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};

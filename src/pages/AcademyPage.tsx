import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Eye,
  GraduationCap,
  RotateCw,
  Sparkles,
} from 'lucide-react';
import { ACADEMY_SUBJECTS } from '../data/curriculumAndMedia';
import { useHumanMap } from '../context/HumanMapContext';
import brainGlowImg from '../assets/images/neurology_brain_anatomy_1796224178050.jpg';

type DifficultyFilter = 'All' | 'School' | 'Pre-Med' | 'MBBS';

export const AcademyPage: React.FC = () => {
  const { academyCompleted, toggleAcademyTopic, quizScores, recordQuizScore, openAiWithQuestion } =
    useHumanMap();

  const [selectedSlug, setSelectedSlug] = useState(ACADEMY_SUBJECTS[0].slug);
  const [difficulty, setDifficulty] = useState<DifficultyFilter>('All');
  const [revisionMode, setRevisionMode] = useState(false);
  const [flippedCards, setFlippedCards] = useState<Record<string, boolean>>({});
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [submitted, setSubmitted] = useState(false);

  const subject = useMemo(
    () => ACADEMY_SUBJECTS.find((s) => s.slug === selectedSlug) || ACADEMY_SUBJECTS[0],
    [selectedSlug],
  );

  const filteredFlashcards = useMemo(
    () =>
      difficulty === 'All'
        ? subject.flashcards
        : subject.flashcards.filter((f) => f.difficulty === difficulty),
    [subject, difficulty],
  );

  const filteredMcqs = useMemo(
    () =>
      difficulty === 'All'
        ? subject.mcqs
        : subject.mcqs.filter((m) => m.difficulty === difficulty),
    [subject, difficulty],
  );

  const completedSubjects = ACADEMY_SUBJECTS.filter((s) => Boolean(academyCompleted[s.slug])).length;
  const isDone = Boolean(academyCompleted[subject.slug]);
  const savedScore = quizScores[`academy-${subject.slug}`];
  const currentMcqs = filteredMcqs.length > 0 ? filteredMcqs : subject.mcqs;
  const latestScore = currentMcqs.reduce(
    (acc, q) => acc + (answers[q.id] === q.correctIndex ? 1 : 0),
    0,
  );

  const handleSelectSubject = (slug: string) => {
    setSelectedSlug(slug);
    setAnswers({});
    setSubmitted(false);
    setFlippedCards({});
  };

  const handleSelectDifficulty = (lvl: DifficultyFilter) => {
    setDifficulty(lvl);
    setAnswers({});
    setSubmitted(false);
  };

  const handleSubmitQuiz = () => {
    setSubmitted(true);
    recordQuizScore(`academy-${subject.slug}`, latestScore, currentMcqs.length);
  };

  const scrollToWorkspace = () => {
    const el = document.getElementById('academy-workspace');
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className="px-4 sm:px-6 lg:px-8 py-8 max-w-7xl mx-auto space-y-10 hm-animate-in">
      {/* BioVerse "Learn & Grow" Hero + Glowing Subject Bento Stage */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        {/* Left & Center: Title, Progress Pills & 10 Glowing Bento Subject Tiles */}
        <div className="lg:col-span-8 space-y-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="space-y-2">
              <p className="text-xs font-mono uppercase tracking-wider text-[#FF1744] font-semibold">
                Structured Curriculum · School to MBBS
              </p>
              <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold text-[#07152F] dark:text-white flex items-center gap-3">
                <span className="w-10 h-10 rounded-2xl bv-glass border border-[#FF1744]/35 inline-flex items-center justify-center shrink-0">
                  <GraduationCap className="w-5 h-5 text-[#FF1744]" />
                </span>
                <span>
                  MEDICAL <span className="bv-title-gradient">ACADEMY</span>
                </span>
              </h1>
              <p className="text-sm text-slate-600 dark:text-rose-100/80 max-w-2xl">
                Master 10 core biomedical sciences with structured chapter notes, high-yield definitions, interactive flashcards, revision mode, and scored MCQs.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2 text-xs">
              <div className="bv-glass border border-[#FF1744]/25 min-h-[38px] px-4 py-1.5 rounded-full inline-flex items-center gap-1.5 text-[#07152F] dark:text-[#FFF0F5]">
                <span>Progress:</span>
                <strong className="font-mono-tabular text-emerald-400">
                  {completedSubjects}/{ACADEMY_SUBJECTS.length} Subjects
                </strong>
              </div>
              <button
                type="button"
                onClick={() => setRevisionMode((r) => !r)}
                className={`min-h-[38px] px-4 py-1.5 rounded-full border font-semibold transition-all inline-flex items-center gap-1.5 ${
                  revisionMode
                    ? 'border-[#FF2D95] bg-[#FF2D95]/20 text-[#FF85A1] shadow-[0_0_16px_rgba(255,45,149,0.35)]'
                    : 'bv-btn-secondary'
                }`}
              >
                <Eye className="w-3.5 h-3.5" />
                <span>{revisionMode ? 'Revision Mode: Active' : 'Enable Revision Mode'}</span>
              </button>
            </div>
          </div>

          {/* 10 BioVerse Glowing Subject Bento Cards */}
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
            {ACADEMY_SUBJECTS.map((sub) => {
              const active = sub.slug === subject.slug;
              const done = Boolean(academyCompleted[sub.slug]);
              return (
                <button
                  key={sub.slug}
                  type="button"
                  onClick={() => handleSelectSubject(sub.slug)}
                  className={`group bv-glass hm-card-interactive min-h-[78px] p-3.5 rounded-2xl text-left flex flex-col justify-between gap-2 transition-all border ${
                    active ? 'ring-2 ring-[#FF1744]/65 border-[#FF1744]/75' : 'border-[#FF1744]/20 hover:border-[#FF1744]/55'
                  }`}
                  style={
                    active
                      ? {
                          boxShadow: `0 0 26px rgba(255, 23, 68, 0.35)`,
                        }
                      : undefined
                  }
                >
                  <div className="flex items-center justify-between w-full">
                    <span
                      className="w-7 h-7 rounded-xl inline-flex items-center justify-center border border-white/25"
                      style={{
                        background: `radial-gradient(circle at 30% 30%, ${sub.accent}, #E50936)`,
                        boxShadow: `0 0 14px rgba(255, 23, 68, 0.45)`,
                      }}
                    >
                      <BookOpen className="w-3.5 h-3.5 text-white" />
                    </span>
                    {done && <CheckCircle2 className="w-4 h-4 text-emerald-400" />}
                  </div>
                  <span className="text-xs font-bold text-[#07152F] dark:text-white leading-tight line-clamp-2 group-hover:text-[#FF85A1] transition-colors">
                    {sub.name}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right Illuminated Neural Spotlight + Start Learning CTA */}
        <div className="lg:col-span-4 flex flex-col items-center space-y-4">
          <div className="relative w-full max-w-[340px] aspect-square flex items-center justify-center">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 flex items-center justify-center"
            >
              <div
                className="w-64 h-64 rounded-full blur-3xl opacity-50"
                style={{
                  background: `radial-gradient(circle, #FF1744 0%, #FF2D95 50%, rgba(121, 0, 255, 0.28) 72%, transparent 82%)`,
                }}
              />
              <div className="bv-orbit-spin absolute w-[94%] h-[94%] rounded-full border border-[#FF1744]/40 border-dashed" />
              <div className="bv-orbit-spin-reverse absolute w-[78%] h-[78%] rounded-full border border-[#FF2D95]/45" />
            </div>

            <div className="relative w-[78%] h-[78%] rounded-full overflow-hidden bv-glass p-1.5 border border-[#FF1744]/45 shadow-[0_0_45px_rgba(255,23,68,0.4)]">
              <img
                src={brainGlowImg}
                alt="BioVerse neural science illumination"
                className="w-full h-full object-cover rounded-full"
              />
            </div>
          </div>

          <button
            type="button"
            onClick={scrollToWorkspace}
            className="bv-btn-primary min-h-[46px] px-7 py-2.5 rounded-full text-sm font-semibold inline-flex items-center gap-2"
          >
            <span>Start Learning</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </section>

      {/* Difficulty & Subject Completion Pill Bar */}
      <section className="bv-glass border border-[#FF1744]/25 flex flex-wrap items-center justify-between gap-3 rounded-2xl px-4 py-3 text-xs">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-slate-500 dark:text-rose-200/75 font-medium">Difficulty Level:</span>
          {(['All', 'School', 'Pre-Med', 'MBBS'] as DifficultyFilter[]).map((lvl) => (
            <button
              key={lvl}
              type="button"
              onClick={() => handleSelectDifficulty(lvl)}
              className={`min-h-[34px] px-3.5 py-1.5 rounded-full font-semibold transition-all ${
                difficulty === lvl
                  ? 'bv-btn-primary'
                  : 'bg-white/70 dark:bg-[#14040c]/80 border border-[#FF1744]/25 text-slate-600 dark:text-rose-100/80 hover:text-[#07152F] dark:hover:text-white'
              }`}
            >
              {lvl}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={() => toggleAcademyTopic(subject.slug)}
          className={`min-h-[38px] px-4 py-1.5 rounded-full font-semibold transition-all inline-flex items-center gap-1.5 ${
            isDone
              ? 'bg-emerald-500/20 text-emerald-600 dark:text-emerald-300 border border-emerald-500/50 shadow-[0_0_14px_rgba(16,185,129,0.25)]'
              : 'bv-btn-secondary'
          }`}
        >
          <CheckCircle2 className="w-3.5 h-3.5" />
          <span>{isDone ? 'Completed' : 'Mark Subject Complete'}</span>
        </button>
      </section>

      {/* Active Subject Workspace */}
      <section id="academy-workspace" className="space-y-6 scroll-mt-24">
        <div
          className="bv-glass rounded-[1.5rem] p-6 sm:p-7 space-y-5 border border-[#FF1744]/35"
        >
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#07152F] dark:text-white">
                {subject.name}
              </h2>
              <p className="text-sm text-slate-600 dark:text-rose-100/80 mt-1">{subject.summary}</p>
            </div>
            <button
              type="button"
              onClick={() =>
                openAiWithQuestion(
                  `Quiz me and explain high-yield ${subject.name} concepts at ${
                    difficulty === 'All' ? 'Pre-Med/MBBS' : difficulty
                  } level.`,
                )
              }
              className="bv-btn-primary min-h-[42px] px-5 py-2 rounded-full text-xs font-semibold inline-flex items-center gap-2"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>AI Tutor for {subject.name}</span>
            </button>
          </div>

          {/* Chapter Notes & Key Definitions (compact bullet mode in Revision Mode) */}
          {subject.chapters.map((ch) => (
            <div
              key={ch.id}
              className="rounded-2xl border border-[#FF1744]/25 bg-white/75 dark:bg-[#14040c]/80 p-5 space-y-4"
            >
              <h3 className="font-display text-base font-bold text-[#07152F] dark:text-white flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-[#FF1744]" />
                {ch.title}
              </h3>

              {!revisionMode && (
                <ul className="space-y-2 text-xs sm:text-sm text-slate-700 dark:text-[#FFF0F5]">
                  {ch.notes.map((n) => (
                    <li key={n} className="flex items-start gap-2.5">
                      <span
                        className="mt-1.5 w-1.5 h-1.5 rounded-full shrink-0"
                        style={{ backgroundColor: '#FF1744', boxShadow: '0 0 8px rgba(255, 23, 68, 0.8)' }}
                      />
                      <span>{n}</span>
                    </li>
                  ))}
                </ul>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
                {ch.keyDefinitions.map((def) => (
                  <div
                    key={def.term}
                    className="rounded-xl border border-[#FF1744]/20 bg-white dark:bg-[#1b0510]/85 p-3.5 text-xs"
                  >
                    <span className="font-bold text-[#07152F] dark:text-white">{def.term}: </span>
                    <span className="text-slate-600 dark:text-rose-100/80">{def.meaning}</span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* Interactive Flip Flashcards */}
        <div className="bv-glass rounded-[1.5rem] p-6 sm:p-7 space-y-4 border border-[#FF1744]/25">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="font-display text-lg font-bold text-[#07152F] dark:text-white">
              Active Recall Flashcards ({(filteredFlashcards.length > 0 ? filteredFlashcards : subject.flashcards).length})
            </h3>
            <span className="text-xs text-slate-500 dark:text-rose-200/70">Click card to flip answer</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {(filteredFlashcards.length > 0 ? filteredFlashcards : subject.flashcards).map((fc) => {
              const flipped = Boolean(flippedCards[fc.id]);
              return (
                <button
                  key={fc.id}
                  type="button"
                  onClick={() => setFlippedCards((prev) => ({ ...prev, [fc.id]: !prev[fc.id] }))}
                  className={`hm-card-interactive text-left rounded-2xl border p-5 min-h-[135px] flex flex-col justify-between transition-all ${
                    flipped
                      ? 'border-[#FF1744]/75 bg-rose-500/10 dark:bg-[#FF1744]/15 shadow-[0_0_24px_rgba(255,23,68,0.28)]'
                      : 'border-[#FF1744]/20 bg-white/75 dark:bg-[#14040c]/80 hover:border-[#FF1744]/55'
                  }`}
                >
                  <div className="flex items-center justify-between w-full text-[11px] font-mono text-slate-500 dark:text-rose-200/75">
                    <span>
                      {flipped ? 'ANSWER' : 'QUESTION'} · {fc.difficulty}
                    </span>
                    <RotateCw className="w-3.5 h-3.5 text-[#FF1744]" />
                  </div>
                  <p
                    className={`text-sm mt-2 ${
                      flipped
                        ? 'text-[#E50936] dark:text-[#FF85A1] font-semibold'
                        : 'font-semibold text-[#07152F] dark:text-white'
                    }`}
                  >
                    {flipped ? fc.back : fc.front}
                  </p>
                </button>
              );
            })}
          </div>
        </div>

        {/* Scored MCQ Practice Test */}
        <div className="bv-glass rounded-[1.5rem] p-6 sm:p-7 space-y-4 border border-[#FF1744]/25">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="font-display text-lg font-bold text-[#07152F] dark:text-white">
              {subject.name} MCQ Practice Check
            </h3>
            <div className="flex flex-wrap items-center gap-3 text-xs font-mono-tabular font-semibold">
              {submitted && (
                <span className="text-[#E50936] dark:text-[#FF85A1]">
                  Your Score: {latestScore}/{currentMcqs.length}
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
            {currentMcqs.map((q, idx) => (
              <div
                key={q.id}
                className="rounded-2xl border border-[#FF1744]/20 bg-white/75 dark:bg-[#14040c]/80 p-4 space-y-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <p className="text-sm font-semibold text-[#07152F] dark:text-white">
                    {idx + 1}. {q.question}
                  </p>
                  <span className="text-[11px] font-mono text-slate-500 dark:text-rose-200/70 shrink-0">
                    {q.difficulty}
                  </span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {q.options.map((opt, oIdx) => {
                    const picked = answers[q.id] === oIdx;
                    const correct = oIdx === q.correctIndex;
                    let cls =
                      'border-[#FF1744]/20 bg-white dark:bg-[#1c0511]/80 text-slate-700 dark:text-[#FFF0F5] hover:border-[#FF1744]/60';
                    if (submitted) {
                      if (correct) cls = 'border-emerald-500 bg-emerald-500/15 text-emerald-600 dark:text-emerald-300 font-semibold';
                      else if (picked) cls = 'border-rose-500 bg-rose-500/15 text-rose-600 dark:text-rose-300';
                    } else if (picked) {
                      cls = 'border-[#FF1744] bg-[#FF1744]/15 text-[#E50936] dark:text-[#FF85A1] font-semibold';
                    }

                    return (
                      <button
                        key={opt}
                        type="button"
                        disabled={submitted}
                        onClick={() => setAnswers((p) => ({ ...p, [q.id]: oIdx }))}
                        className={`min-h-[44px] px-4 py-2.5 rounded-xl border text-left text-xs transition-colors ${cls}`}
                      >
                        {opt}
                      </button>
                    );
                  })}
                </div>
                {submitted && (
                  <p className="text-xs text-slate-600 dark:text-rose-100/85 bg-white/90 dark:bg-[#1a0510]/90 p-3 rounded-xl border border-[#FF1744]/25">
                    <strong className="text-[#07152F] dark:text-white">Explanation:</strong> {q.explanation}
                  </p>
                )}
              </div>
            ))}
          </div>

          <div className="flex items-center gap-3">
            {!submitted ? (
              <button
                type="button"
                onClick={handleSubmitQuiz}
                className="bv-btn-primary min-h-[44px] px-6 py-2.5 rounded-full text-xs font-semibold"
              >
                Grade Practice Test
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setAnswers({});
                  setSubmitted(false);
                }}
                className="bv-btn-secondary min-h-[44px] px-5 py-2.5 rounded-full text-xs font-semibold"
              >
                Reset Practice Test
              </button>
            )}
          </div>
        </div>
      </section>
    </div>
  );
};

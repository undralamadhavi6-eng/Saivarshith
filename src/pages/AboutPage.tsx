import React from 'react';
import { BookCheck, ExternalLink, ShieldAlert } from 'lucide-react';

const TRUSTED_SOURCES = [
  {
    name: 'National Institutes of Health (NIH)',
    url: 'https://www.nih.gov',
    focus: 'Biomedical research, NHLBI, NINDS, NIDDK, NIAID, and HuBMAP organ atlases.',
  },
  {
    name: 'MedlinePlus (U.S. National Library of Medicine)',
    url: 'https://medlineplus.gov',
    focus: 'Accessible patient & student health encyclopedias and diagnostic test guides.',
  },
  {
    name: 'World Health Organization (WHO)',
    url: 'https://www.who.int',
    focus: 'Global preventive health, nutrition, communicable/noncommunicable standards.',
  },
  {
    name: 'Cleveland Clinic Health Library',
    url: 'https://my.clevelandclinic.org/health',
    focus: 'Clinical organ anatomy, specialty care overviews, and diagnostic explanations.',
  },
  {
    name: 'MSD Manuals (Merck Manual)',
    url: 'https://www.msdmanuals.com',
    focus: 'Comprehensive medical-student and clinical pathophysiology references.',
  },
  {
    name: 'NCBI Bookshelf (StatPearls / Anatomy & Physiology)',
    url: 'https://www.ncbi.nlm.nih.gov/books',
    focus: 'Peer-reviewed open biomedical textbooks and physiological mechanisms.',
  },
];

export const AboutPage: React.FC = () => {
  return (
    <div className="px-4 sm:px-6 lg:px-8 py-8 max-w-5xl mx-auto space-y-8 hm-animate-in">
      <div className="space-y-3">
        <p className="text-xs font-mono uppercase tracking-wider text-[#FF1744] font-semibold">
          Medical Education Standards &amp; Editorial Integrity
        </p>
        <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold text-[#07152F] dark:text-white">
          About <span className="bv-title-gradient">HUMAN MAP</span>
        </h1>
        <p className="text-sm sm:text-base text-slate-600 dark:text-rose-100/80 leading-relaxed">
          HUMAN MAP is built for school learners, pre-medical aspirants, MBBS/health-science students, and curious minds who want a unified, interactive 3D atlas combining clear foundational explanations with rigorous clinical physiology.
        </p>
      </div>

      <div className="bv-glass rounded-[1.5rem] border border-amber-500/40 bg-amber-500/10 p-6 flex items-start gap-3 text-xs sm:text-sm text-amber-800 dark:text-amber-200">
        <ShieldAlert className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
        <div className="space-y-1">
          <p className="font-bold">Educational Purpose Disclaimer</p>
          <p>
            All diagrams, 3D anatomical models, clinical notes, and HUMAN MAP AI responses are strictly for medical education and study. They do not constitute medical diagnosis, treatment advice, or a substitute for consultation with a qualified healthcare professional.
          </p>
        </div>
      </div>

      <section className="space-y-4">
        <h2 className="font-display text-2xl font-bold text-[#07152F] dark:text-white flex items-center gap-2.5">
          <span className="w-9 h-9 rounded-xl bv-glass border border-[#FF1744]/35 inline-flex items-center justify-center shrink-0">
            <BookCheck className="w-4 h-4 text-[#FF1744]" />
          </span>
          <span>Trusted Medical Reference Foundations</span>
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {TRUSTED_SOURCES.map((src) => (
            <a
              key={src.name}
              href={src.url}
              target="_blank"
              rel="noopener noreferrer"
              className="group bv-glass hm-card-interactive rounded-[1.35rem] border border-[#FF1744]/25 p-5 hover:border-[#FF1744]/70 flex flex-col justify-between gap-3"
            >
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-display text-base font-bold text-[#07152F] dark:text-white group-hover:text-[#FF85A1] transition-colors">
                  {src.name}
                </h3>
                <span className="bv-arrow-circle shrink-0" aria-hidden="true">
                  <ExternalLink className="w-3.5 h-3.5" />
                </span>
              </div>
              <p className="text-xs text-slate-600 dark:text-rose-100/80 leading-relaxed">{src.focus}</p>
            </a>
          ))}
        </div>
      </section>
    </div>
  );
};

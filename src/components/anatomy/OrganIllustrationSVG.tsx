import React, { useEffect, useState } from 'react';
import { OrganData } from '../../types/medical';
import { getContrastTextColor } from '../../lib/colorUtils';

interface OrganIllustrationSVGProps {
  organ: OrganData;
}

export const OrganIllustrationSVG: React.FC<OrganIllustrationSVGProps> = ({ organ }) => {
  const [selectedCallout, setSelectedCallout] = useState<number>(0);
  useEffect(() => {
    setSelectedCallout(0);
  }, [organ.slug]);
  const { primary, secondary } = organ.theme;
  const activePart = organ.mainParts[selectedCallout] || organ.mainParts[0];

  const renderDiagram = () => {
    switch (organ.modelType) {
      case 'heart':
        return (
          <svg viewBox="0 0 420 260" className="w-full h-full">
            <rect width="420" height="260" fill="#060913" rx="14" />
            {/* Pulmonary & Systemic Circulation Loop */}
            <path d="M120,70 C60,70 50,180 140,185" fill="none" stroke="#38BDF8" strokeWidth="3" strokeDasharray="6 4" />
            <path d="M295,65 C365,65 370,190 270,190" fill="none" stroke="#F43F5E" strokeWidth="3" strokeDasharray="6 4" />
            {/* Right & Left Chambers */}
            <rect x="135" y="65" width="68" height="58" rx="14" fill="#1E3A8A" stroke="#60A5FA" strokeWidth="2" />
            <rect x="135" y="130" width="68" height="72" rx="18" fill="#1D4ED8" stroke="#60A5FA" strokeWidth="2" />
            <rect x="217" y="65" width="68" height="58" rx="14" fill="#9F1239" stroke="#FB7185" strokeWidth="2" />
            <rect x="217" y="130" width="68" height="72" rx="18" fill="#E11D48" stroke="#FDA4AF" strokeWidth="2.5" />
            {/* Interventricular Septum */}
            <line x1="210" y1="65" x2="210" y2="205" stroke="#FDA4AF" strokeWidth="3" />
            {/* Conduction Node */}
            <circle cx="152" cy="82" r="7" fill="#FACC15" />
            <circle cx="204" cy="118" r="6" fill="#FACC15" />
            <path d="M152,82 Q180,95 204,118 L204,190" fill="none" stroke="#FACC15" strokeWidth="2" />
            <text x="169" y="98" textAnchor="middle" fill="#E2E8F0" fontSize="11" fontWeight="600">RA</text>
            <text x="169" y="170" textAnchor="middle" fill="#E2E8F0" fontSize="11" fontWeight="600">RV</text>
            <text x="251" y="98" textAnchor="middle" fill="#FFF" fontSize="11" fontWeight="600">LA</text>
            <text x="251" y="170" textAnchor="middle" fill="#FFF" fontSize="11" fontWeight="600">LV</text>
            <text x="82" y="132" textAnchor="middle" fill="#7DD3FC" fontSize="10">To Lungs (O₂ Uptake)</text>
            <text x="345" y="132" textAnchor="middle" fill="#FDA4AF" fontSize="10">To Body (Aorta)</text>
            <text x="210" y="238" textAnchor="middle" fill="#94A3B8" fontSize="10">SA Node → AV Node → Purkinje Electrical Conduction &amp; Dual Circuits</text>
          </svg>
        );
      case 'brain':
        return (
          <svg viewBox="0 0 420 260" className="w-full h-full">
            <rect width="420" height="260" fill="#060913" rx="14" />
            {/* Frontal, Parietal, Occipital, Temporal Lobes */}
            <path d="M105,130 C95,70 150,38 205,45 L205,120 L130,135 Z" fill="#F59E0B" fillOpacity="0.28" stroke="#F59E0B" strokeWidth="2" />
            <path d="M205,45 C265,42 310,65 322,108 L235,122 L205,120 Z" fill="#10B981" fillOpacity="0.28" stroke="#10B981" strokeWidth="2" />
            <path d="M322,108 C338,132 328,168 292,175 L252,150 L235,122 Z" fill="#EC4899" fillOpacity="0.28" stroke="#EC4899" strokeWidth="2" />
            <path d="M130,135 L235,122 L252,150 C235,172 155,175 130,135 Z" fill="#38BDF8" fillOpacity="0.28" stroke="#38BDF8" strokeWidth="2" />
            {/* Cerebellum & Brainstem */}
            <ellipse cx="272" cy="188" rx="34" ry="22" fill="#8B5CF6" fillOpacity="0.35" stroke="#A78BFA" strokeWidth="2" />
            <rect x="214" y="168" width="22" height="58" rx="8" fill="#6366F1" fillOpacity="0.45" stroke="#818CF8" strokeWidth="2" />
            {/* Synaptic Neural Connections */}
            <circle cx="156" cy="86" r="4" fill="#FDE047" />
            <circle cx="258" cy="84" r="4" fill="#FDE047" />
            <circle cx="195" cy="146" r="4" fill="#FDE047" />
            <line x1="156" y1="86" x2="258" y2="84" stroke="#FDE047" strokeWidth="1.4" strokeDasharray="4 3" />
            <line x1="156" y1="86" x2="195" y2="146" stroke="#FDE047" strokeWidth="1.4" strokeDasharray="4 3" />
            <text x="152" y="80" textAnchor="middle" fill="#FCD34D" fontSize="10" fontWeight="600">Frontal</text>
            <text x="262" y="76" textAnchor="middle" fill="#6EE7B7" fontSize="10" fontWeight="600">Parietal</text>
            <text x="302" y="144" textAnchor="middle" fill="#F9A8D4" fontSize="10" fontWeight="600">Occipital</text>
            <text x="190" y="152" textAnchor="middle" fill="#7DD3FC" fontSize="10" fontWeight="600">Temporal</text>
            <text x="272" y="192" textAnchor="middle" fill="#DDD6FE" fontSize="9.5">Cerebellum</text>
            <text x="174" y="212" textAnchor="middle" fill="#A5B4FC" fontSize="9.5">Brainstem</text>
          </svg>
        );
      case 'lungs':
        return (
          <svg viewBox="0 0 420 260" className="w-full h-full">
            <rect width="420" height="260" fill="#060913" rx="14" />
            <rect x="198" y="26" width="24" height="70" rx="6" fill="#0E7490" stroke="#22D3EE" strokeWidth="2" />
            <path d="M198,86 L150,122 M222,86 L270,122" stroke="#22D3EE" strokeWidth="6" strokeLinecap="round" />
            <path d="M192,68 C130,68 100,130 105,190 C108,205 182,202 188,185 Z" fill="#06B6D4" fillOpacity="0.22" stroke="#22D3EE" strokeWidth="2" />
            <path d="M228,68 C290,68 320,130 315,190 C312,205 238,202 232,185 Z" fill="#14B8A6" fillOpacity="0.22" stroke="#2DD4BF" strokeWidth="2" />
            {/* Zoomed Alveolus Gas Exchange Inset */}
            <circle cx="348" cy="82" r="34" fill="#083344" stroke="#06B6D4" strokeWidth="2" />
            <circle cx="348" cy="82" r="20" fill="#164E63" stroke="#67E8F9" strokeWidth="1.5" />
            <text x="348" y="80" textAnchor="middle" fill="#67E8F9" fontSize="9" fontWeight="600">O₂ → Blood</text>
            <text x="348" y="92" textAnchor="middle" fill="#FDA4AF" fontSize="8.5">CO₂ ↑ Out</text>
            <path d="M100,214 Q210,190 320,214" fill="none" stroke="#38BDF8" strokeWidth="3.5" />
            <text x="210" y="236" textAnchor="middle" fill="#94A3B8" fontSize="10">Diaphragm Descent Creates Negative Intrathoracic Pressure</text>
          </svg>
        );
      case 'kidneys':
        return (
          <svg viewBox="0 0 420 260" className="w-full h-full">
            <rect width="420" height="260" fill="#060913" rx="14" />
            {/* Kidney cross section + Nephron diagram */}
            <path d="M140,48 C82,48 75,188 140,188 C166,188 168,148 152,135 C140,124 142,108 152,98 C168,85 166,48 140,48 Z" fill="#065F46" fillOpacity="0.55" stroke="#10B981" strokeWidth="2.5" />
            <path d="M160,118 L195,118 L195,215" fill="none" stroke="#34D399" strokeWidth="5" strokeLinecap="round" />
            {/* Nephron Functional Loop */}
            <circle cx="268" cy="76" r="18" fill="#047857" stroke="#6EE7B7" strokeWidth="2" />
            <path d="M286,76 L325,76 L325,180 C325,196 355,196 355,180 L355,95 L380,95 L380,205" fill="none" stroke="#34D399" strokeWidth="3" />
            <text x="120" y="122" textAnchor="middle" fill="#D1FAE5" fontSize="10" fontWeight="600">Renal Cortex</text>
            <text x="268" y="50" textAnchor="middle" fill="#6EE7B7" fontSize="10" fontWeight="600">Glomerulus</text>
            <text x="340" y="214" textAnchor="middle" fill="#A7F3D0" fontSize="9.5">Loop of Henle</text>
            <text x="210" y="242" textAnchor="middle" fill="#94A3B8" fontSize="10">Filtration (~180 L/day) → Reabsorption → Collecting Duct</text>
          </svg>
        );
      default:
        return (
          <svg viewBox="0 0 420 260" className="w-full h-full">
            <defs>
              <radialGradient id={`grad-${organ.slug}`} cx="50%" cy="45%" r="55%">
                <stop offset="0%" stopColor={primary} stopOpacity="0.32" />
                <stop offset="100%" stopColor="#060913" stopOpacity="1" />
              </radialGradient>
            </defs>
            <rect width="420" height="260" fill={`url(#grad-${organ.slug})`} rx="14" />
            {/* Concentric schematic anatomical architecture */}
            <ellipse cx="210" cy="118" rx="110" ry="68" fill={primary} fillOpacity="0.14" stroke={primary} strokeWidth="2" />
            <ellipse cx="210" cy="118" rx="68" ry="40" fill={secondary} fillOpacity="0.18" stroke={secondary} strokeWidth="1.8" strokeDasharray="5 4" />
            <circle cx="210" cy="118" r="18" fill={primary} fillOpacity="0.45" stroke="#FFFFFF" strokeWidth="1.5" />
            {organ.mainParts.slice(0, 4).map((part, i) => {
              const positions = [
                [95, 58],
                [325, 58],
                [95, 182],
                [325, 182],
              ];
              const [x, y] = positions[i];
              const active = selectedCallout === i;
              return (
                <g key={part.name} className="cursor-pointer" onClick={() => setSelectedCallout(i)}>
                  <line x1="210" y1="118" x2={x} y2={y} stroke={active ? primary : '#475569'} strokeWidth={active ? 2 : 1} />
                  <circle cx={x} cy={y} r={active ? 9 : 6} fill={active ? primary : '#1E293B'} stroke={primary} strokeWidth="2" />
                  <text x={x} y={y < 120 ? y - 14 : y + 20} textAnchor="middle" fill="#E2E8F0" fontSize="9.5" fontWeight="600">
                    {part.name.length > 22 ? `${part.name.slice(0, 20)}…` : part.name}
                  </text>
                </g>
              );
            })}
            <text x="210" y="238" textAnchor="middle" fill="#94A3B8" fontSize="10">
              {organ.name} · {organ.system} Architecture
            </text>
          </svg>
        );
    }
  };

  return (
    <div className="hm-surface rounded-2xl p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white">
            Interactive Structural &amp; Physiological Diagram
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Select a component below to inspect its structural role
          </p>
        </div>
        <span className="text-xs font-medium" style={{ color: primary }}>
          {organ.specialty}
        </span>
      </div>

      <div className="aspect-[16/10] w-full rounded-xl overflow-hidden border border-slate-800 bg-[#060913]">
        {renderDiagram()}
      </div>

      {/* Interactive Part Selector Buttons */}
      <div className="flex flex-wrap gap-2">
        {organ.mainParts.map((part, idx) => (
          <button
            key={part.name}
            type="button"
            onClick={() => setSelectedCallout(idx)}
            className={`min-h-[38px] px-3 py-1.5 rounded-xl text-xs font-medium border transition-colors ${
              selectedCallout === idx
                ? 'font-semibold border-transparent'
                : 'border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-slate-400 dark:hover:border-slate-600'
            }`}
            style={
              selectedCallout === idx
                ? { backgroundColor: primary, color: getContrastTextColor(primary) }
                : undefined
            }
          >
            {part.name}
          </button>
        ))}
      </div>

      {activePart && (
        <div className="rounded-xl p-3.5 bg-slate-50 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800 text-xs space-y-1">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-semibold text-slate-900 dark:text-white">{activePart.name}</span>
            {activePart.latinName && (
              <span className="font-mono text-[11px] text-slate-500 dark:text-slate-400 italic">
                {activePart.latinName}
              </span>
            )}
          </div>
          <p className="font-medium" style={{ color: primary }}>
            Role: {activePart.role}
          </p>
          <p className="text-slate-600 dark:text-slate-300 leading-relaxed">{activePart.details}</p>
        </div>
      )}
    </div>
  );
};

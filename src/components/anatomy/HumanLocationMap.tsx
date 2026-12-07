import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ALL_ORGANS } from '../../data/organs';
import { OrganData } from '../../types/medical';

interface HumanLocationMapProps {
  activeOrgan: OrganData;
}

export const HumanLocationMap: React.FC<HumanLocationMapProps> = ({ activeOrgan }) => {
  const navigate = useNavigate();
  const [hoveredSlug, setHoveredSlug] = useState<string | null>(null);

  const hoveredOrgan = hoveredSlug ? ALL_ORGANS.find((o) => o.slug === hoveredSlug) : null;

  return (
    <div className="bv-glass rounded-2xl p-5 border border-[#FF1744]/25">
      <div className="flex items-center justify-between gap-2 mb-3">
        <div>
          <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-white">
            Anatomical Body Location
          </h3>
          <p className="text-xs text-slate-500 dark:text-rose-200/70">
            Click any illuminated marker to jump to that organ
          </p>
        </div>
        <span
          className="text-xs font-medium px-2.5 py-1 rounded-md bg-rose-50 dark:bg-[#19040d] border border-[#FF1744]/30 shrink-0"
          style={{ color: activeOrgan.theme.primary }}
        >
          {activeOrgan.location.view === 'back' ? 'Posterior View' : 'Anterior View'}
        </span>
      </div>

      <div className="relative mx-auto w-full max-w-[260px] aspect-[2/3] rounded-xl bg-[#050107] border border-[#FF1744]/30 overflow-hidden shadow-[inset_0_0_24px_rgba(255,23,68,0.16)]">
        {/* Anatomical Human Silhouette SVG */}
        <svg viewBox="0 0 200 320" className="w-full h-full">
          <defs>
            <radialGradient id="bodyGlow" cx="50%" cy="35%" r="55%">
              <stop offset="0%" stopColor={activeOrgan.theme.primary} stopOpacity="0.28" />
              <stop offset="100%" stopColor="#050107" stopOpacity="0" />
            </radialGradient>
          </defs>
          <rect width="200" height="320" fill="url(#bodyGlow)" />

          {/* Grid lines */}
          <g stroke="#3d0b1b" strokeWidth="0.6" strokeDasharray="3 3">
            <line x1="100" y1="8" x2="100" y2="312" />
            <line x1="20" y1="95" x2="180" y2="95" />
            <line x1="20" y1="150" x2="180" y2="150" />
          </g>

          {/* Clean proportional human figure */}
          <path
            d="M100,14 C112,14 120,24 120,36 C120,46 114,54 108,58 L112,68 L142,78 C149,81 153,88 155,98 L166,162 C167,168 162,172 157,170 L145,112 L138,108 L136,166 L140,218 L134,298 C134,304 126,305 124,298 L115,212 L100,206 L85,212 L76,298 C74,305 66,304 66,298 L60,218 L64,166 L62,108 L55,112 L43,170 C38,172 33,168 34,162 L45,98 C47,88 51,81 58,78 L88,68 L92,58 C86,54 80,46 80,36 C80,24 88,14 100,14 Z"
            fill="#14040c"
            stroke="#FF1744"
            strokeOpacity="0.45"
            strokeWidth="1.5"
          />

          {/* Interactive organ markers */}
          {ALL_ORGANS.map((o) => {
            const cx = (o.location.xPct / 100) * 200;
            const cy = (o.location.yPct / 100) * 320;
            const isActive = o.slug === activeOrgan.slug;
            const isHovered = o.slug === hoveredSlug;
            return (
              <g
                key={o.slug}
                className="cursor-pointer"
                onMouseEnter={() => setHoveredSlug(o.slug)}
                onMouseLeave={() => setHoveredSlug(null)}
                onClick={() => navigate(`/organs/${o.slug}`)}
              >
                {isActive && (
                  <circle
                    cx={cx}
                    cy={cy}
                    r="11"
                    fill={o.theme.primary}
                    fillOpacity="0.25"
                    stroke={o.theme.primary}
                    strokeWidth="1.2"
                  />
                )}
                <circle
                  cx={cx}
                  cy={cy}
                  r={isActive ? 5.2 : isHovered ? 4.8 : 3.2}
                  fill={o.theme.primary}
                  stroke="#050107"
                  strokeWidth="1"
                  opacity={isActive || isHovered ? 1 : 0.7}
                />
              </g>
            );
          })}
        </svg>

        {hoveredOrgan && (
          <div className="pointer-events-none absolute bottom-2 left-2 right-2 rounded-lg bg-[#14040c]/95 border border-[#FF1744]/40 px-2.5 py-1.5 text-center text-xs text-white">
            {hoveredOrgan.name} · <span className="text-rose-200/75">{hoveredOrgan.specialty}</span>
          </div>
        )}
      </div>

      <div className="mt-4 space-y-1.5 text-xs text-slate-600 dark:text-rose-100/80">
        <p>
          <span className="font-semibold text-slate-900 dark:text-white">Region:</span> {activeOrgan.location.region}
        </p>
        <p>
          <span className="font-semibold text-slate-900 dark:text-white">Cavity:</span> {activeOrgan.location.cavity}
        </p>
        <p>
          <span className="font-semibold text-slate-900 dark:text-white">Landmarks:</span> {activeOrgan.location.landmarks}
        </p>
      </div>
    </div>
  );
};

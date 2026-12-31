import React from 'react';
import { Language } from '../../types';
import { formatNumber } from '../../data/i18n';

interface MainClockProps {
  lang: Language;
  now: number;
  /** What the middle of the clock shows. The hands start outside it, so anything can go here. */
  children: React.ReactNode;
}

const DAY = 86400;
const polar = (deg: number, r: number) => {
  const a = ((deg - 90) * Math.PI) / 180;
  return { x: r * Math.cos(a), y: r * Math.sin(a) };
};

/** The large brass clock. Its hands show Dhaka time. */
export const MainClock: React.FC<MainClockProps> = ({ lang, now, children }) => {
  // Seconds since midnight in Dhaka keep the angles growing, so hands never spin backwards at 60
  const sec = Math.floor(now / 1000 + 6 * 3600) % DAY;

  return (
    <div className="relative w-full max-w-[460px] aspect-square mx-auto">
      <svg viewBox="-250 -250 500 500" className="w-full h-full" aria-hidden="true">
        <defs>
          <linearGradient id="mcBrass" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#F6E3AE" />
            <stop offset="0.3" stopColor="#B8892B" />
            <stop offset="0.55" stopColor="#EBD08A" />
            <stop offset="0.8" stopColor="#8A6218" />
            <stop offset="1" stopColor="#DDBB69" />
          </linearGradient>
          <radialGradient id="mcFace" cx="0.4" cy="0.3" r="0.85">
            <stop offset="0" stopColor="#14493D" />
            <stop offset="0.6" stopColor="#0B2F27" />
            <stop offset="1" stopColor="#061A16" />
          </radialGradient>
          <radialGradient id="mcCentre" cx="0.4" cy="0.25" r="0.9">
            <stop offset="0" stopColor="#FFFDF6" />
            <stop offset="1" stopColor="#EFE8D3" />
          </radialGradient>
          <filter id="mcShadow" x="-20%" y="-20%" width="140%" height="140%">
            <feDropShadow dx="0" dy="5" stdDeviation="6" floodColor="#000" floodOpacity="0.45" />
          </filter>
        </defs>

        <circle r="244" fill="url(#mcBrass)" filter="url(#mcShadow)" />
        <circle r="232" fill="#061A16" />
        <circle r="228" fill="url(#mcFace)" />
        {/* Kantha running stitch */}
        <circle r="219" fill="none" stroke="#E9CD85" strokeWidth="1.6" strokeDasharray="8 6" opacity="0.5" />

        {Array.from({ length: 60 }, (_, i) => (
          <line
            key={i}
            y1={-208}
            y2={i % 5 === 0 ? -192 : -202}
            transform={`rotate(${i * 6})`}
            stroke={i <= sec % 60 ? '#FF8A73' : '#E9CD85'}
            strokeOpacity={i <= sec % 60 ? 1 : 0.55}
            strokeWidth={i % 5 === 0 ? 3.5 : 1.6}
            strokeLinecap="round"
          />
        ))}

        {Array.from({ length: 12 }, (_, i) => {
          const p = polar((i + 1) * 30, 172);
          return (
            <text
              key={i}
              x={p.x}
              y={p.y}
              textAnchor="middle"
              dominantBaseline="central"
              fontSize="27"
              fontWeight="700"
              fill="#F8F5EC"
              className="font-serif"
            >
              {formatNumber(String(i + 1), lang)}
            </text>
          );
        })}

        <g filter="url(#mcShadow)">
          <g className="hand" style={{ transform: `rotate(${sec / 120}deg)` }}>
            <path d="M-9 -95 L-6 -141 L0 -151 L6 -141 L9 -95Z" fill="url(#mcBrass)" />
          </g>
          <g className="hand" style={{ transform: `rotate(${sec / 10}deg)` }}>
            <path d="M-5.5 -95 L-3.5 -186 L0 -196 L3.5 -186 L5.5 -95Z" fill="#F8F5EC" />
          </g>
          <g className="hand" style={{ transform: `rotate(${sec * 6}deg)` }}>
            <line y1="-100" y2="-206" stroke="#FF8A73" strokeWidth="2.6" strokeLinecap="round" />
            <circle cy="-180" r="5" fill="#FF8A73" />
          </g>
        </g>

        <circle r="112" fill="url(#mcBrass)" filter="url(#mcShadow)" />
        <circle r="106" fill="url(#mcCentre)" />
      </svg>
      {/* The circle inside the brass centre ring */}
      <div className="absolute inset-[30%] rounded-full flex flex-col items-center justify-center text-center p-[4%]">
        {children}
      </div>
    </div>
  );
};

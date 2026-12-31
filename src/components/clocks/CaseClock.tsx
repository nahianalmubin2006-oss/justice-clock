import React from 'react';
import { CaseItem, Language } from '../../types';
import { I18N, formatNumber } from '../../data/i18n';
import { getApproxMonths, getTimeParts } from '../../utils/time';
import { getCaseClock } from '../../utils/caseClock';

interface CaseClockProps {
  c: CaseItem;
  lang: Language;
  now: number;
}

const pad = (n: number) => String(n).padStart(2, '0');

/** A small dial for one case. It runs until a verdict, then stops. */
export const CaseClock: React.FC<CaseClockProps> = ({ c, lang, now }) => {
  const t = I18N[lang];
  if (!c.date) return null;

  const { at, stopped } = getCaseClock(c, now);
  const exact = c.prec === 'day';
  const parts = getTimeParts(c.date, at);
  const running = exact && !stopped;
  const { years, months } = getApproxMonths(c.date, at);

  const value = exact ? parts.d : years * 12 + months;
  const unit = exact ? t.u_d : lang === 'bn' ? 'মাস (প্রায়)' : 'months (approx.)';

  return (
    <div className="relative w-full max-w-[190px] aspect-square mx-auto" role="timer" aria-live="off">
      <svg viewBox="-100 -100 200 200" className="w-full h-full drop-shadow-lg" aria-hidden="true">
        <defs>
          <linearGradient id="ccBrass" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#F3DFA8" />
            <stop offset="0.4" stopColor="#B8892B" />
            <stop offset="0.65" stopColor="#F0CF87" />
            <stop offset="1" stopColor="#8A6218" />
          </linearGradient>
          <linearGradient id="ccSteel" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#E6E8E1" />
            <stop offset="0.5" stopColor="#8F9A92" />
            <stop offset="1" stopColor="#C9CFC6" />
          </linearGradient>
          <radialGradient id="ccFace" cx="0.4" cy="0.3" r="0.85">
            <stop offset="0" stopColor="#243F66" />
            <stop offset="1" stopColor="#0C182B" />
          </radialGradient>
        </defs>
        <circle r="98" fill={stopped ? 'url(#ccSteel)' : 'url(#ccBrass)'} />
        <circle r="91" fill="#080F1B" />
        <circle r="89" fill="url(#ccFace)" />
        {Array.from({ length: 60 }, (_, i) => {
          const lit = running && i <= parts.s;
          return (
            <line
              key={i}
              y1={-83}
              y2={i % 5 === 0 ? -73 : -78}
              transform={`rotate(${i * 6})`}
              stroke={lit ? '#FF8F83' : '#F0CF87'}
              strokeOpacity={lit ? 1 : 0.4}
              strokeWidth={i % 5 === 0 ? 2.6 : 1.4}
              strokeLinecap="round"
            />
          );
        })}
        {running && (
          <g transform={`rotate(${parts.s * 6})`}>
            <circle cy="-66" r="3.6" fill="#FF8F83" />
          </g>
        )}
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-paper leading-none">
        <span className="font-serif font-bold text-2xl sm:text-[2rem] tabular-nums">{formatNumber(value, lang)}</span>
        <span className="mt-1 sm:mt-1.5 text-[11px] font-semibold text-gold-light">{unit}</span>
        {running && (
          <span className="mt-1 sm:mt-2 text-xs font-semibold tabular-nums text-alert-bright" aria-hidden="true">
            {formatNumber(`${pad(parts.h)}:${pad(parts.m)}:${pad(parts.s)}`, lang)}
          </span>
        )}
      </div>
    </div>
  );
};

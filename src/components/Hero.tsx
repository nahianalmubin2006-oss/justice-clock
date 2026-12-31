import React, { useEffect, useMemo, useState } from 'react';
import { CaseItem, Language } from '../types';
import { I18N, formatNumber } from '../data/i18n';
import { MainClock } from './clocks/MainClock';
import { getTimeParts } from '../utils/time';
import { getCaseClock } from '../utils/caseClock';
import { ArrowRight, ArrowUpRight, Volume2, VolumeX } from 'lucide-react';
import { setClockSoundEnabled, playChronometerTick } from '../utils/audioTick';

interface HeroProps {
  lang: Language;
  now: number;
  cases?: CaseItem[];
  onOpenDetails?: (c: CaseItem) => void;
}

const pad = (n: number) => String(n).padStart(2, '0');

export const Hero: React.FC<HeroProps> = ({ lang, now, cases = [], onOpenDetails }) => {
  const t = I18N[lang];
  const bn = lang === 'bn';
  const [soundOn, setSoundOn] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  // The three longest waits that are still running can be put on the main clock
  const choices = useMemo(
    () =>
      cases
        .filter((c) => c.prec === 'day' && c.date && !getCaseClock(c, 0).stopped)
        .sort((a, b) => a.date!.localeCompare(b.date!))
        .slice(0, 3),
    [cases]
  );
  const active = choices.find((c) => c.id === selectedId) || null;
  const second = Math.floor(now / 1000);

  useEffect(() => {
    if (soundOn) playChronometerTick();
  }, [second, soundOn]);

  const toggleSound = () => {
    setSoundOn(!soundOn);
    setClockSoundEnabled(!soundOn);
  };

  const dhaka = (options: Intl.DateTimeFormatOptions) =>
    new Intl.DateTimeFormat(bn ? 'bn-BD' : 'en-GB', { timeZone: 'Asia/Dhaka', ...options }).format(new Date(now));

  // What the middle of the main clock shows until a permanent choice is made (planned for the admin panel)
  const defaultCentre = (
    <>
      <span className="text-xs sm:text-sm font-semibold text-brand">{bn ? 'ঢাকার সময়' : 'Dhaka time'}</span>
      <span className="mt-1 font-serif font-bold text-3xl sm:text-[2.6rem] leading-none text-ink-rich tabular-nums">
        {dhaka({ hour: '2-digit', minute: '2-digit', hourCycle: 'h12' }).replace(/\s?[ap]m$/i, '')}
      </span>
      <span className="mt-2 text-[11px] sm:text-sm leading-tight text-mute">
        {dhaka({ day: 'numeric', month: 'long', year: 'numeric' })}
      </span>
    </>
  );

  const caseCentre = (c: CaseItem) => {
    const p = getTimeParts(c.date!, now);
    return (
      <>
        <span className="font-serif font-bold text-3xl sm:text-5xl leading-none text-alert tabular-nums">
          {formatNumber(p.d, lang)}
        </span>
        <span className="mt-1 text-xs sm:text-sm font-semibold text-ink">
          {bn ? 'দিন ধরে অপেক্ষা' : 'days of waiting'}
        </span>
        <span className="mt-1.5 text-sm sm:text-base font-semibold text-mute tabular-nums">
          {formatNumber(`${pad(p.h)}:${pad(p.m)}:${pad(p.s)}`, lang)}
        </span>
      </>
    );
  };

  const chip = (on: boolean) =>
    `max-w-full truncate px-3.5 py-2 rounded-full border text-sm font-semibold transition-colors ${
      on ? 'bg-gold-light text-ink-rich border-gold-light' : 'border-paper/30 text-paper hover:border-gold-light'
    }`;

  return (
    <section
      id="home"
      className="relative text-paper bg-brand-deep"
      style={{ backgroundImage: 'radial-gradient(circle at 75% 45%, var(--color-night-glow) 0%, transparent 60%)' }}
    >
      <div className="max-w-6xl mx-auto px-4 pt-10 pb-12 md:pt-14 md:pb-16 grid lg:grid-cols-2 gap-10 lg:gap-12 items-center">
        <div className="min-w-0">
          <h1 className="font-serif font-bold text-4xl sm:text-5xl lg:text-6xl leading-[1.15] tracking-tight text-balance">
            {t.h1}
          </h1>
          <p className="mt-5 text-lg sm:text-xl font-serif text-gold-light leading-relaxed text-balance">{t.sub}</p>
          <p className="mt-4 max-w-xl text-base text-paper/85 leading-relaxed">{t.intro}</p>
          <div className="mt-7 flex flex-wrap gap-3">
            <a href="#clocks" className="group btn-light gap-2">
              {bn ? 'মামলার ঘড়ি দেখুন' : 'See the case clocks'}
              <ArrowRight size={16} className="transition-transform group-hover:translate-x-1" aria-hidden="true" />
            </a>
            <a href="#numbers" className="btn-outline-light">
              {bn ? 'সংখ্যাগুলো দেখুন' : 'See the numbers'}
            </a>
          </div>
        </div>

        <div className="min-w-0">
          <MainClock lang={lang} now={now}>
            {active ? caseCentre(active) : defaultCentre}
          </MainClock>

          <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
            {choices.length > 0 && (
              <>
                <button type="button" aria-pressed={!active} className={chip(!active)} onClick={() => setSelectedId(null)}>
                  {bn ? 'মূল ঘড়ি' : 'Main clock'}
                </button>
                {choices.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    aria-pressed={active?.id === c.id}
                    className={chip(active?.id === c.id)}
                    onClick={() => setSelectedId(c.id)}
                  >
                    {t.d_dist[c.district]}, {formatNumber(c.date!.slice(0, 4), lang)}
                  </button>
                ))}
              </>
            )}
            <button
              type="button"
              onClick={toggleSound}
              aria-pressed={soundOn}
              aria-label={bn ? 'ঘড়ির টিকটিক শব্দ' : 'Clock ticking sound'}
              className={`${chip(soundOn)} !px-2.5`}
            >
              {soundOn ? <Volume2 size={18} /> : <VolumeX size={18} />}
            </button>
          </div>

          {active && (
            <p className="mt-3 text-center text-sm text-paper/85">
              {(bn ? active.titleBn : active.titleEn) || t.case_t(active.n)}{' '}
              {onOpenDetails && (
                <button
                  type="button"
                  onClick={() => onOpenDetails(active)}
                  className="inline-flex items-center gap-0.5 font-semibold text-gold-light hover:underline"
                >
                  {bn ? 'বিস্তারিত' : 'Details'}
                  <ArrowUpRight size={14} aria-hidden="true" />
                </button>
              )}
            </p>
          )}
        </div>
      </div>
      <div className="stitch" aria-hidden="true" />
    </section>
  );
};

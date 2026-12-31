import React, { useState } from 'react';
import { Language } from '../types';
import { formatNumber } from '../data/i18n';
import { LEGAL_TRIAL_DAYS, LEGAL_TRIAL_SOURCE, Source, TRIBUNAL_STUDY } from '../data/rapeStats';

const Dial: React.FC<{ share: number; colour: string; value: string; unit: string }> = ({ share, colour, value, unit }) => (
  <div className="relative w-full max-w-[200px] aspect-square">
    <svg viewBox="-100 -100 200 200" className="w-full h-full" aria-hidden="true">
      <circle r="84" fill="none" stroke="#F8F5EC" strokeOpacity="0.12" strokeWidth="12" />
      <circle
        r="84"
        fill="none"
        stroke={colour}
        strokeWidth="12"
        pathLength={100}
        strokeDasharray={`${share * 100} 100`}
        transform="rotate(-90)"
      />
    </svg>
    <div className="absolute inset-0 flex flex-col items-center justify-center leading-none">
      <span className="font-serif font-bold text-4xl sm:text-5xl tabular-nums">{value}</span>
      <span className="mt-2 text-sm text-paper/80">{unit}</span>
    </div>
  </div>
);

export const LawVsReality: React.FC<{ lang: Language }> = ({ lang }) => {
  const bn = lang === 'bn';
  const n = (x: number) => formatNumber(x, lang);
  const st = TRIBUNAL_STUDY;

  const outcomes: { key: string; label: string; count: number }[] = [
    { key: 'convicted', label: bn ? 'সাজা হয়েছে' : 'ended in conviction', count: st.convicted },
    { key: 'acquitted', label: bn ? 'আসামি খালাস' : 'ended in acquittal', count: st.acquitted },
    { key: 'settled', label: bn ? 'আপস' : 'were settled', count: st.settled },
    { key: 'other', label: bn ? 'অন্যভাবে শেষ' : 'ended another way', count: st.other },
  ];
  const [active, setActive] = useState('convicted');
  const dots = outcomes.flatMap((o) => Array.from({ length: o.count }, () => o.key));

  const link = (source: Source) => (
    <a
      href={source.url}
      target="_blank"
      rel="noopener noreferrer"
      className="font-semibold text-gold-light underline-offset-2 hover:underline"
    >
      {source.publisher}
    </a>
  );

  return (
    <section id="law" className="bg-ink-rich text-paper" aria-labelledby="lawT">
      <div className="max-w-6xl mx-auto px-4 py-14 md:py-20">
        <h2 id="lawT" className="font-serif font-bold text-3xl sm:text-4xl">
          {bn ? 'আইনের ঘড়ি আর বাস্তবের ঘড়ি' : 'The clock in law, the clock in life'}
        </h2>

        <div className="mt-9 grid lg:grid-cols-2 gap-12 lg:gap-16">
          <div>
            <div className="grid grid-cols-2 gap-5 sm:gap-8">
              <div className="flex flex-col items-center text-center">
                <Dial
                  share={LEGAL_TRIAL_DAYS / st.averageDays}
                  colour="#E9CD85"
                  value={n(LEGAL_TRIAL_DAYS)}
                  unit={bn ? 'দিন' : 'days'}
                />
                <p className="mt-4 text-sm sm:text-base">
                  {bn ? 'ধর্ষণ মামলার বিচার শেষ করতে আইনে দেওয়া সময়' : 'The time the law allows for a rape trial'}
                </p>
              </div>
              <div className="flex flex-col items-center text-center">
                <Dial share={1} colour="#FF8A73" value={n(st.averageDays)} unit={bn ? 'দিন' : 'days'} />
                <p className="mt-4 text-sm sm:text-base">
                  {bn
                    ? 'নারী ও শিশু নির্যাতনের একটি মামলা শেষ হতে গড়ে যত দিন লেগেছে'
                    : 'The average time a violence against women and children case has taken'}
                </p>
              </div>
            </div>
            <p className="mt-6 text-sm text-paper/75 leading-relaxed">
              {bn
                ? `গড়ে ${n(st.hearings)} বার শুনানির তারিখ পড়েছে। ৯০ দিনের সীমা ২০২৬ সালের সংশোধনীতে আসে; গড় হিসাবটি তার আগে শেষ হওয়া মামলার, আর তাতে শুধু ধর্ষণ নয়, এই আইনের অন্য মামলাও আছে।`
                : `Cases were listed for hearing ${n(st.hearings)} times on average. The 90-day limit came with a 2026 amendment; the average is from cases that ended before it, and covers every offence under this law, not only rape.`}{' '}
              {bn ? 'সূত্র' : 'Sources'}: {link(LEGAL_TRIAL_SOURCE)}, {link(st.daysSource)}
            </p>
          </div>

          <div>
            <h3 className="font-serif font-bold text-xl sm:text-2xl">
              {bn ? 'প্রতি ১০০টি মামলার শেষে কী হয়েছে' : 'How every 100 cases ended'}
            </h3>
            <div className="mt-5 grid sm:grid-cols-[auto_1fr] gap-6 items-center">
              <div className="grid grid-cols-10 gap-1.5 w-fit" aria-hidden="true">
                {dots.map((key, i) => (
                  <span
                    key={i}
                    onMouseEnter={() => setActive(key)}
                    className={`h-4 w-4 sm:h-5 sm:w-5 rounded-full transition-colors duration-200 ${
                      key === active ? 'bg-gold-light' : 'bg-paper/15'
                    }`}
                  />
                ))}
              </div>
              <div className="flex flex-col gap-1.5">
                {outcomes.map((o) => (
                  <button
                    key={o.key}
                    type="button"
                    aria-pressed={active === o.key}
                    onMouseEnter={() => setActive(o.key)}
                    onFocus={() => setActive(o.key)}
                    onClick={() => setActive(o.key)}
                    className={`flex items-baseline gap-3 rounded-lg px-3 py-2 text-left transition-colors ${
                      active === o.key ? 'bg-paper/10' : ''
                    }`}
                  >
                    <span className="w-10 text-right font-serif font-bold text-2xl tabular-nums">{n(o.count)}</span>
                    <span className="text-sm sm:text-base">{o.label}</span>
                  </button>
                ))}
              </div>
            </div>
            <p className="mt-6 text-sm text-paper/75 leading-relaxed">
              {bn
                ? `২০২৫ সালের জানুয়ারি থেকে জুনে শেষ হওয়া ${n(st.cases)}টি মামলা নিয়ে সুপ্রিম কোর্ট ও ব্র্যাকের গবেষণা।`
                : `From a Supreme Court and BRAC study of ${n(st.cases)} cases that ended between January and June 2025.`}{' '}
              {bn ? 'সূত্র' : 'Source'}: {link(st.source)}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};

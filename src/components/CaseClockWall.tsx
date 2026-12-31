import React, { useMemo, useState } from 'react';
import { CaseItem, Language } from '../types';
import { I18N, formatNumber } from '../data/i18n';
import { isDemoCase } from '../utils/caseLabels';
import { getCaseClock } from '../utils/caseClock';
import { CaseClock } from './clocks/CaseClock';
import { Hourglass, MapPin } from 'lucide-react';

interface CaseClockWallProps {
  lang: Language;
  now: number;
  cases: CaseItem[];
  onOpenDetails: (c: CaseItem) => void;
}

type Filter = 'all' | 'running' | 'stopped';
const PAGE_SIZE = 8;

export const CaseClockWall: React.FC<CaseClockWallProps> = ({ lang, now, cases, onOpenDetails }) => {
  const t = I18N[lang];
  const bn = lang === 'bn';
  const [filter, setFilter] = useState<Filter>('all');
  const [visible, setVisible] = useState(PAGE_SIZE);

  // Clocks still running come first, and the longest wait leads
  const clocks = useMemo(
    () =>
      cases
        .filter((c) => c.date && c.prec !== 'unknown')
        .map((c) => ({ c, stopped: getCaseClock(c, 0).stopped }))
        .sort((a, b) => Number(a.stopped) - Number(b.stopped) || a.c.date!.localeCompare(b.c.date!)),
    [cases]
  );
  const running = clocks.filter((x) => !x.stopped).length;
  const shown = clocks.filter((x) => filter === 'all' || x.stopped === (filter === 'stopped'));

  const tabs: [Filter, string, number][] = [
    ['all', bn ? 'সব ঘড়ি' : 'All clocks', clocks.length],
    ['running', bn ? 'এখনো চলছে' : 'Still running', running],
    ['stopped', bn ? 'রায়ে থেমেছে' : 'Stopped at a verdict', clocks.length - running],
  ];

  return (
    <section id="clocks" className="bg-paper" aria-labelledby="clocksT">
      <div className="max-w-6xl mx-auto px-4 py-14 md:py-20">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5">
          <div className="max-w-2xl">
            <h2 id="clocksT" className="font-serif font-bold text-3xl sm:text-4xl text-ink-rich">
              {bn ? 'প্রতিটি মামলার নিজের ঘড়ি' : 'Every case has its own clock'}
            </h2>
            <p className="mt-2 text-sm sm:text-base text-mute leading-relaxed">
              {bn
                ? 'ঘটনার দিন থেকে ঘড়ি চলে। বিচারিক আদালতের রায় হলে থামে। পরে আপিলে রায় বদলাতে পারে।'
                : 'A clock starts on the day of the incident and stops at the trial court verdict. An appeal may still change that verdict.'}
            </p>
          </div>
          {clocks.length > 0 && (
            <div className="flex flex-wrap gap-2" role="group" aria-label={bn ? 'ঘড়ি বাছাই' : 'Filter clocks'}>
              {tabs.map(([key, label, count]) => (
                <button
                  key={key}
                  type="button"
                  aria-pressed={filter === key}
                  onClick={() => {
                    setFilter(key);
                    setVisible(PAGE_SIZE);
                  }}
                  className={`px-3.5 py-2 rounded-full border text-sm font-semibold transition-colors ${
                    filter === key
                      ? 'bg-brand text-white border-brand'
                      : 'bg-white text-ink border-line-strong hover:border-brand hover:text-brand'
                  }`}
                >
                  {label} ({formatNumber(count, lang)})
                </button>
              ))}
            </div>
          )}
        </div>

        {shown.length === 0 ? (
          <div className="mt-8 rounded-2xl border border-dashed border-line-strong bg-white p-8 sm:p-10 text-center">
            <Hourglass size={28} className="mx-auto text-gold" aria-hidden="true" />
            <p className="mt-3 font-serif font-bold text-xl text-ink-rich">
              {clocks.length === 0
                ? bn
                  ? 'তারিখসহ কোনো মামলা এখনো প্রকাশিত হয়নি'
                  : 'No case with a known date has been published yet'
                : bn
                  ? 'এই তালিকায় কোনো ঘড়ি নেই'
                  : 'No clocks in this list'}
            </p>
            {clocks.length === 0 && (
              <p className="mt-2 text-sm text-mute max-w-md mx-auto">
                {bn
                  ? 'সূত্র যাচাই করে মামলা প্রকাশ করা হলে তার ঘড়ি এখানে চলতে শুরু করবে।'
                  : 'Once a case is checked against its sources and published, its clock will start here.'}
              </p>
            )}
          </div>
        ) : (
          <div className="mt-8 grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
            {shown.slice(0, visible).map(({ c, stopped }) => (
              <button
                key={c.id}
                type="button"
                onClick={() => onOpenDetails(c)}
                className="group flex flex-col text-center rounded-2xl bg-white border border-line p-3 sm:p-5 transition-all hover:-translate-y-1 hover:border-gold hover:shadow-xl"
              >
                <div className="w-full transition-transform duration-300 group-hover:scale-[1.03]">
                  <CaseClock c={c} lang={lang} now={now} />
                </div>
                <span
                  className={`mt-3 self-center text-xs font-bold px-2.5 py-1 rounded-full ${
                    stopped ? 'bg-verdict-soft text-verdict' : 'bg-alert-soft text-alert'
                  }`}
                >
                  {stopped ? (bn ? 'রায় পর্যন্ত সময়' : 'Time to verdict') : bn ? 'ঘড়ি চলছে' : 'Still running'}
                </span>
                <span className="mt-2.5 font-serif font-bold text-sm sm:text-base leading-snug text-ink-rich group-hover:text-brand">
                  {(bn ? c.titleBn : c.titleEn) || t.case_t(c.n)}
                </span>
                <span className="mt-auto pt-2.5 flex flex-wrap items-center justify-center gap-x-1.5 text-xs text-mute">
                  <MapPin size={12} aria-hidden="true" />
                  {t.d_dist[c.district]}
                  {isDemoCase(c) ? (
                    <strong className="text-alert">· {t.demo_tag}</strong>
                  ) : (
                    c.ver !== 'verified' && <span>· {c.ver === 'partial' ? t.vs_partial : t.vs_unverified}</span>
                  )}
                </span>
              </button>
            ))}
          </div>
        )}

        {shown.length > visible && (
          <div className="mt-8 text-center">
            <button type="button" className="btn-ghost text-sm" onClick={() => setVisible((n) => n + PAGE_SIZE)}>
              {t.show_more} ({formatNumber(shown.length - visible, lang)})
            </button>
          </div>
        )}
      </div>
    </section>
  );
};

import React, { useEffect, useState } from 'react';
import { Language } from '../types';
import { formatDate, formatNumber } from '../data/i18n';
import {
  ASK_2026,
  POLICE_2025,
  RAPE_STATS_CHECKED_ON,
  Source,
  TRIBUNALS_2026,
  minutesBetween,
} from '../data/rapeStats';
import { CountUp } from './CountUp';
import { ExternalLink } from 'lucide-react';

const SourceLink: React.FC<{ source: Source; lang: Language; note: string; onRed?: boolean }> = ({
  source,
  lang,
  note,
  onRed,
}) => (
  <p className={`mt-auto pt-4 text-xs leading-relaxed ${onRed ? 'text-white/90' : 'text-mute'}`}>
    {note}{' '}
    <a
      href={source.url}
      target="_blank"
      rel="noopener noreferrer"
      className={`inline-flex items-center gap-1 font-semibold hover:underline ${onRed ? 'text-white underline' : 'text-brand'}`}
    >
      {lang === 'bn' ? 'সূত্র' : 'Source'}: {source.publisher}
      <ExternalLink size={11} aria-hidden="true" />
    </a>
  </p>
);

export const RapeNumbers: React.FC<{ lang: Language }> = ({ lang }) => {
  const bn = lang === 'bn';
  const n = (x: number) => formatNumber(x, lang);
  // null means the news feeds could not be read, which is not the same as zero reports
  const [newsCount, setNewsCount] = useState<number | null>(null);
  const [newsAt, setNewsAt] = useState('');

  useEffect(() => {
    const load = () =>
      fetch('/api/news/public')
        .then((res) => (res.ok ? res.json() : null))
        .then((json) => {
          const fresh = json?.success && json.lastUpdated && !json.isStale;
          setNewsCount(fresh && typeof json.rapeReports24h === 'number' ? json.rapeReports24h : null);
          setNewsAt(fresh ? json.lastUpdated : '');
        })
        .catch(() => setNewsCount(null));
    load();
    const timer = setInterval(load, 5 * 60 * 1000);
    return () => clearInterval(timer);
  }, []);

  const askHours = Math.round(minutesBetween(ASK_2026.total) / 60);
  const policeMinutes = Math.round(minutesBetween(POLICE_2025.total));

  const parts: [string, number][] = [
    [bn ? 'দলবদ্ধ ধর্ষণ' : 'gang rapes', ASK_2026.gang],
    [bn ? 'ভুক্তভোগীর বয়স ১৮-এর নিচে' : 'victims under 18', ASK_2026.under18],
    [bn ? 'ধর্ষণের পর হত্যা' : 'killed after rape', ASK_2026.killedAfter],
  ];

  const card = 'flex flex-col rounded-2xl border border-line bg-white p-5 sm:p-6';

  return (
    <section id="numbers" className="bg-paper-deep" aria-labelledby="numbersT">
      <div className="max-w-6xl mx-auto px-4 py-14 md:py-20">
        <h2 id="numbersT" className="font-serif font-bold text-3xl sm:text-4xl text-ink-rich">
          {bn ? 'ধর্ষণের হিসাব' : 'Rape in numbers'}
        </h2>
        <p className="mt-2 max-w-2xl text-sm sm:text-base text-mute leading-relaxed">
          {bn
            ? 'প্রতিটি সংখ্যার পেছনে একজন মানুষ। অনেক ঘটনা কখনো থানায় বা খবরে আসে না, তাই আসল সংখ্যা আরও বেশি হতে পারে।'
            : 'Behind each number is a person. Many incidents never reach the police or the news, so the real figures may be higher.'}
        </p>

        <div className="mt-8 grid gap-4 sm:gap-5 lg:grid-cols-3">
          <div className="flex flex-col rounded-2xl bg-linear-to-br from-alert to-alert-deep text-white p-5 sm:p-6 lg:col-span-2">
            <p className="text-sm font-semibold">
              {bn ? '২০২৬ সালে সংবাদমাধ্যমে আসা ধর্ষণের ঘটনা' : 'Rapes reported in the news in 2026'}
            </p>
            <p className="mt-2 font-serif font-bold text-6xl sm:text-8xl leading-none">
              <CountUp value={ASK_2026.total} lang={lang} />
            </p>
            <p className="mt-3 text-base sm:text-lg">
              {bn ? `গড়ে প্রতি ${n(askHours)} ঘণ্টায় একটি` : `One every ${n(askHours)} hours on average`}
            </p>
            <dl className="mt-5 grid grid-cols-3 gap-3 border-t border-white/25 pt-4">
              {parts.map(([label, value]) => (
                <div key={label} className="flex flex-col-reverse justify-end">
                  <dt className="text-xs sm:text-sm text-white/90 leading-snug">{label}</dt>
                  <dd className="font-serif font-bold text-2xl sm:text-3xl">{n(value)}</dd>
                </div>
              ))}
            </dl>
            <SourceLink
              source={ASK_2026.source}
              onRed
              lang={lang}
              note={
                bn
                  ? 'আইন ও সালিশ কেন্দ্রের (আসক) বার্ষিক প্রতিবেদন, জানুয়ারি–ডিসেম্বর ২০২৬।'
                  : 'Ain o Salish Kendra (ASK) annual report, January to December 2026.'
              }
            />
          </div>

          <div className="grid gap-4 sm:gap-5 sm:grid-cols-2 lg:grid-cols-1">
            <div className="flex flex-col rounded-2xl bg-ink-rich text-paper p-5 sm:p-6">
              <p className="flex items-center gap-2 text-sm font-semibold text-gold-light">
                <span
                  className={`h-2 w-2 rounded-full ${newsCount === null ? 'bg-line-strong' : 'bg-alert-bright animate-pulse'}`}
                  aria-hidden="true"
                />
                {bn ? 'লাইভ: গত ২৪ ঘণ্টার খবর' : 'Live: news in the last 24 hours'}
              </p>
              <p className="mt-2 font-serif font-bold text-5xl leading-none" aria-live="polite">
                {newsCount === null ? '—' : n(newsCount)}
              </p>
              <p className="mt-2 text-sm text-paper/80">
                {newsCount === null
                  ? bn
                    ? 'এই মুহূর্তে সংবাদ ফিড পড়া যাচ্ছে না।'
                    : 'The news feeds cannot be read right now.'
                  : bn
                    ? 'খবরে ধর্ষণের কথা এসেছে। একই ঘটনা একাধিক খবরে থাকতে পারে।'
                    : 'reports mention rape. One incident can appear in several reports.'}
              </p>
              {newsAt && (
                <p className="mt-auto pt-3 text-xs text-paper/70 tabular-nums">
                  {bn ? 'হালনাগাদ' : 'Updated'}{' '}
                  {new Date(newsAt).toLocaleTimeString(bn ? 'bn-BD' : 'en-US', {
                    timeZone: 'Asia/Dhaka',
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </p>
              )}
            </div>

            <div className={card}>
              <p className="text-sm font-semibold text-ink">
                {bn ? '২০২৫ সালে থানায় ধর্ষণ মামলা' : 'Rape cases filed with police in 2025'}
              </p>
              <p className="mt-2 font-serif font-bold text-4xl sm:text-5xl leading-none text-ink-rich">
                <CountUp value={POLICE_2025.total} lang={lang} />
              </p>
              <p className="mt-2 text-sm text-ink">
                {bn ? `গড়ে প্রতি ${n(policeMinutes)} মিনিটে একটি` : `One every ${n(policeMinutes)} minutes on average`}
              </p>
              <SourceLink source={POLICE_2025.source} lang={lang} note={bn ? 'পুলিশ সদর দপ্তর।' : 'Police Headquarters.'} />
            </div>
          </div>

          <div className={`${card} lg:col-span-3 lg:flex-row lg:items-center lg:gap-8`}>
            <p className="font-serif font-bold text-4xl sm:text-5xl text-ink-rich shrink-0">
              <CountUp value={TRIBUNALS_2026.pending} lang={lang} />
            </p>
            <p className="mt-2 lg:mt-0 text-sm sm:text-base text-ink leading-relaxed">
              {bn
                ? `মামলা ঝুলে আছে নারী ও শিশু নির্যাতন দমন ট্রাইব্যুনালে। এর মধ্যে ${n(TRIBUNALS_2026.overFiveYears)}টি পাঁচ বছরের বেশি পুরোনো।`
                : `cases are waiting in the Women and Children Repression Prevention Tribunals. ${n(TRIBUNALS_2026.overFiveYears)} have waited more than five years.`}
            </p>
            <div className="lg:ml-auto lg:max-w-60 lg:[&>p]:pt-0">
              <SourceLink
                source={TRIBUNALS_2026.source}
                lang={lang}
                note={
                  bn
                    ? '৩০ জুন ২০২৬। এই আইনের সব অপরাধ মিলিয়ে, শুধু ধর্ষণ নয়।'
                    : '30 June 2026. Covers every offence under this law, not only rape.'
                }
              />
            </div>
          </div>
        </div>

        <p className="mt-5 text-xs text-mute leading-relaxed">
          {bn
            ? `আসক গোনে খবরে আসা ঘটনা, পুলিশ গোনে দায়ের হওয়া মামলা। তাই দুটি সংখ্যা সরাসরি তুলনা করা যায় না। সংখ্যাগুলো সর্বশেষ দেখা হয়েছে ${formatDate(RAPE_STATS_CHECKED_ON, lang, '')}।`
            : `ASK counts incidents in the news; the police count cases filed. The two cannot be compared directly. Figures last checked ${formatDate(RAPE_STATS_CHECKED_ON, lang, '')}.`}
        </p>
      </div>
    </section>
  );
};

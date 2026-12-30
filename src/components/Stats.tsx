import React, { useEffect, useRef, useState, useMemo } from 'react';
import { CaseItem, Language, JudicialSummaryStats } from '../types';
import { I18N, formatDate, formatNumber } from '../data/i18n';
import {
  Scale,
  FileCheck2,
  Gavel,
  CheckCircle2,
  TrendingUp,
  Building2,
  Layers,
  Calendar,
  ExternalLink,
  ShieldAlert,
} from 'lucide-react';
import { OFFICIAL_SUMMARY_STATS, REPORTS } from '../server/judicialStatsService';

interface StatsProps {
  lang: Language;
  cases?: CaseItem[];
}

type ViewMode = 'sc_drive' | 'national_backlog' | 'tracked_records';

export const Stats: React.FC<StatsProps> = ({ lang, cases }) => {
  const t = I18N[lang];
  const sectionRef = useRef<HTMLDivElement>(null);

  const [statsData, setStatsData] = useState<JudicialSummaryStats>(OFFICIAL_SUMMARY_STATS);
  const [viewMode, setViewMode] = useState<ViewMode>('sc_drive');

  // The figures only change when the server is updated, so loading them once is enough
  useEffect(() => {
    fetch('/api/judicial-stats')
      .then((res) => (res.ok ? res.json() : null))
      .then((json) => {
        if (json?.success && json.summary) setStatsData(json.summary);
      })
      .catch((err) => console.warn('Could not reach judicial stats API, using built-in figures:', err));
  }, []);

  const report =
    viewMode === 'sc_drive'
      ? { ...REPORTS.drive2026, date: statsData.reportingDate }
      : viewMode === 'national_backlog'
        ? { ...REPORTS.parliament2026, date: '2026-03-31' }
        : null;

  // Compute stats cards based on selected perspective
  const activeMetrics = useMemo(() => {
    if (viewMode === 'sc_drive') {
      const drive = statsData.supremeCourtDrive2026;
      return [
        {
          id: 'sc-disp',
          label: lang === 'bn' ? 'নিষ্পত্তিকৃত মামলা (ড্রাইভ)' : 'Cases Disposed (SC Drive)',
          value: drive.disposals,
          unit: lang === 'bn' ? 'টি নিষ্পত্তি' : 'disposals',
          icon: CheckCircle2,
          color: 'text-emerald-700 bg-emerald-500/10 border-emerald-500/20',
          badge: lang === 'bn' ? '+১৪,৯৮৬ বেশি নিষ্পত্তি' : '+14,986 Over Filings',
          period: drive.period,
        },
        {
          id: 'sc-filings',
          label: lang === 'bn' ? 'নতুন ফাইলিং (ড্রাইভ)' : 'New Cases Filed (SC Drive)',
          value: drive.filings,
          unit: lang === 'bn' ? 'টি নতুন মামলা' : 'new filings',
          icon: Gavel,
          color: 'text-amber-700 bg-amber-500/10 border-amber-500/20',
          badge: lang === 'bn' ? '৮ মাসে ফাইলিং' : '8-Month Filings',
          period: drive.period,
        },
        {
          id: 'sc-rate',
          label: lang === 'bn' ? 'মামলা নিষ্পত্তি হার' : 'Case Clearance Rate',
          value: drive.clearanceRate,
          isPercentage: true,
          unit: lang === 'bn' ? 'নিষ্পত্তি ÷ নতুন মামলা' : 'disposals ÷ filings',
          icon: TrendingUp,
          color: 'text-[#8B1E2D] bg-[#8B1E2D]/10 border-[#8B1E2D]/20',
          badge: lang === 'bn' ? '১০০% এর বেশি = জট হ্রাস' : '>100% = backlog falls',
          period: drive.period,
        },
        {
          id: 'sc-pending',
          label: lang === 'bn' ? 'সুপ্রীম কোর্ট বর্তমান জট' : 'Apex Court Current Backlog',
          value: drive.pendingEnd,
          unit: lang === 'bn' ? 'টি অনিষ্পন্ন' : 'pending cases',
          icon: Scale,
          color: 'text-blue-700 bg-blue-500/10 border-blue-500/20',
          badge: lang === 'bn' ? '৩১ আগস্ট ২০২৬ পর্যন্ত' : 'As of Aug 31, 2026',
          period: statsData.reportingDate,
        },
      ];
    }

    if (viewMode === 'national_backlog') {
      return [
        {
          id: 'nat-total',
          label: lang === 'bn' ? 'সারাদেশে মোট অনিষ্পন্ন' : 'Total Pending Nationwide',
          value: statsData.totalPendingNationwide,
          unit: lang === 'bn' ? 'টি অনিষ্পন্ন মামলা' : 'total pending',
          icon: Building2,
          color: 'text-[#8B1E2D] bg-[#8B1E2D]/10 border-[#8B1E2D]/20',
          badge: lang === 'bn' ? 'সংসদে রিপোর্টকৃত' : 'Parliament Disclosure',
          period: 'As of March 31, 2026',
        },
        {
          id: 'nat-sub',
          label: lang === 'bn' ? 'অধস্তন ও জেলা আদালত' : 'Subordinate / District Courts',
          value: statsData.subordinatePending,
          unit: lang === 'bn' ? 'টি জেলা জট' : 'district court backlog',
          icon: Layers,
          color: 'text-amber-700 bg-amber-500/10 border-amber-500/20',
          badge: lang === 'bn' ? '৮৭.৯% মোট মামলার' : '87.9% of National Total',
          period: 'As of March 31, 2026',
        },
        {
          id: 'nat-hc',
          label: lang === 'bn' ? 'হাইকোর্ট বিভাগ জট' : 'High Court Division Backlog',
          value: statsData.highCourtPending,
          unit: lang === 'bn' ? 'টি অনিষ্পন্ন' : 'pending in HC',
          icon: Scale,
          color: 'text-indigo-700 bg-indigo-500/10 border-indigo-500/20',
          badge: lang === 'bn' ? 'দেওয়ানি ও ফৌজদারি' : 'Civil & Criminal',
          period: 'As of March 31, 2026',
        },
        {
          id: 'nat-app',
          label: lang === 'bn' ? 'আপীল বিভাগ জট' : 'Appellate Division Backlog',
          value: statsData.appellatePending,
          unit: lang === 'bn' ? 'টি শীর্ষ আপীল' : 'apex court appeals',
          icon: Gavel,
          color: 'text-emerald-700 bg-emerald-500/10 border-emerald-500/20',
          badge: lang === 'bn' ? 'শীর্ষ আদালত' : 'Apex Court',
          period: 'As of March 31, 2026',
        },
      ];
    }

    // viewMode === 'tracked_records' (Firestore Database)
    const list = cases || [];
    return [
      {
        id: 'db-total',
        label: lang === 'bn' ? 'প্রকাশিত নথি সংখ্যা' : 'Published Incident Timelines',
        value: list.length,
        unit: lang === 'bn' ? 'টি নথি' : 'case records',
        icon: Scale,
        color: 'text-[#8B1E2D] bg-[#8B1E2D]/10 border-[#8B1E2D]/20',
        badge: lang === 'bn' ? 'সরাসরি ফায়ারস্টোর' : 'Live Firestore DB',
        period: 'Real-time database sync',
      },
      {
        id: 'db-inv',
        label: lang === 'bn' ? 'তদন্তাধীন নথি' : 'Under Investigation',
        value: list.filter((c) => c.status === 'investigation').length,
        unit: lang === 'bn' ? 'টি ঘটনা' : 'investigations',
        icon: FileCheck2,
        color: 'text-amber-700 bg-amber-500/10 border-amber-500/20',
        badge: lang === 'bn' ? 'চার্জশিট অপেক্ষমাণ' : 'Pending Chargesheet',
        period: 'Real-time database sync',
      },
      {
        id: 'db-trial',
        label: lang === 'bn' ? 'বিচারিক শুনানি চলমান' : 'Trials Ongoing',
        value: list.filter((c) => c.status === 'trial').length,
        unit: lang === 'bn' ? 'টি বিচার' : 'trials active',
        icon: Gavel,
        color: 'text-indigo-700 bg-indigo-500/10 border-indigo-500/20',
        badge: lang === 'bn' ? 'আদালতে সাক্ষ্য গ্রহণ' : 'Witness & Evidence',
        period: 'Real-time database sync',
      },
      {
        id: 'db-judge',
        label: lang === 'bn' ? 'রায় ঘোষিত নথি' : 'Judgments Delivered',
        value: list.filter((c) => c.status === 'judgment').length,
        unit: lang === 'bn' ? 'টি রায়' : 'verdicts',
        icon: CheckCircle2,
        color: 'text-emerald-700 bg-emerald-500/10 border-emerald-500/20',
        badge: lang === 'bn' ? 'সম্পন্ন বিচার' : 'Completed',
        period: 'Real-time database sync',
      },
    ];
  }, [viewMode, statsData, cases, lang]);

  const [animatedValues, setAnimatedValues] = useState<number[]>([0, 0, 0, 0]);
  const hasAnimatedRef = useRef(false);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    const targets = activeMetrics.map((m) => m.value);

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      setAnimatedValues(targets);
      return;
    }

    const startTime = performance.now();
    const duration = 900;

    const animate = (time: number) => {
      const progress = Math.min(1, (time - startTime) / duration);
      setAnimatedValues(
        targets.map((tgt) => (Number.isInteger(tgt) ? Math.round(tgt * progress) : Math.round(tgt * progress * 10) / 10))
      );

      if (progress < 1) {
        requestAnimationFrame(animate);
      }
    };

    requestAnimationFrame(animate);
  }, [activeMetrics]);

  return (
    <section
      ref={sectionRef}
      className="border-y border-[#E4DED7] bg-white relative overflow-hidden"
      aria-labelledby="statsT"
    >
      <div className="max-w-6xl mx-auto px-4 py-12 md:py-16">
        {/* Section Header */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-[#E4DED7]">
          <div>
            <div className="flex items-center gap-2 mb-1.5">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#8B1E2D] bg-[#8B1E2D]/5 px-2.5 py-1 rounded-full border border-[#8B1E2D]/20">
                <Scale size={13} />
                <span>{t.judicial_stats_badge}</span>
              </span>
            </div>
            <h2 id="statsT" className="font-serif font-bold text-2xl sm:text-3xl text-[#161211] tracking-tight">
              {t.judicial_stats_title}
            </h2>
            <p className="mt-1 text-xs sm:text-sm text-[#6B635E] max-w-2xl leading-relaxed">
              {t.judicial_stats_subtitle}
            </p>
          </div>

          {/* Perspective View Switcher Tabs */}
          <div className="flex flex-wrap items-center gap-2 self-start lg:self-center">
            <div className="inline-flex p-1 bg-[#FAF8F5] border border-[#E4DED7] rounded-xl text-xs font-semibold shadow-2xs">
              <button
                type="button"
                onClick={() => setViewMode('sc_drive')}
                className={`px-3 py-1.5 rounded-lg transition-all ${
                  viewMode === 'sc_drive'
                    ? 'bg-white text-[#8B1E2D] shadow-xs font-bold border border-[#E4DED7]'
                    : 'text-[#6B635E] hover:text-[#161211]'
                }`}
              >
                {t.tab_supreme_court}
              </button>
              <button
                type="button"
                onClick={() => setViewMode('national_backlog')}
                className={`px-3 py-1.5 rounded-lg transition-all ${
                  viewMode === 'national_backlog'
                    ? 'bg-white text-[#8B1E2D] shadow-xs font-bold border border-[#E4DED7]'
                    : 'text-[#6B635E] hover:text-[#161211]'
                }`}
              >
                {t.tab_national}
              </button>
              <button
                type="button"
                onClick={() => setViewMode('tracked_records')}
                className={`px-3 py-1.5 rounded-lg transition-all ${
                  viewMode === 'tracked_records'
                    ? 'bg-white text-[#8B1E2D] shadow-xs font-bold border border-[#E4DED7]'
                    : 'text-[#6B635E] hover:text-[#161211]'
                }`}
              >
                {lang === 'bn' ? 'কেস রেকর্ড নথি' : 'Tracked Records'}
              </button>
            </div>

          </div>
        </div>

        {/* 4 Statistical Metric Cards */}
        <div id="stats" className="mt-8 grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6">
          {activeMetrics.map((stat, idx) => {
            const Icon = stat.icon;
            const displayedVal = animatedValues[idx] ?? stat.value;
            return (
              <div
                key={stat.id}
                className="group relative bg-gradient-to-b from-[#FAF8F5] via-white to-[#FAF8F5] p-3.5 sm:p-6 rounded-xl border border-[#E4DED7] shadow-xs hover:shadow-md hover:border-[#8B1E2D]/40 transition-all duration-200 flex flex-col justify-between min-w-0"
              >
                {/* Metric Card Top */}
                <div className="flex items-start justify-between gap-2">
                  <span className="text-xs font-bold text-[#6B635E] tracking-tight uppercase leading-snug">
                    {stat.label}
                  </span>
                  <div className={`p-2 rounded-lg ${stat.color} shrink-0 transition-transform group-hover:scale-105 duration-200 border`}>
                    <Icon size={16} />
                  </div>
                </div>

                {/* Metric Number */}
                <div className="mt-4">
                  <div className="flex items-baseline gap-1">
                    <span className="font-serif font-bold text-2xl sm:text-4xl text-[#161211] tabular-nums tracking-tight">
                      {stat.isPercentage
                        ? formatNumber(displayedVal.toFixed(1), lang)
                        : formatNumber(displayedVal, lang)}
                    </span>
                    {stat.isPercentage && <span className="font-serif font-bold text-2xl text-[#8B1E2D]">%</span>}
                  </div>
                  <span className="text-[11px] font-medium text-[#6B635E] mt-0.5 block">
                    {stat.unit}
                  </span>
                </div>

                {/* Bottom Meta & Attribution */}
                <div className="mt-4 pt-3 border-t border-[#E4DED7]/70 flex flex-wrap items-center justify-between gap-1.5 text-[11px] text-[#6B635E]">
                  <span className="font-medium inline-flex items-center gap-1 text-[10px] bg-white px-2 py-0.5 rounded border border-[#E4DED7] text-[#26211F]">
                    {stat.badge}
                  </span>
                  <span className="font-mono text-[10px] font-semibold text-[#8B1E2D]">
                    {stat.period}
                  </span>
                </div>
              </div>
            );
          })}
        </div>

        {/* Footer Attribution & Transparent Formula Details */}
        {report && <div className="mt-6 pt-4 border-t border-[#E4DED7]/60 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-[#6B635E]">
          <p className="leading-relaxed">
            <strong className="text-[#161211]">{lang === 'bn' ? 'তথ্যসূত্র: ' : 'Source: '}</strong>
            {viewMode === 'sc_drive'
              ? lang === 'bn'
                ? 'বাংলাদেশ সুপ্রীম কোর্টের প্রকাশিত তথ্য'
                : 'Figures released by the Supreme Court of Bangladesh'
              : lang === 'bn'
                ? 'সংসদে আইনমন্ত্রীর উত্তর'
                : "The Law Minister's answer in parliament"}
            {lang === 'bn' ? `, ${report.publisher} প্রকাশিত` : `, as reported by ${report.publisher}`} ·{' '}
            {t.lbl_reporting_date}: {formatDate(report.date, lang, '')}
          </p>

          <div className="flex items-center gap-3 shrink-0">
            <span className="text-[11px] text-[#6B635E]">
              {t.lbl_last_synced}: {formatDate(statsData.asOfDate, lang, '')}
            </span>
            <a
              href={report.url}
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#8B1E2D] hover:underline font-semibold inline-flex items-center gap-1 text-[11px]"
            >
              <span>{t.lbl_read_report}</span>
              <ExternalLink size={12} />
            </a>
          </div>
        </div>}
      </div>
    </section>
  );
};

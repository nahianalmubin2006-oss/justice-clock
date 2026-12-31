import React from 'react';
import { CaseItem, Language } from '../types';
import { getRecordBadge, isDemoCase } from '../utils/caseLabels';
import { I18N, formatDate, formatNumber } from '../data/i18n';
import { STATUS_ICON } from '../data/cases';
import { LiveTimer } from './LiveTimer';
import { getApproxMonths } from '../utils/time';
import { getCaseClock } from '../utils/caseClock';
import {
  ArrowUpRight,
  Clock,
  MapPin,
  FileText,
  CheckCircle2,
  AlertCircle,
  HelpCircle,
} from 'lucide-react';

interface CaseCardProps {
  c: CaseItem;
  lang: Language;
  now: number;
  onOpenDetails: (c: CaseItem) => void;
  isListView?: boolean;
}

export const CaseCard: React.FC<CaseCardProps> = ({
  c,
  lang,
  now,
  onOpenDetails,
  isListView = false,
}) => {
  const t = I18N[lang];

  const getVerBadge = (ver: string) => {
    if (ver === 'verified') {
      return {
        icon: CheckCircle2,
        color: 'text-emerald-700 bg-emerald-50 border-emerald-200',
        label: t.vs_verified,
      };
    }
    if (ver === 'partial') {
      return {
        icon: AlertCircle,
        color: 'text-amber-700 bg-amber-50 border-amber-200',
        label: t.vs_partial,
      };
    }
    return {
      icon: HelpCircle,
      color: 'text-stone-700 bg-stone-100 border-stone-200',
      label: t.vs_unverified,
    };
  };

  const { at, stopped } = getCaseClock(c, now);
  const timerCaption = stopped && (
    <p className="mb-1.5 text-xs font-semibold text-verdict">{t.toVerdict}</p>
  );

  const renderTimerArea = () => {
    if (c.prec === 'day' && c.date) {
      return (
        <div role="timer" aria-live="off" className="my-1 w-full">
          {timerCaption}
          <LiveTimer isoDate={`${c.date}T00:00:00`} now={at} small={true} lang={lang} daysOnly={stopped} />
        </div>
      );
    }

    if (c.prec === 'month' && c.date) {
      const { years, months } = getApproxMonths(c.date, at);
      const yStr = years > 0 ? formatNumber(years, lang) : '';
      const mStr = formatNumber(months, lang);
      return (
        <div className="my-1 p-2.5 bg-gradient-to-b from-paper to-paper-deep rounded-lg border border-line flex items-center gap-2.5 text-xs text-mute shadow-2xs">
          <Clock size={15} className="text-brand shrink-0" />
          <span>
            <strong className="text-ink-rich font-semibold">{stopped ? t.toVerdict : t.approx}:</strong>{' '}
            {t.about_n(yStr, mStr)}
          </span>
        </div>
      );
    }

    return (
      <div className="my-1 p-2.5 bg-paper rounded-lg border border-line text-xs text-mute italic flex items-center gap-2">
        <Clock size={14} className="text-mute/60 shrink-0" />
        <span>{t.noTimer}</span>
      </div>
    );
  };

  const incidentDateText =
    c.prec === 'day'
      ? formatDate(c.date, lang, t.unknown)
      : c.prec === 'month'
      ? t.p_month
      : t.unknown;

  const badge = getRecordBadge(c, lang);
  const isDemo = isDemoCase(c);

  const verBadge = getVerBadge(c.ver);
  const VerIcon = verBadge.icon;

  const getStatusBorderColor = (st: string) => {
    switch (st) {
      case 'judgment':
        return 'from-emerald-500 to-teal-600';
      case 'trial':
        return 'from-brand to-brand-bright';
      case 'investigation':
        return 'from-amber-500 to-orange-600';
      default:
        return 'from-stone-400 to-stone-500';
    }
  };

  return (
    <article
      className={`group bg-white rounded-xl border border-line p-5 sm:p-6 flex flex-col gap-4 shadow-xs hover:shadow-lg hover:-translate-y-1 hover:border-brand/50 transition-all duration-200 relative overflow-hidden ${
        isListView ? 'lg:flex-row lg:items-center lg:justify-between' : ''
      }`}
      data-s={c.status}
    >
      {/* Top 3.5px Status Gradient Accent Strip */}
      <div
        className={`absolute top-0 left-0 right-0 h-[3.5px] bg-gradient-to-r ${getStatusBorderColor(
          c.status
        )}`}
      />

      <div className="flex flex-col gap-3 flex-1">
        {/* Top Badges Bar */}
        <div className="flex items-center justify-between gap-2">
          <span
            className={`text-[10px] font-sans font-bold tracking-wider uppercase px-2.5 py-0.5 rounded-full border shadow-2xs ${
              badge.verified
                ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                : 'bg-amber-50 text-amber-900 border-amber-200'
            }`}
          >
            {badge.text}
          </span>

          <span className="text-xs font-mono font-bold text-mute bg-paper px-2.5 py-0.5 rounded-md border border-line shadow-2xs">
            {c.id}
          </span>
        </div>

        {/* Case Title */}
        <h3 className="font-serif font-bold text-xl text-ink-rich group-hover:text-brand transition-colors leading-snug">
          {lang === 'bn' ? c.titleBn || t.case_t(c.n) : c.titleEn || t.case_t(c.n)}
        </h3>

        {/* Location & Incident Date Badges */}
        <div className="flex flex-wrap items-center gap-3 text-xs text-mute">
          <div className="flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-paper border border-line/80">
            <MapPin size={13} className="text-brand shrink-0" />
            <span>
              {t.location}:{' '}
              <strong className="text-ink-rich font-semibold">{t.d_dist[c.district]}</strong>
            </span>
          </div>

          <div className="flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-paper border border-line/80">
            <Clock size={13} className="text-mute shrink-0" />
            <span>
              {t.m_inc}:{' '}
              <strong className="text-ink-rich font-semibold">{incidentDateText}</strong>
            </span>
          </div>
        </div>

        {/* Status and Verification Tags */}
        <div className="flex flex-wrap gap-2 pt-1">
          <span className="badge">
            <span aria-hidden="true" className="text-brand font-bold text-sm">
              {STATUS_ICON[c.status] || '●'}
            </span>
            <span>{String((t as any)[`st_${c.status}`] || c.status)}</span>
          </span>

          {!isDemo && (
            <span className={`badge ${verBadge.color}`}>
              <VerIcon size={12} className="shrink-0" />
              <span>{verBadge.label}</span>
            </span>
          )}
        </div>

        {/* Real-time Dynamic Live Chronometer */}
        <div className="pt-1">{renderTimerArea()}</div>

        {/* Source Citation */}
        <div className="flex items-center gap-1.5 text-[11px] text-mute truncate pt-0.5">
          <FileText size={12} className="shrink-0 text-brand/70" />
          <span className="truncate">
            {!isDemo && c.sources && c.sources.length > 0
              ? `${lang === 'bn' ? 'সূত্র' : 'Source'}: ${c.sources.map((s) => s.publisher).join(', ')}`
              : t.source}
          </span>
        </div>
      </div>

      {/* Action Button */}
      <div
        className={`mt-2 ${
          isListView
            ? 'lg:mt-0 lg:pl-6 lg:border-l lg:border-line lg:w-48 shrink-0'
            : 'mt-auto'
        }`}
      >
        <button
          className="btn-ghost w-full text-xs font-bold !py-2.5 !px-3.5 flex items-center justify-center gap-2 group-hover:bg-ink-rich group-hover:text-paper group-hover:border-ink-rich transition-all shadow-2xs"
          onClick={() => onOpenDetails(c)}
          data-open={c.id}
        >
          <span>{t.details}</span>
          <ArrowUpRight
            size={15}
            className="transition-transform group-hover:translate-x-1 group-hover:-translate-y-1 text-brand group-hover:text-paper"
          />
        </button>
      </div>
    </article>
  );
};

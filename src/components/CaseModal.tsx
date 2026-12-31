import React, { useEffect } from 'react';
import { CaseItem, Language } from '../types';
import { getRecordBadge, isDemoCase } from '../utils/caseLabels';
import { I18N, formatDate, formatNumber } from '../data/i18n';
import { STATUS_ICON } from '../data/cases';
import { LiveTimer } from './LiveTimer';
import { getApproxMonths } from '../utils/time';
import { getCaseClock } from '../utils/caseClock';
import {
  X,
  AlertCircle,
  ExternalLink,
  Calendar,
  MapPin,
  Scale,
  ShieldCheck,
  Clock,
} from 'lucide-react';

interface CaseModalProps {
  c: CaseItem | null;
  lang: Language;
  now: number;
  onClose: () => void;
}

export const CaseModal: React.FC<CaseModalProps> = ({ c, lang, now, onClose }) => {
  const t = I18N[lang];

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    if (c) {
      window.addEventListener('keydown', handleKeyDown);
      document.body.style.overflow = 'hidden';
    }
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = '';
    };
  }, [c, onClose]);

  if (!c) return null;

  const { at, stopped } = getCaseClock(c, now);

  const renderTimerArea = () => {
    if (c.prec === 'day' && c.date) {
      return (
        <div className="bg-white p-4 sm:p-5 rounded-xl border border-line shadow-xs" role="timer" aria-live="off">
          <div className="flex items-center justify-between mb-3 pb-2 border-b border-line">
            <span className="text-xs font-bold uppercase tracking-wider text-brand flex items-center gap-1.5">
              {!stopped && <span className="live" aria-hidden="true" />}
              <span>{stopped ? I18N[lang].toVerdict : lang === 'bn' ? 'ঘটনার পর থেকে সময়' : 'Time since the incident'}</span>
            </span>
            <span className="text-xs font-mono text-mute">
              {c.date} 00:00 ({lang === 'bn' ? 'ঢাকা' : 'Dhaka'})
            </span>
          </div>
          <LiveTimer isoDate={`${c.date}T00:00:00`} now={at} small={false} lang={lang} daysOnly={stopped} />
        </div>
      );
    }

    if (c.prec === 'month' && c.date) {
      const { years, months } = getApproxMonths(c.date, at);
      const yStr = years > 0 ? formatNumber(years, lang) : '';
      const mStr = formatNumber(months, lang);
      return (
        <div className="p-4 bg-white rounded-xl border border-line flex items-center gap-3 text-sm text-mute shadow-2xs">
          <Clock size={18} className="text-brand shrink-0" />
          <span>
            <strong className="text-ink-rich">{t.approx}:</strong> {t.about_n(yStr, mStr)}
          </span>
        </div>
      );
    }

    return (
      <div className="p-4 bg-white rounded-xl border border-line text-sm text-mute italic flex items-center gap-2">
        <Clock size={16} className="text-mute/60 shrink-0" />
        <span>{t.noTimer}</span>
      </div>
    );
  };

  const getVerIcon = (ver: string) => {
    if (ver === 'verified') return '✔';
    if (ver === 'partial') return '◐';
    return '?';
  };

  const incidentDateText =
    c.prec === 'day'
      ? formatDate(c.date, lang, t.unknown)
      : c.prec === 'month'
      ? t.p_month
      : t.unknown;

  const row = (k: string, v: React.ReactNode) => (
    <div className="bg-white p-3.5 rounded-lg border border-line shadow-2xs">
      <dt className="text-[11px] text-mute font-bold uppercase tracking-wider">{k}</dt>
      <dd className="mt-1 font-semibold text-sm text-ink-rich">{v}</dd>
    </div>
  );

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-ink-rich/70 backdrop-blur-xs animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div
        className="bg-paper text-ink-rich rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto border border-line-strong shadow-2xl p-6 sm:p-8 animate-in zoom-in-95 duration-200"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="caseModalTitle"
      >
        {/* Header */}
        <div className="flex justify-between items-start gap-4 border-b border-line pb-4">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span
                className={`text-[10px] font-sans font-bold tracking-wider uppercase px-2.5 py-0.5 rounded-full border shadow-2xs ${
                  getRecordBadge(c, lang).verified
                    ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                    : 'bg-amber-50 text-brand border-amber-200'
                }`}
              >
                {getRecordBadge(c, lang).text}
              </span>
              <span className="text-xs font-mono font-bold text-mute bg-white px-2 py-0.5 rounded border border-line">
                {c.id}
              </span>
            </div>

            <h2 id="caseModalTitle" className="font-serif font-bold text-2xl sm:text-3xl text-ink-rich leading-tight">
              {lang === 'bn' ? c.titleBn || t.case_t(c.n) : c.titleEn || t.case_t(c.n)}
            </h2>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-lg border border-line bg-white hover:bg-ink-rich text-mute hover:text-paper transition-all shadow-2xs active:scale-95"
            aria-label={t.close}
          >
            <X size={18} />
          </button>
        </div>

        {/* Live Chronometer */}
        <div className="mt-6">{renderTimerArea()}</div>

        {(lang === 'bn' ? c.raw?.summaryBn : c.raw?.summaryEn) && (
          <p className="mt-6 text-sm text-ink leading-relaxed">
            {lang === 'bn' ? c.raw?.summaryBn : c.raw?.summaryEn}
          </p>
        )}

        {/* Metadata Grid */}
        <dl className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
          {row(t.m_id, c.id)}
          {row(
            t.m_status,
            <span className="badge">
              <span className="text-brand font-bold">{STATUS_ICON[c.status]}</span>{' '}
              {t[`st_${c.status}` as keyof typeof t] as string}
            </span>
          )}
          {row(t.m_inc, incidentDateText)}
          {row(t.m_prec, t[`p_${c.prec}` as keyof typeof t] as string)}
          {row(t.m_filed, formatDate(c.filed, lang, t.unknown))}
          {row(
            t.m_court,
            c.court ? (t.courts as Record<string, string>)[c.court] || c.court : t.noCourt
          )}
          {row(t.location, t.d_dist[c.district])}
          {row(
            t.m_ver,
            isDemoCase(c) ? t.demo_tag : <span className="inline-flex items-center gap-1.5">
              {c.ver !== 'unverified' && (
                <>
                  <span>{formatDate(c.verified, lang, t.unknown)}</span>
                  <span className="text-mute">—</span>
                </>
              )}
              <span className="badge !py-0.5 !px-2">
                {getVerIcon(c.ver)} {t[`vs_${c.ver}` as keyof typeof t] as string}
              </span>
            </span>
          )}
        </dl>

        <p className="mt-3 text-xs text-mute leading-relaxed">
          {lang === 'en' && c.raw?.dateExplanation ? `${c.raw.dateExplanation} ` : ''}
          {t.filedVsInc}
        </p>

        {/* Timeline */}
        <div className="mt-8 border-t border-line pt-6">
          <h3 className="font-serif font-bold text-xl text-ink-rich">
            {t.tl_title}
          </h3>
          <ol className="tl mt-4">
            {c.tl.map(([stage, date], idx) => (
              <li key={idx}>
                <b className="text-sm font-semibold text-ink-rich">
                  {t[`tl_${stage}` as keyof typeof t] as string}
                </b>
                <br />
                <span className="text-xs text-mute">
                  {formatDate(date, lang, t.unknown)}
                </span>
              </li>
            ))}
          </ol>
          <p className="text-xs text-mute italic mt-1">
            {t.tl_note}
          </p>
        </div>

        {/* Allegation vs Court Finding */}
        <div className="mt-6 border-l-4 border-brand bg-white p-4 rounded-r-xl border border-line border-l-brand text-sm shadow-xs">
          <div className="flex items-start gap-2.5">
            <AlertCircle size={18} className="text-brand shrink-0 mt-0.5" />
            <div>
              <strong className="block font-semibold text-ink-rich">
                {t.allegation}
              </strong>
              <p className="mt-1 text-mute text-xs leading-relaxed">
                {t.alleg_a}
              </p>
            </div>
          </div>
        </div>

        {/* Supporting Sources */}
        {!isDemoCase(c) && c.sources && c.sources.length > 0 && (
          <div className="mt-6 border-t border-line pt-5">
            <h4 className="font-serif font-bold text-base text-ink-rich">
              {lang === 'bn' ? 'তথ্যসূত্র ও নথি' : 'Supporting Sources & Records'}
            </h4>
            <div className="mt-3 space-y-2">
              {c.sources.map((src, i) => (
                <div
                  key={i}
                  className="p-3 bg-white rounded-lg border border-line text-xs flex flex-wrap items-center justify-between gap-2 shadow-2xs"
                >
                  <div>
                    <span className="font-semibold text-ink-rich">{src.publisher}</span>
                    <span className="text-mute ml-2 font-mono">
                      ({src.sourceType.replace('_', ' ')})
                    </span>
                    {src.notes && <p className="text-mute mt-0.5">{src.notes}</p>}
                  </div>
                  {src.url && src.url.startsWith('http') && (
                    <a
                      href={src.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-brand hover:underline flex items-center gap-1 font-semibold"
                    >
                      <span>Visit Source</span>
                      <ExternalLink size={12} />
                    </a>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Modal Footer */}
        <div className="mt-6 flex items-center justify-between border-t border-line pt-4 text-xs text-mute">
          <p>
            {!isDemoCase(c) && c.sources && c.sources.length > 0
              ? `${lang === 'bn' ? 'মোট নথিভুক্ত সূত্র' : 'Sources'}: ${c.sources.length}`
              : t.source}
          </p>
          <button
            onClick={onClose}
            className="btn-primary !py-2 !px-5 text-xs shadow-md"
          >
            {t.close}
          </button>
        </div>
      </div>
    </div>
  );
};

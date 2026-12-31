import React from 'react';
import { Language } from '../types';
import { formatNumber } from '../data/i18n';
import { LogOut, Phone } from 'lucide-react';

const LINES: [number: string, en: string, bn: string][] = [
  ['999', 'Emergency', 'জরুরি সেবা'],
  ['109', 'Violence against women and children', 'নারী ও শিশু নির্যাতন'],
  ['1098', 'Child helpline', 'শিশু সহায়তা'],
  ['16430', 'Government legal aid', 'সরকারি আইনি সহায়তা'],
];

/** Helplines, and a fast way off the page for someone who may be watched. */
export const HelpBar: React.FC<{ lang: Language }> = ({ lang }) => {
  const bn = lang === 'bn';
  return (
    <aside className="bg-brand text-white" aria-label={bn ? 'সাহায্যের নম্বর' : 'Helplines'}>
      <div className="max-w-6xl mx-auto px-4 py-4 flex flex-col lg:flex-row lg:items-center gap-3 lg:gap-6">
        <p className="font-semibold shrink-0">{bn ? 'সাহায্য দরকার? ফোন করুন' : 'Need help? Call'}</p>
        <ul className="grid grid-cols-2 sm:flex sm:flex-wrap gap-2 flex-1">
          {LINES.map(([number, en, label]) => (
            <li key={number}>
              <a
                href={`tel:${number}`}
                className="h-full flex items-center gap-2 rounded-xl bg-white/10 border border-white/20 px-3 py-2 hover:bg-white/20 transition-colors"
              >
                <Phone size={14} className="shrink-0 text-gold-light" aria-hidden="true" />
                <span className="leading-tight">
                  <strong className="block tabular-nums">{formatNumber(number, lang)}</strong>
                  <span className="text-xs text-white/85">{bn ? label : en}</span>
                </span>
              </a>
            </li>
          ))}
        </ul>
        <button
          type="button"
          // replace() keeps this page out of the Back button
          onClick={() => window.location.replace('https://www.google.com/search?q=weather')}
          className="self-start lg:self-auto shrink-0 inline-flex items-center gap-2 rounded-xl bg-white text-ink-rich font-semibold text-sm px-4 py-2.5 hover:bg-paper transition-colors"
        >
          <LogOut size={15} aria-hidden="true" />
          {bn ? 'দ্রুত বের হোন' : 'Leave this site fast'}
        </button>
      </div>
    </aside>
  );
};

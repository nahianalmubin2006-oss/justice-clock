import React from 'react';
import { Language } from '../types';
import { I18N } from '../data/i18n';
import { Share2, BookOpen, MessageSquarePlus, Scale, ShieldCheck, HeartHandshake } from 'lucide-react';

interface ActionSectionProps {
  lang: Language;
  onShare: () => void;
  onLearnProcess: () => void;
  onSuggestCorrection: () => void;
}

export const ActionSection: React.FC<ActionSectionProps> = ({
  lang,
  onShare,
  onLearnProcess,
  onSuggestCorrection,
}) => {
  const t = I18N[lang];

  return (
    <section
      id="action"
      className="text-paper relative overflow-hidden"
      // Night gives way to dawn below the buttons
      style={{
        background:
          'linear-gradient(180deg, var(--color-ink-rich) 0%, var(--color-brand-deep) 40%, #3B2F55 72%, #A8505A 88%, var(--color-dawn) 97%, var(--color-gold-light) 100%)',
      }}
      aria-labelledby="acT"
    >
      <div className="max-w-6xl mx-auto px-4 pt-16 pb-44 md:pt-24 md:pb-56 relative">
        <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white/10 border border-white/15 text-xs text-line mb-4">
          <HeartHandshake size={14} className="text-gold-light" />
          <span className="font-semibold tracking-wider uppercase text-[10px]">
            {lang === 'bn' ? 'জনসচেতনতা ও তথ্যসমৃদ্ধ নাগরিক সমাজ' : 'PUBLIC EMPOWERMENT & AWARENESS'}
          </span>
        </div>

        <h2 id="acT" className="font-serif font-bold text-3xl sm:text-4xl lg:text-5xl accent-line text-paper tracking-tight">
          {t.act_title}
        </h2>

        <p className="mt-4 max-w-2xl text-paper/85 text-base sm:text-lg leading-relaxed font-sans">
          {t.act_sub}
        </p>

        {/* Dynamic Tactile Action Buttons */}
        <div className="mt-9 flex flex-wrap gap-4 sm:gap-5">
          <button
            id="shareBtn"
            onClick={onShare}
            className="group btn-light gap-2.5 inline-flex items-center !py-3.5 !px-6 text-sm font-bold shadow-lg hover:shadow-2xl active:scale-[0.98] transition-all"
          >
            <Share2 size={16} className="text-brand group-hover:scale-110 transition-transform" />
            <span>{t.share}</span>
          </button>

          <button
            id="learnBtn"
            onClick={onLearnProcess}
            className="group btn-outline-light gap-2.5 inline-flex items-center !py-3.5 !px-6 text-sm font-semibold hover:border-white hover:bg-white/15 active:scale-[0.98] transition-all shadow-md"
          >
            <BookOpen size={16} className="text-gold-light group-hover:scale-110 transition-transform" />
            <span>{t.learn}</span>
          </button>

          <button
            id="fixBtn"
            onClick={onSuggestCorrection}
            className="group btn-outline-light gap-2.5 inline-flex items-center !py-3.5 !px-6 text-sm font-semibold hover:border-white hover:bg-white/15 active:scale-[0.98] transition-all shadow-md"
          >
            <MessageSquarePlus size={16} className="text-dawn group-hover:scale-110 transition-transform" />
            <span>{t.correct}</span>
          </button>
        </div>
      </div>
    </section>
  );
};

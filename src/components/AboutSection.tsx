import React, { useState } from 'react';
import { Language } from '../types';
import { I18N } from '../data/i18n';
import { ShieldCheck, ChevronDown, Compass } from 'lucide-react';

interface AboutSectionProps {
  lang: Language;
}

export const AboutSection: React.FC<AboutSectionProps> = ({ lang }) => {
  const t = I18N[lang];
  // Start expanded on wide screens and collapsed on phones, where the list is long
  const [isWide] = useState(() => window.matchMedia('(min-width: 768px)').matches);

  return (
    <section id="about" className="max-w-6xl mx-auto px-4 py-16 md:py-24" aria-labelledby="abT">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-4 border-b border-[#E4DED7]">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#8B1E2D] mb-1">
            <Compass size={14} />
            <span>{lang === 'bn' ? 'পদ্ধতি ও নৈতিক মানদণ্ড' : 'METHODOLOGY & STANDARDS'}</span>
          </div>
          <h2 id="abT" className="font-serif font-bold text-3xl sm:text-4xl text-[#161211] tracking-tight">
            {t.about_title}
          </h2>
          <p className="mt-2 text-sm text-[#6B635E] max-w-xl">
            {lang === 'bn'
              ? 'আইনি স্বচ্ছতা, তথ্য যাচাইকরণ এবং অতিবাহিত সময় গণনার পদ্ধতিগত নির্দেশিকা।'
              : 'Methodological framework, verification criteria, and ethical standards governing tracked legal cases.'}
          </p>
        </div>
      </div>

      {/* Methodology Notice Banner */}
      <div className="mt-8 bg-gradient-to-r from-white via-[#FAF8F5] to-white p-5 sm:p-6 rounded-xl border border-[#E4DED7] shadow-xs max-w-3xl">
        <div className="flex items-start gap-3.5">
          <div className="p-2 rounded-lg bg-[#8B1E2D]/10 text-[#8B1E2D] shrink-0 mt-0.5">
            <ShieldCheck size={20} />
          </div>
          <p className="text-sm font-semibold text-[#161211] leading-relaxed">
            {t.proto}
          </p>
        </div>
      </div>

      {/* Curatorial 2-Column Methodology Grid */}
      <div
        id="aboutList"
        className="mt-8 grid md:grid-cols-2 items-start gap-3 sm:gap-8 max-w-5xl"
      >
        {t.about.map(([heading, body], idx) => (
          <details
            key={idx}
            open={isWide}
            className="group bg-white p-4 sm:p-7 rounded-xl border border-[#E4DED7] shadow-xs"
          >
            <summary className="cursor-pointer list-none [&::-webkit-details-marker]:hidden flex items-center justify-between gap-3">
              <h3 className="font-serif font-bold text-base sm:text-xl text-[#161211]">{heading}</h3>
              <ChevronDown
                size={18}
                className="shrink-0 text-[#8B1E2D] transition-transform group-open:rotate-180"
                aria-hidden="true"
              />
            </summary>
            <p className="mt-2.5 text-sm text-[#6B635E] leading-relaxed">{body}</p>
          </details>
        ))}
      </div>
    </section>
  );
};

import React, { useEffect } from 'react';
import { Language } from '../types';
import { I18N } from '../data/i18n';
import { X, Scale, ArrowRight } from 'lucide-react';

interface ProcessModalProps {
  isOpen: boolean;
  lang: Language;
  onClose: () => void;
}

export const ProcessModal: React.FC<ProcessModalProps> = ({ isOpen, lang, onClose }) => {
  const t = I18N[lang];

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    if (isOpen) {
      window.addEventListener('keydown', handleKeyDown);
      document.body.style.overflow = 'hidden';
    }
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = '';
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-ink-rich/70 backdrop-blur-xs animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div
        className="bg-paper text-ink-rich rounded-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto border border-line-strong shadow-2xl p-6 sm:p-8 animate-in zoom-in-95 duration-200"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="processModalTitle"
      >
        <div className="flex justify-between items-start gap-4 border-b border-line pb-4">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-brand/10 text-brand">
              <Scale size={22} />
            </div>
            <h2 id="processModalTitle" className="font-serif font-bold text-2xl text-ink-rich">
              {t.process_t}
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

        <ol className="mt-6 space-y-3.5 text-sm sm:text-base text-ink-rich">
          {t.process.map((step, idx) => (
            <li
              key={idx}
              className="p-3.5 bg-white rounded-xl border border-line shadow-2xs flex items-start gap-3"
            >
              <span className="font-mono text-xs font-bold text-brand px-2 py-0.5 rounded bg-brand/5 border border-brand/15 mt-0.5 shrink-0">
                0{idx + 1}
              </span>
              <span className="leading-relaxed font-medium">{step}</span>
            </li>
          ))}
        </ol>

        <div className="mt-8 border-t border-line pt-4">
          <p className="text-xs text-mute italic leading-relaxed">
            {t.process_n}
          </p>
          <div className="mt-5 flex justify-end">
            <button onClick={onClose} className="btn-primary !py-2 !px-5 text-xs shadow-md">
              {t.close}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

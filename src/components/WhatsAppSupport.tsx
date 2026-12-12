import React, {useEffect, useRef, useState} from 'react';
import {MessageCircle, X} from 'lucide-react';
import {useStore} from '../context/StoreContext';
import {toWhatsAppDigits} from '../utils/format';

export const WhatsAppSupport: React.FC = () => {
  const {storeSettings} = useStore();
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const numbers = [storeSettings.whatsappNumber, storeSettings.secondaryWhatsappNumber]
    .map((n) => (n || '').trim())
    .filter((n, idx, arr) => Boolean(n) && arr.indexOf(n) === idx);

  const messageText = encodeURIComponent(
    'Assalam-o-Alaikum SO Store, I would like assistance with sizing or placing an order.',
  );

  useEffect(() => {
    if (!open) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [open]);

  if (numbers.length === 0) return null;

  if (numbers.length === 1) {
    const href = `https://wa.me/${toWhatsAppDigits(numbers[0])}?text=${messageText}`;
    return (
      <a
        href={href}
        target="_blank"
        rel="noreferrer"
        aria-label="what'sApp contact"
        className="fixed bottom-[76px] right-5 z-30 flex items-center gap-2.5 px-4 py-3 bg-[#000000] text-white border border-dashed rounded-none border-white/50 shadow-lg hover:bg-[#1A1A1A] transition-colors"
      >
        <MessageCircle className="w-4 h-4 text-[#D4D4D4]" />
        <span className="text-xs tracking-[0.12em] font-medium hidden sm:inline">
          what'sApp contact
        </span>
      </a>
    );
  }

  return (
    <div ref={containerRef} className="fixed bottom-[76px] right-5 z-30 flex flex-col items-end gap-2">
      {open && (
        <div
          role="menu"
          aria-label="WhatsApp contact numbers"
          className="w-60 bg-[#121212] text-white border border-white/25 shadow-2xl p-3 space-y-2"
        >
          <div className="flex items-center justify-between border-b border-white/15 pb-2">
            <span className="text-[11px] uppercase tracking-[0.16em] text-[#D4D4D4] font-medium">
              WhatsApp Support
            </span>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close WhatsApp options"
              className="text-white/60 hover:text-white cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
          <div className="space-y-1.5">
            {numbers.map((num, idx) => (
              <a
                key={num}
                role="menuitem"
                href={`https://wa.me/${toWhatsAppDigits(num)}?text=${messageText}`}
                target="_blank"
                rel="noreferrer"
                onClick={() => setOpen(false)}
                className="flex items-center justify-between px-3 py-2.5 bg-[#1A1A1A] border border-white/15 hover:border-white hover:bg-[#262626] transition-colors text-xs"
              >
                <span className="flex items-center gap-2">
                  <MessageCircle className="w-3.5 h-3.5 text-[#D4D4D4]" />
                  <span className="font-mono-num tracking-wide">{num}</span>
                </span>
                <span className="text-[10px] uppercase tracking-[0.12em] text-white/55">
                  Line {idx + 1}
                </span>
              </a>
            ))}
          </div>
        </div>
      )}

      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-label="what'sApp contact"
        className="flex items-center gap-2.5 px-4 py-3 bg-[#000000] text-white border border-dashed rounded-none border-white/50 shadow-lg hover:bg-[#1A1A1A] transition-colors cursor-pointer"
      >
        <MessageCircle className="w-4 h-4 text-[#D4D4D4]" />
        <span className="text-xs tracking-[0.12em] font-medium hidden sm:inline">
          what'sApp contact
        </span>
      </button>
    </div>
  );
};

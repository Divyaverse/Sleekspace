'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, BadgePercent, ArrowRight, Sparkles } from 'lucide-react';

export default function OfferPopup({ onOpenModal }) {
  const [isVisible, setIsVisible] = useState(false);
  const [hasDismissed, setHasDismissed] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      if (hasDismissed) return;

      // Trigger pop-up once user scrolls down 400px
      if (window.scrollY > 400) {
        setIsVisible(true);
      }
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, [hasDismissed]);

  const handleClose = () => {
    setIsVisible(false);
    setHasDismissed(true); // Don't trigger again in current session
  };

  const handleClaimOffer = () => {
    setIsVisible(false);
    setHasDismissed(true);
    onOpenModal(); // Open main enquiry form modal
  };

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          key="offers-modal"
          initial={{ opacity: 0, scale: 0.92, y: 40 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.92, y: 40 }}
          transition={{ type: 'spring', damping: 24, stiffness: 220 }}
          className="fixed bottom-3 left-3 right-3 sm:left-auto sm:bottom-6 sm:right-6 z-[55] w-auto sm:w-full sm:max-w-md max-h-[85dvh] overflow-y-auto dark-scrollbar bg-[#121212] border-2 border-amber-400 rounded-2xl sm:rounded-3xl p-4 sm:p-6 shadow-2xl"
        >
          {/* Catchy Decorative Elements */}
          <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-br from-amber-400 to-orange-500 blur-2xl opacity-20 pointer-events-none" />
          <div className="absolute -bottom-10 -left-10 w-28 h-28 bg-forest-500/10 blur-2xl pointer-events-none" />
          <div className="absolute top-0 left-0 w-full h-[4px] bg-gradient-to-r from-amber-400 via-orange-500 to-forest-500 pointer-events-none" />

          {/* Header row with Badge + Accessible Close Button */}
          <div className="relative z-20 flex items-center justify-between gap-2 mb-3 sm:mb-4">
            <div className="inline-flex items-center gap-1.5 bg-gradient-to-r from-amber-500 to-orange-600 text-neutral-900 px-3 sm:px-3.5 py-1 sm:py-1.5 rounded-full text-[10px] font-extrabold uppercase tracking-widest shadow-md">
              <Sparkles className="w-3.5 h-3.5 animate-pulse shrink-0" />
              <span>Limited Offer</span>
            </div>

            <button
              type="button"
              onClick={handleClose}
              className="relative z-30 w-10 h-10 -mr-1 -mt-1 rounded-full bg-neutral-900 border border-neutral-600 hover:border-neutral-400 text-neutral-200 hover:text-white flex items-center justify-center transition-all cursor-pointer active:scale-95 shrink-0 shadow-md"
              aria-label="Dismiss Offer"
            >
              <X className="w-4 h-4 pointer-events-none" />
            </button>
          </div>

          {/* Heading */}
          <h3 className="font-serif text-lg sm:text-2xl text-white font-normal leading-snug mb-2 sm:mb-3 relative z-10">
            Upgrade Your Home with <br />
            <span className="font-bold text-transparent bg-clip-text bg-gradient-to-r from-amber-300 via-amber-400 to-orange-400">
              Zero Down Payment EMI
            </span>
          </h3>

          <p className="text-neutral-300 text-xs font-light tracking-wide leading-relaxed mb-4 sm:mb-5 relative z-10">
            Get premium, water-proof and termite-proof UPVC interiors with easy finance options in association with <strong className="text-white">REAL PLAST®</strong>.
          </p>

          {/* Offer Details Box */}
          <div className="bg-gradient-to-r from-forest-900 to-forest-950 border border-forest-800 p-3.5 sm:p-4 rounded-2xl mb-4 sm:mb-6 shadow-inner grid grid-cols-2 gap-3 items-center relative z-10">
            <div className="flex flex-col min-w-0">
              <span className="text-neutral-400 text-[8px] uppercase tracking-wider font-mono">Pricing Standard</span>
              <span className="text-white text-xs sm:text-base font-bold font-sans leading-tight mt-0.5">Kitchens Starting @</span>
              <span className="text-amber-400 text-base sm:text-xl font-extrabold font-mono mt-0.5">₹29,999 Only</span>
            </div>
            
            <div className="flex flex-col text-right min-w-0">
              <span className="text-neutral-400 text-[8px] uppercase tracking-wider font-mono">Interest Rate</span>
              <span className="text-white text-xs sm:text-base font-bold font-sans leading-tight mt-0.5">Zero Processing Fee</span>
              <span className="text-forest-400 text-[10px] sm:text-xs font-bold uppercase tracking-wider mt-0.5">0% Down Payment</span>
            </div>
          </div>

          {/* CTA Button */}
          <button
            type="button"
            onClick={handleClaimOffer}
            className="relative z-10 cursor-pointer w-full bg-gradient-to-r from-amber-400 to-orange-500 hover:from-amber-500 hover:to-orange-600 text-neutral-900 font-extrabold py-3 sm:py-3.5 px-5 sm:px-6 rounded-xl text-xs uppercase tracking-widest shadow-lg transition-transform hover:-translate-y-0.5 active:scale-[0.98] flex items-center justify-center gap-2 group"
          >
            <BadgePercent className="w-4 h-4 shrink-0" />
            Claim Free Estimate
            <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform shrink-0" />
          </button>
        </motion.div>
      )}

      {hasDismissed && !isVisible && (
        <motion.button
          key="offers-revisit-btn"
          type="button"
          initial={{ opacity: 0, scale: 0.6, y: 50 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.6, y: 50 }}
          transition={{ type: 'spring', damping: 15, stiffness: 150 }}
          onClick={() => {
            setIsVisible(true);
            setHasDismissed(false);
          }}
          className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-[55] bg-gradient-to-r from-amber-400 to-orange-500 hover:from-amber-500 hover:to-orange-600 text-neutral-900 w-12 h-12 sm:w-14 sm:h-14 rounded-full shadow-2xl flex items-center justify-center cursor-pointer transition-all duration-300 hover:scale-110 active:scale-95 group border-2 border-white/20"
          aria-label="Reopen Special Offer"
        >
          <BadgePercent className="w-6 h-6 sm:w-7 sm:h-7 text-neutral-900 animate-pulse" />
          <span className="hidden sm:block absolute right-16 bg-neutral-950 text-white text-[10px] font-extrabold uppercase tracking-widest px-3 py-1.5 rounded-xl opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none whitespace-nowrap shadow-xl border border-neutral-800">
            % View Special Offer
          </span>
        </motion.button>
      )}
    </AnimatePresence>
  );
}

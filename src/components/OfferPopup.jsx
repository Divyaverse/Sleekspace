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
          initial={{ opacity: 0, scale: 0.85, y: 100 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.85, y: 50 }}
          transition={{ type: 'spring', damping: 20, stiffness: 100 }}
          className="fixed bottom-6 right-6 z-40 w-full max-w-sm sm:max-w-md bg-[#121212] border-2 border-amber-400 rounded-3xl p-6 shadow-2xl overflow-hidden"
        >
          {/* Catchy Decorative Elements */}
          <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-br from-amber-400 to-orange-500 blur-2xl opacity-20 pointer-events-none" />
          <div className="absolute -bottom-10 -left-10 w-28 h-28 bg-forest-500/10 blur-2xl pointer-events-none" />
          <div className="absolute top-0 left-0 w-full h-[4px] bg-gradient-to-r from-amber-400 via-orange-500 to-forest-500" />

          {/* Close Button */}
          <button
            onClick={handleClose}
            className="absolute top-4 right-4 w-7 h-7 rounded-full bg-neutral-900/80 border border-neutral-800 hover:border-neutral-700 text-neutral-400 hover:text-white flex items-center justify-center transition-colors cursor-pointer"
            aria-label="Dismiss Offer"
          >
            <X className="w-3.5 h-3.5" />
          </button>

          {/* Catchy Badge */}
          <div className="inline-flex items-center gap-1.5 bg-gradient-to-r from-amber-500 to-orange-600 text-neutral-900 px-3.5 py-1.5 rounded-full text-[10px] font-extrabold uppercase tracking-widest mb-4 shadow-md">
            <Sparkles className="w-3.5 h-3.5 animate-pulse" />
            <span>Limited Offer</span>
          </div>

          {/* Heading */}
          <h3 className="font-serif text-xl sm:text-2xl text-white font-normal leading-snug mb-3">
            Upgrade Your Home with <br />
            <span className="font-bold text-transparent bg-clip-text bg-gradient-to-r from-amber-300 via-amber-400 to-orange-400">
              Zero Down Payment EMI
            </span>
          </h3>

          <p className="text-neutral-300 text-xs font-light tracking-wide leading-relaxed mb-5">
            Get premium, water-proof and termite-proof UPVC interiors with easy finance options in association with <strong className="text-white">REAL PLAST®</strong>.
          </p>

          {/* Offer Details Box */}
          <div className="bg-gradient-to-r from-forest-900 to-forest-950 border border-forest-800 p-4 rounded-2xl mb-6 shadow-inner flex items-center justify-between">
            <div className="flex flex-col">
              <span className="text-neutral-400 text-[8px] uppercase tracking-wider font-mono">Pricing Standard</span>
              <span className="text-white text-base font-bold font-sans">Kitchens Starting @</span>
              <span className="text-amber-400 text-xl font-extrabold font-mono mt-0.5">₹29,999 Only</span>
            </div>
            
            <div className="flex flex-col text-right">
              <span className="text-neutral-400 text-[8px] uppercase tracking-wider font-mono">Interest Rate</span>
              <span className="text-white text-base font-bold font-sans">Zero Processing Fee</span>
              <span className="text-forest-400 text-xs font-bold uppercase tracking-wider mt-0.5">0% Down Payment</span>
            </div>
          </div>

          {/* CTA Button */}
          <button
            onClick={handleClaimOffer}
            className="cursor-pointer w-full bg-gradient-to-r from-amber-400 to-orange-500 hover:from-amber-500 hover:to-orange-600 text-neutral-900 font-extrabold py-3.5 px-6 rounded-xl text-xs uppercase tracking-widest shadow-lg transition-transform hover:-translate-y-0.5 active:translate-y-0 flex items-center justify-center gap-2 group"
          >
            <BadgePercent className="w-4 h-4" />
            Claim Free Estimate
            <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
          </button>
        </motion.div>
      )}

      {hasDismissed && !isVisible && (
        <motion.button
          key="offers-revisit-btn"
          initial={{ opacity: 0, scale: 0.6, y: 50 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.6, y: 50 }}
          transition={{ type: 'spring', damping: 15, stiffness: 150 }}
          onClick={() => {
            setIsVisible(true);
            setHasDismissed(false);
          }}
          className="fixed bottom-6 right-6 z-40 bg-gradient-to-r from-amber-400 to-orange-500 hover:from-amber-500 hover:to-orange-600 text-neutral-900 w-14 h-14 rounded-full shadow-2xl flex items-center justify-center cursor-pointer transition-all duration-300 hover:scale-110 group border-2 border-white/20"
          aria-label="Reopen Special Offer"
        >
          <BadgePercent className="w-7 h-7 text-neutral-900 animate-pulse" />
          <span className="absolute right-16 bg-neutral-950 text-white text-[10px] font-extrabold uppercase tracking-widest px-3 py-1.5 rounded-xl opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none whitespace-nowrap shadow-xl border border-neutral-800">
            % View Special Offer
          </span>
        </motion.button>
      )}
    </AnimatePresence>
  );
}

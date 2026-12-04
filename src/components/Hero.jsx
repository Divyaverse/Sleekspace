'use client';

import { motion } from 'framer-motion';

export default function Hero({ onOpenModal }) {
  const handleScrollToLookbook = () => {
    const target = document.getElementById('lookbook');
    if (target) {
      target.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleScrollToSocialWork = () => {
    const target = document.getElementById('social-work');
    if (target) {
      target.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <section className="relative w-full min-h-[100dvh] py-24 sm:py-0 overflow-hidden flex items-center justify-center">
      {/* Video Container with Watermark Crop */}
      <div className="absolute inset-0 w-full h-full select-none pointer-events-none">
        <video
          autoPlay
          loop
          muted
          playsInline
          preload="metadata"
          className="absolute inset-0 w-full h-full object-cover object-center scale-[1.05] brightness-[0.8] z-0"
          src="/video/intro.mp4"
        />
        {/* Contrast Overlay */}
        <div className="absolute inset-0 bg-black/40" />
      </div>

      {/* Foreground Typographic Overlay */}
      <div className="relative z-10 max-w-4xl mx-auto px-5 sm:px-6 text-center text-white flex flex-col items-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: 'easeOut' }}
          className="mb-3"
        >
          <span className="text-[11px] sm:text-xs md:text-sm font-semibold uppercase tracking-[0.22em] sm:tracking-[0.3em] text-oak-300">
            Digital Interior Showroom
          </span>
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, delay: 0.15, ease: 'easeOut' }}
          className="font-serif text-3xl sm:text-5xl md:text-6xl font-light leading-[1.15] tracking-tight mb-6 sm:mb-8 text-neutral-50"
        >
          Elevate Your Home with the <br className="hidden sm:inline" />
          <span className="font-normal italic text-oak-200">Allure of UPVC</span> Furniture
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.3, ease: 'easeOut' }}
          className="text-neutral-200 max-w-xl text-sm sm:text-base font-light tracking-wide mb-8 sm:mb-10 leading-relaxed"
        >
          <span className="text-white font-semibold block mb-2">
            One of the best UPVC interior specialists in Mumbai.
          </span>
          Discover precision-engineered, lead-free installation projects custom built for modern living. Refined craftsmanship, bespoke luxury.
        </motion.p>

        {/* Action Triggers */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.45, ease: 'easeOut' }}
          className="flex flex-col sm:flex-row gap-3 sm:gap-4 items-center justify-center w-full sm:w-auto max-w-xs sm:max-w-none"
        >
          <button
            type="button"
            onClick={onOpenModal}
            className="cursor-pointer w-full sm:w-auto bg-forest-700 hover:bg-forest-600 text-white px-7 sm:px-8 py-3.5 sm:py-4 rounded-full text-xs font-semibold uppercase tracking-widest transition-all duration-300 shadow-md hover:-translate-y-0.5 active:scale-[0.98]"
          >
            Instant Enquiry
          </button>
          <button
            type="button"
            onClick={handleScrollToSocialWork}
            className="cursor-pointer w-full sm:w-auto bg-white text-forest-950 hover:bg-neutral-100 px-7 sm:px-8 py-3.5 sm:py-4 rounded-full text-xs font-semibold uppercase tracking-widest transition-all duration-300 shadow-md hover:-translate-y-0.5 active:scale-[0.98]"
          >
            Happy Customers
          </button>
          <button
            type="button"
            onClick={handleScrollToLookbook}
            className="cursor-pointer w-full sm:w-auto bg-white/10 hover:bg-white/20 text-white border border-white/30 backdrop-blur-sm px-7 sm:px-8 py-3.5 sm:py-4 rounded-full text-xs font-semibold uppercase tracking-widest transition-all duration-300 hover:-translate-y-0.5 active:scale-[0.98]"
          >
            Explore Lookbook
          </button>
        </motion.div>
      </div>

      {/* Decorative Bottom Scroll indicator */}
      <div className="hidden sm:flex absolute bottom-8 left-1/2 -translate-x-1/2 z-10 flex-col items-center gap-2 text-white/50 text-[10px] tracking-[0.2em] uppercase cursor-pointer select-none" onClick={handleScrollToLookbook}>
        <span>Scroll to Explore</span>
        <motion.div
          animate={{ y: [0, 8, 0] }}
          transition={{ duration: 1.5, repeat: Infinity, ease: 'easeInOut' }}
          className="w-1 h-3 rounded-full bg-oak-300"
        />
      </div>
    </section>
  );
}

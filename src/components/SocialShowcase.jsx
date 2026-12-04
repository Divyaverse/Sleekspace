'use client';

import { useState, useEffect, useCallback, useMemo } from 'react';
import { Play, Star, MessageSquare, ChevronLeft, ChevronRight, CheckCircle2 } from 'lucide-react';
import { motion } from 'framer-motion';
import { TESTIMONIALS, YOUTUBE_VIDEOS } from '@/data/catalog';

/**
 * Computes a sliding window of visible pagination indicators (max 5)
 * Centered around activeIndex with strict bounds handling
 */
export function getPaginationWindow(totalSlides, activeIndex, maxVisible = 5) {
  if (totalSlides <= 0) return [];
  if (totalSlides <= maxVisible) {
    return Array.from({ length: totalSlides }, (_, i) => i);
  }

  const half = Math.floor(maxVisible / 2);
  let start = 0;

  if (activeIndex <= half) {
    start = 0;
  } else if (activeIndex >= totalSlides - 1 - half) {
    start = totalSlides - maxVisible;
  } else {
    start = activeIndex - half;
  }

  start = Math.max(0, Math.min(start, totalSlides - maxVisible));
  return Array.from({ length: maxVisible }, (_, i) => start + i);
}

export default function SocialShowcase() {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [visibleCards, setVisibleCards] = useState(3);
  const [isHovered, setIsHovered] = useState(false);
  const [touchStartX, setTouchStartX] = useState(null);

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth < 640) {
        setVisibleCards(1);
      } else if (window.innerWidth < 1024) {
        setVisibleCards(2);
      } else {
        setVisibleCards(3);
      }
    };
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const totalSlides = Math.max(1, TESTIMONIALS.length - visibleCards + 1);
  const maxIndex = Math.max(0, TESTIMONIALS.length - visibleCards);
  const clampedIndex = Math.min(Math.max(0, currentIndex), maxIndex);

  const next = useCallback(() => {
    setCurrentIndex((prev) => {
      const currentMax = Math.max(0, TESTIMONIALS.length - visibleCards);
      const safePrev = Math.min(prev, currentMax);
      return safePrev >= currentMax ? 0 : safePrev + 1;
    });
  }, [visibleCards]);

  const prev = useCallback(() => {
    setCurrentIndex((prev) => {
      const currentMax = Math.max(0, TESTIMONIALS.length - visibleCards);
      const safePrev = Math.min(prev, currentMax);
      return safePrev <= 0 ? currentMax : safePrev - 1;
    });
  }, [visibleCards]);

  // Autoplay (pauses on user hover or touch)
  useEffect(() => {
    if (isHovered || totalSlides <= 1) return;
    const interval = setInterval(() => {
      next();
    }, 5000);
    return () => clearInterval(interval);
  }, [isHovered, next, totalSlides]);

  // Touch handlers for mobile swipe navigation
  const handleTouchStart = (e) => {
    setIsHovered(true);
    setTouchStartX(e.touches[0].clientX);
  };

  const handleTouchEnd = (e) => {
    setIsHovered(false);
    if (touchStartX === null) return;
    const touchEndX = e.changedTouches[0].clientX;
    const diff = touchStartX - touchEndX;
    if (diff > 45) {
      next();
    } else if (diff < -45) {
      prev();
    }
    setTouchStartX(null);
  };

  // Sliding window pagination: max 5 visible indicators
  const visibleDots = useMemo(() => {
    return getPaginationWindow(totalSlides, clampedIndex, 5);
  }, [totalSlides, clampedIndex]);

  return (
    <section id="social-work" className="py-16 sm:py-20 lg:py-24 bg-[#142e26]/5 border-t border-neutral-200/40 relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        
        {/* Testimonials (Happy Customers) Sub-section */}
        <div 
          className="mb-16 sm:mb-20 lg:mb-24"
          onMouseEnter={() => setIsHovered(true)}
          onMouseLeave={() => setIsHovered(false)}
        >
          <div className="text-center mb-10 sm:mb-14 lg:mb-16">
            <span className="text-[11px] sm:text-xs font-semibold uppercase tracking-[0.25em] text-forest-700">
              Verified Feedback
            </span>
            <h2 className="font-serif text-2xl sm:text-3xl md:text-4xl font-light text-neutral-900 mt-2 mb-3 sm:mb-4">
              Happy Customers
            </h2>
            <div className="w-12 sm:w-16 h-[1px] bg-oak-500 mx-auto my-4 sm:my-6" />
            <p className="text-neutral-500 text-xs sm:text-sm font-light tracking-wide max-w-md mx-auto px-2">
              Read real feedback from homeowners and commercial partners who upgraded to SleekSpace UPVC.
            </p>
          </div>

          {/* Carousel Viewport Container */}
          <div 
            className="relative px-0 sm:px-12"
            onTouchStart={handleTouchStart}
            onTouchEnd={handleTouchEnd}
          >
            
            {/* Desktop Left Control Arrow */}
            {totalSlides > 1 && (
              <button
                onClick={prev}
                className="absolute left-0 top-1/2 -translate-y-1/2 z-20 w-11 h-11 rounded-full border border-neutral-200/80 bg-white/95 backdrop-blur-xs hidden sm:flex items-center justify-center text-neutral-700 hover:bg-forest-600 hover:text-white hover:border-forest-600 transition-all duration-300 cursor-pointer shadow-md active:scale-95 disabled:opacity-40"
                aria-label="Previous reviews"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
            )}

            {/* Desktop Right Control Arrow */}
            {totalSlides > 1 && (
              <button
                onClick={next}
                className="absolute right-0 top-1/2 -translate-y-1/2 z-20 w-11 h-11 rounded-full border border-neutral-200/80 bg-white/95 backdrop-blur-xs hidden sm:flex items-center justify-center text-neutral-700 hover:bg-forest-600 hover:text-white hover:border-forest-600 transition-all duration-300 cursor-pointer shadow-md active:scale-95 disabled:opacity-40"
                aria-label="Next reviews"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            )}

            <div className="overflow-hidden w-full py-3 sm:py-4">
              <motion.div
                className="flex items-stretch"
                animate={{ x: `-${clampedIndex * (100 / TESTIMONIALS.length)}%` }}
                transition={{ type: "spring", stiffness: 220, damping: 28 }}
                style={{ width: `${(TESTIMONIALS.length / visibleCards) * 100}%` }}
              >
                {TESTIMONIALS.map((t, idx) => (
                  <div
                    key={idx}
                    className="px-2 sm:px-3"
                    style={{ width: `${100 / TESTIMONIALS.length}%` }}
                  >
                    <div className="bg-white border border-neutral-200/60 p-5 sm:p-7 md:p-8 rounded-2xl sm:rounded-3xl shadow-xs hover:shadow-md transition-shadow duration-300 relative flex flex-col justify-between h-full min-h-[290px] sm:min-h-[280px]">
                      <div className="absolute top-4 sm:top-6 right-5 sm:right-8 text-neutral-100 font-serif text-5xl sm:text-6xl select-none pointer-events-none leading-none">
                        “
                      </div>
                      <div>
                        {/* Stars & Verified Badge */}
                        <div className="flex flex-wrap items-center justify-between gap-2 mb-4 sm:mb-5">
                          <div className="flex gap-1" aria-label="5 out of 5 stars">
                            {[...Array(5)].map((_, i) => (
                              <Star key={i} className="w-3.5 h-3.5 sm:w-4 sm:h-4 fill-oak-400 text-oak-400" />
                            ))}
                          </div>
                          <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-emerald-700 bg-emerald-50 px-2 sm:px-2.5 py-0.5 rounded-full border border-emerald-200/80 shrink-0">
                            <CheckCircle2 className="w-3 h-3 text-emerald-600 shrink-0" />
                            Verified Customer
                          </span>
                        </div>
                        <p className="text-neutral-700 text-xs sm:text-sm font-light leading-relaxed mb-5 relative z-10 italic">
                          &ldquo;{t.quote}&rdquo;
                        </p>
                      </div>
                      <div className="border-t border-neutral-100 pt-3.5 sm:pt-4 mt-auto">
                        <h4 className="font-serif text-sm font-semibold text-neutral-950">
                          {t.name}
                        </h4>
                        <span className="text-[10px] sm:text-[11px] text-neutral-500 uppercase tracking-wider block mt-0.5">
                          {t.role}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </motion.div>
            </div>

            {/* Pagination Indicators & Mobile Controls (Max 5 Dots Visible) */}
            {totalSlides > 1 && (
              <div className="flex items-center justify-center gap-3 sm:gap-2.5 mt-6 sm:mt-8">
                {/* Mobile Prev Arrow */}
                <button
                  onClick={prev}
                  className="sm:hidden w-8 h-8 rounded-full border border-neutral-200 bg-white text-neutral-700 flex items-center justify-center shadow-xs active:scale-95 cursor-pointer hover:bg-forest-50 hover:text-forest-700 transition-colors"
                  aria-label="Previous customer review"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>

                {/* Visible Dots Window: strictly max 5 buttons in the DOM */}
                <div 
                  className="flex items-center gap-2 sm:gap-2.5" 
                  role="tablist" 
                  aria-label="Customer reviews pagination"
                >
                  {visibleDots.map((slideIndex) => {
                    const isActive = clampedIndex === slideIndex;
                    return (
                      <button
                        key={slideIndex}
                        onClick={() => setCurrentIndex(slideIndex)}
                        role="tab"
                        aria-selected={isActive}
                        aria-label={`Go to slide ${slideIndex + 1} of ${totalSlides}`}
                        className={`h-2.5 rounded-full transition-all duration-300 cursor-pointer focus:outline-hidden focus:ring-2 focus:ring-forest-500/40 ${
                          isActive
                            ? 'w-7 sm:w-8 bg-forest-600 shadow-xs'
                            : 'w-2.5 bg-neutral-300 hover:bg-neutral-400'
                        }`}
                      />
                    );
                  })}
                </div>

                {/* Mobile Next Arrow */}
                <button
                  onClick={next}
                  className="sm:hidden w-8 h-8 rounded-full border border-neutral-200 bg-white text-neutral-700 flex items-center justify-center shadow-xs active:scale-95 cursor-pointer hover:bg-forest-50 hover:text-forest-700 transition-colors"
                  aria-label="Next customer review"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            )}

          </div>
        </div>

        {/* YouTube Showcase Sub-section */}
        <div id="brand">
          <div className="text-center mb-10 sm:mb-14 lg:mb-16">
            <span className="text-[11px] sm:text-xs font-semibold uppercase tracking-[0.25em] text-forest-700">
              Our Visual Portfolio
            </span>
            <h2 className="font-serif text-2xl sm:text-3xl md:text-4xl font-light text-neutral-900 mt-2 mb-3 sm:mb-4">
              Our YouTube Channel
            </h2>
            <div className="w-12 sm:w-16 h-[1px] bg-oak-500 mx-auto my-4 sm:my-6" />
            <p className="text-neutral-500 text-xs sm:text-sm font-light tracking-wide max-w-md mx-auto px-2">
              Watch step-by-step installation walkthroughs and structural strength tests live from the job sites.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8">
            {YOUTUBE_VIDEOS.map((vid) => (
              <a
                href={vid.url}
                target="_blank"
                rel="noopener noreferrer"
                key={vid.id}
                className="group flex flex-col bg-white border border-neutral-200/50 rounded-2xl sm:rounded-3xl overflow-hidden shadow-sm hover:shadow-lg transition-all duration-300"
              >
                {/* Thumbnail Container */}
                <div className="relative aspect-video w-full overflow-hidden bg-neutral-950">
                  <img
                    src={vid.thumbnail}
                    alt={vid.title}
                    loading="lazy"
                    decoding="async"
                    className="w-full h-full object-cover opacity-80 group-hover:scale-105 transition-transform duration-500"
                  />
                  {/* Play Button Overlay */}
                  <div className="absolute inset-0 bg-black/30 group-hover:bg-black/45 transition-colors flex items-center justify-center">
                    <div className="w-12 h-12 rounded-full bg-red-600 group-hover:bg-red-500 text-white flex items-center justify-center shadow-lg transition-transform group-hover:scale-110 duration-300">
                      <Play className="w-5 h-5 fill-white ml-0.5" />
                    </div>
                  </div>
                  {/* Duration Tag */}
                  <div className="absolute bottom-3 right-3 bg-neutral-950/80 text-white text-[9px] font-mono px-2 py-0.5 rounded">
                    {vid.duration}
                  </div>
                </div>

                {/* Video Info */}
                <div className="p-6">
                  <span className="text-red-600 text-[9px] font-bold uppercase tracking-widest font-mono block mb-1">
                    YouTube Video
                  </span>
                  <h4 className="font-serif text-sm font-medium text-neutral-900 leading-snug group-hover:text-forest-600 transition-colors">
                    {vid.title}
                  </h4>
                  <div className="text-[10px] text-neutral-400 font-light mt-3 flex items-center gap-1">
                    <MessageSquare className="w-3.5 h-3.5" />
                    <span>Watch project installation walkthrough</span>
                  </div>
                </div>
              </a>
            ))}
          </div>
        </div>

      </div>
    </section>
  );
}

'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { HelpCircle, ChevronDown } from 'lucide-react';
import { FAQ_ITEMS } from '@/data/catalog';

export default function FAQ() {
  const [openIdx, setOpenIdx] = useState(null);

  const toggleFAQ = (idx) => {
    setOpenIdx(openIdx === idx ? null : idx);
  };

  return (
    <section id="faq" className="py-16 sm:py-24 bg-[#faf9f6] border-t border-neutral-200/40 relative">
      <div className="max-w-4xl mx-auto px-4 sm:px-6">
        
        {/* Header */}
        <div className="text-center mb-10 sm:mb-16">
          <span className="text-[11px] sm:text-xs font-semibold uppercase tracking-[0.25em] text-forest-700">
            Common Inquiries
          </span>
          <h2 className="font-serif text-2xl sm:text-3xl md:text-4xl font-light text-neutral-900 mt-2 mb-3 sm:mb-4">
            Frequently Asked Questions
          </h2>
          <div className="w-12 sm:w-16 h-[1px] bg-oak-500 mx-auto my-4 sm:my-6" />
          <p className="text-neutral-500 text-xs sm:text-sm font-light tracking-wide max-w-md mx-auto">
            Everything you need to know about SleekSpace UPVC installations, warranties, co-branding, and EMI options.
          </p>
        </div>

        {/* FAQ Accordion List */}
        <div className="space-y-4">
          {FAQ_ITEMS.map((item, idx) => {
            const isOpen = openIdx === idx;
            return (
              <div
                key={idx}
                className="bg-white border border-neutral-200/50 rounded-2xl overflow-hidden shadow-sm transition-all duration-300"
              >
                <button
                  type="button"
                  onClick={() => toggleFAQ(idx)}
                  className="w-full flex items-center justify-between p-4 sm:p-6 text-left cursor-pointer focus:outline-none group"
                >
                  <div className="flex items-center gap-3 pr-3">
                    <HelpCircle className="w-5 h-5 text-oak-400 group-hover:text-forest-600 transition-colors shrink-0" />
                    <span className="font-serif text-sm sm:text-base text-neutral-900 font-medium tracking-wide">
                      {item.q}
                    </span>
                  </div>
                  <ChevronDown
                    className={`w-4 h-4 text-neutral-400 group-hover:text-neutral-700 transition-transform duration-300 shrink-0 ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>

                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.3, ease: 'easeInOut' }}
                    >
                      <div className="px-4 sm:px-6 pb-5 sm:pb-6 pt-3 sm:pt-2 sm:pl-14 border-t border-neutral-100 text-neutral-600 text-xs sm:text-sm font-light tracking-wide leading-relaxed bg-neutral-50/40">
                        {item.a}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>

      </div>
    </section>
  );
}

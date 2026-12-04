'use client';

import { ShieldCheck, Leaf, Sparkles, CheckCircle2 } from 'lucide-react';
import { TRUST_CREDENTIALS } from '@/data/catalog';

export default function Trust() {
  const { certifications, sustainability } = TRUST_CREDENTIALS;

  return (
    <section className="py-16 sm:py-24 bg-[#142e26] text-[#eef5f2] relative overflow-hidden">
      {/* Decorative background grid blur */}
      <div className="absolute inset-0 bg-[linear-gradient(to_bottom,rgba(20,46,38,0)_0%,rgba(10,23,20,0.5)_100%)] z-0" />
      <div className="hidden sm:block absolute top-1/2 left-1/4 -translate-y-1/2 w-96 h-96 rounded-full bg-forest-700/10 blur-[120px] pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-center">
          
          {/* Trust Left Panel */}
          <div className="lg:col-span-5 flex flex-col items-start">
            <span className="text-xs font-semibold uppercase tracking-[0.25em] text-oak-300 mb-3">
              Accreditation & Standards
            </span>
            <h2 className="font-serif text-3xl md:text-4xl font-light text-white mb-6 leading-tight">
              We Belong <br />
              <span className="font-normal italic text-oak-200">to Nature</span>
            </h2>
            <div className="w-12 h-[1px] bg-oak-500 mb-8" />
            <p className="text-neutral-300 font-light text-sm tracking-wide leading-relaxed mb-8 max-w-sm">
              {sustainability.description}
            </p>

            {/* Environmental Badges */}
            <div className="flex flex-wrap gap-3 sm:gap-4">
              <div className="flex items-center gap-2 bg-white/5 border border-white/10 px-4 py-2.5 rounded-full backdrop-blur-sm">
                <Leaf className="w-4 h-4 text-oak-300" />
                <span className="text-[10px] font-semibold uppercase tracking-wider text-neutral-200">
                  {sustainability.leadFree}
                </span>
              </div>
              <div className="flex items-center gap-2 bg-white/5 border border-white/10 px-4 py-2.5 rounded-full backdrop-blur-sm">
                <Sparkles className="w-4 h-4 text-oak-300" />
                <span className="text-[10px] font-semibold uppercase tracking-wider text-neutral-200">
                  {sustainability.recyclable}
                </span>
              </div>
            </div>
          </div>

          {/* Trust Right Panel (Grid of Cards) */}
          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-5 sm:gap-6 w-full">
            
            {/* Certification Card 1 */}
            <div className="bg-forest-900/40 border border-white/5 p-6 sm:p-8 rounded-2xl backdrop-blur-md flex flex-col justify-between min-h-[13rem] sm:h-56 hover:border-oak-500/30 transition-all duration-300">
              <div className="flex items-center justify-between">
                <div className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center">
                  <ShieldCheck className="w-5 h-5 text-oak-300" />
                </div>
                <span className="text-[8px] tracking-[0.2em] font-mono text-neutral-400 uppercase">
                  Quality Audit
                </span>
              </div>
              <div className="mt-8">
                <h3 className="font-serif text-lg text-white mb-2 font-normal">
                  {certifications[0].title}
                </h3>
                <p className="text-xs text-neutral-400 font-light tracking-wide leading-relaxed">
                  {certifications[0].detail}
                </p>
              </div>
            </div>

            {/* Certification Card 2 */}
            <div className="bg-forest-900/40 border border-white/5 p-6 sm:p-8 rounded-2xl backdrop-blur-md flex flex-col justify-between min-h-[13rem] sm:h-56 hover:border-oak-500/30 transition-all duration-300">
              <div className="flex items-center justify-between">
                <div className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center">
                  <CheckCircle2 className="w-5 h-5 text-oak-300" />
                </div>
                <span className="text-[8px] tracking-[0.2em] font-mono text-neutral-400 uppercase">
                  Green Building
                </span>
              </div>
              <div className="mt-8">
                <h3 className="font-serif text-lg text-white mb-2 font-normal">
                  {certifications[1].title}
                </h3>
                <p className="text-xs text-neutral-400 font-light tracking-wide leading-relaxed">
                  {certifications[1].detail}
                </p>
              </div>
            </div>

          </div>

        </div>
      </div>
    </section>
  );
}

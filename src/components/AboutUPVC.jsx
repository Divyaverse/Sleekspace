'use client';

import { motion } from 'framer-motion';
import { ShieldAlert, Trees, Droplet, Flame, Settings, PenTool, HeartPulse, Scale, Check } from 'lucide-react';
import { UPVC_BENEFITS, WOOD_COMPARISON } from '@/data/catalog';

// Helper to map benefits to corresponding icons
const BENEFIT_ICONS = [Trees, ShieldAlert, Droplet, Flame, Settings, PenTool, HeartPulse, Scale];

const getIcon = (index) => {
  const IconComponent = BENEFIT_ICONS[index] || Check;
  return <IconComponent className="w-5 h-5 text-oak-400" />;
};

export default function AboutUPVC() {
  return (
    <section id="about-upvc" className="py-16 sm:py-24 bg-[#F9F9F9] border-t border-neutral-200 relative overflow-x-clip">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        
        {/* About Intro Section */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 sm:gap-12 mb-16 sm:mb-20 items-center">
          <div className="lg:col-span-6">
            <span className="text-[11px] sm:text-xs font-semibold uppercase tracking-[0.25em] text-forest-700">
              Why Choose Polymer Technology?
            </span>
            <h2 className="font-serif text-2xl sm:text-3xl md:text-5xl font-light text-neutral-900 mt-2 mb-5 sm:mb-6 leading-tight">
              What is <span className="font-normal italic text-forest-600">Our UPVC Furniture?</span>
            </h2>
            <div className="w-16 h-[1.5px] bg-oak-500 mb-6" />
            
            <p className="text-[#1E293B] font-light text-sm tracking-wide leading-relaxed mb-4">
              UPVC (Unplasticized Polyvinyl Chloride) furniture is a revolutionary, eco-friendly alternative to traditional wooden furniture. It is manufactured using petro-chemical products and polymer technology through a process that generates <strong>0% pollution</strong>.
            </p>
            <p className="text-[#1E293B] font-light text-sm tracking-wide leading-relaxed">
              Highly durable and structurally resilient, it is engineered to replace wood in residential, commercial, and office spaces without compromising on luxury aesthetics or layout versatility.
            </p>
          </div>
          
          <div className="lg:col-span-6 bg-forest-900 text-[#eef5f2] p-6 sm:p-8 md:p-12 rounded-2xl sm:rounded-3xl relative overflow-hidden shadow-xl">
            <div className="absolute top-0 right-0 w-32 h-32 bg-oak-500/10 blur-2xl pointer-events-none" />
            <h3 className="font-serif text-2xl font-light text-white mb-6">
              The Environmental Angle
            </h3>
            <div className="space-y-4 text-xs font-light text-neutral-300 tracking-wide leading-relaxed">
              <p>
                By opting for SleekSpace UPVC installations, we are actively preventing deforestation. Unlike plywood or MDF, which require chopping down forests and bonding fibers with toxic resin binders, UPVC furniture saves trees and protects natural habitats.
              </p>
              <p>
                Furthermore, the raw polymers are processed under strict environmental safeguards with <strong>zero pollution</strong> released. At the end of its exceptionally long life cycle, the panels are <strong>100% recyclable</strong>, promoting a sustainable circular economy.
              </p>
              <div className="flex items-center gap-2 text-oak-300 font-medium text-[10px] uppercase tracking-wider pt-2">
                <Trees className="w-4 h-4" />
                <span>Save Trees • Zero Pollution • 100% Recyclable</span>
              </div>
            </div>
          </div>
        </div>

        {/* 8 Benefits Grid */}
        <div className="mb-16 sm:mb-24">
          <div className="text-center mb-10 sm:mb-12">
            <h3 className="font-serif text-2xl md:text-3xl font-light text-neutral-900 mb-2">
              Key Features & Benefits
            </h3>
            <p className="text-neutral-400 text-xs font-light tracking-widest uppercase">
              Engineered For Lifelong Durability
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {UPVC_BENEFITS.map((benefit, idx) => (
              <motion.div
                whileHover={{ y: -5 }}
                key={idx}
                className="bg-white border border-neutral-200 p-6 rounded-2xl shadow-md hover:shadow-lg transition-all duration-300 flex flex-col justify-between"
              >
                <div>
                  <div className="w-10 h-10 rounded-full bg-forest-50 flex items-center justify-center mb-4 border border-forest-100">
                    {getIcon(idx)}
                  </div>
                  <h4 className="font-serif text-base text-neutral-900 font-medium mb-2">
                    {benefit.title}
                  </h4>
                </div>
                <p className="text-[#1E293B] text-xs font-normal leading-relaxed mt-2">
                  {benefit.desc}
                </p>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Comparison Table */}
        <div className="bg-white border border-neutral-200 rounded-2xl sm:rounded-3xl p-5 sm:p-6 md:p-10 shadow-sm overflow-hidden">
          <div className="text-center mb-8 sm:mb-10">
            <h3 className="font-serif text-2xl font-light text-neutral-900 mb-1">
              Direct Comparison
            </h3>
            <p className="text-neutral-400 text-[10px] font-semibold tracking-wider uppercase">
              How SleekSpace UPVC Outperforms Timber
            </p>
          </div>

          <div className="overflow-x-auto -mx-2 px-2">
            <table className="w-full min-w-[540px] text-left border-collapse">
              <thead>
                <tr className="border-b border-neutral-200">
                  {WOOD_COMPARISON.headers.map((h, i) => (
                    <th
                      key={i}
                      className={`pb-4 text-[11px] font-bold uppercase tracking-wider text-neutral-700 ${
                        i === 0 ? 'w-1/4' : i === 1 ? 'text-forest-700 font-extrabold' : 'text-neutral-500'
                      }`}
                    >
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-200/80 text-xs tracking-wide text-[#1E293B]">
                {WOOD_COMPARISON.rows.map((row, rIdx) => (
                  <tr key={rIdx} className="hover:bg-neutral-50/50 transition-colors">
                    <td className="py-4 pr-4 font-bold text-[#111827] text-[11px] uppercase tracking-wider">
                      {row[0]}
                    </td>
                    <td className="py-4 pr-4 text-forest-900 font-extrabold text-xs tracking-wide">
                      {row[1]}
                    </td>
                    <td className="py-4 text-[#334155] font-normal leading-relaxed">
                      {row[2]}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

      </div>
    </section>
  );
}

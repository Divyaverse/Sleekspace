'use client';

import { useState } from 'react';
import Navbar from '@/components/Navbar';
import Hero from '@/components/Hero';
import AboutUPVC from '@/components/AboutUPVC';
import Showcase from '@/components/Showcase';
import SocialShowcase from '@/components/SocialShowcase';
import Trust from '@/components/Trust';
import FAQ from '@/components/FAQ';
import ContactBanner from '@/components/ContactBanner';
import ContactModal from '@/components/ContactModal';
import OfferPopup from '@/components/OfferPopup';

export default function Home() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState(null);

  return (
    <div id="home" className="relative min-h-screen flex flex-col bg-[#F9F9F9] selection:bg-forest-500 selection:text-white overflow-x-clip">
      {/* Sticky Header Navigation */}
      <Navbar
        onOpenModal={() => setIsModalOpen(true)}
        onSectionScroll={setSelectedCategory}
      />

      {/* Main Sections */}
      <main className="flex-grow">
        
        {/* Full-bleed Showreel Hero */}
        <Hero onOpenModal={() => setIsModalOpen(true)} />

        {/* What is UPVC / Wood Comparison */}
        <AboutUPVC />

        {/* Portfolio Showcase Section */}
        <Showcase
          selectedCategory={selectedCategory}
          setSelectedCategory={setSelectedCategory}
        />

        {/* Customer Reviews & YouTube Channel Showcase */}
        <SocialShowcase />

        {/* Accreditation and Eco trust cards */}
        <Trust />

        {/* FAQs Section */}
        <FAQ />

        {/* Exact Location & 6 Clickable CTA Icons & Offers */}
        <ContactBanner />

      </main>

      {/* Luxury Footer */}
      <footer className="bg-charcoal-900 border-t border-neutral-800 text-neutral-400 py-12">
        <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="flex flex-col items-center md:items-start">
            <span className="font-serif text-lg font-bold tracking-wide text-white">
              SleekSpace
            </span>
            <span className="text-[8px] uppercase tracking-[0.2em] text-oak-400">
              Crafting Comfort, Shaping Style
            </span>
          </div>
          
          <div className="text-center md:text-right text-[10px] text-neutral-600 font-mono">
            © {new Date().getFullYear()} sleekspaceindia.com. All Rights Reserved. <br className="sm:hidden" />
            Designed for elegance, built for longevity.
          </div>
        </div>
      </footer>

      {/* Hidden button to bridge Showcase cards and global ContactModal */}
      <button
        data-modal-trigger
        onClick={() => setIsModalOpen(true)}
        className="hidden"
        aria-hidden="true"
      />

      {/* Accessibility-compliant Form Modal */}
      <ContactModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
      />

      {/* Catchy Scroll-Triggered Offers Pop-up */}
      <OfferPopup onOpenModal={() => setIsModalOpen(true)} />
    </div>
  );
}

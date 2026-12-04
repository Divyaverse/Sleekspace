'use client';

import { Phone, MapPin } from 'lucide-react';
import { SOCIAL_LINKS } from '@/data/catalog';

const WhatsAppIcon = (props) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
    <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/>
  </svg>
);

const FacebookIcon = (props) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
    <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/>
  </svg>
);

const InstagramIcon = (props) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
    <rect x="2" y="2" width="20" height="20" rx="5" ry="5"/>
    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/>
    <line x1="17.5" y1="6.5" x2="17.51" y2="6.5"/>
  </svg>
);

const YoutubeIcon = (props) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
    <path d="M22.54 6.42a2.78 2.78 0 0 0-1.94-2C18.88 4 12 4 12 4s-6.88 0-8.6.46a2.78 2.78 0 0 0-1.94 2A29 29 0 0 0 1 11.75a29 29 0 0 0 .46 5.33A2.78 2.78 0 0 0 3.4 19c1.72.46 8.6.46 8.6.46s6.88 0 8.6-.46a2.78 2.78 0 0 0 1.94-2 29 29 0 0 0 .46-5.25 29 29 0 0 0-.46-5.33z"/>
    <polygon points="9.75 15.02 15.5 11.75 9.75 8.48 9.75 15.02"/>
  </svg>
);

export default function ContactBanner() {
  const directTelHref = `tel:+91${SOCIAL_LINKS.phone}`;

  return (
    <section className="bg-oak-50 border-t border-neutral-200/50 py-14 sm:py-20 relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        
        {/* Address and Interactive 6 Icons Grid */}
        <div className="bg-white border border-neutral-200 rounded-2xl sm:rounded-3xl p-5 sm:p-8 md:p-12 shadow-sm grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          
          {/* Contact Details & Address */}
          <div className="lg:col-span-6 flex flex-col items-start">
            <span className="text-xs font-semibold uppercase tracking-[0.25em] text-forest-700 mb-2">
              Visit The Showroom
            </span>
            <h3 className="font-serif text-2xl md:text-3xl font-light text-neutral-900 mb-6 leading-snug">
              Get In Touch & Explore <br />
              <span className="font-normal italic text-forest-600">Material Finishes</span>
            </h3>
            
            <div className="space-y-6 text-xs font-light text-neutral-600 tracking-wide w-full pr-4">
              <div className="flex gap-4">
                <div className="w-8 h-8 rounded-full bg-forest-50 flex items-center justify-center shrink-0">
                  <MapPin className="w-4 h-4 text-forest-700" />
                </div>
                <div>
                  <span className="text-[9px] font-bold text-neutral-400 uppercase tracking-wider block mb-0.5">Showroom Address</span>
                  <p className="leading-relaxed text-neutral-900 font-medium">
                    {SOCIAL_LINKS.address}
                  </p>
                </div>
              </div>
              
              <div className="flex gap-4">
                <div className="w-8 h-8 rounded-full bg-forest-50 flex items-center justify-center shrink-0">
                  <Phone className="w-4 h-4 text-forest-700" />
                </div>
                <div>
                  <span className="text-[9px] font-bold text-neutral-400 uppercase tracking-wider block mb-0.5">Direct Hotline</span>
                  <a
                    href={directTelHref}
                    className="text-neutral-900 hover:text-forest-700 font-medium font-mono text-sm transition-colors"
                  >
                    +91 {SOCIAL_LINKS.phone}
                  </a>
                </div>
              </div>
            </div>
          </div>

          {/* 6 Grid Icons Redirect Box */}
          <div className="lg:col-span-6 bg-neutral-50/50 border border-neutral-200/50 p-5 sm:p-6 md:p-8 rounded-2xl">
            <div className="text-center mb-6">
              <span className="text-[10px] font-bold text-neutral-400 uppercase tracking-widest block mb-1">
                Just Click on the desired ICON
              </span>
              <div className="w-8 h-[1px] bg-neutral-200 mx-auto" />
            </div>

            {/* Icon Grid */}
            <div className="grid grid-cols-3 gap-3 sm:gap-6 mb-7 sm:mb-8">
              {/* Direct Phone Call */}
              <a
                href={directTelHref}
                className="flex flex-col items-center gap-2 group cursor-pointer"
                aria-label={`Call +91 ${SOCIAL_LINKS.phone}`}
              >
                <div className="w-14 h-14 rounded-2xl bg-forest-700 hover:bg-forest-800 text-white flex items-center justify-center shadow-md transform group-hover:-translate-y-1 transition-all duration-300">
                  <Phone className="w-6 h-6" />
                </div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-neutral-700">CALL</span>
              </a>

              {/* WhatsApp */}
              <a
                href={SOCIAL_LINKS.whatsapp}
                target="_blank"
                rel="noopener noreferrer"
                className="flex flex-col items-center gap-2 group cursor-pointer"
                aria-label="Chat on WhatsApp"
              >
                <div className="w-14 h-14 rounded-2xl bg-[#25D366] hover:bg-[#1ebe5b] text-white flex items-center justify-center shadow-md transform group-hover:-translate-y-1 transition-all duration-300">
                  <WhatsAppIcon className="w-6 h-6" />
                </div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-neutral-700">WHATSAPP</span>
              </a>

              {/* Location */}
              <a
                href={SOCIAL_LINKS.location}
                target="_blank"
                rel="noopener noreferrer"
                className="flex flex-col items-center gap-2 group cursor-pointer"
                aria-label="Open showroom location on Google Maps"
              >
                <div className="w-14 h-14 rounded-2xl bg-red-500 hover:bg-red-600 text-white flex items-center justify-center shadow-md transform group-hover:-translate-y-1 transition-all duration-300">
                  <MapPin className="w-6 h-6" />
                </div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-neutral-700">LOCATION</span>
              </a>
            </div>

            {/* Row 2 Socials */}
            <div className="text-center mb-6">
              <span className="text-[9px] font-bold text-neutral-400 uppercase tracking-widest block mb-1">
                Follow us on
              </span>
              <div className="w-8 h-[1px] bg-neutral-200 mx-auto" />
            </div>

            <div className="grid grid-cols-3 gap-3 sm:gap-6">
              {/* Facebook */}
              <a
                href={SOCIAL_LINKS.facebook}
                target="_blank"
                rel="noopener noreferrer"
                className="flex flex-col items-center gap-2 group cursor-pointer"
              >
                <div className="w-14 h-14 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white flex items-center justify-center shadow-md transform group-hover:-translate-y-1 transition-all duration-300">
                  <FacebookIcon className="w-6 h-6" />
                </div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-neutral-700">Facebook</span>
              </a>

              {/* Instagram */}
              <a
                href={SOCIAL_LINKS.instagram}
                target="_blank"
                rel="noopener noreferrer"
                className="flex flex-col items-center gap-2 group cursor-pointer"
              >
                <div className="w-14 h-14 rounded-2xl bg-pink-600 hover:bg-pink-700 text-white flex items-center justify-center shadow-md transform group-hover:-translate-y-1 transition-all duration-300">
                  <InstagramIcon className="w-6 h-6" />
                </div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-neutral-700">Instagram</span>
              </a>

              {/* YouTube */}
              <a
                href={SOCIAL_LINKS.youtube}
                target="_blank"
                rel="noopener noreferrer"
                className="flex flex-col items-center gap-2 group cursor-pointer"
              >
                <div className="w-14 h-14 rounded-2xl bg-red-600 hover:bg-red-700 text-white flex items-center justify-center shadow-md transform group-hover:-translate-y-1 transition-all duration-300">
                  <YoutubeIcon className="w-6 h-6" />
                </div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-neutral-700">YouTube</span>
              </a>
            </div>

          </div>

        </div>

      </div>
    </section>
  );
}

'use client';

import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Plus,
  Minus,
  Sparkles,
  Search,
  ExternalLink,
  MessageCircle,
  X,
  ChevronRight,
  ShieldCheck,
  CheckCircle2,
  Camera
} from 'lucide-react';
import { WORK_CATEGORIES } from '@/data/workGallery';
import { SOCIAL_LINKS } from '@/data/catalog';

export default function Showcase({ selectedCategory }) {
  // By default, open popular categories that have genuine site photos so visitors immediately see real work!
  const [openCategories, setOpenCategories] = useState([
    'furniture',
    'tv-cabinet',
    'modular-kitchen',
    'wardrobe',
    'door',
    'temple',
    'table',
    'office-furniture'
  ]);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilterId, setActiveFilterId] = useState('all');
  const [lightboxPhoto, setLightboxPhoto] = useState(null);

  const categoryRefs = useRef({});

  // Sync category selected from Navbar or external triggers
  useEffect(() => {
    if (!selectedCategory) return;

    const searchNorm = selectedCategory.toString().toLowerCase().replace(/[^a-z0-9]/g, '');
    const matched = WORK_CATEGORIES.find((cat) => {
      const catIdNorm = cat.id.toLowerCase().replace(/[^a-z0-9]/g, '');
      const catTitleNorm = cat.title.toLowerCase().replace(/[^a-z0-9]/g, '');
      return (
        catIdNorm === searchNorm ||
        catTitleNorm === searchNorm ||
        catTitleNorm.includes(searchNorm) ||
        searchNorm.includes(catIdNorm)
      );
    });

    if (matched) {
      const timer = setTimeout(() => {
        setOpenCategories((prev) => (prev.includes(matched.id) ? prev : [...prev, matched.id]));
        setActiveFilterId(matched.id);

        const el = categoryRefs.current[matched.id];
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
      }, 50);

      return () => clearTimeout(timer);
    }
  }, [selectedCategory]);

  const toggleCategory = (id) => {
    setOpenCategories((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleExpandAll = () => {
    setOpenCategories(WORK_CATEGORIES.map((c) => c.id));
  };

  const handleCollapseAll = () => {
    setOpenCategories([]);
  };

  const openContactModal = (categoryTitle) => {
    const trigger = document.querySelector('[data-modal-trigger]');
    if (trigger) trigger.click();
  };

  const getWhatsAppLink = (categoryTitle) => {
    const message = encodeURIComponent(
      `Hello SleekSpace, I saw your ${categoryTitle} work on your website and would like to see more photos and discuss pricing!`
    );
    return `https://api.whatsapp.com/send?phone=${SOCIAL_LINKS.phone}&text=${message}`;
  };

  // Filter categories by search and pill filter
  const filteredCategories = WORK_CATEGORIES.filter((cat) => {
    if (activeFilterId !== 'all' && cat.id !== activeFilterId) return false;
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return (
      cat.title.toLowerCase().includes(q) ||
      cat.subtitle.toLowerCase().includes(q) ||
      cat.description.toLowerCase().includes(q)
    );
  });

  return (
    <section id="lookbook" className="py-20 md:py-24 bg-[#FAF9F6] border-t border-neutral-200/80 relative overflow-hidden">
      {/* Subtle organic background accents matching brand palette */}
      <div className="absolute top-12 left-1/2 -translate-x-1/2 w-[700px] h-[350px] bg-forest-100/40 rounded-full blur-3xl pointer-events-none -z-0" />

      <div className="max-w-5xl mx-auto px-4 sm:px-6 relative z-10">
        
        {/* Section Header (Consistent with SleekSpace brand styling) */}
        <div className="text-center mb-12 sm:mb-16">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-forest-50 border border-forest-200/70 text-forest-800 text-xs font-semibold uppercase tracking-[0.2em] mb-4 shadow-xs">
            <Sparkles className="w-3.5 h-3.5 text-oak-500" />
            <span>Genuine Site Work & Catalog</span>
          </div>

          <h2 className="font-serif text-3xl sm:text-4xl md:text-5xl font-light text-neutral-900 tracking-tight mt-1 mb-4">
            Our Custom <span className="italic font-normal text-forest-800">UPVC Work</span> Gallery
          </h2>

          <div className="w-20 h-[2px] bg-oak-400 mx-auto my-5 rounded-full" />

          <p className="text-neutral-600 max-w-2xl mx-auto text-sm sm:text-base font-light tracking-wide leading-relaxed">
            Browse our authentic client installations across all 15 specialized product categories. Precision engineered with lead-free, 100% waterproof and termite-proof UPVC for lifetime durability.
          </p>
        </div>

        {/* Search, Filter & Quick Jump Controls */}
        <div className="bg-white border border-neutral-200/90 rounded-2xl p-4 sm:p-5 mb-8 shadow-sm">
          <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
            {/* Search Input */}
            <div className="relative w-full sm:w-80">
              <Search className="w-4 h-4 text-neutral-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                placeholder="Search furniture, TV unit, kitchen, bed..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-[#FAF9F6] border border-neutral-200 rounded-xl pl-10 pr-9 py-2.5 text-base sm:text-xs text-neutral-800 placeholder-neutral-400 focus:outline-none focus:border-forest-600 focus:bg-white transition-colors"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-neutral-700"
                  aria-label="Clear search input"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {/* Quick Actions (Expand/Collapse) */}
            <div className="flex items-center gap-2 justify-end text-xs">
              <button
                type="button"
                onClick={handleExpandAll}
                className="cursor-pointer flex-1 sm:flex-initial text-center px-4 py-2 rounded-xl bg-neutral-100 hover:bg-neutral-200 text-neutral-700 font-medium transition-colors"
              >
                Expand All
              </button>
              <button
                type="button"
                onClick={handleCollapseAll}
                className="cursor-pointer flex-1 sm:flex-initial text-center px-4 py-2 rounded-xl bg-neutral-100 hover:bg-neutral-200 text-neutral-700 font-medium transition-colors"
              >
                Collapse All
              </button>
            </div>
          </div>

          {/* Quick Filter Horizontal Scroll Pills */}
          <div className="flex items-center gap-2 overflow-x-auto pt-3.5 mt-3 border-t border-neutral-100 scrollbar-none pb-1 -mx-1 px-1">
            <button
              type="button"
              onClick={() => setActiveFilterId('all')}
              className={`cursor-pointer whitespace-nowrap px-3.5 py-1.5 rounded-full text-[11px] font-semibold uppercase tracking-wider transition-all shrink-0 ${
                activeFilterId === 'all'
                  ? 'bg-forest-800 text-white shadow-sm'
                  : 'bg-neutral-100 hover:bg-neutral-200 text-neutral-600'
              }`}
            >
              All Categories ({WORK_CATEGORIES.length})
            </button>
            {WORK_CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => {
                  setActiveFilterId(cat.id);
                  if (!openCategories.includes(cat.id)) {
                    setOpenCategories((prev) => [...prev, cat.id]);
                  }
                }}
                className={`cursor-pointer whitespace-nowrap px-3 py-1.5 rounded-full text-[11px] font-medium transition-all shrink-0 ${
                  activeFilterId === cat.id
                    ? 'bg-forest-800 text-white font-semibold shadow-sm'
                    : 'bg-neutral-100 hover:bg-neutral-200 text-neutral-600 hover:text-neutral-900'
                }`}
              >
                {cat.title}
                {cat.photos?.length > 0 && (
                  <span className={`ml-1.5 px-1.5 py-0.2 rounded-full text-[9px] font-bold ${
                    activeFilterId === cat.id ? 'bg-forest-900 text-oak-300' : 'bg-neutral-200 text-neutral-700'
                  }`}>
                    {cat.photos.length}
                  </span>
                )}
              </button>
            ))}
          </div>
        </div>

        {/* 15 Categories Accordion List */}
        <div className="space-y-3.5">
          {filteredCategories.map((category) => {
            const isOpen = openCategories.includes(category.id);
            const photoCount = category.photos?.length || 0;

            return (
              <div
                key={category.id}
                ref={(el) => (categoryRefs.current[category.id] = el)}
                className={`transition-all duration-300 rounded-2xl border ${
                  isOpen
                    ? 'bg-white border-forest-600/60 shadow-lg ring-4 ring-forest-700/5'
                    : 'bg-white border-neutral-200/90 shadow-xs hover:border-forest-600/40 hover:shadow-md'
                }`}
              >
                {/* Accordion Row Header */}
                <div
                  onClick={() => toggleCategory(category.id)}
                  className="cursor-pointer p-3 sm:p-4 md:p-5 flex items-center justify-between gap-3 sm:gap-4 select-none"
                >
                  {/* Left: Thumbnail & Title */}
                  <div className="flex items-center gap-3 sm:gap-4 min-w-0">
                    {/* Thumbnail Image */}
                    <div className="relative w-12 h-12 sm:w-16 sm:h-16 rounded-xl overflow-hidden bg-neutral-100 border border-neutral-200 shrink-0 shadow-xs">
                      <img
                        src={category.thumbnail}
                        alt={category.title}
                        loading="lazy"
                        decoding="async"
                        className="w-full h-full object-cover object-center transition-transform duration-500 hover:scale-105"
                      />
                    </div>

                    {/* Title, Badge & Subtitle */}
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h3 className="font-sans font-bold text-sm sm:text-base md:text-lg text-neutral-900 tracking-wide uppercase">
                          {category.title}
                        </h3>
                        {photoCount > 0 ? (
                          <span className="text-[9px] sm:text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-forest-50 text-forest-800 border border-forest-200/80">
                            {photoCount} Real Photos
                          </span>
                        ) : category.badge ? (
                          <span className="text-[9px] sm:text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-neutral-100 text-neutral-600 border border-neutral-200">
                            {category.badge}
                          </span>
                        ) : null}
                      </div>
                      <p className="text-xs text-neutral-500 truncate mt-0.5 font-light">
                        {category.subtitle}
                      </p>
                    </div>
                  </div>

                  {/* Right: + / - Action Button */}
                  <div className="flex items-center gap-2 sm:gap-3 shrink-0">
                    <span className="hidden md:inline-block text-[11px] font-mono text-neutral-400">
                      {photoCount > 0 ? `${photoCount} Photo${photoCount > 1 ? 's' : ''}` : 'Custom Orders'}
                    </span>
                    <button
                      type="button"
                      aria-label={isOpen ? `Collapse ${category.title}` : `Expand ${category.title}`}
                      className={`w-9 h-9 sm:w-10 sm:h-10 rounded-xl border flex items-center justify-center transition-all duration-300 ${
                        isOpen
                          ? 'bg-forest-700 text-white border-forest-700 shadow-sm rotate-90'
                          : 'bg-neutral-50 text-neutral-700 border-neutral-300 hover:bg-forest-50 hover:text-forest-800 hover:border-forest-600'
                      }`}
                    >
                      {isOpen ? (
                        <Minus className="w-4 h-4" />
                      ) : (
                        <Plus className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                </div>

                {/* Accordion Expanded Content */}
                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.35, ease: 'easeInOut' }}
                      className="overflow-hidden border-t border-neutral-200/80"
                    >
                      <div className="p-4 sm:p-6 bg-[#FAFAF8] rounded-b-2xl">
                        
                        {/* Description & Key Features Card */}
                        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-4 sm:p-5 rounded-xl bg-white border border-neutral-200/90 shadow-xs mb-6">
                          <div className="max-w-2xl">
                            <p className="text-xs sm:text-sm text-neutral-700 font-light leading-relaxed">
                              {category.description}
                            </p>
                            <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 mt-2.5 text-[11px] text-forest-800 font-medium">
                              <span className="flex items-center gap-1">
                                <CheckCircle2 className="w-3.5 h-3.5 text-forest-600" />
                                100% Waterproof & Termite-Proof
                              </span>
                              <span className="flex items-center gap-1">
                                <CheckCircle2 className="w-3.5 h-3.5 text-forest-600" />
                                15+ Years Structural Life
                              </span>
                              <span className="flex items-center gap-1">
                                <CheckCircle2 className="w-3.5 h-3.5 text-forest-600" />
                                Lead-Free Eco Material
                              </span>
                            </div>
                          </div>

                          {/* Quick Enquire button */}
                          <div className="flex items-center gap-2 shrink-0">
                            <button
                              type="button"
                              onClick={() => openContactModal(category.title)}
                              className="cursor-pointer bg-forest-700 hover:bg-forest-800 text-white px-4 py-2.5 rounded-xl text-xs font-semibold uppercase tracking-wider transition-all shadow-sm flex items-center gap-1.5"
                            >
                              <span>Enquire</span>
                              <ChevronRight className="w-3.5 h-3.5" />
                            </button>
                            <a
                              href={getWhatsAppLink(category.title)}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="p-2.5 rounded-xl bg-[#25D366]/10 hover:bg-[#25D366]/20 text-[#128C7E] border border-[#25D366]/30 transition-colors"
                              title="Chat on WhatsApp"
                            >
                              <MessageCircle className="w-4 h-4" />
                            </a>
                          </div>
                        </div>

                        {/* Real Photos Grid */}
                        {photoCount > 0 ? (
                          <div>
                            <div className="flex items-center justify-between mb-3 text-xs text-neutral-600 font-medium">
                              <span>Actual Work Photos ({photoCount})</span>
                              <span className="text-[11px] text-neutral-400">Tap to enlarge</span>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
                              {category.photos.map((photo) => (
                                <div
                                  key={photo.id}
                                  onClick={() => setLightboxPhoto(photo)}
                                  className="group relative cursor-pointer overflow-hidden rounded-2xl bg-white border border-neutral-200/90 shadow-xs hover:shadow-xl hover:border-forest-600/60 hover:-translate-y-1 transition-all duration-300 flex flex-col"
                                >
                                  {/* Photo Display */}
                                  <div className="aspect-[4/3] w-full overflow-hidden bg-neutral-100 relative">
                                    <img
                                      src={photo.image}
                                      alt={photo.title}
                                      loading="lazy"
                                      decoding="async"
                                      className="w-full h-full object-cover object-center transition-transform duration-700 ease-out group-hover:scale-105"
                                    />
                                    {/* Gradient overlay on hover */}
                                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                                    
                                    {/* Hover zoom icon badge */}
                                    <div className="absolute top-2.5 right-2.5 opacity-0 group-hover:opacity-100 transition-opacity bg-black/60 backdrop-blur-sm p-1.5 rounded-lg text-white">
                                      <ExternalLink className="w-3.5 h-3.5" />
                                    </div>
                                  </div>

                                  {/* Card Text Info */}
                                  <div className="p-3.5 sm:p-4 flex flex-col justify-between flex-grow bg-white">
                                    <div>
                                      <span className="text-[10px] uppercase font-bold tracking-wider text-forest-700 block mb-1">
                                        {photo.tag || category.title}
                                      </span>
                                      <h4 className="text-xs sm:text-sm font-semibold text-neutral-900 leading-snug line-clamp-1">
                                        {photo.title}
                                      </h4>
                                      {photo.specs && (
                                        <p className="text-[11px] text-neutral-500 mt-1 line-clamp-2 font-light">
                                          {photo.specs}
                                        </p>
                                      )}
                                    </div>

                                    <div className="mt-3 pt-2.5 border-t border-neutral-100 flex items-center justify-between text-[11px]">
                                      <span className="text-forest-700 font-semibold group-hover:underline">
                                        View Details →
                                      </span>
                                      <span className="text-neutral-400 font-mono text-[10px]">
                                        100% UPVC
                                      </span>
                                    </div>
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>
                        ) : (
                          /* Category with upcoming photos placeholder */
                          <div className="p-6 sm:p-8 rounded-2xl bg-white border border-dashed border-neutral-300 text-center flex flex-col items-center shadow-xs">
                            <div className="w-12 h-12 rounded-full bg-forest-50 border border-forest-200/80 flex items-center justify-center text-forest-700 mb-3">
                              <Camera className="w-6 h-6" />
                            </div>
                            <h4 className="text-sm font-semibold text-neutral-900 mb-1">
                              Actual Work Photos for {category.title} Being Uploaded
                            </h4>
                            <p className="text-xs text-neutral-500 max-w-md mb-4 font-light leading-relaxed">
                              We custom manufacture and install {category.title} tailored to your room dimensions and finish preferences. Contact us to receive recent site photos directly on WhatsApp.
                            </p>
                            <div className="flex flex-wrap items-center justify-center gap-3">
                              <a
                                href={getWhatsAppLink(category.title)}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#25D366] hover:bg-[#20ba59] text-white text-xs font-semibold transition-all shadow-xs"
                              >
                                <MessageCircle className="w-4 h-4" />
                                Request Photos on WhatsApp
                              </a>
                              <button
                                type="button"
                                onClick={() => openContactModal(category.title)}
                                className="cursor-pointer px-4 py-2 rounded-xl bg-neutral-100 hover:bg-neutral-200 text-neutral-800 text-xs font-semibold transition-colors border border-neutral-200"
                              >
                                Get Free Quote
                              </button>
                            </div>
                          </div>
                        )}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>

        {/* Empty state when search yields no categories */}
        {filteredCategories.length === 0 && (
          <div className="text-center py-16 bg-white rounded-2xl border border-neutral-200 mt-4 shadow-xs">
            <Search className="w-8 h-8 text-neutral-400 mx-auto mb-3" />
            <p className="text-neutral-800 font-medium text-sm mb-1">
              No categories found matching &quot;{searchQuery}&quot;
            </p>
            <p className="text-neutral-500 text-xs">
              Try searching for &quot;kitchen&quot;, &quot;bed&quot;, &quot;wardrobe&quot;, or &quot;temple&quot;.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setActiveFilterId('all');
              }}
              className="mt-4 px-4 py-1.5 rounded-lg bg-forest-700 hover:bg-forest-800 text-xs text-white"
            >
              Clear Filter
            </button>
          </div>
        )}

        {/* Bottom Custom Work Callout Banner */}
        <div className="mt-14 sm:mt-16 p-6 sm:p-8 rounded-2xl bg-gradient-to-r from-forest-900 via-forest-950 to-charcoal-900 text-white shadow-xl flex flex-col sm:flex-row items-center justify-between gap-6">
          <div className="text-center sm:text-left">
            <div className="flex items-center gap-2 justify-center sm:justify-start text-oak-300 text-xs font-bold uppercase tracking-widest mb-1.5">
              <ShieldCheck className="w-4 h-4 text-oak-400" />
              Custom Dimensions & Precision Site Fitting
            </div>
            <h3 className="font-serif text-xl sm:text-2xl text-white font-medium">
              Have a Custom Room Layout or Reference Design?
            </h3>
            <p className="text-neutral-300 text-xs sm:text-sm font-light mt-1.5 max-w-xl">
              Visit our digital showroom at Katai Naka, Dombivali, or schedule a free site measurement anywhere in Mumbai, Thane, and Kalyan.
            </p>
          </div>
          <button
            type="button"
            onClick={() => openContactModal('Custom Site Work')}
            className="cursor-pointer whitespace-nowrap bg-oak-400 hover:bg-oak-300 text-neutral-950 px-6 py-3.5 rounded-full text-xs font-bold uppercase tracking-wider transition-all shadow-lg hover:shadow-oak-400/20 shrink-0"
          >
            Book Free Site Visit ↗
          </button>
        </div>

      </div>

      {/* Fullscreen Photo Lightbox Modal */}
      <AnimatePresence>
        {lightboxPhoto && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-6"
            onClick={() => setLightboxPhoto(null)}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="relative max-w-4xl w-full bg-white border border-neutral-200 rounded-2xl overflow-hidden shadow-2xl flex flex-col max-h-[92vh]"
            >
              {/* Close Button */}
              <button
                type="button"
                onClick={() => setLightboxPhoto(null)}
                className="absolute top-3 right-3 z-20 w-10 h-10 rounded-full bg-black/75 hover:bg-black text-white flex items-center justify-center transition-colors shadow-md cursor-pointer active:scale-95"
                aria-label="Close photo preview"
              >
                <X className="w-5 h-5 pointer-events-none" />
              </button>

              {/* Photo Area */}
              <div className="max-h-[62vh] overflow-hidden bg-neutral-950 flex items-center justify-center">
                <img
                  src={lightboxPhoto.image}
                  alt={lightboxPhoto.title}
                  className="w-full h-full max-h-[62vh] object-contain"
                />
              </div>

              {/* Caption & Quick Actions Footer */}
              <div className="p-4 sm:p-6 bg-white border-t border-neutral-100 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div>
                  <span className="text-[10px] uppercase font-bold tracking-widest text-forest-700">
                    {lightboxPhoto.tag || 'SleekSpace Work'}
                  </span>
                  <h3 className="font-serif text-base sm:text-lg text-neutral-900 font-medium mt-0.5">
                    {lightboxPhoto.title}
                  </h3>
                  {lightboxPhoto.specs && (
                    <p className="text-xs text-neutral-500 mt-1 font-light">
                      {lightboxPhoto.specs}
                    </p>
                  )}
                </div>

                <div className="flex items-center gap-2.5 w-full sm:w-auto shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      setLightboxPhoto(null);
                      openContactModal(lightboxPhoto.title);
                    }}
                    className="cursor-pointer flex-1 sm:flex-initial bg-forest-700 hover:bg-forest-800 text-white px-5 py-2.5 rounded-xl text-xs font-semibold uppercase tracking-wider transition-colors shadow-xs"
                  >
                    Enquire for this
                  </button>
                  <a
                    href={getWhatsAppLink(lightboxPhoto.title)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#25D366] hover:bg-[#20ba59] text-white text-xs font-semibold transition-colors shadow-xs"
                  >
                    <MessageCircle className="w-4 h-4" />
                    WhatsApp
                  </a>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}

export const DOMAIN = 'sleekspaceindia.com';

export const CATEGORIES = [
  { id: 'furniture', label: 'Furniture' },
  { id: 'tv-cabinet', label: 'T.V Cabinet' },
  { id: 'bed', label: 'Bed' },
  { id: 'modular-kitchen', label: 'Modular Kitchen' },
  { id: 'door', label: 'Door' },
  { id: 'partition', label: 'Partition' },
  { id: 'wall-ceiling', label: 'Wall Ceiling' },
  { id: 'wall-paneling', label: 'Wall Paneling' },
  { id: 'temple', label: 'Temple' },
  { id: 'malia-loft', label: 'Malia (Loft)' },
  { id: 'wardrobe', label: 'Wardrobe' },
  { id: 'dressing-table', label: 'Dressing Table' },
  { id: 'louvers', label: 'Louvers' },
  { id: 'table', label: 'Table' },
  { id: 'office-furniture', label: 'Office Furniture' }
];

export const PRODUCTS_DROPDOWN = [
  { label: 'Furniture', id: 'furniture', hasBadge: false },
  { label: 'T.V Cabinet', id: 'tv-cabinet', hasBadge: true },
  { label: 'Bed', id: 'bed', hasBadge: false },
  { label: 'Modular Kitchen', id: 'modular-kitchen', hasBadge: true },
  { label: 'Door', id: 'door', hasBadge: false },
  { label: 'Partition', id: 'partition', hasBadge: false },
  { label: 'Wall Ceiling', id: 'wall-ceiling', hasBadge: false },
  { label: 'Wall Paneling', id: 'wall-paneling', hasBadge: false },
  { label: 'Temple', id: 'temple', hasBadge: false },
  { label: 'Malia (Loft)', id: 'malia-loft', hasBadge: false },
  { label: 'Wardrobe', id: 'wardrobe', hasBadge: false },
  { label: 'Dressing Table', id: 'dressing-table', hasBadge: false },
  { label: 'Louvers', id: 'louvers', hasBadge: false },
  { label: 'Table', id: 'table', hasBadge: false },
  { label: 'Office Furniture', id: 'office-furniture', hasBadge: false }
];

export const FINISHES = [
  'Glossy Colours',
  'Texture Colours',
  'Premium Colours',
  'Wooden Premium Texture Colours',
  'Digital Modular Texture Colours'
];

export const PORTFOLIO = [
  // Modular Kitchens
  {
    id: 'kitchen-nordic',
    title: 'The Nordic Minimalist Culinary Space',
    category: 'Modular Kitchens',
    finish: 'Wooden Premium Texture Colours',
    image: '/images/kitchen.png',
    specs: ['Lead-Free UPVC Core', 'Soft-close tandem drawers', 'Warm Oak woodgrain accents'],
    tactileTooltip: 'Muted warm oak finish with natural open-pore wood-grain texture',
    highlight: true
  },
  {
    id: 'kitchen-emerald',
    title: 'Earthy Forest Culinary Hub',
    category: 'Modular Kitchens',
    finish: 'Premium Colours',
    image: '/images/kitchen.png',
    specs: ['Earthy Forest Green finish', 'Moisture resistant core', 'Granite integrated basin'],
    tactileTooltip: 'Smooth silk-matte premium color finish, warm and organic',
    highlight: false
  },
  {
    id: 'kitchen-glossy-white',
    title: 'Alabaster Reflective Kitchen',
    category: 'Modular Kitchens',
    finish: 'Glossy Colours',
    image: '/images/kitchen.png',
    specs: ['Super gloss white panel', 'Seamless finger-pull channels', 'Scratch resistant coat'],
    tactileTooltip: 'High-reflectivity glossy panel with glass-like smoothness',
    highlight: false
  },

  // Custom Wardrobes
  {
    id: 'wardrobe-smoked-oak',
    title: 'The Smoked Oak Glass Showcase',
    category: 'Custom Wardrobes',
    finish: 'Wooden Premium Texture Colours',
    image: '/images/wardrobe.png',
    specs: ['Integrated LED profiles', 'Smoked oak internal drawers', 'Dust-sealed sliding tracks'],
    tactileTooltip: 'Rich timber relief texture replicating aged smoked oak wood',
    highlight: true
  },
  {
    id: 'wardrobe-velvet-green',
    title: 'Midnight Forest Fitted Suite',
    category: 'Custom Wardrobes',
    finish: 'Premium Colours',
    image: '/images/wardrobe.png',
    specs: ['Forest Green satin finish', 'Hidden push-to-open latch', 'Internal leather trays'],
    tactileTooltip: 'Deep luxury matte green with velvet-like tactile touch',
    highlight: false
  },

  // T.V Cabinets
  {
    id: 'tv-floating-oak',
    title: 'The Nordic Minimalist Floating Unit',
    category: 'T.V Cabinets',
    finish: 'Wooden Premium Texture Colours',
    image: '/images/tv_console.png',
    specs: ['Oak finish drawer front', 'Concealed wire channel', 'Charcoal slat back panel'],
    tactileTooltip: 'Split-wood relief oak feel, combining textured wood and smooth stone',
    highlight: true
  },
  {
    id: 'tv-digital-accent',
    title: 'Abstract Digital Slated Wall Console',
    category: 'T.V Cabinets',
    finish: 'Digital Modular Texture Colours',
    image: '/images/tv_console.png',
    specs: ['Digital concrete print', 'Integrated RGB smart strip', 'Push-open flush cabinetry'],
    tactileTooltip: 'Textured concrete stone overlay, cool-to-touch digital premium feel',
    highlight: false
  },

  // Heavy Structural Doors
  {
    id: 'door-beauty',
    title: '28mm Beauty Door - Royal Teak',
    category: 'Heavy Structural Doors',
    finish: 'Wooden Premium Texture Colours',
    image: '/images/door.png',
    specs: ['28mm Solid Core Specification', 'Lead-Free Waterproof Shell', 'Royal Teak wood finish'],
    tactileTooltip: 'Deep structured grain pattern giving a raw-cut teak timber feel',
    highlight: true
  },
  {
    id: 'door-digital',
    title: 'Digital Series Entrance Door',
    category: 'Heavy Structural Doors',
    finish: 'Digital Modular Texture Colours',
    image: '/images/door.png',
    specs: ['High-definition digital print', 'Weatherproof polymer exterior', 'Anti-warp structural core'],
    tactileTooltip: 'Modern geometric print embossed on heavy-duty architectural board',
    highlight: false
  }
];

export const TRUST_CREDENTIALS = {
  certifications: [
    { title: 'ISO 9001:2015 Certified', detail: 'International standards of structural engineering quality assurance.' },
    { title: 'Indian Green Building Council Member', detail: 'Affiliated to IGBC, promoting sustainable green building design.' }
  ],
  sustainability: {
    leadFree: 'Lead-Free Formulations',
    recyclable: '100% Recyclable Materials',
    description: 'Our installations utilize sustainable UPVC profiles engineered for extreme longevity, ensuring a toxic-free home environment while minimizing our ecological footprint.'
  }
};

export const UPVC_BENEFITS = [
  {
    title: '100% Eco-Friendly & Recyclable',
    desc: 'Actively preserves forest ecosystems by eliminating timber demands. Our high-grade polymer panels are processed in a certified zero-pollution manufacturing facility. The end product is 100% recyclable, preventing landfill accumulation and qualifying projects for IGBC building credits.'
  },
  {
    title: 'Termite & Borer Proof',
    desc: 'Complete structural immunity against termites, woodworms, and borers. Unlike traditional timber, which requires periodic and toxic chemical pesticide sprays, UPVC remains completely impervious to insect degradation, keeping your home safe and toxic-free.'
  },
  {
    title: '100% Water & Moisture Proof',
    desc: 'Impervious to water absorption, moisture, and damp environments. The polymer structure does not swell, rot, split, or delaminate when exposed to humidity or direct water leakages. This makes it the premier specification for coastal zones, bathrooms, and kitchens.'
  },
  {
    title: 'Fire Retardant',
    desc: 'Engineered self-extinguishing safety properties. UPVC does not support combustion and has a high ignition resistance rating. It slows down the spread of active flames, giving families critical response time during home emergencies.'
  },
  {
    title: 'Zero Maintenance',
    desc: 'Eliminates recurrent polishing, painting, sanding, and varnishing expenses. The surface features an advanced stain-resistant lacquer that easily wipes clean with mild soapy water. Your installation retains its original showroom shine for years.'
  },
  {
    title: 'Fast & Easy Installation',
    desc: 'Assembled in less than half the time of conventional woodwork. Using pre-laminated polymer sheets cut to precise tolerances, modular units are fastened with mechanical screws, minimizing heavy glue odors and sawdust debris in your living space.'
  },
  {
    title: 'Non-Toxic & Anti-Bacterial',
    desc: 'Maintains healthy indoor air quality with zero off-gassing. Formulated without lead, heavy metals, or volatile organic compounds (VOCs). The material naturally resists fungal, mold, and bacterial colonies to maintain a sterile home environment.'
  },
  {
    title: 'Dimensional Stability',
    desc: 'Retains original structural dimensions across hot and humid climates. Highly resistant to expansion and contraction, preventing doors from jamming or drawers from sticking. Built for a reliable operational lifespan of 15+ years.'
  }
];

export const WOOD_COMPARISON = {
  headers: ['Feature Profile', 'SleekSpace UPVC Furniture', 'Traditional Timber / Plywood'],
  rows: [
    ['Eco Impact', 'Saves trees, zero pollution polymer tech, 100% recyclable', 'Requires extensive deforestation; processing demands toxic formaldehyde binders and resin adhesives.'],
    ['Termite Immunity', '100% immune (zero pesticide treatments needed)', 'Extremely susceptible to termites and borers; requires regular chemical injections and pesticide treatments.'],
    ['Water Resistance', '100% waterproof (will not swell, rot, or warp in dampness)', 'Swells, rots, and undergoes structural delamination or mold growth when exposed to leakages or moisture.'],
    ['Fire Safety', 'Fire retardant, self-extinguishing polymer matrix', 'Highly flammable; accelerates fire propagation and emits carbon-heavy toxic smoke when ignited.'],
    ['Maintenance Care', 'Zero polishing or painting required. Simple wipe-to-shine', 'High maintenance cost; requires sanding, repainting, varnishing, or laminating every few years.'],
    ['Time to Install', 'Fast assembly using pre-laminated panels (<50% time)', 'Slow manual carpentry; generates massive sawdust, toxic adhesive fumes, and takes weeks of on-site labor.'],
    ['Longevity', '15+ Years (highly stable polymer matrix)', 'Highly variable; warps, sags, or cracks under humidity swings and structural loading over time.']
  ]
};

export const FAQ_ITEMS = [
  {
    q: 'What exactly is UPVC modular furniture?',
    a: 'UPVC (Unplasticized Polyvinyl Chloride) furniture is an eco-friendly, highly durable alternative to traditional wood. Manufactured using polymer technology through a clean process, it replaces wood without compromising on visual aesthetics, structural strength, or style.'
  },
  {
    q: 'How does it compare in cost? Do you offer EMI options?',
    a: 'UPVC furniture is highly cost-effective because it lasts 15+ years with zero maintenance. Our modular kitchens start at only ₹29,999. Furthermore, we offer convenient Modular Kitchen & Furniture on EMI with Zero Down Payment options in association with Real Plast.'
  },
  {
    q: 'Is UPVC safe and non-toxic for children and pets?',
    a: 'Yes, absolutely. SleekSpace UPVC profiles are 100% lead-free, non-toxic, and free from formaldehyde or organic outgassing. Its anti-bacterial surface resists mold and pathogens, keeping indoor air healthy.'
  },
  {
    q: 'Is the material fireproof?',
    a: 'UPVC is fire-retardant and self-extinguishing. It does not ignite easily or support active flame propagation, making it much safer than plywood or solid timber.'
  },
  {
    q: 'Do you use glue or adhesives during assembly?',
    a: 'No. Traditional carpentry relies on chemical-heavy glues and adhesives. SleekSpace furniture is assembled using mechanical fasteners, screws, and pre-laminated sheets. This results in faster installation and a dust-free environment.'
  },
  {
    q: 'What areas do you service and where is the showroom?',
    a: 'Our physical digital showroom is located at Katai Naka, Dombivali, Thane. We service all residential and commercial interior installations across Dombivali, Kalyan, Thane, Mumbai, and surrounding regions.'
  }
];

export const TESTIMONIALS = [
  {
    name: 'Vikram Malhotra',
    role: 'Penthouse Owner, Hiranandani Estate, Thane',
    quote: 'We chose SleekSpace UPVC for our premium kitchen and dry-balcony cabinetry. The wood-grain finish looks incredibly premium, and it is 100% rust and water-proof. Highly recommended!'
  },
  {
    name: 'Dr. Priya Sharma',
    role: 'Apartment Owner, Majiwada, Thane',
    quote: 'Replacing my old wooden wardrobes with SleekSpace UPVC wardrobes was the best choice. No more damp smells during monsoon. The installation took only 2 days!'
  },
  {
    name: 'Rajesh Patel',
    role: 'Commercial Contractor, Kalyan',
    quote: 'Their 28mm heavy structural doors are robust and clean. The termite-proof warranty and zero maintenance make it a no-brainer for rental and residential properties.'
  },
  {
    name: 'Ananya Iyer',
    role: 'Villa Owner, Palava City, Dombivali',
    quote: 'I was skeptical about UPVC aesthetics, but their digital showroom at Katai Naka completely blew me away. The mechanical assembly meant no messy glues or dust in my house during installation.'
  },
  {
    name: 'Sandeep Mehta',
    role: 'Studio & Commercial Space Owner, Mulund West',
    quote: 'In modern commercial and dining interiors, hygiene and fire safety are paramount. SleekSpace\'s fire-retardant, anti-bacterial UPVC panels are a lifesaver. Extremely easy to clean and maintain.'
  },
  {
    name: 'Sunita & Ramesh Rao',
    role: 'Homeowners, Khadakpada, Kalyan',
    quote: 'We went for their zero-down-payment EMI plan for our complete home interiors. The transition from wooden cabinets to UPVC was seamless. Absolutely loving the termite-free peace of mind!'
  },
  {
    name: 'Aditya Deshmukh',
    role: 'Senior Architect, Mumbai',
    quote: 'As an architect, I recommend SleekSpace to my clients who want durability without compromising on modern look. The 100% lead-free, eco-friendly profiles are great for green buildings.'
  },
  {
    name: 'Sneha Kulkarni',
    role: 'Duplex Owner, Dombivali West',
    quote: 'Their modular TV unit, false ceiling, and vanity cabinets are beautiful. The team completed the design and setup in record time. No paint smell, no hassles, just pure elegance.'
  },
  {
    name: 'Rohan Joshi',
    role: 'Property Manager, Lodha Amara, Thane',
    quote: 'We upgraded multiple properties with SleekSpace modular wardrobes and bathroom cabinets. Excellent build quality, zero swelling during monsoons, and top-tier customer support.'
  },
  {
    name: 'Amit & Neha Verma',
    role: '3BHK Owners, Runwal Gardens, Dombivali',
    quote: 'Our modular kitchen and living room partition look spectacular. Even after heavy rains and moisture, there is zero swelling or water damage. Truly 100% waterproof!'
  },
  {
    name: 'Pooja & Nikhil Shinde',
    role: 'First-Time Homeowners, Regency Estate, Dombivali',
    quote: 'Got our complete modular kitchen, storage bed, and TV unit done. The finish looks just like high-end Italian veneer, but without any fear of termite infestation or mold.'
  },
  {
    name: 'Manish Chawla',
    role: 'Independent Bungalow Owner, Vashi, Navi Mumbai',
    quote: 'Their vertical pillar partition and false ceiling completely transformed our hall. Craftsmanship was top notch, precision fitting on site, and friendly team.'
  },
  {
    name: 'Deepak Gokhale',
    role: 'Renovation Consultant, Ghatkopar East',
    quote: 'Recommending SleekSpace UPVC to all our clients who faced recurring termite issues with marine plywood. The 15+ years durability promise is genuine.'
  },
  {
    name: 'Meera Swaminathan',
    role: 'Flat Owner, Godrej Emerald, Thane',
    quote: 'The hydraulic storage bed and customized 4-door wardrobe are so smooth and sturdy. Loved the clean mechanical assembly without toxic adhesive smells.'
  },
  {
    name: 'Vinay & Shilpa Patil',
    role: 'Row House Owners, Kalyan West',
    quote: 'SleekSpace team provided end-to-end guidance from 3D layout to final handover. Beautiful false ceiling and kitchen cabinets delivered right on schedule.'
  }
];

export const YOUTUBE_VIDEOS = [
  {
    id: 'vid1',
    title: 'Modern UPVC Modular Kitchen - Live Installation Walkthrough',
    thumbnail: '/images/work/modular-kitchen/kitchen-1.jpg',
    duration: '5:42',
    url: 'https://www.youtube.com/@SleekSpaceindia'
  },
  {
    id: 'vid2',
    title: 'Custom Sliding Wardrobes & TV Console Architectural Tour',
    thumbnail: '/images/work/tv-cabinet/tv-1.png',
    duration: '4:15',
    url: 'https://www.youtube.com/@SleekSpaceindia'
  },
  {
    id: 'vid3',
    title: 'Strength Test: 28mm Heavy Structural Doors & Waterproof UPVC Core',
    thumbnail: '/images/work/door/door-1.jpg',
    duration: '3:08',
    url: 'https://www.youtube.com/@SleekSpaceindia'
  }
];

export const SOCIAL_LINKS = {
  phone: '9076434343',
  address: 'Shop No. 1 & 2, Near MG Motors Showroom, Katai Naka, Kalyan Shil Road, Dombivali (E), Thane 421204',
  whatsapp: 'https://api.whatsapp.com/send?phone=919076434343',
  location: 'https://maps.google.com/?q=Shop+No.+1+%26+2,+Near+MG+Motors+Showroom,+Katai+Naka,+Kalyan+Shil+Road,+Dombivali+(E),+Thane+421204',
  facebook: 'https://www.facebook.com/SleekSpaceIndia/',
  instagram: 'https://www.instagram.com/sleekspace_india/',
  youtube: 'https://www.youtube.com/@SleekSpaceindia', // Our channel
  profile: '#' // SleekSpace corporate profile download
};

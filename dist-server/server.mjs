// server.ts
import "dotenv/config";
import express from "express";
import crypto from "node:crypto";
import fs from "node:fs/promises";
import fsSync from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

// src/data/venues.ts
var VENUES = [
  {
    id: "venue-1",
    slug: "royal-grand-hall",
    name: "Royal Grand Hall",
    tagline: "A majestic indoor hall for grand celebrations and royal weddings",
    venueType: "Indoor Hall",
    location: "SurziRaj, Celebration Road, Your City",
    address: "123 Celebration Road, Near Royal Enclave, Your City, India",
    capacityMin: 100,
    capacityMax: 500,
    startingPrice: 75e3,
    rating: 4.8,
    reviewCount: 120,
    featured: true,
    images: [
      "https://images.unsplash.com/photo-1519167758481-83f550bb49b3?auto=format&fit=crop&w=1200&q=80",
      // grand ballroom chandelier
      "https://images.unsplash.com/photo-1511795409834-ef04bbd61622?auto=format&fit=crop&w=800&q=80",
      // banquet setup
      "https://images.unsplash.com/photo-1544078751-58fee2d8a03b?auto=format&fit=crop&w=800&q=80",
      // wedding stage
      "https://images.unsplash.com/photo-1532712938310-34cb3982ef74?auto=format&fit=crop&w=800&q=80",
      // elegant lighting
      "https://images.unsplash.com/photo-1465495976277-4387d4b0b4c6?auto=format&fit=crop&w=800&q=80"
      // floral entrance
    ],
    description: "Royal Grand Hall is our flagship indoor celebration destination engineered specifically to make your special moments truly unforgettable. With opulent crystal chandeliers, high acoustic vaulted ceilings, spacious seating layouts, advanced architectural lighting, and bespoke royal Indian stage setups, it is flawless for grand wedding receptions, sangeet galas, and landmark celebrations.",
    keyHighlights: [
      "Spacious high-ceiling ballroom with opulent chandeliers",
      "Customizable royal decor and automated mood lighting options",
      "Dedicated on-site VIP hospitality and green room support team",
      "Integrated world-class acoustic audio and wireless conferencing suite",
      "Direct covered parking access for over 250 vehicles with valet service",
      "Spacious AC dining hall connected seamlessly to private culinary staging"
    ],
    amenities: [
      "Indoor Hall",
      "Central AC",
      "Ample Parking",
      "Royal Stage",
      "Buffet Dining",
      "Bridal Lounge Suite",
      "Sound System & AV",
      "Wheelchair Accessible",
      "Backup Generator"
    ],
    seatingCapacity: {
      theatre: 800,
      cluster: 500,
      uShape: 200,
      classroom: 300,
      floating: 1e3
    },
    faqs: [
      {
        question: "What is the maximum floating capacity for Royal Grand Hall?",
        answer: "The hall comfortably accommodates up to 1,000 floating guests with our expanded foyer and dining annex opened."
      },
      {
        question: "Is outside catering or decoration permitted?",
        answer: "We provide dedicated in-house royal catering and decor masterminds. Custom specialized culinary counters may be coordinated with management approval."
      },
      {
        question: "What are the standard booking timings?",
        answer: "Standard slot is full day (9:00 AM to 11:00 PM), with overnight setup access available upon advance request."
      }
    ],
    reviews: [
      {
        id: "r1",
        userName: "Priya & Rohit",
        userRole: "Wedding Couple",
        rating: 5,
        date: "15 Jan 2026",
        comment: "Our wedding at SurziRaj was a dream come true. The hall, decor, royal stage, and food arrangements were impeccable. Highly recommended!",
        eventType: "Wedding & Reception"
      },
      {
        id: "r2",
        userName: "Amit Sharma",
        userRole: "Corporate Organizer",
        rating: 5,
        date: "28 Nov 2025",
        comment: "Excellent sound, beautiful decor, and very supportive staff. Handled our 400-guest annual corporate gala without a hitch.",
        eventType: "Annual Corporate Gala"
      },
      {
        id: "r3",
        userName: "Neha Verma",
        userRole: "Family Host",
        rating: 5,
        date: "10 Oct 2025",
        comment: "Best marriage hall in the city! Spacious, elegant chandeliers, clean bridal suites, and gracious hospitality.",
        eventType: "Engagement & Sangeet"
      }
    ]
  },
  {
    id: "venue-2",
    slug: "garden-lounge",
    name: "Garden Lounge",
    tagline: "Lush green open lawn for picturesque outdoor celebrations & ceremonies",
    venueType: "Outdoor Lawn",
    location: "SurziRaj Open Meadows, Your City",
    address: "123 Celebration Road, East Wing Lawn, Your City, India",
    capacityMin: 100,
    capacityMax: 400,
    startingPrice: 6e4,
    rating: 4.6,
    reviewCount: 89,
    bestValue: true,
    images: [
      "https://images.unsplash.com/photo-1530103862676-de8c9debad1d?auto=format&fit=crop&w=1200&q=80",
      // lawn event
      "https://images.unsplash.com/photo-1507676184212-d03ab07a01bf?auto=format&fit=crop&w=800&q=80",
      // outdoor reception
      "https://images.unsplash.com/photo-1520854221256-17451cc331bf?auto=format&fit=crop&w=800&q=80"
      // garden lights
    ],
    description: "Lush landscaped garden greens bathed in fairy-light canopies and fragrant florals. Garden Lounge is crafted for open-air mehendi rituals, cocktail evenings, romantic mandap setups under starry night skies, and sunset wedding vows.",
    keyHighlights: [
      "Manicured Bermuda turf with illuminated flora and fountain borders",
      "Weather-proof covered food pavilion and live buffet kiosks",
      "Under-tree bohemian fairy light styling & cabana lounges",
      "Separate DJ dance floor area with perimeter acoustic baffling"
    ],
    amenities: [
      "Outdoor Lawn",
      "Open Air Canopy",
      "Garden Setup",
      "Ample Parking",
      "Live Kitchen Kiosks",
      "DJ Sound Allowed",
      "Bridal Suite",
      "Power Backup"
    ],
    seatingCapacity: {
      theatre: 600,
      cluster: 400,
      uShape: 150,
      classroom: 250,
      floating: 800
    },
    faqs: [
      {
        question: "Are open fire rituals / fireworks permitted on the lawn?",
        answer: "Traditional Hawan / Phere mandap fire is fully permitted with safety provisions. Aerial fireworks are subject to municipal timings."
      }
    ],
    reviews: [
      {
        id: "r4",
        userName: "Siddharth & Ananya",
        rating: 5,
        date: "20 Dec 2025",
        comment: "Our fairy-lit Sangeet was magical! The garden ambiance gave our guests unforgettable photos.",
        eventType: "Sangeet & Cocktails"
      }
    ]
  },
  {
    id: "venue-3",
    slug: "crystal-banquet",
    name: "Crystal Banquet",
    tagline: "Ultra-luxurious ballroom with reflective marble and high-capacity staging",
    venueType: "Banquet Hall",
    location: "SurziRaj North Wing, Your City",
    address: "123 Celebration Road, North Palace, Your City, India",
    capacityMin: 100,
    capacityMax: 800,
    startingPrice: 125e3,
    rating: 4.7,
    reviewCount: 95,
    featured: true,
    images: [
      "https://images.unsplash.com/photo-1527529482837-4698179dc6ce?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1464366400600-7168b8af9bc3?auto=format&fit=crop&w=800&q=80"
    ],
    description: "Reflecting royal architecture with hand-carved gold filigree accents and Italian marble flooring, Crystal Banquet is our premier grand ballroom for 800+ attendees. Designed for mega wedding receptions, product launches, and celebrity galas.",
    keyHighlights: [
      "Over 14,000 sq.ft column-free air-conditioned banquet arena",
      "Integrated LED video walls (30ft x 12ft) and motorized trussing",
      "Dual bridal green rooms with private attached restrooms",
      "Dedicated private VIP entrance with security screening foyer"
    ],
    amenities: [
      "Banquet Hall",
      "Central AC",
      "LED Video Walls",
      "Stage & Trussing",
      "Buffet Dining Area",
      "Dedicated Valet",
      "Wheelchair Access",
      "High Security Foyer"
    ],
    seatingCapacity: {
      theatre: 1200,
      cluster: 800,
      uShape: 300,
      classroom: 500,
      floating: 1500
    },
    faqs: [
      {
        question: "Can the banquet be partitioned for smaller parallel ceremonies?",
        answer: "Yes, motorized sound-insulating partitions can split the room into Hall A and Hall B on request."
      }
    ],
    reviews: [
      {
        id: "r5",
        userName: "Sunil Goenka",
        rating: 5,
        date: "05 Jan 2026",
        comment: "Grandeur at its best. The stage lighting and acoustics were top tier for our daughter\u2019s wedding reception.",
        eventType: "Grand Reception"
      }
    ]
  },
  {
    id: "venue-4",
    slug: "skyline-rooftop",
    name: "Skyline Rooftop",
    tagline: "Breathtaking open-air rooftop views for intimate celebrations and cocktail nights",
    venueType: "Rooftop",
    location: "SurziRaj Sky Tower, Your City",
    address: "123 Celebration Road, 5th Floor Sky Deck, Your City, India",
    capacityMin: 50,
    capacityMax: 300,
    startingPrice: 85e3,
    rating: 4.5,
    reviewCount: 76,
    images: [
      "https://images.unsplash.com/photo-1517457373958-b7bdd4587205?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1522158637959-30385a09e0eda?auto=format&fit=crop&w=800&q=80"
    ],
    description: "Perched high above the city with panoramic 360-degree sunset and skyline vistas, Skyline Rooftop offers modern glass railings, glowing cocktail bars, soft cabanas, and romantic night-sky dining.",
    keyHighlights: [
      "Panoramic 360-degree city views with lighted architectural pergolas",
      "Weather-protected covered lounge pavilion and bar zone",
      "High-speed dedicated express elevators from ground parking"
    ],
    amenities: [
      "Rooftop Lounge",
      "Panoramic Views",
      "Full Bar Counter",
      "Express Elevators",
      "Sound System",
      "Ambient Lighting",
      "Valet Parking"
    ],
    seatingCapacity: {
      theatre: 350,
      cluster: 250,
      uShape: 80,
      classroom: 100,
      floating: 400
    },
    faqs: [
      {
        question: "What happens in case of unexpected rain?",
        answer: "The rooftop has automated retractable pergolas and a contiguous indoor glass pavilion."
      }
    ],
    reviews: []
  },
  {
    id: "venue-5",
    slug: "lotus-banquet",
    name: "Lotus Banquet",
    tagline: "Modern elegant indoor banquet hall for medium-sized gatherings and ring ceremonies",
    venueType: "Indoor Hall",
    location: "SurziRaj South Wing, Your City",
    address: "123 Celebration Road, South Gallery, Your City, India",
    capacityMin: 50,
    capacityMax: 250,
    startingPrice: 45e3,
    rating: 4.6,
    reviewCount: 95,
    bestValue: true,
    images: [
      "https://images.unsplash.com/photo-1469371670807-013ccf25f16a?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1519225421980-715cb0215aed?auto=format&fit=crop&w=800&q=80"
    ],
    description: "Lotus Banquet provides a warm, contemporary ambiance with floral wallpaper motifs, warm chandelier accents, and an integrated dining section. Ideal for roka, engagement ceremonies, anniversary dinners, and family functions.",
    keyHighlights: [
      "Cozy yet regal interior with warm amber illumination",
      "Dedicated stage setup with floral backdrop framing",
      "Buffet dining section with instant hot-food replenishment"
    ],
    amenities: [
      "Indoor Hall",
      "Central AC",
      "Dining Section",
      "Sound System",
      "Bridal Dressing Room",
      "Parking Area"
    ],
    seatingCapacity: {
      theatre: 300,
      cluster: 200,
      uShape: 80,
      classroom: 120,
      floating: 350
    },
    faqs: [],
    reviews: []
  },
  {
    id: "venue-6",
    slug: "heritage-hall",
    name: "Heritage Hall",
    tagline: "Classic Rajasthani & Mughal palace architecture with timeless hand-carved accents",
    venueType: "Indoor Hall",
    location: "SurziRaj Heritage Pavilion, Your City",
    address: "123 Celebration Road, Royal Heritage Court, Your City, India",
    capacityMin: 50,
    capacityMax: 300,
    startingPrice: 55e3,
    rating: 4.4,
    reviewCount: 68,
    images: [
      "https://images.unsplash.com/photo-1583939003579-730e3918a45a?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1519167758481-83f550bb49b3?auto=format&fit=crop&w=800&q=80"
    ],
    description: "Immerse in historic charm. Heritage Hall features arched jharokhas, brass lanterns, traditional fresco borders, and rich wooden finishes that lend an authentic vintage royal dignity to auspicious traditional rituals.",
    keyHighlights: [
      "Authentic heritage architectural arches and hand-painted motifs",
      "Custom brass lamps and traditional diya setup zones",
      "Spacious mandap platform elevated for panoramic view"
    ],
    amenities: [
      "Indoor Hall",
      "AC & Ventilation",
      "Heritage Mandap Stage",
      "Dining Hall",
      "Ample Parking",
      "Bridal Suite"
    ],
    seatingCapacity: {
      theatre: 400,
      cluster: 250,
      uShape: 90,
      classroom: 150,
      floating: 500
    },
    faqs: [],
    reviews: []
  },
  {
    id: "venue-7",
    slug: "emerald-lawn",
    name: "Emerald Lawn",
    tagline: "Expansive grand outdoor lawn for royal weddings hosting up to 1,000 guests",
    venueType: "Outdoor Lawn",
    location: "SurziRaj Grand Meadows, Your City",
    address: "123 Celebration Road, West Lawn Grand, Your City, India",
    capacityMin: 100,
    capacityMax: 1e3,
    startingPrice: 95e3,
    rating: 4.6,
    reviewCount: 82,
    featured: true,
    images: [
      "https://images.unsplash.com/photo-1511285560929-80b456fea0bc?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1530103862676-de8c9debad1d?auto=format&fit=crop&w=800&q=80"
    ],
    description: "Our largest outdoor venue. Emerald Lawn features a grand procession pathway for baraat entries, a massive royal stage pad, space for 30+ live catering stalls, and breathtaking floral illumination.",
    keyHighlights: [
      "Massive 25,000 sq.ft grassy lawn capable of hosting grand wedding ceremonies",
      "Dedicated baraat entry corridor with traditional musical band space",
      "Covered live kitchen bays with water, power, and exhaust infrastructure"
    ],
    amenities: [
      "Outdoor Lawn",
      "Baraat Entry Corridor",
      "Mega Stage Pad",
      "Full Catering Infrastructure",
      "300+ Car Parking",
      "Valet Service",
      "Guest Restrooms"
    ],
    seatingCapacity: {
      theatre: 1500,
      cluster: 1e3,
      uShape: 400,
      classroom: 600,
      floating: 2e3
    },
    faqs: [],
    reviews: []
  },
  {
    id: "venue-8",
    slug: "conference-hall",
    name: "Conference Hall",
    tagline: "Sleek executive corporate hall with high-definition audio-visual integration",
    venueType: "Conference Hall",
    location: "SurziRaj Corporate Tower, Your City",
    address: "123 Celebration Road, Tower 2, 2nd Floor, Your City, India",
    capacityMin: 50,
    capacityMax: 200,
    startingPrice: 35e3,
    rating: 4.3,
    reviewCount: 45,
    images: [
      "https://images.unsplash.com/photo-1517048676732-d65bc937f952?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1431540015161-0bf868a2d407?auto=format&fit=crop&w=800&q=80"
    ],
    description: "Designed for focused corporate conventions, seminars, shareholder meetings, and press conferences with high-speed internet, laser projectors, wireless mic systems, and ergonomic seating.",
    keyHighlights: [
      "Dual 4K laser projection screens with multi-device screen sharing",
      "Acoustically isolated conference arena with surround podium mics",
      "Adjoining tea/coffee and business lunch banquet lounge"
    ],
    amenities: [
      "Indoor Hall",
      "Central AC",
      "4K Laser Projector",
      "Wireless Podium Mics",
      "High-Speed Wi-Fi",
      "Executive Dining"
    ],
    seatingCapacity: {
      theatre: 250,
      cluster: 150,
      uShape: 60,
      classroom: 120,
      floating: 200
    },
    faqs: [],
    reviews: []
  }
];

// src/data/services.ts
var EVENT_SERVICES = [
  {
    id: "srv-decor",
    name: "Decor & Theme Setup",
    category: "Decoration",
    pricingType: "fixed",
    price: 25e3,
    image: "https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=600&q=80",
    description: "Bespoke floral mandap arch, luxury stage backdrop, elegant guest table centerpieces, entrance tunnel, and mood illumination.",
    includedItems: [
      "Fresh flower entrance toran and floral pillars",
      "Thematic grand stage with sofa seating & carpet",
      "Aisle lanterns and fairy light canopy",
      "Table runners and crystal centerpieces for all banquet tables"
    ]
  },
  {
    id: "srv-photo",
    name: "Photography & Videography",
    category: "Media",
    pricingType: "fixed",
    price: 35e3,
    image: "https://images.unsplash.com/photo-1537633552985-df8429e8048b?auto=format&fit=crop&w=600&q=80",
    description: "Comprehensive wedding coverage by senior wedding cinematographers, traditional photographers, drone captures, and teaser reel.",
    includedItems: [
      "2 Candid Photographers + 2 Traditional Cinematographers",
      "Aerial 4K Drone shoot for baraat & couple entry",
      "Full HD edited wedding film & 3-minute Instagram teaser",
      "Premium 40-page hardcover leather photo album"
    ]
  },
  {
    id: "srv-dj",
    name: "DJ & Sound System",
    category: "Entertainment",
    pricingType: "fixed",
    price: 15e3,
    image: "https://images.unsplash.com/photo-1470225620780-dba8ba36b745?auto=format&fit=crop&w=600&q=80",
    description: "High-wattage digital JBL concert line arrays, wireless roving microphones, truss moving heads, fog machines, and professional Bollywood wedding DJ.",
    includedItems: [
      "Professional Club / Wedding DJ with curated playlists",
      "High-output subwoofers and line array speakers",
      "Moving-head beam lights and LED strobe effects",
      "Heavy dry-ice low fog machine for bride & groom entry"
    ]
  },
  {
    id: "srv-live",
    name: "Live Entertainment & Band",
    category: "Entertainment",
    pricingType: "fixed",
    price: 18e3,
    image: "https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&w=600&q=80",
    description: "Soulful Sufi / Bollywood live acoustic singers, dhol troupe for energetic baraat welcomes, or classical shehnai artists.",
    includedItems: [
      "4-piece live acoustic band or traditional Shehnai/Nagada ensemble",
      "High-energy Punjabi Dhol performers for couple/baraat entry",
      "Dedicated acoustic sound engineer and monitors"
    ]
  },
  {
    id: "srv-drinks",
    name: "Welcome Drinks Counter",
    category: "Hospitality",
    pricingType: "fixed",
    price: 8e3,
    image: "https://images.unsplash.com/photo-1551024709-8f23befc6f87?auto=format&fit=crop&w=600&q=80",
    description: "Artisanal mocktail and cold brew station with live flare mixologists serving welcome refreshers upon guest arrival.",
    includedItems: [
      "Live flair mixologist and 2 uniformed attendants",
      "4 signature mocktails (Virgin Mojito, Blue Curacao, Kesar Pista, Guava Chilli)",
      "Gourmet glassware, edible garnishes, and fruit skewers"
    ]
  },
  {
    id: "srv-valet",
    name: "Valet Parking & Chauffeur Care",
    category: "Logistics",
    pricingType: "fixed",
    price: 5e3,
    image: "https://images.unsplash.com/photo-1506521781263-d8422e82f27a?auto=format&fit=crop&w=600&q=80",
    description: "Professional uniformed valet parking drivers, digital SMS token retrieval system, and dedicated guest vehicle traffic controllers.",
    includedItems: [
      "6 professional vetted uniformed valet drivers",
      "Digital barcode / SMS parking ticket tokens",
      "Dedicated parking lane marshals and umbrella escort service"
    ]
  },
  {
    id: "srv-mehndi",
    name: "Mehndi Artist Team",
    category: "Beauty",
    pricingType: "fixed",
    price: 1e4,
    image: "https://images.unsplash.com/photo-1583939003579-730e3918a45a?auto=format&fit=crop&w=600&q=80",
    description: "Premier bridal henna specialist and assistant henna artists applying organic dark stain Rajasthani/Arabic designs for bride and guests.",
    includedItems: [
      "Exclusive Bridal Henna (hands up to elbows & feet)",
      "3 Assistant artists for up to 30 wedding guests",
      "100% organic natural henna cones with essential clove oil"
    ]
  },
  {
    id: "srv-photobooth",
    name: "360\xB0 Video & Selfie Booth",
    category: "Fun & Memories",
    pricingType: "fixed",
    price: 12e3,
    image: "https://images.unsplash.com/photo-1520854221256-17451cc331bf?auto=format&fit=crop&w=600&q=80",
    description: "Motorized 360-degree rotating video platform with slow-motion effects, custom event logo branding overlay, and instant QR download.",
    includedItems: [
      "Slow-motion 360 rotating arm platform with ring light",
      "Instant QR code air-drop video download kiosk for all guests",
      "Fun wedding prop collection (sunglasses, signs, boas)",
      "On-site technical operator throughout the evening"
    ]
  },
  {
    id: "srv-planner",
    name: "Dedicated Event Manager",
    category: "Coordination",
    pricingType: "fixed",
    price: 15e3,
    image: "https://images.unsplash.com/photo-1511795409834-ef04bbd61622?auto=format&fit=crop&w=600&q=80",
    description: "An experienced SurziRaj wedding coordinator managing timelines, vendor coordination, family ushering, and stage ceremonies.",
    includedItems: [
      "Pre-event coordination calls and minute-by-minute itinerary planning",
      "On-site management of caterers, decorators, and stage entries",
      "VIP guest hospitality ushering and emergency backup kit"
    ]
  },
  {
    id: "srv-bridal",
    name: "Royal Bridal Lounge Suite",
    category: "Hospitality",
    pricingType: "fixed",
    price: 1e4,
    image: "https://images.unsplash.com/photo-1540555700478-4be289fbecef?auto=format&fit=crop&w=600&q=80",
    description: "Dedicated air-conditioned private executive suite equipped with professional makeup vanity mirrors, attached shower, and butler service.",
    includedItems: [
      "Hollywood illuminated makeup vanity mirror with high CRI lighting",
      "Private luxury restroom with fresh towels and amenities",
      "Complimentary refreshment tray and private lounge sofa"
    ]
  }
];

// src/data/defaults.ts
var DEFAULT_HEADER_MENU = [
  {
    id: "nav-home",
    label: "Home",
    targetTab: "home",
    icon: "home",
    subtitle: "Welcome & Highlights",
    badge: "Main",
    visible: true,
    sortOrder: 1
  },
  {
    id: "nav-venues",
    label: "Venues",
    targetTab: "venues",
    icon: "venues",
    subtitle: "Halls, Lawns & Lounges",
    badge: "Spaces",
    visible: true,
    sortOrder: 2
  },
  {
    id: "nav-catering",
    label: "Catering",
    targetTab: "catering",
    icon: "catering",
    subtitle: "Royal Wedding Menus",
    badge: "Feasts",
    visible: true,
    sortOrder: 3
  },
  {
    id: "nav-events",
    label: "Event Management",
    targetTab: "event-management",
    icon: "event-management",
    subtitle: "Mandap, Decor & Lighting",
    badge: "Turnkey",
    visible: true,
    sortOrder: 4
  },
  {
    id: "nav-gallery",
    label: "Gallery",
    targetTab: "gallery",
    icon: "gallery",
    subtitle: "Real Wedding Memories",
    badge: "Photos",
    visible: true,
    sortOrder: 5
  },
  {
    id: "nav-about",
    label: "About",
    targetTab: "about",
    icon: "about",
    subtitle: "Our Heritage & 10+ Yrs",
    badge: "Heritage",
    visible: true,
    sortOrder: 6
  },
  {
    id: "nav-contact",
    label: "Contact",
    targetTab: "contact",
    icon: "contact",
    subtitle: "Site Visits & Inquiries",
    badge: "Visit",
    visible: true,
    sortOrder: 7
  }
];
var DEFAULT_SITE_SETTINGS = {
  brandName: "SurziRaj",
  tagline: "Where Dreams Meet Celebrations",
  announcementText: "Bookings Open for 2026 - 2027 Wedding Muhurats",
  heroTitle: "Celebrate Moments",
  heroHighlight: "That Last Forever",
  heroSubtitle: "Premium Marriage Halls, Delicious Catering & Complete Event Management \u2014 All Under One Roof.",
  heroImage: "https://images.unsplash.com/photo-1519167758481-83f550bb49b3?auto=format&fit=crop&w=2000&q=80",
  hotlinePhone: "+91 98765 43210",
  contactEmail: "info@surziraj.com",
  address: "123 Celebration Road, Near Royal Enclave, Your City, India",
  businessHours: "Mon - Sun: 9:00 AM - 9:00 PM",
  logoUrl: "/branding/surjiraj_logo_transparent.png",
  headerSubBrand: "Marriage Lawn",
  showBrandNameInHeader: false,
  showSubBrandInHeader: false,
  showHeaderTagline: false,
  headerMenu: DEFAULT_HEADER_MENU,
  updatedAt: "2026-09-24T10:00:00.000Z"
};
var DEFAULT_EVENTS = [
  {
    id: "evt-1",
    title: "Royal Rajputana Wedding Showcase",
    category: "Wedding",
    status: "Published",
    venueId: "venue-1",
    venueName: "Royal Grand Hall",
    date: "2026-12-25",
    startTime: "09:00 AM",
    endTime: "11:00 PM",
    expectedGuests: 500,
    priceStarting: 285e3,
    image: "https://images.unsplash.com/photo-1519167758481-83f550bb49b3?auto=format&fit=crop&w=1200&q=80",
    summary: "Grand indoor mandap styling, crystal chandelier canopy, and royal multi-cuisine buffet for up to 500 guests.",
    description: "Experience our signature full-day wedding production featuring a custom floral mandap, acoustic orchestral entry, bridal lounge suite, and dedicated event captain overseeing every ceremony from baraat welcome to vidaai.",
    highlights: [
      "Custom floral mandap & velvet stage backdrop",
      "Royal 3-tier banquet catering menu",
      "Dedicated bridal suite & valet parking for 250 cars",
      "On-site event captain and generator backup"
    ],
    featured: true,
    createdAt: "2026-09-10T09:00:00.000Z",
    updatedAt: "2026-09-10T09:00:00.000Z"
  },
  {
    id: "evt-2",
    title: "Starlight Garden Sangeet Night",
    category: "Sangeet & Mehendi",
    status: "Published",
    venueId: "venue-2",
    venueName: "Garden Lounge",
    date: "2027-01-18",
    startTime: "06:00 PM",
    endTime: "11:30 PM",
    expectedGuests: 350,
    priceStarting: 165e3,
    image: "https://images.unsplash.com/photo-1530103862676-de8c9debad1d?auto=format&fit=crop&w=1200&q=80",
    summary: "Open-air fairy-lit lawn celebration with concert sound, live mocktail bar, and dance floor trussing.",
    description: "Turn the lush Garden Lounge into an illuminated evening festival with overhead warm bulbs, bohemian cabana seating, high-wattage JBL line arrays, and curated street-food chaat kiosks.",
    highlights: [
      "Overhead fairy light canopy across the lawn",
      "Concert-grade DJ console & LED dance floor",
      "Live artisanal mocktail & chaat counters"
    ],
    featured: true,
    createdAt: "2026-09-12T11:30:00.000Z",
    updatedAt: "2026-09-12T11:30:00.000Z"
  },
  {
    id: "evt-3",
    title: "Crystal Ballroom Reception Gala",
    category: "Reception",
    status: "Published",
    venueId: "venue-3",
    venueName: "Crystal Banquet",
    date: "2027-02-06",
    startTime: "07:00 PM",
    endTime: "11:30 PM",
    expectedGuests: 800,
    priceStarting: 39e4,
    image: "https://images.unsplash.com/photo-1527529482837-4698179dc6ce?auto=format&fit=crop&w=1200&q=80",
    summary: "Column-free grand ballroom reception with 30ft LED backdrop wall and seated cluster dining.",
    description: "Designed for grand post-wedding receptions, our flagship Crystal Banquet delivers mirror-finish marble floors, synchronized mood illumination, dual green rooms, and white-glove banquet hospitality.",
    highlights: [
      "30ft x 12ft LED video stage wall",
      "VIP foyer with express security & valet desk",
      "Cluster round-table dining for up to 800 guests"
    ],
    featured: true,
    createdAt: "2026-09-15T14:00:00.000Z",
    updatedAt: "2026-09-15T14:00:00.000Z"
  },
  {
    id: "evt-4",
    title: "Annual Executive Leadership Summit",
    category: "Corporate Event",
    status: "Published",
    venueId: "venue-8",
    venueName: "Conference Hall",
    date: "2027-02-20",
    startTime: "09:30 AM",
    endTime: "05:30 PM",
    expectedGuests: 180,
    priceStarting: 95e3,
    image: "https://images.unsplash.com/photo-1517048676732-d65bc937f952?auto=format&fit=crop&w=1200&q=80",
    summary: "Dual 4K laser projection corporate summit with executive lunch and dedicated AV engineers.",
    description: "An acoustically isolated business convention hall equipped with high-speed Wi-Fi, wireless podium microphones, ergonomic seating arrangements, and curated high-tea and buffet luncheons.",
    highlights: [
      "Dual 4K laser projection & multi-device sharing",
      "Dedicated high-speed fiber Wi-Fi",
      "Executive high-tea & lunch banquet lounge"
    ],
    featured: false,
    createdAt: "2026-09-18T08:45:00.000Z",
    updatedAt: "2026-09-18T08:45:00.000Z"
  }
];
var DEFAULT_GALLERY = [
  {
    id: "gal-1",
    title: "Royal Mandap Stage with Floral Arch",
    category: "Weddings",
    imageUrl: "https://images.unsplash.com/photo-1519167758481-83f550bb49b3?auto=format&fit=crop&w=1200&q=80",
    description: "Signature chandelier ballroom dressed for a grand traditional wedding ceremony.",
    venueName: "Royal Grand Hall",
    eventDate: "2026-02-12",
    altText: "Royal Mandap Stage with Floral Arch at Royal Grand Hall",
    featured: true,
    sortOrder: 1,
    isUploadedFile: false,
    createdAt: "2026-09-01T10:00:00.000Z",
    updatedAt: "2026-09-01T10:00:00.000Z"
  },
  {
    id: "gal-2",
    title: "Crystal Chandelier Ballroom Canopy",
    category: "Decor & Mandap",
    imageUrl: "https://images.unsplash.com/photo-1545232979-fbf68fe9b1af?auto=format&fit=crop&w=1200&q=80",
    description: "Warm amber uplighting and draped floral ceilings creating an opulent dining canvas.",
    venueName: "Crystal Banquet",
    eventDate: "2026-03-04",
    altText: "Crystal Chandelier Ballroom Canopy",
    featured: true,
    sortOrder: 2,
    isUploadedFile: false,
    createdAt: "2026-09-02T10:00:00.000Z",
    updatedAt: "2026-09-02T10:00:00.000Z"
  },
  {
    id: "gal-3",
    title: "Emerald Garden Lawn at Sunset",
    category: "Night Lighting",
    imageUrl: "https://images.unsplash.com/photo-1532712938310-34cb3982ef74?auto=format&fit=crop&w=1200&q=80",
    description: "Open-air evening illumination welcoming guests along manicured garden walkways.",
    venueName: "Emerald Lawn",
    eventDate: "2026-03-19",
    altText: "Emerald Garden Lawn at Sunset",
    featured: false,
    sortOrder: 3,
    isUploadedFile: false,
    createdAt: "2026-09-03T10:00:00.000Z",
    updatedAt: "2026-09-03T10:00:00.000Z"
  },
  {
    id: "gal-4",
    title: "Gourmet Royal Buffet Spread",
    category: "Catering & Dining",
    imageUrl: "https://images.unsplash.com/photo-1555244162-803834f70033?auto=format&fit=crop&w=1200&q=80",
    description: "Multi-cuisine banquet staging prepared fresh by our executive culinary team.",
    venueName: "Royal Grand Hall",
    eventDate: "2026-04-02",
    altText: "Gourmet Royal Buffet Spread",
    featured: true,
    sortOrder: 4,
    isUploadedFile: false,
    createdAt: "2026-09-04T10:00:00.000Z",
    updatedAt: "2026-09-04T10:00:00.000Z"
  },
  {
    id: "gal-5",
    title: "Outdoor Wedding Reception Seating",
    category: "Weddings",
    imageUrl: "https://images.unsplash.com/photo-1464366400600-7168b8af9bc3?auto=format&fit=crop&w=1200&q=80",
    description: "Round-table cluster arrangements styled with ivory linens and brass tapers.",
    venueName: "Garden Lounge",
    eventDate: "2026-04-21",
    altText: "Outdoor Wedding Reception Seating",
    featured: false,
    sortOrder: 5,
    isUploadedFile: false,
    createdAt: "2026-09-05T10:00:00.000Z",
    updatedAt: "2026-09-05T10:00:00.000Z"
  },
  {
    id: "gal-6",
    title: "Fairy Lit Walkway & Tree Canopy",
    category: "Night Lighting",
    imageUrl: "https://images.unsplash.com/photo-1511795409834-ef04bbd61622?auto=format&fit=crop&w=1200&q=80",
    description: "Evening ambience framed by warm string lights and floral entrance pillars.",
    venueName: "Emerald Lawn",
    eventDate: "2026-05-08",
    altText: "Fairy Lit Walkway & Tree Canopy",
    featured: false,
    sortOrder: 6,
    isUploadedFile: false,
    createdAt: "2026-09-06T10:00:00.000Z",
    updatedAt: "2026-09-06T10:00:00.000Z"
  },
  {
    id: "gal-7",
    title: "Traditional Indian Sweets & Live Desserts",
    category: "Catering & Dining",
    imageUrl: "https://images.unsplash.com/photo-1563245372-f21724e3856d?auto=format&fit=crop&w=1200&q=80",
    description: "Live dessert kiosk offering warm rabri jalebi, rasmalai, and artisanal sweets.",
    venueName: "Lotus Banquet",
    eventDate: "2026-06-14",
    altText: "Traditional Indian Sweets & Live Desserts",
    featured: false,
    sortOrder: 7,
    isUploadedFile: false,
    createdAt: "2026-09-07T10:00:00.000Z",
    updatedAt: "2026-09-07T10:00:00.000Z"
  },
  {
    id: "gal-8",
    title: "Executive Summit & Banquet Seating",
    category: "Corporate",
    imageUrl: "https://images.unsplash.com/photo-1517457373958-b7bdd4587205?auto=format&fit=crop&w=1200&q=80",
    description: "Corporate gala arrangement pairing modern stage lighting with formal dining.",
    venueName: "Conference Hall",
    eventDate: "2026-07-22",
    altText: "Executive Summit & Banquet Seating",
    featured: false,
    sortOrder: 8,
    isUploadedFile: false,
    createdAt: "2026-09-08T10:00:00.000Z",
    updatedAt: "2026-09-08T10:00:00.000Z"
  }
];
var DEFAULT_USERS = [
  {
    id: "usr-santosh",
    name: "Santosh Singh",
    email: "santosh@example.com",
    phone: "+91 98765 43210",
    city: "Jaipur",
    address: "123 Celebration Road, Near Royal Enclave, Jaipur",
    isVerified: true,
    verificationStatus: "Verified",
    accountStatus: "Active",
    idProofType: "Aadhaar",
    idProofNumber: "XXXX-XXXX-4821",
    registeredAt: "2025-01-12T09:30:00.000Z",
    verifiedAt: "2025-01-13T11:15:00.000Z",
    notes: "Repeat premium customer with confirmed wedding and anniversary bookings."
  },
  {
    id: "usr-priya",
    name: "Priya Sharma",
    email: "priya.sharma@example.com",
    phone: "+91 98290 11223",
    city: "Udaipur",
    address: "45 Lakeview Colony, Fatehpura, Udaipur",
    isVerified: true,
    verificationStatus: "Verified",
    accountStatus: "Active",
    idProofType: "PAN",
    idProofNumber: "XXXXX4912K",
    registeredAt: "2026-02-18T14:20:00.000Z",
    verifiedAt: "2026-02-19T10:05:00.000Z",
    notes: "Identity and phone verified via call."
  },
  {
    id: "usr-arjun",
    name: "Arjun Mehta",
    email: "arjun.mehta@example.com",
    phone: "+91 97845 66778",
    city: "Jaipur",
    address: "18 Malviya Nagar Sector 4, Jaipur",
    isVerified: false,
    verificationStatus: "Pending",
    accountStatus: "Active",
    idProofType: "Aadhaar",
    idProofNumber: "XXXX-XXXX-9034",
    registeredAt: "2026-11-28T16:45:00.000Z",
    notes: "New registration awaiting admin document verification."
  },
  {
    id: "usr-neha",
    name: "Neha Verma",
    email: "neha.verma@example.com",
    phone: "+91 96102 33445",
    city: "Jodhpur",
    address: "72 Shastri Nagar, Jodhpur",
    isVerified: false,
    verificationStatus: "Rejected",
    accountStatus: "Active",
    idProofType: "Driving License",
    idProofNumber: "RJ14-XXXX-2219",
    registeredAt: "2026-10-05T12:10:00.000Z",
    notes: "Unclear ID copy submitted; requested re-upload."
  }
];
var DEFAULT_CATERING_VENDORS = [
  {
    id: "catv-1",
    businessName: "Royal Heritage Caterers",
    ownerName: "Mahesh Khandelwal",
    phone: "+91 98290 55441",
    alternatePhone: "+91 98290 55442",
    email: "royalheritage.catering@example.com",
    city: "Jaipur",
    address: "Plot 14, C-Scheme Food Park, Jaipur",
    specialties: ["Rajasthani Royal", "North Indian", "Live Chaat", "Mithai Counter"],
    dietaryType: "Pure Veg",
    pricePerPlateMin: 650,
    pricePerPlateMax: 1450,
    minGuests: 100,
    maxGuests: 2e3,
    experienceYears: 18,
    fssaiLicense: "12224026001189",
    rating: 4.9,
    isVerified: true,
    status: "Active",
    featured: true,
    image: "https://images.unsplash.com/photo-1555244162-803834f70033?auto=format&fit=crop&w=1000&q=80",
    notes: "Primary partner for grand weddings and traditional Marwari thali spreads.",
    createdAt: "2026-08-10T09:00:00.000Z",
    updatedAt: "2026-09-12T10:30:00.000Z"
  },
  {
    id: "catv-2",
    businessName: "Saffron & Spice Banquets",
    ownerName: "Imran Qureshi",
    phone: "+91 99501 77882",
    email: "saffronspice@example.com",
    city: "Jaipur",
    address: "88 MI Road, Near Panch Batti, Jaipur",
    specialties: ["Mughlai", "Awadhi Biryani", "Tandoor Live Grill", "Desserts"],
    dietaryType: "Both Veg & Non-Veg",
    pricePerPlateMin: 800,
    pricePerPlateMax: 1850,
    minGuests: 150,
    maxGuests: 1500,
    experienceYears: 14,
    fssaiLicense: "12224026004420",
    rating: 4.8,
    isVerified: true,
    status: "Active",
    featured: true,
    image: "https://images.unsplash.com/photo-1563245372-f21724e3856d?auto=format&fit=crop&w=1000&q=80",
    notes: "Separate veg and non-veg kitchen setups available for large receptions.",
    createdAt: "2026-08-22T11:15:00.000Z",
    updatedAt: "2026-09-20T15:00:00.000Z"
  },
  {
    id: "catv-3",
    businessName: "Dakshin Delights Catering",
    ownerName: "Karthik Nair",
    phone: "+91 97990 12398",
    email: "dakshindelights@example.com",
    city: "Udaipur",
    address: "21 Hiran Magri Sector 11, Udaipur",
    specialties: ["South Indian", "Continental", "Live Dosa Bar", "Filter Coffee"],
    dietaryType: "Pure Veg",
    pricePerPlateMin: 550,
    pricePerPlateMax: 1100,
    minGuests: 75,
    maxGuests: 800,
    experienceYears: 9,
    fssaiLicense: "12225031000914",
    rating: 4.6,
    isVerified: false,
    status: "Pending",
    featured: false,
    image: "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1000&q=80",
    notes: "FSSAI renewal copy received; awaiting kitchen inspection approval.",
    createdAt: "2026-11-15T13:40:00.000Z",
    updatedAt: "2026-11-15T13:40:00.000Z"
  }
];

// server.ts
var __filename = fileURLToPath(import.meta.url);
var __dirname = path.dirname(__filename);
var IS_NETLIFY = process.env.NETLIFY === "true" || Boolean(process.env.AWS_LAMBDA_FUNCTION_NAME);
var PROJECT_ROOT = IS_NETLIFY ? process.env.LAMBDA_TASK_ROOT || process.cwd() : path.basename(__dirname) === "dist-server" ? path.resolve(__dirname, "..") : __dirname;
var PORT = Number(process.env.PORT) || 3e3;
var IS_PROD = process.env.NODE_ENV === "production";
var BUNDLED_DATA_DIR = path.resolve(PROJECT_ROOT, "data");
var BUNDLED_STORE_PATH = path.resolve(BUNDLED_DATA_DIR, "store.json");
var BUNDLED_LOGO_PATH = path.resolve(
  PROJECT_ROOT,
  "public",
  "branding",
  "surjiraj_logo_transparent.png"
);
var DATA_DIR = process.env.DATA_DIR ? path.resolve(process.env.DATA_DIR) : IS_NETLIFY ? "/tmp/surziraj-data" : BUNDLED_DATA_DIR;
var STORE_PATH = path.resolve(DATA_DIR, "store.json");
var UPLOADS_DIR = process.env.UPLOADS_DIR ? path.resolve(process.env.UPLOADS_DIR) : IS_NETLIFY ? "/tmp/surziraj-uploads" : path.resolve(PROJECT_ROOT, "uploads");
var ALLOWED_EVENT_STATUSES = ["Published", "Draft", "Completed", "Archived"];
var ALLOWED_EVENT_CATEGORIES = [
  "Wedding",
  "Reception",
  "Engagement",
  "Sangeet & Mehendi",
  "Corporate Event",
  "Birthday & Gala",
  "Festival Special"
];
var ALLOWED_GALLERY_CATEGORIES = [
  "Weddings",
  "Decor & Mandap",
  "Catering & Dining",
  "Night Lighting",
  "Corporate",
  "Venues"
];
var ALLOWED_BOOKING_STATUSES = [
  "Draft",
  "Pending",
  "Payment Pending",
  "Confirmed",
  "Upcoming",
  "Completed",
  "Cancelled",
  "Refund Initiated",
  "Refunded"
];
var ALLOWED_PAYMENT_STATUSES = [
  "Paid Successfully",
  "Advance Paid",
  "Payment Pending",
  "Payment Failed",
  "Refund Initiated",
  "Refunded"
];
var MAX_UPLOAD_BYTES = 8 * 1024 * 1024;
var TOKEN_TTL_MS = 1e3 * 60 * 60 * 12;
var SESSION_SECRET = process.env.SESSION_SECRET || crypto.randomBytes(32).toString("hex");
var ALLOWED_VERIFICATION_STATUSES = ["Verified", "Pending", "Rejected"];
var ALLOWED_USER_ACCOUNT_STATUSES = ["Active", "Suspended"];
var ALLOWED_ID_PROOF_TYPES = ["Aadhaar", "PAN", "Passport", "Driving License", "Other"];
var ALLOWED_DIETARY_TYPES = ["Pure Veg", "Non-Veg", "Both Veg & Non-Veg"];
var ALLOWED_VENDOR_STATUSES = ["Active", "Pending", "Inactive"];
var ALLOWED_HEADER_ICONS = [
  "home",
  "venues",
  "catering",
  "event-management",
  "gallery",
  "about",
  "contact",
  "booking",
  "star",
  "calendar"
];
var activeSessions = /* @__PURE__ */ new Map();
var activeUserSessions = /* @__PURE__ */ new Map();
var loginAttempts = /* @__PURE__ */ new Map();
function sanitizePublicUser(user) {
  const { passwordHash: _passwordHash, ...safe } = user;
  return safe;
}
var INITIAL_STORE_BOOKINGS = [
  {
    id: "b-1",
    bookingNumber: "SR20261225-001",
    userId: "usr-santosh",
    venueId: "venue-1",
    venueName: "Royal Grand Hall",
    venueImage: "https://images.unsplash.com/photo-1519167758481-83f550bb49b3?auto=format&fit=crop&w=800&q=80",
    venueType: "Indoor Hall",
    eventType: "Wedding",
    eventName: "Rahul & Priya Wedding",
    eventDate: "2026-12-25",
    startTime: "9:00 AM",
    endTime: "11:00 PM",
    guestCount: 250,
    seatingArrangement: "Theatre Style",
    occasionType: "Traditional",
    specialRequests: "Special stage decoration, flower shower on entry, vegetarian counter preference.",
    cateringPackageId: "pkg-royal",
    cateringPackageName: "Royal Package (Premium Wedding Menu)",
    cateringPricePerGuest: 850,
    services: [
      { serviceId: "srv-decor", serviceName: "Decoration Package (Floral & Thematic)", price: 25e3 }
    ],
    venueCharges: 75e3,
    cateringCharges: 212500,
    servicesCharges: 25e3,
    subtotal: 312500,
    discount: 0,
    taxAmount: 56250,
    totalAmount: 368750,
    amountPaid: 110625,
    amountDue: 258125,
    paymentOption: "advance_30",
    status: "Upcoming",
    paymentStatus: "Advance Paid",
    paymentMethod: "UPI",
    paymentReference: "PAY1234567890",
    createdAt: "2026-09-15 16:30",
    bookedOnDate: "15 Sep 2026, 04:30 PM",
    customerName: "Santosh Singh",
    customerEmail: "santosh@example.com",
    customerPhone: "+91 98765 43210",
    customerAddress: "123 Celebration Road, Your City, India"
  },
  {
    id: "b-2",
    bookingNumber: "SRM20260214003",
    userId: "usr-santosh",
    venueId: "venue-7",
    venueName: "Emerald Lawn",
    venueImage: "https://images.unsplash.com/photo-1511285560929-80b456fea0bc?auto=format&fit=crop&w=800&q=80",
    venueType: "Outdoor Lawn",
    eventType: "Birthday Party",
    eventName: "Grand Birthday & Anniversary Gala",
    eventDate: "2026-02-14",
    startTime: "6:00 PM",
    endTime: "11:00 PM",
    guestCount: 150,
    seatingArrangement: "Cluster / Round Tables",
    occasionType: "Celebration",
    cateringPackageId: "pkg-trad",
    cateringPackageName: "Traditional Buffet Feast",
    cateringPricePerGuest: 800,
    services: [
      { serviceId: "srv-decor", serviceName: "Lawn Lighting & Floral Canopy", price: 25e3 },
      { serviceId: "srv-dj", serviceName: "DJ & Sound System", price: 15e3 }
    ],
    venueCharges: 95e3,
    cateringCharges: 12e4,
    servicesCharges: 4e4,
    subtotal: 255e3,
    discount: 1e4,
    taxAmount: 4e4,
    totalAmount: 285e3,
    amountPaid: 1e5,
    amountDue: 185e3,
    paymentOption: "advance_30",
    status: "Upcoming",
    paymentStatus: "Advance Paid",
    paymentMethod: "Credit/Debit Card",
    paymentReference: "TXN89456123",
    createdAt: "2025-12-05 11:20",
    bookedOnDate: "05 Dec 2025, 11:20 AM",
    customerName: "Santosh Singh",
    customerEmail: "santosh@example.com",
    customerPhone: "+91 98765 43210",
    customerAddress: "123 Celebration Road, Your City, India"
  }
];
function createSeedStore() {
  return {
    adminUsername: null,
    adminCredentialHash: null,
    events: structuredClone(DEFAULT_EVENTS),
    gallery: structuredClone(DEFAULT_GALLERY),
    venues: structuredClone(VENUES),
    services: structuredClone(EVENT_SERVICES),
    siteSettings: structuredClone(DEFAULT_SITE_SETTINGS),
    bookings: structuredClone(INITIAL_STORE_BOOKINGS),
    users: structuredClone(DEFAULT_USERS),
    cateringVendors: structuredClone(DEFAULT_CATERING_VENDORS)
  };
}
var storeCache = createSeedStore();
var writeQueue = Promise.resolve();
async function ensureDirectories() {
  try {
    await fs.mkdir(DATA_DIR, { recursive: true });
    await fs.mkdir(UPLOADS_DIR, { recursive: true });
  } catch {
    DATA_DIR = "/tmp/surziraj-data";
    STORE_PATH = path.resolve(DATA_DIR, "store.json");
    UPLOADS_DIR = "/tmp/surziraj-uploads";
    await fs.mkdir(DATA_DIR, { recursive: true });
    await fs.mkdir(UPLOADS_DIR, { recursive: true });
  }
}
async function seedBundledAssetsIfMissing() {
  const targetLogo = path.resolve(UPLOADS_DIR, "surjiraj_logo_transparent.png");
  if (!fsSync.existsSync(targetLogo) && fsSync.existsSync(BUNDLED_LOGO_PATH)) {
    try {
      await fs.copyFile(BUNDLED_LOGO_PATH, targetLogo);
    } catch {
    }
  }
}
async function loadStore() {
  await ensureDirectories();
  await seedBundledAssetsIfMissing();
  let sourcePath = STORE_PATH;
  if (!fsSync.existsSync(STORE_PATH) && STORE_PATH !== BUNDLED_STORE_PATH && fsSync.existsSync(BUNDLED_STORE_PATH)) {
    sourcePath = BUNDLED_STORE_PATH;
  }
  try {
    const raw = await fs.readFile(sourcePath, "utf8");
    const parsed = JSON.parse(raw);
    const needsSeedBackfill = !Array.isArray(parsed.users) || !Array.isArray(parsed.cateringVendors);
    storeCache = {
      adminUsername: typeof parsed.adminUsername === "string" && parsed.adminUsername.trim().length > 0 ? parsed.adminUsername.trim() : null,
      adminCredentialHash: typeof parsed.adminCredentialHash === "string" && parsed.adminCredentialHash.includes(":") ? parsed.adminCredentialHash : null,
      events: Array.isArray(parsed.events) ? parsed.events : structuredClone(DEFAULT_EVENTS),
      gallery: Array.isArray(parsed.gallery) ? parsed.gallery : structuredClone(DEFAULT_GALLERY),
      venues: Array.isArray(parsed.venues) ? parsed.venues : structuredClone(VENUES),
      services: Array.isArray(parsed.services) ? parsed.services : structuredClone(EVENT_SERVICES),
      siteSettings: parsed.siteSettings && typeof parsed.siteSettings === "object" ? {
        ...DEFAULT_SITE_SETTINGS,
        ...parsed.siteSettings,
        logoUrl: typeof parsed.siteSettings.logoUrl === "string" ? parsed.siteSettings.logoUrl : DEFAULT_SITE_SETTINGS.logoUrl || "",
        headerSubBrand: typeof parsed.siteSettings.headerSubBrand === "string" ? parsed.siteSettings.headerSubBrand : DEFAULT_SITE_SETTINGS.headerSubBrand,
        showBrandNameInHeader: typeof parsed.siteSettings.showBrandNameInHeader === "boolean" ? parsed.siteSettings.showBrandNameInHeader : false,
        showSubBrandInHeader: typeof parsed.siteSettings.showSubBrandInHeader === "boolean" ? parsed.siteSettings.showSubBrandInHeader : false,
        showHeaderTagline: typeof parsed.siteSettings.showHeaderTagline === "boolean" ? parsed.siteSettings.showHeaderTagline : false,
        headerMenu: Array.isArray(parsed.siteSettings.headerMenu) && parsed.siteSettings.headerMenu.length > 0 ? parsed.siteSettings.headerMenu : structuredClone(DEFAULT_HEADER_MENU)
      } : structuredClone(DEFAULT_SITE_SETTINGS),
      bookings: Array.isArray(parsed.bookings) ? parsed.bookings : structuredClone(INITIAL_STORE_BOOKINGS),
      users: Array.isArray(parsed.users) ? parsed.users : structuredClone(DEFAULT_USERS),
      cateringVendors: Array.isArray(parsed.cateringVendors) ? parsed.cateringVendors : structuredClone(DEFAULT_CATERING_VENDORS)
    };
    if (needsSeedBackfill || sourcePath !== STORE_PATH) {
      await persistStore();
    }
  } catch {
    storeCache = createSeedStore();
    await persistStore();
  }
}
function persistStore() {
  const snapshot = JSON.stringify(storeCache, null, 2);
  writeQueue = writeQueue.then(async () => {
    await ensureDirectories();
    const tmpPath = `${STORE_PATH}.${crypto.randomUUID()}.tmp`;
    await fs.writeFile(tmpPath, snapshot, "utf8");
    await fs.rename(tmpPath, STORE_PATH);
  });
  return writeQueue;
}
function cleanString(value, maxLen = 500) {
  if (typeof value !== "string") return "";
  return value.trim().slice(0, maxLen);
}
function cleanNumber(value, fallback = 0, min = 0, max = 1e8) {
  const n = Number(value);
  if (!Number.isFinite(n)) return fallback;
  return Math.min(max, Math.max(min, n));
}
function isSafeImageUrl(value) {
  if (!value) return false;
  if (value.startsWith("/uploads/")) {
    const file = value.slice("/uploads/".length);
    return /^[a-zA-Z0-9_-]+\.(jpg|jpeg|png|webp|gif)$/.test(file);
  }
  try {
    const parsed = new URL(value);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}
function validateAndNormalizeImageUrl(value) {
  const cleaned = cleanString(value, 2e3);
  if (!cleaned) return null;
  if (!isSafeImageUrl(cleaned)) return null;
  return cleaned;
}
function resolveSafeUploadPath(filename) {
  if (!/^[a-zA-Z0-9_-]+\.(jpg|jpeg|png|webp|gif)$/.test(filename)) return null;
  const resolved = path.resolve(UPLOADS_DIR, filename);
  if (!resolved.startsWith(UPLOADS_DIR + path.sep)) return null;
  return resolved;
}
function detectImageExtension(buffer, claimedMime) {
  if (buffer.length < 12) return null;
  if (buffer[0] === 255 && buffer[1] === 216 && buffer[2] === 255) {
    return claimedMime === "image/jpeg" || claimedMime === "image/jpg" || !claimedMime ? "jpg" : null;
  }
  if (buffer[0] === 137 && buffer[1] === 80 && buffer[2] === 78 && buffer[3] === 71 && buffer[4] === 13 && buffer[5] === 10 && buffer[6] === 26 && buffer[7] === 10) {
    return claimedMime === "image/png" || !claimedMime ? "png" : null;
  }
  if (buffer[0] === 71 && buffer[1] === 73 && buffer[2] === 70 && buffer[3] === 56 && (buffer[4] === 55 || buffer[4] === 57) && buffer[5] === 97) {
    return claimedMime === "image/gif" || !claimedMime ? "gif" : null;
  }
  if (buffer.subarray(0, 4).toString("ascii") === "RIFF" && buffer.subarray(8, 12).toString("ascii") === "WEBP") {
    return claimedMime === "image/webp" || !claimedMime ? "webp" : null;
  }
  return null;
}
async function cleanupUnreferencedUpload(imageUrl) {
  if (!imageUrl.startsWith("/uploads/")) return;
  const stillReferenced = storeCache.gallery.some((g) => g.imageUrl === imageUrl) || storeCache.events.some((e) => e.image === imageUrl) || storeCache.venues.some((v) => v.images.includes(imageUrl)) || storeCache.services.some((s) => s.image === imageUrl) || storeCache.cateringVendors.some((v) => v.image === imageUrl) || storeCache.siteSettings.heroImage === imageUrl || storeCache.siteSettings.logoUrl === imageUrl;
  if (stillReferenced) return;
  const filename = imageUrl.slice("/uploads/".length);
  const safePath = resolveSafeUploadPath(filename);
  if (!safePath) return;
  try {
    await fs.unlink(safePath);
  } catch {
  }
}
function getEnvAdminUsername() {
  return (process.env.ADMIN_USERNAME || "").trim();
}
function getEnvAdminPasscode() {
  return (process.env.ADMIN_PASSCODE || "").trim();
}
function getAuthMode() {
  if (storeCache.adminCredentialHash) return "local";
  if (getEnvAdminPasscode().length > 0) return "env";
  return "unconfigured";
}
function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${derived}`;
}
function verifyPasswordHash(password, stored) {
  const parts = stored.split(":");
  if (parts.length !== 2) return false;
  const [salt, keyHex] = parts;
  if (!salt || !keyHex) return false;
  const expectedBuf = Buffer.from(keyHex, "hex");
  const derivedBuf = crypto.scryptSync(password, salt, expectedBuf.length);
  if (expectedBuf.length !== derivedBuf.length) return false;
  return crypto.timingSafeEqual(expectedBuf, derivedBuf);
}
function verifyEnvPasscode(password, envPasscode) {
  const a = crypto.createHash("sha256").update(password).digest();
  const b = crypto.createHash("sha256").update(envPasscode).digest();
  return crypto.timingSafeEqual(a, b);
}
function createSessionToken() {
  const id = crypto.randomBytes(32).toString("hex");
  const sig = crypto.createHmac("sha256", SESSION_SECRET).update(id).digest("hex");
  const token = `${id}.${sig}`;
  const now = Date.now();
  activeSessions.set(id, { createdAt: now, expiresAt: now + TOKEN_TTL_MS });
  return token;
}
function extractBearerToken(req) {
  const header = req.headers.authorization;
  if (!header || !header.startsWith("Bearer ")) return null;
  return header.slice("Bearer ".length).trim();
}
function verifySessionToken(token) {
  if (!token) return null;
  const dotIdx = token.indexOf(".");
  if (dotIdx <= 0) return null;
  const id = token.slice(0, dotIdx);
  const sig = token.slice(dotIdx + 1);
  if (!id || !sig || sig.length !== 64) return null;
  const expectedSig = crypto.createHmac("sha256", SESSION_SECRET).update(id).digest("hex");
  const sigBuf = Buffer.from(sig, "hex");
  const expectedBuf = Buffer.from(expectedSig, "hex");
  if (sigBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(sigBuf, expectedBuf)) {
    return null;
  }
  const session = activeSessions.get(id);
  if (!session) return null;
  if (Date.now() > session.expiresAt) {
    activeSessions.delete(id);
    return null;
  }
  return id;
}
function createUserSessionToken(userId) {
  const id = crypto.randomBytes(32).toString("hex");
  const sig = crypto.createHmac("sha256", SESSION_SECRET).update(`user:${id}`).digest("hex");
  const token = `${id}.${sig}`;
  const now = Date.now();
  activeUserSessions.set(id, { userId, createdAt: now, expiresAt: now + TOKEN_TTL_MS });
  return token;
}
function verifyUserSessionToken(token) {
  if (!token) return null;
  const dotIdx = token.indexOf(".");
  if (dotIdx <= 0) return null;
  const id = token.slice(0, dotIdx);
  const sig = token.slice(dotIdx + 1);
  if (!id || !sig || sig.length !== 64) return null;
  const expectedSig = crypto.createHmac("sha256", SESSION_SECRET).update(`user:${id}`).digest("hex");
  const sigBuf = Buffer.from(sig, "hex");
  const expectedBuf = Buffer.from(expectedSig, "hex");
  if (sigBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(sigBuf, expectedBuf)) {
    return null;
  }
  const session = activeUserSessions.get(id);
  if (!session) return null;
  if (Date.now() > session.expiresAt) {
    activeUserSessions.delete(id);
    return null;
  }
  return { sessionId: id, userId: session.userId };
}
function requireAdmin(req, res, next) {
  const token = extractBearerToken(req);
  const sessionId = verifySessionToken(token);
  if (!sessionId) {
    res.status(401).json({ error: "Authentication required. Please sign in to the Admin Dashboard." });
    return;
  }
  next();
}
function requireUser(req, res, next) {
  const token = extractBearerToken(req);
  const session = verifyUserSessionToken(token);
  if (!session) {
    res.status(401).json({ error: "Please sign in to your account to continue." });
    return;
  }
  const user = storeCache.users.find((u) => u.id === session.userId);
  if (!user) {
    activeUserSessions.delete(session.sessionId);
    res.status(401).json({ error: "Account session is no longer valid. Please sign in again." });
    return;
  }
  if (user.accountStatus === "Suspended") {
    activeUserSessions.delete(session.sessionId);
    res.status(403).json({ error: "Your account has been suspended. Please contact support." });
    return;
  }
  req.authUser = user;
  req.userSessionId = session.sessionId;
  next();
}
function checkRateLimit(req) {
  const key = req.ip || "unknown";
  const now = Date.now();
  const entry = loginAttempts.get(key);
  if (!entry || now > entry.resetAt) {
    loginAttempts.set(key, { count: 1, resetAt: now + 5 * 60 * 1e3 });
    return true;
  }
  if (entry.count >= 15) return false;
  entry.count += 1;
  return true;
}
async function createApp(options = {}) {
  const enableVite = options.enableVite ?? (!IS_PROD && !IS_NETLIFY);
  const serveStatic = options.serveStatic ?? (IS_PROD && !IS_NETLIFY);
  await loadStore();
  const app = express();
  app.disable("x-powered-by");
  app.set("trust proxy", 1);
  app.use(express.json({ limit: "15mb" }));
  app.use((_req, res, next) => {
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("Referrer-Policy", "no-referrer");
    next();
  });
  app.get("/api/health", (_req, res) => {
    res.json({
      ok: true,
      runtime: IS_NETLIFY ? "netlify-function" : "node-server",
      persistentStorage: !IS_NETLIFY,
      timestamp: (/* @__PURE__ */ new Date()).toISOString()
    });
  });
  app.use(
    "/uploads",
    express.static(UPLOADS_DIR, {
      dotfiles: "deny",
      index: false,
      maxAge: "7d",
      setHeaders: (res) => {
        res.setHeader("X-Content-Type-Options", "nosniff");
      }
    })
  );
  app.get("/api/content", (_req, res) => {
    const publishedEvents = storeCache.events.filter((e) => e.status === "Published").sort((a, b) => Number(b.featured) - Number(a.featured) || a.date.localeCompare(b.date));
    const sortedGallery = [...storeCache.gallery].sort(
      (a, b) => a.sortOrder - b.sortOrder || b.createdAt.localeCompare(a.createdAt)
    );
    const activeVendors = storeCache.cateringVendors.filter((v) => v.status === "Active").sort((a, b) => Number(b.featured) - Number(a.featured) || b.rating - a.rating);
    res.json({
      events: publishedEvents,
      gallery: sortedGallery,
      venues: storeCache.venues,
      services: storeCache.services,
      cateringVendors: activeVendors,
      siteSettings: storeCache.siteSettings
    });
  });
  app.get("/api/events", (_req, res) => {
    const publishedEvents = storeCache.events.filter((e) => e.status === "Published").sort((a, b) => Number(b.featured) - Number(a.featured) || a.date.localeCompare(b.date));
    res.json({ events: publishedEvents });
  });
  app.get("/api/gallery", (req, res) => {
    const category = cleanString(req.query.category, 60);
    let items = [...storeCache.gallery].sort(
      (a, b) => a.sortOrder - b.sortOrder || b.createdAt.localeCompare(a.createdAt)
    );
    if (category && category !== "All") {
      items = items.filter((item) => item.category === category);
    }
    res.json({ gallery: items });
  });
  app.get("/api/venues", (_req, res) => {
    res.json({ venues: storeCache.venues });
  });
  app.get("/api/services", (_req, res) => {
    res.json({ services: storeCache.services });
  });
  app.get("/api/catering-vendors", (_req, res) => {
    const activeVendors = storeCache.cateringVendors.filter((v) => v.status === "Active").sort((a, b) => Number(b.featured) - Number(a.featured) || b.rating - a.rating);
    res.json({ cateringVendors: activeVendors });
  });
  app.get("/api/site-settings", (_req, res) => {
    res.json({ siteSettings: storeCache.siteSettings });
  });
  app.post("/api/bookings", async (req, res) => {
    try {
      const b = req.body;
      const venueId = cleanString(b.venueId, 60);
      const venue = storeCache.venues.find((v) => v.id === venueId);
      if (!venue) {
        res.status(400).json({ error: "Selected venue does not exist." });
        return;
      }
      const eventName = cleanString(b.eventName, 120) || "Event Booking";
      const eventDate = cleanString(b.eventDate, 30);
      if (!/^\d{4}-\d{2}-\d{2}$/.test(eventDate)) {
        res.status(400).json({ error: "Valid event date (YYYY-MM-DD) is required." });
        return;
      }
      const newBooking = {
        id: cleanString(b.id, 60) || `b-${crypto.randomUUID().slice(0, 8)}`,
        bookingNumber: cleanString(b.bookingNumber, 40) || `SR${eventDate.replace(/-/g, "")}-${Math.floor(100 + Math.random() * 900)}`,
        userId: cleanString(b.userId, 60) || "guest",
        venueId: venue.id,
        venueName: venue.name,
        venueImage: venue.images[0] || "",
        venueType: venue.venueType,
        eventType: cleanString(b.eventType, 60) || "Wedding",
        eventName,
        eventDate,
        startTime: cleanString(b.startTime, 25) || "09:00 AM",
        endTime: cleanString(b.endTime, 25) || "11:00 PM",
        guestCount: cleanNumber(b.guestCount, 100, 10, 5e3),
        seatingArrangement: cleanString(b.seatingArrangement, 60) || "Theatre Style",
        occasionType: cleanString(b.occasionType, 60) || "Traditional",
        specialRequests: cleanString(b.specialRequests, 1e3),
        cateringPackageId: cleanString(b.cateringPackageId, 60),
        cateringPackageName: cleanString(b.cateringPackageName, 120),
        cateringPricePerGuest: cleanNumber(b.cateringPricePerGuest, 0, 0, 5e4),
        services: Array.isArray(b.services) ? b.services.slice(0, 20).map((s) => ({
          serviceId: cleanString(s.serviceId, 60),
          serviceName: cleanString(s.serviceName, 120),
          price: cleanNumber(s.price, 0, 0, 5e6)
        })) : [],
        venueCharges: cleanNumber(b.venueCharges, venue.startingPrice, 0, 1e7),
        cateringCharges: cleanNumber(b.cateringCharges, 0, 0, 2e7),
        servicesCharges: cleanNumber(b.servicesCharges, 0, 0, 1e7),
        subtotal: cleanNumber(b.subtotal, 0, 0, 4e7),
        discount: cleanNumber(b.discount, 0, 0, 1e7),
        taxAmount: cleanNumber(b.taxAmount, 0, 0, 1e7),
        totalAmount: cleanNumber(b.totalAmount, 0, 0, 5e7),
        amountPaid: cleanNumber(b.amountPaid, 0, 0, 5e7),
        amountDue: cleanNumber(b.amountDue, 0, 0, 5e7),
        paymentOption: b.paymentOption === "full" ? "full" : "advance_30",
        status: "Upcoming",
        paymentStatus: b.paymentOption === "full" ? "Paid Successfully" : "Advance Paid",
        paymentMethod: b.paymentMethod || "UPI",
        paymentReference: cleanString(b.paymentReference, 80),
        createdAt: (/* @__PURE__ */ new Date()).toISOString().replace("T", " ").slice(0, 16),
        bookedOnDate: (/* @__PURE__ */ new Date()).toLocaleDateString("en-GB", {
          day: "2-digit",
          month: "short",
          year: "numeric"
        }),
        customerName: cleanString(b.customerName, 100) || "Guest",
        customerEmail: cleanString(b.customerEmail, 120),
        customerPhone: cleanString(b.customerPhone, 30),
        customerAddress: cleanString(b.customerAddress, 300)
      };
      storeCache.bookings.unshift(newBooking);
      const normalizedEmail = newBooking.customerEmail.toLowerCase();
      if (normalizedEmail) {
        const exists = storeCache.users.some((u) => u.email.toLowerCase() === normalizedEmail);
        if (!exists) {
          storeCache.users.unshift({
            id: newBooking.userId || `usr-${crypto.randomUUID().slice(0, 8)}`,
            name: newBooking.customerName,
            email: newBooking.customerEmail,
            phone: newBooking.customerPhone,
            city: "",
            address: newBooking.customerAddress || "",
            isVerified: false,
            verificationStatus: "Pending",
            accountStatus: "Active",
            registeredAt: (/* @__PURE__ */ new Date()).toISOString(),
            notes: `Auto-added from booking ${newBooking.bookingNumber}.`
          });
        }
      }
      await persistStore();
      res.status(201).json({ booking: newBooking });
    } catch {
      res.status(500).json({ error: "Failed to save booking." });
    }
  });
  app.post("/api/auth/register", async (req, res) => {
    if (!checkRateLimit(req)) {
      res.status(429).json({ error: "Too many attempts. Please wait a few minutes and try again." });
      return;
    }
    const body = req.body ?? {};
    const name = cleanString(body.name, 120);
    const email = cleanString(body.email, 140).toLowerCase();
    const phone = cleanString(body.phone, 32);
    const city = cleanString(body.city, 80);
    const address = cleanString(body.address, 300);
    const password = typeof body.password === "string" ? body.password : "";
    if (name.length < 2) {
      res.status(400).json({ error: "Please enter your full name." });
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      res.status(400).json({ error: "Please enter a valid email address." });
      return;
    }
    if (phone.length < 7) {
      res.status(400).json({ error: "Please enter a valid phone number." });
      return;
    }
    if (password.length < 6 || password.length > 128) {
      res.status(400).json({ error: "Password must be between 6 and 128 characters." });
      return;
    }
    if (storeCache.users.some((u) => u.email.toLowerCase() === email)) {
      res.status(409).json({ error: "An account with this email already exists. Please sign in instead." });
      return;
    }
    const now = (/* @__PURE__ */ new Date()).toISOString();
    const newUser = {
      id: `usr-${crypto.randomUUID().slice(0, 8)}`,
      name,
      email,
      phone,
      city,
      address,
      isVerified: false,
      verificationStatus: "Pending",
      accountStatus: "Active",
      registeredAt: now,
      notes: "Self-registered via storefront.",
      passwordHash: hashPassword(password)
    };
    storeCache.users.unshift(newUser);
    await persistStore();
    res.status(201).json({
      user: { ...sanitizePublicUser(newUser), totalBookings: 0 }
    });
  });
  app.post("/api/auth/login", (req, res) => {
    if (!checkRateLimit(req)) {
      res.status(429).json({ error: "Too many attempts. Please wait a few minutes and try again." });
      return;
    }
    const email = cleanString(req.body?.email, 140).toLowerCase();
    const password = typeof req.body?.password === "string" ? req.body.password : "";
    if (!email || !password) {
      res.status(400).json({ error: "Email and password are required." });
      return;
    }
    const user = storeCache.users.find((u) => u.email.toLowerCase() === email);
    if (!user) {
      res.status(401).json({ error: "Invalid email or password." });
      return;
    }
    if (!user.passwordHash) {
      res.status(401).json({
        error: "This account does not have a storefront password yet. Please create a new account or contact support."
      });
      return;
    }
    if (!verifyPasswordHash(password, user.passwordHash)) {
      res.status(401).json({ error: "Invalid email or password." });
      return;
    }
    if (user.accountStatus === "Suspended") {
      res.status(403).json({ error: "Your account has been suspended. Please contact support." });
      return;
    }
    const token = createUserSessionToken(user.id);
    const emailLower = user.email.toLowerCase();
    const totalBookings = storeCache.bookings.filter(
      (b) => b.userId === user.id || emailLower && b.customerEmail.toLowerCase() === emailLower
    ).length;
    res.json({
      token,
      user: { ...sanitizePublicUser(user), totalBookings }
    });
  });
  app.get("/api/auth/me", requireUser, (req, res) => {
    const authUser = req.authUser;
    const emailLower = authUser.email.toLowerCase();
    const totalBookings = storeCache.bookings.filter(
      (b) => b.userId === authUser.id || emailLower && b.customerEmail.toLowerCase() === emailLower
    ).length;
    res.json({ user: { ...sanitizePublicUser(authUser), totalBookings } });
  });
  app.post("/api/auth/logout", (req, res) => {
    const token = extractBearerToken(req);
    const session = verifyUserSessionToken(token);
    if (session) {
      activeUserSessions.delete(session.sessionId);
    }
    res.json({ ok: true });
  });
  app.post("/api/auth/change-password", requireUser, async (req, res) => {
    const authUser = req.authUser;
    const currentPassword = typeof req.body?.currentPassword === "string" ? req.body.currentPassword : "";
    const newPassword = typeof req.body?.newPassword === "string" ? req.body.newPassword : "";
    if (!currentPassword || !authUser.passwordHash || !verifyPasswordHash(currentPassword, authUser.passwordHash)) {
      res.status(401).json({ error: "Current password is incorrect." });
      return;
    }
    if (newPassword.length < 6 || newPassword.length > 128) {
      res.status(400).json({ error: "New password must be between 6 and 128 characters." });
      return;
    }
    authUser.passwordHash = hashPassword(newPassword);
    authUser.passwordResetRequestedAt = void 0;
    await persistStore();
    res.json({ ok: true });
  });
  app.post("/api/auth/forgot-password", async (req, res) => {
    if (!checkRateLimit(req)) {
      res.status(429).json({ error: "Too many attempts. Please wait a few minutes and try again." });
      return;
    }
    const email = cleanString(req.body?.email, 140).toLowerCase();
    const phone = cleanString(req.body?.phone, 32);
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      res.status(400).json({ error: "Please enter a valid registered email address." });
      return;
    }
    const user = storeCache.users.find((u) => u.email.toLowerCase() === email);
    if (user && user.accountStatus !== "Suspended") {
      const requestedAt = (/* @__PURE__ */ new Date()).toISOString();
      user.passwordResetRequestedAt = requestedAt;
      const phoneNote = phone ? ` (Contact: ${phone})` : "";
      const baseNote = (user.notes || "").trim();
      const requestLine = `Password reset requested on ${requestedAt.slice(0, 10)}${phoneNote}.`;
      user.notes = baseNote.includes(requestLine) ? baseNote : `${baseNote ? `${baseNote} | ` : ""}${requestLine}`.slice(0, 600);
      await persistStore();
    }
    res.json({
      ok: true,
      message: "If an account matches that email, our team has received your password reset request and will contact you shortly after verifying your details."
    });
  });
  app.get("/api/admin/auth/status", (req, res) => {
    const mode = getAuthMode();
    const sessionId = verifySessionToken(extractBearerToken(req));
    res.json({
      configured: mode !== "unconfigured",
      mode,
      authenticated: Boolean(sessionId)
    });
  });
  app.post("/api/admin/auth/setup", async (req, res) => {
    if (!checkRateLimit(req)) {
      res.status(429).json({ error: "Too many attempts. Please wait a few minutes and try again." });
      return;
    }
    if (getAuthMode() !== "unconfigured") {
      res.status(409).json({ error: "Admin account is already configured. Please sign in." });
      return;
    }
    const username = cleanString(req.body?.username, 64);
    const password = typeof req.body?.password === "string" ? req.body.password : "";
    if (username.length < 3) {
      res.status(400).json({ error: "Admin ID must be at least 3 characters." });
      return;
    }
    if (password.length < 4 || password.length > 128) {
      res.status(400).json({ error: "Admin password must be between 4 and 128 characters." });
      return;
    }
    storeCache.adminUsername = username;
    storeCache.adminCredentialHash = hashPassword(password);
    await persistStore();
    const token = createSessionToken();
    res.status(201).json({ token, mode: "local", username });
  });
  app.post("/api/admin/auth/login", (req, res) => {
    if (!checkRateLimit(req)) {
      res.status(429).json({ error: "Too many attempts. Please wait a few minutes and try again." });
      return;
    }
    const username = cleanString(req.body?.username, 64);
    const password = typeof req.body?.password === "string" ? req.body.password : "";
    if (!username || !password) {
      res.status(400).json({ error: "Admin ID and password are required." });
      return;
    }
    const envUsername = getEnvAdminUsername();
    const envPasscode = getEnvAdminPasscode();
    let valid = false;
    let resolvedUsername = username;
    if (storeCache.adminCredentialHash) {
      const storedUser = storeCache.adminUsername || "";
      const userOk = storedUser.length === 0 || verifyEnvPasscode(username, storedUser);
      const passOk = verifyPasswordHash(password, storeCache.adminCredentialHash);
      valid = userOk && passOk;
      resolvedUsername = storedUser || username;
    } else if (envPasscode.length > 0) {
      const userOk = envUsername.length === 0 || verifyEnvPasscode(username, envUsername);
      const passOk = verifyEnvPasscode(password, envPasscode);
      valid = userOk && passOk;
      resolvedUsername = envUsername || username;
    } else {
      res.status(409).json({ error: "Admin account has not been set up yet." });
      return;
    }
    if (!valid) {
      res.status(401).json({ error: "Incorrect Admin ID or password." });
      return;
    }
    const token = createSessionToken();
    res.json({ token, mode: getAuthMode(), username: resolvedUsername });
  });
  app.post("/api/admin/auth/logout", (req, res) => {
    const token = extractBearerToken(req);
    const sessionId = verifySessionToken(token);
    if (sessionId) {
      activeSessions.delete(sessionId);
    }
    res.json({ ok: true });
  });
  app.post("/api/admin/auth/change-password", requireAdmin, async (req, res) => {
    if (!storeCache.adminCredentialHash && getEnvAdminPasscode().length > 0) {
      res.status(400).json({
        error: "Admin credentials are managed via the ADMIN_PASSCODE environment secret."
      });
      return;
    }
    const currentPassword = typeof req.body?.currentPassword === "string" ? req.body.currentPassword : "";
    const newPassword = typeof req.body?.newPassword === "string" ? req.body.newPassword : "";
    const newUsername = cleanString(req.body?.newUsername, 64);
    if (!storeCache.adminCredentialHash || !verifyPasswordHash(currentPassword, storeCache.adminCredentialHash)) {
      res.status(401).json({ error: "Current password is incorrect." });
      return;
    }
    if (newPassword.length < 4 || newPassword.length > 128) {
      res.status(400).json({ error: "New password must be between 4 and 128 characters." });
      return;
    }
    if (newUsername && newUsername.length >= 3) {
      storeCache.adminUsername = newUsername;
    }
    storeCache.adminCredentialHash = hashPassword(newPassword);
    await persistStore();
    res.json({ ok: true, username: storeCache.adminUsername || "admin" });
  });
  function enrichUsersWithBookings() {
    return storeCache.users.map((u) => {
      const emailLower = u.email.toLowerCase();
      const count = storeCache.bookings.filter(
        (b) => b.userId === u.id || emailLower && b.customerEmail.toLowerCase() === emailLower
      ).length;
      return { ...sanitizePublicUser(u), totalBookings: count };
    });
  }
  app.get("/api/admin/overview", requireAdmin, (_req, res) => {
    const publishedEvents = storeCache.events.filter((e) => e.status === "Published").length;
    const draftEvents = storeCache.events.filter((e) => e.status === "Draft").length;
    const uploadedImages = storeCache.gallery.filter((g) => g.isUploadedFile).length;
    const totalRevenue = storeCache.bookings.filter((b) => b.status !== "Cancelled" && b.status !== "Refunded").reduce((sum, b) => sum + (b.amountPaid || 0), 0);
    const enrichedUsers = enrichUsersWithBookings();
    const verifiedUsers = enrichedUsers.filter((u) => u.isVerified && u.verificationStatus === "Verified").length;
    const pendingUsers = enrichedUsers.filter((u) => u.verificationStatus === "Pending").length;
    const activeVendors = storeCache.cateringVendors.filter((v) => v.status === "Active").length;
    const verifiedVendors = storeCache.cateringVendors.filter((v) => v.isVerified).length;
    res.json({
      stats: {
        totalEvents: storeCache.events.length,
        publishedEvents,
        draftEvents,
        totalGalleryImages: storeCache.gallery.length,
        uploadedImages,
        totalVenues: storeCache.venues.length,
        totalServices: storeCache.services.length,
        totalBookings: storeCache.bookings.length,
        totalRevenue,
        totalUsers: enrichedUsers.length,
        verifiedUsers,
        pendingUsers,
        totalVendors: storeCache.cateringVendors.length,
        activeVendors,
        verifiedVendors
      },
      events: storeCache.events,
      gallery: [...storeCache.gallery].sort(
        (a, b) => a.sortOrder - b.sortOrder || b.createdAt.localeCompare(a.createdAt)
      ),
      venues: storeCache.venues,
      services: storeCache.services,
      bookings: storeCache.bookings,
      users: enrichedUsers,
      cateringVendors: [...storeCache.cateringVendors].sort(
        (a, b) => b.updatedAt.localeCompare(a.updatedAt)
      ),
      siteSettings: storeCache.siteSettings
    });
  });
  app.get("/api/admin/events", requireAdmin, (_req, res) => {
    const sorted = [...storeCache.events].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
    res.json({ events: sorted });
  });
  app.post("/api/admin/events", requireAdmin, async (req, res) => {
    const body = req.body ?? {};
    const title = cleanString(body.title, 140);
    if (!title) {
      res.status(400).json({ error: "Event title is required." });
      return;
    }
    const category = ALLOWED_EVENT_CATEGORIES.includes(body.category) ? body.category : "Wedding";
    const status = ALLOWED_EVENT_STATUSES.includes(body.status) ? body.status : "Published";
    const venueId = cleanString(body.venueId, 60) || storeCache.venues[0]?.id || "venue-1";
    const venue = storeCache.venues.find((v) => v.id === venueId);
    const venueName = venue ? venue.name : cleanString(body.venueName, 120) || "Royal Grand Hall";
    const date = cleanString(body.date, 20) || (/* @__PURE__ */ new Date()).toISOString().slice(0, 10);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      res.status(400).json({ error: "Date must be formatted as YYYY-MM-DD." });
      return;
    }
    const image = validateAndNormalizeImageUrl(body.image) || venue?.images[0] || DEFAULT_EVENTS[0].image;
    const highlights = Array.isArray(body.highlights) ? body.highlights.map((h) => cleanString(h, 160)).filter(Boolean).slice(0, 12) : [];
    const now = (/* @__PURE__ */ new Date()).toISOString();
    const newEvent = {
      id: `evt-${crypto.randomUUID().slice(0, 8)}`,
      title,
      category,
      status,
      venueId,
      venueName,
      date,
      startTime: cleanString(body.startTime, 25) || "09:00 AM",
      endTime: cleanString(body.endTime, 25) || "11:00 PM",
      expectedGuests: cleanNumber(body.expectedGuests, 200, 10, 5e3),
      priceStarting: cleanNumber(body.priceStarting, 75e3, 0, 2e7),
      image,
      summary: cleanString(body.summary, 320),
      description: cleanString(body.description, 2500),
      highlights,
      featured: Boolean(body.featured),
      createdAt: now,
      updatedAt: now
    };
    storeCache.events.unshift(newEvent);
    await persistStore();
    res.status(201).json({ event: newEvent });
  });
  app.put("/api/admin/events/:id", requireAdmin, async (req, res) => {
    const id = cleanString(req.params.id, 60);
    const idx = storeCache.events.findIndex((e) => e.id === id);
    if (idx === -1) {
      res.status(404).json({ error: "Event not found." });
      return;
    }
    const existing = storeCache.events[idx];
    const body = req.body ?? {};
    const title = body.title !== void 0 ? cleanString(body.title, 140) : existing.title;
    if (!title) {
      res.status(400).json({ error: "Event title cannot be empty." });
      return;
    }
    const venueId = body.venueId !== void 0 ? cleanString(body.venueId, 60) : existing.venueId;
    const venue = storeCache.venues.find((v) => v.id === venueId);
    const date = body.date !== void 0 ? cleanString(body.date, 20) : existing.date;
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      res.status(400).json({ error: "Date must be formatted as YYYY-MM-DD." });
      return;
    }
    let image = existing.image;
    if (body.image !== void 0) {
      const validated = validateAndNormalizeImageUrl(body.image);
      if (!validated) {
        res.status(400).json({ error: "Invalid image URL. Use an https:// URL or an uploaded file." });
        return;
      }
      image = validated;
    }
    const highlights = body.highlights !== void 0 && Array.isArray(body.highlights) ? body.highlights.map((h) => cleanString(h, 160)).filter(Boolean).slice(0, 12) : existing.highlights;
    const updated = {
      ...existing,
      title,
      category: body.category !== void 0 && ALLOWED_EVENT_CATEGORIES.includes(body.category) ? body.category : existing.category,
      status: body.status !== void 0 && ALLOWED_EVENT_STATUSES.includes(body.status) ? body.status : existing.status,
      venueId,
      venueName: venue ? venue.name : existing.venueName,
      date,
      startTime: body.startTime !== void 0 ? cleanString(body.startTime, 25) : existing.startTime,
      endTime: body.endTime !== void 0 ? cleanString(body.endTime, 25) : existing.endTime,
      expectedGuests: body.expectedGuests !== void 0 ? cleanNumber(body.expectedGuests, existing.expectedGuests, 10, 5e3) : existing.expectedGuests,
      priceStarting: body.priceStarting !== void 0 ? cleanNumber(body.priceStarting, existing.priceStarting, 0, 2e7) : existing.priceStarting,
      image,
      summary: body.summary !== void 0 ? cleanString(body.summary, 320) : existing.summary,
      description: body.description !== void 0 ? cleanString(body.description, 2500) : existing.description,
      highlights,
      featured: body.featured !== void 0 ? Boolean(body.featured) : existing.featured,
      updatedAt: (/* @__PURE__ */ new Date()).toISOString()
    };
    const previousImage = existing.image;
    storeCache.events[idx] = updated;
    await persistStore();
    if (previousImage !== updated.image) {
      await cleanupUnreferencedUpload(previousImage);
    }
    res.json({ event: updated });
  });
  app.delete("/api/admin/events/:id", requireAdmin, async (req, res) => {
    const id = cleanString(req.params.id, 60);
    const idx = storeCache.events.findIndex((e) => e.id === id);
    if (idx === -1) {
      res.status(404).json({ error: "Event not found." });
      return;
    }
    const [removed] = storeCache.events.splice(idx, 1);
    await persistStore();
    await cleanupUnreferencedUpload(removed.image);
    res.json({ ok: true, id: removed.id });
  });
  app.post("/api/admin/upload", requireAdmin, async (req, res) => {
    try {
      const dataUrl = typeof req.body?.dataUrl === "string" ? req.body.dataUrl : "";
      const originalName = cleanString(req.body?.fileName, 120);
      const match = /^data:(image\/(?:jpeg|jpg|png|webp|gif));base64,([A-Za-z0-9+/=\s]+)$/.exec(
        dataUrl
      );
      if (!match) {
        res.status(400).json({
          error: "Only valid JPEG, PNG, WebP, or GIF image files are allowed."
        });
        return;
      }
      const claimedMime = match[1].toLowerCase();
      const base64Body = match[2].replace(/\s+/g, "");
      const buffer = Buffer.from(base64Body, "base64");
      if (buffer.length === 0 || buffer.length > MAX_UPLOAD_BYTES) {
        res.status(413).json({ error: "Image file must be under 8 MB." });
        return;
      }
      const ext = detectImageExtension(buffer, claimedMime);
      if (!ext) {
        res.status(400).json({ error: "Uploaded file content does not match a supported image format." });
        return;
      }
      await ensureDirectories();
      const fileName = `${Date.now()}-${crypto.randomUUID().slice(0, 12)}.${ext}`;
      const safePath = resolveSafeUploadPath(fileName);
      if (!safePath) {
        res.status(400).json({ error: "Invalid generated filename." });
        return;
      }
      await fs.writeFile(safePath, buffer);
      res.status(201).json({
        url: `/uploads/${fileName}`,
        fileName: originalName || fileName,
        size: buffer.length,
        mimeType: claimedMime
      });
    } catch {
      res.status(500).json({ error: "Failed to store uploaded image." });
    }
  });
  app.get("/api/admin/gallery", requireAdmin, (_req, res) => {
    const sorted = [...storeCache.gallery].sort(
      (a, b) => a.sortOrder - b.sortOrder || b.createdAt.localeCompare(a.createdAt)
    );
    res.json({ gallery: sorted });
  });
  app.post("/api/admin/gallery", requireAdmin, async (req, res) => {
    const body = req.body ?? {};
    const title = cleanString(body.title, 140);
    if (!title) {
      res.status(400).json({ error: "Image title is required." });
      return;
    }
    const imageUrl = validateAndNormalizeImageUrl(body.imageUrl);
    if (!imageUrl) {
      res.status(400).json({
        error: "A valid image upload or https:// image URL is required."
      });
      return;
    }
    const category = ALLOWED_GALLERY_CATEGORIES.includes(body.category) ? body.category : "Weddings";
    const maxOrder = storeCache.gallery.reduce((max, item) => Math.max(max, item.sortOrder), 0);
    const now = (/* @__PURE__ */ new Date()).toISOString();
    const newItem = {
      id: `gal-${crypto.randomUUID().slice(0, 8)}`,
      title,
      category,
      imageUrl,
      description: cleanString(body.description, 600),
      venueName: cleanString(body.venueName, 120),
      eventDate: cleanString(body.eventDate, 30),
      altText: cleanString(body.altText, 180) || title,
      featured: Boolean(body.featured),
      sortOrder: cleanNumber(body.sortOrder, maxOrder + 1, 0, 1e4),
      isUploadedFile: imageUrl.startsWith("/uploads/"),
      createdAt: now,
      updatedAt: now
    };
    storeCache.gallery.unshift(newItem);
    await persistStore();
    res.status(201).json({ item: newItem });
  });
  app.put("/api/admin/gallery/:id", requireAdmin, async (req, res) => {
    const id = cleanString(req.params.id, 60);
    const idx = storeCache.gallery.findIndex((g) => g.id === id);
    if (idx === -1) {
      res.status(404).json({ error: "Gallery item not found." });
      return;
    }
    const existing = storeCache.gallery[idx];
    const body = req.body ?? {};
    const title = body.title !== void 0 ? cleanString(body.title, 140) : existing.title;
    if (!title) {
      res.status(400).json({ error: "Image title cannot be empty." });
      return;
    }
    let imageUrl = existing.imageUrl;
    if (body.imageUrl !== void 0) {
      const validated = validateAndNormalizeImageUrl(body.imageUrl);
      if (!validated) {
        res.status(400).json({ error: "Invalid image URL. Use an uploaded file or https:// URL." });
        return;
      }
      imageUrl = validated;
    }
    const updated = {
      ...existing,
      title,
      category: body.category !== void 0 && ALLOWED_GALLERY_CATEGORIES.includes(body.category) ? body.category : existing.category,
      imageUrl,
      description: body.description !== void 0 ? cleanString(body.description, 600) : existing.description,
      venueName: body.venueName !== void 0 ? cleanString(body.venueName, 120) : existing.venueName,
      eventDate: body.eventDate !== void 0 ? cleanString(body.eventDate, 30) : existing.eventDate,
      altText: body.altText !== void 0 ? cleanString(body.altText, 180) || title : existing.altText,
      featured: body.featured !== void 0 ? Boolean(body.featured) : existing.featured,
      sortOrder: body.sortOrder !== void 0 ? cleanNumber(body.sortOrder, existing.sortOrder, 0, 1e4) : existing.sortOrder,
      isUploadedFile: imageUrl.startsWith("/uploads/"),
      updatedAt: (/* @__PURE__ */ new Date()).toISOString()
    };
    const previousUrl = existing.imageUrl;
    storeCache.gallery[idx] = updated;
    await persistStore();
    if (previousUrl !== updated.imageUrl) {
      await cleanupUnreferencedUpload(previousUrl);
    }
    res.json({ item: updated });
  });
  app.delete("/api/admin/gallery/:id", requireAdmin, async (req, res) => {
    const id = cleanString(req.params.id, 60);
    const idx = storeCache.gallery.findIndex((g) => g.id === id);
    if (idx === -1) {
      res.status(404).json({ error: "Gallery item not found." });
      return;
    }
    const [removed] = storeCache.gallery.splice(idx, 1);
    await persistStore();
    await cleanupUnreferencedUpload(removed.imageUrl);
    res.json({ ok: true, id: removed.id });
  });
  app.put("/api/admin/venues/:id", requireAdmin, async (req, res) => {
    const id = cleanString(req.params.id, 60);
    const idx = storeCache.venues.findIndex((v) => v.id === id);
    if (idx === -1) {
      res.status(404).json({ error: "Venue not found." });
      return;
    }
    const existing = storeCache.venues[idx];
    const body = req.body ?? {};
    let images = existing.images;
    if (body.coverImage !== void 0) {
      const validated = validateAndNormalizeImageUrl(body.coverImage);
      if (!validated) {
        res.status(400).json({ error: "Invalid cover image URL." });
        return;
      }
      images = [validated, ...existing.images.filter((url) => url !== validated)];
    }
    const updated = {
      ...existing,
      name: body.name !== void 0 ? cleanString(body.name, 100) || existing.name : existing.name,
      tagline: body.tagline !== void 0 ? cleanString(body.tagline, 200) : existing.tagline,
      startingPrice: body.startingPrice !== void 0 ? cleanNumber(body.startingPrice, existing.startingPrice, 1e3, 1e7) : existing.startingPrice,
      capacityMin: body.capacityMin !== void 0 ? cleanNumber(body.capacityMin, existing.capacityMin, 10, 5e3) : existing.capacityMin,
      capacityMax: body.capacityMax !== void 0 ? cleanNumber(body.capacityMax, existing.capacityMax, 10, 1e4) : existing.capacityMax,
      featured: body.featured !== void 0 ? Boolean(body.featured) : existing.featured,
      bestValue: body.bestValue !== void 0 ? Boolean(body.bestValue) : existing.bestValue,
      images
    };
    storeCache.venues[idx] = updated;
    await persistStore();
    res.json({ venue: updated });
  });
  app.post("/api/admin/services", requireAdmin, async (req, res) => {
    const body = req.body ?? {};
    const name = cleanString(body.name, 120);
    if (!name) {
      res.status(400).json({ error: "Service name is required." });
      return;
    }
    const image = validateAndNormalizeImageUrl(body.image) || "https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=600&q=80";
    const newService = {
      id: `srv-${crypto.randomUUID().slice(0, 8)}`,
      name,
      category: cleanString(body.category, 60) || "Decoration",
      pricingType: body.pricingType === "per_guest" || body.pricingType === "quantity" ? body.pricingType : "fixed",
      price: cleanNumber(body.price, 1e4, 0, 5e6),
      image,
      description: cleanString(body.description, 500)
    };
    storeCache.services.push(newService);
    await persistStore();
    res.status(201).json({ service: newService });
  });
  app.put("/api/admin/services/:id", requireAdmin, async (req, res) => {
    const id = cleanString(req.params.id, 60);
    const idx = storeCache.services.findIndex((s) => s.id === id);
    if (idx === -1) {
      res.status(404).json({ error: "Service not found." });
      return;
    }
    const existing = storeCache.services[idx];
    const body = req.body ?? {};
    let image = existing.image;
    if (body.image !== void 0) {
      const validated = validateAndNormalizeImageUrl(body.image);
      if (!validated) {
        res.status(400).json({ error: "Invalid service image URL." });
        return;
      }
      image = validated;
    }
    const updated = {
      ...existing,
      name: body.name !== void 0 ? cleanString(body.name, 120) || existing.name : existing.name,
      category: body.category !== void 0 ? cleanString(body.category, 60) : existing.category,
      price: body.price !== void 0 ? cleanNumber(body.price, existing.price, 0, 5e6) : existing.price,
      image,
      description: body.description !== void 0 ? cleanString(body.description, 500) : existing.description
    };
    storeCache.services[idx] = updated;
    await persistStore();
    res.json({ service: updated });
  });
  app.delete("/api/admin/services/:id", requireAdmin, async (req, res) => {
    const id = cleanString(req.params.id, 60);
    const idx = storeCache.services.findIndex((s) => s.id === id);
    if (idx === -1) {
      res.status(404).json({ error: "Service not found." });
      return;
    }
    const [removed] = storeCache.services.splice(idx, 1);
    await persistStore();
    await cleanupUnreferencedUpload(removed.image);
    res.json({ ok: true, id: removed.id });
  });
  function sanitizeTargetTab(raw) {
    const cleaned = cleanString(raw, 500);
    if (!cleaned) return null;
    if (/^[a-z0-9-]+$/.test(cleaned)) return cleaned;
    try {
      const parsed = new URL(cleaned);
      if (parsed.protocol === "https:" || parsed.protocol === "http:") {
        return cleaned;
      }
    } catch {
      return null;
    }
    return null;
  }
  function sanitizeHeaderMenu(input) {
    if (!Array.isArray(input)) return null;
    const sanitized = [];
    for (let i = 0; i < Math.min(input.length, 15); i += 1) {
      const raw = input[i];
      const label = cleanString(raw?.label, 40);
      const targetTab = sanitizeTargetTab(raw?.targetTab);
      if (!label || !targetTab) continue;
      const icon = raw?.icon && ALLOWED_HEADER_ICONS.includes(raw.icon) ? raw.icon : "star";
      sanitized.push({
        id: cleanString(raw?.id, 60) || `nav-${crypto.randomUUID().slice(0, 8)}`,
        label,
        targetTab,
        subtitle: cleanString(raw?.subtitle, 60),
        badge: cleanString(raw?.badge, 24),
        icon,
        visible: raw?.visible !== false,
        sortOrder: i + 1
      });
    }
    return sanitized;
  }
  app.put("/api/admin/header", requireAdmin, async (req, res) => {
    const body = req.body ?? {};
    const existing = storeCache.siteSettings;
    let logoUrl = existing.logoUrl || "";
    if (body.logoUrl !== void 0) {
      if (body.logoUrl === "" || body.logoUrl === null) {
        logoUrl = "";
      } else {
        const validated = validateAndNormalizeImageUrl(body.logoUrl);
        if (!validated) {
          res.status(400).json({ error: "Invalid logo image URL. Use an uploaded image or HTTPS link." });
          return;
        }
        logoUrl = validated;
      }
    }
    let headerMenu = existing.headerMenu || structuredClone(DEFAULT_HEADER_MENU);
    if (body.headerMenu !== void 0) {
      const sanitized = sanitizeHeaderMenu(body.headerMenu);
      if (!sanitized || sanitized.length === 0) {
        res.status(400).json({ error: "Header menu must contain at least one valid link." });
        return;
      }
      headerMenu = sanitized;
    }
    const updated = {
      ...existing,
      brandName: body.brandName !== void 0 ? cleanString(body.brandName, 80) : existing.brandName,
      headerSubBrand: body.headerSubBrand !== void 0 ? cleanString(body.headerSubBrand, 60) : existing.headerSubBrand,
      tagline: body.tagline !== void 0 ? cleanString(body.tagline, 140) : existing.tagline,
      showBrandNameInHeader: body.showBrandNameInHeader !== void 0 ? Boolean(body.showBrandNameInHeader) : existing.showBrandNameInHeader,
      showSubBrandInHeader: body.showSubBrandInHeader !== void 0 ? Boolean(body.showSubBrandInHeader) : existing.showSubBrandInHeader,
      showHeaderTagline: body.showHeaderTagline !== void 0 ? Boolean(body.showHeaderTagline) : existing.showHeaderTagline,
      logoUrl,
      headerMenu,
      updatedAt: (/* @__PURE__ */ new Date()).toISOString()
    };
    const prevLogo = existing.logoUrl || "";
    storeCache.siteSettings = updated;
    await persistStore();
    if (prevLogo && prevLogo !== updated.logoUrl) {
      await cleanupUnreferencedUpload(prevLogo);
    }
    res.json({ siteSettings: updated });
  });
  app.post("/api/admin/header/reset-menu", requireAdmin, async (_req, res) => {
    const updated = {
      ...storeCache.siteSettings,
      headerMenu: structuredClone(DEFAULT_HEADER_MENU),
      updatedAt: (/* @__PURE__ */ new Date()).toISOString()
    };
    storeCache.siteSettings = updated;
    await persistStore();
    res.json({ siteSettings: updated });
  });
  app.put("/api/admin/site-settings", requireAdmin, async (req, res) => {
    const body = req.body ?? {};
    const existing = storeCache.siteSettings;
    let heroImage = existing.heroImage;
    if (body.heroImage !== void 0) {
      const validated = validateAndNormalizeImageUrl(body.heroImage);
      if (!validated) {
        res.status(400).json({ error: "Invalid hero image URL." });
        return;
      }
      heroImage = validated;
    }
    let logoUrl = existing.logoUrl || "";
    if (body.logoUrl !== void 0) {
      if (body.logoUrl === "" || body.logoUrl === null) {
        logoUrl = "";
      } else {
        const validated = validateAndNormalizeImageUrl(body.logoUrl);
        if (!validated) {
          res.status(400).json({ error: "Invalid logo image URL." });
          return;
        }
        logoUrl = validated;
      }
    }
    const updated = {
      ...existing,
      brandName: body.brandName !== void 0 ? cleanString(body.brandName, 80) : existing.brandName,
      tagline: body.tagline !== void 0 ? cleanString(body.tagline, 140) : existing.tagline,
      announcementText: body.announcementText !== void 0 ? cleanString(body.announcementText, 180) : existing.announcementText,
      heroTitle: body.heroTitle !== void 0 ? cleanString(body.heroTitle, 100) || existing.heroTitle : existing.heroTitle,
      heroHighlight: body.heroHighlight !== void 0 ? cleanString(body.heroHighlight, 100) : existing.heroHighlight,
      heroSubtitle: body.heroSubtitle !== void 0 ? cleanString(body.heroSubtitle, 300) : existing.heroSubtitle,
      heroImage,
      logoUrl,
      headerSubBrand: body.headerSubBrand !== void 0 ? cleanString(body.headerSubBrand, 60) : existing.headerSubBrand,
      hotlinePhone: body.hotlinePhone !== void 0 ? cleanString(body.hotlinePhone, 40) : existing.hotlinePhone,
      contactEmail: body.contactEmail !== void 0 ? cleanString(body.contactEmail, 120) : existing.contactEmail,
      address: body.address !== void 0 ? cleanString(body.address, 240) : existing.address,
      businessHours: body.businessHours !== void 0 ? cleanString(body.businessHours, 100) : existing.businessHours,
      updatedAt: (/* @__PURE__ */ new Date()).toISOString()
    };
    const prevHero = existing.heroImage;
    const prevLogo = existing.logoUrl || "";
    storeCache.siteSettings = updated;
    await persistStore();
    if (prevHero !== updated.heroImage) {
      await cleanupUnreferencedUpload(prevHero);
    }
    if (prevLogo && prevLogo !== updated.logoUrl) {
      await cleanupUnreferencedUpload(prevLogo);
    }
    res.json({ siteSettings: updated });
  });
  app.get("/api/admin/bookings", requireAdmin, (_req, res) => {
    res.json({ bookings: storeCache.bookings });
  });
  app.patch("/api/admin/bookings/:id", requireAdmin, async (req, res) => {
    const id = cleanString(req.params.id, 60);
    const idx = storeCache.bookings.findIndex((b) => b.id === id);
    if (idx === -1) {
      res.status(404).json({ error: "Booking not found." });
      return;
    }
    const existing = storeCache.bookings[idx];
    const body = req.body ?? {};
    const status = ALLOWED_BOOKING_STATUSES.includes(body.status) ? body.status : existing.status;
    const paymentStatus = ALLOWED_PAYMENT_STATUSES.includes(body.paymentStatus) ? body.paymentStatus : existing.paymentStatus;
    const updated = {
      ...existing,
      status,
      paymentStatus,
      amountPaid: body.amountPaid !== void 0 ? cleanNumber(body.amountPaid, existing.amountPaid, 0, existing.totalAmount) : existing.amountPaid,
      amountDue: body.amountPaid !== void 0 ? Math.max(0, existing.totalAmount - cleanNumber(body.amountPaid, existing.amountPaid, 0, existing.totalAmount)) : existing.amountDue
    };
    storeCache.bookings[idx] = updated;
    await persistStore();
    res.json({ booking: updated });
  });
  app.delete("/api/admin/bookings/:id", requireAdmin, async (req, res) => {
    const id = cleanString(req.params.id, 60);
    const idx = storeCache.bookings.findIndex((b) => b.id === id);
    if (idx === -1) {
      res.status(404).json({ error: "Booking not found." });
      return;
    }
    storeCache.bookings.splice(idx, 1);
    await persistStore();
    res.json({ ok: true, id });
  });
  app.get("/api/admin/users", requireAdmin, (_req, res) => {
    res.json({ users: enrichUsersWithBookings() });
  });
  app.post("/api/admin/users", requireAdmin, async (req, res) => {
    const body = req.body ?? {};
    const name = cleanString(body.name, 120);
    const email = cleanString(body.email, 140).toLowerCase();
    const phone = cleanString(body.phone, 32);
    if (!name || !email) {
      res.status(400).json({ error: "User name and email are required." });
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      res.status(400).json({ error: "Please provide a valid email address." });
      return;
    }
    if (storeCache.users.some((u) => u.email.toLowerCase() === email)) {
      res.status(409).json({ error: "A user with this email is already registered." });
      return;
    }
    const verificationStatus = ALLOWED_VERIFICATION_STATUSES.includes(
      body.verificationStatus
    ) ? body.verificationStatus : body.isVerified ? "Verified" : "Pending";
    const isVerified = verificationStatus === "Verified";
    const accountStatus = ALLOWED_USER_ACCOUNT_STATUSES.includes(
      body.accountStatus
    ) ? body.accountStatus : "Active";
    const idProofType = ALLOWED_ID_PROOF_TYPES.includes(body.idProofType) ? body.idProofType : void 0;
    const now = (/* @__PURE__ */ new Date()).toISOString();
    const newUser = {
      id: `usr-${crypto.randomUUID().slice(0, 8)}`,
      name,
      email,
      phone,
      city: cleanString(body.city, 80),
      address: cleanString(body.address, 300),
      isVerified,
      verificationStatus,
      accountStatus,
      idProofType,
      idProofNumber: cleanString(body.idProofNumber, 60),
      registeredAt: now,
      verifiedAt: isVerified ? now : void 0,
      notes: cleanString(body.notes, 600)
    };
    storeCache.users.unshift(newUser);
    await persistStore();
    res.status(201).json({ user: { ...newUser, totalBookings: 0 } });
  });
  app.put("/api/admin/users/:id", requireAdmin, async (req, res) => {
    const id = cleanString(req.params.id, 60);
    const idx = storeCache.users.findIndex((u) => u.id === id);
    if (idx === -1) {
      res.status(404).json({ error: "Registered user not found." });
      return;
    }
    const existing = storeCache.users[idx];
    const body = req.body ?? {};
    const name = body.name !== void 0 ? cleanString(body.name, 120) : existing.name;
    const email = body.email !== void 0 ? cleanString(body.email, 140).toLowerCase() : existing.email;
    if (!name || !email) {
      res.status(400).json({ error: "User name and email cannot be empty." });
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      res.status(400).json({ error: "Please provide a valid email address." });
      return;
    }
    if (email !== existing.email.toLowerCase() && storeCache.users.some((u, i) => i !== idx && u.email.toLowerCase() === email)) {
      res.status(409).json({ error: "Another registered user already uses this email." });
      return;
    }
    const verificationStatus = ALLOWED_VERIFICATION_STATUSES.includes(
      body.verificationStatus
    ) ? body.verificationStatus : existing.verificationStatus;
    const isVerified = verificationStatus === "Verified";
    const accountStatus = ALLOWED_USER_ACCOUNT_STATUSES.includes(
      body.accountStatus
    ) ? body.accountStatus : existing.accountStatus;
    const idProofType = body.idProofType !== void 0 ? ALLOWED_ID_PROOF_TYPES.includes(body.idProofType) ? body.idProofType : void 0 : existing.idProofType;
    const updated = {
      ...existing,
      name,
      email,
      phone: body.phone !== void 0 ? cleanString(body.phone, 32) : existing.phone,
      city: body.city !== void 0 ? cleanString(body.city, 80) : existing.city,
      address: body.address !== void 0 ? cleanString(body.address, 300) : existing.address,
      isVerified,
      verificationStatus,
      accountStatus,
      idProofType,
      idProofNumber: body.idProofNumber !== void 0 ? cleanString(body.idProofNumber, 60) : existing.idProofNumber,
      verifiedAt: isVerified ? existing.verifiedAt || (/* @__PURE__ */ new Date()).toISOString() : void 0,
      notes: body.notes !== void 0 ? cleanString(body.notes, 600) : existing.notes,
      passwordHash: existing.passwordHash
    };
    storeCache.users[idx] = updated;
    await persistStore();
    const totalBookings = storeCache.bookings.filter(
      (b) => b.userId === updated.id || b.customerEmail.toLowerCase() === updated.email.toLowerCase()
    ).length;
    res.json({ user: { ...sanitizePublicUser(updated), totalBookings } });
  });
  app.patch("/api/admin/users/:id/verify", requireAdmin, async (req, res) => {
    const id = cleanString(req.params.id, 60);
    const idx = storeCache.users.findIndex((u) => u.id === id);
    if (idx === -1) {
      res.status(404).json({ error: "Registered user not found." });
      return;
    }
    const existing = storeCache.users[idx];
    const body = req.body ?? {};
    const verificationStatus = ALLOWED_VERIFICATION_STATUSES.includes(
      body.verificationStatus
    ) ? body.verificationStatus : existing.verificationStatus;
    const accountStatus = ALLOWED_USER_ACCOUNT_STATUSES.includes(
      body.accountStatus
    ) ? body.accountStatus : existing.accountStatus;
    const isVerified = verificationStatus === "Verified";
    const updated = {
      ...existing,
      verificationStatus,
      isVerified,
      accountStatus,
      verifiedAt: isVerified ? existing.verifiedAt || (/* @__PURE__ */ new Date()).toISOString() : void 0,
      notes: body.notes !== void 0 ? cleanString(body.notes, 600) : existing.notes,
      passwordHash: existing.passwordHash
    };
    storeCache.users[idx] = updated;
    await persistStore();
    const totalBookings = storeCache.bookings.filter(
      (b) => b.userId === updated.id || b.customerEmail.toLowerCase() === updated.email.toLowerCase()
    ).length;
    res.json({ user: { ...sanitizePublicUser(updated), totalBookings } });
  });
  app.post("/api/admin/users/:id/reset-password", requireAdmin, async (req, res) => {
    const id = cleanString(req.params.id, 60);
    const idx = storeCache.users.findIndex((u) => u.id === id);
    if (idx === -1) {
      res.status(404).json({ error: "Registered user not found." });
      return;
    }
    const newPassword = typeof req.body?.newPassword === "string" ? req.body.newPassword : "";
    if (newPassword.length < 6 || newPassword.length > 128) {
      res.status(400).json({ error: "Temporary password must be between 6 and 128 characters." });
      return;
    }
    const existing = storeCache.users[idx];
    const updated = {
      ...existing,
      passwordHash: hashPassword(newPassword),
      passwordResetRequestedAt: void 0
    };
    storeCache.users[idx] = updated;
    for (const [sessionId, session] of activeUserSessions.entries()) {
      if (session.userId === existing.id) {
        activeUserSessions.delete(sessionId);
      }
    }
    await persistStore();
    const totalBookings = storeCache.bookings.filter(
      (b) => b.userId === updated.id || b.customerEmail.toLowerCase() === updated.email.toLowerCase()
    ).length;
    res.json({ user: { ...sanitizePublicUser(updated), totalBookings } });
  });
  app.delete("/api/admin/users/:id", requireAdmin, async (req, res) => {
    const id = cleanString(req.params.id, 60);
    const idx = storeCache.users.findIndex((u) => u.id === id);
    if (idx === -1) {
      res.status(404).json({ error: "Registered user not found." });
      return;
    }
    storeCache.users.splice(idx, 1);
    await persistStore();
    res.json({ ok: true, id });
  });
  app.get("/api/admin/catering-vendors", requireAdmin, (_req, res) => {
    const sorted = [...storeCache.cateringVendors].sort(
      (a, b) => b.updatedAt.localeCompare(a.updatedAt)
    );
    res.json({ cateringVendors: sorted });
  });
  app.post("/api/admin/catering-vendors", requireAdmin, async (req, res) => {
    const body = req.body ?? {};
    const businessName = cleanString(body.businessName, 140);
    const ownerName = cleanString(body.ownerName, 120);
    const phone = cleanString(body.phone, 32);
    if (!businessName || !ownerName || !phone) {
      res.status(400).json({ error: "Business name, owner name, and phone number are required." });
      return;
    }
    const email = cleanString(body.email, 140);
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      res.status(400).json({ error: "Please provide a valid email address." });
      return;
    }
    const specialties = Array.isArray(body.specialties) ? body.specialties.map((s) => cleanString(s, 60)).filter(Boolean).slice(0, 15) : typeof body.specialties === "string" ? body.specialties.split(",").map((s) => s.trim().slice(0, 60)).filter(Boolean).slice(0, 15) : [];
    const dietaryType = ALLOWED_DIETARY_TYPES.includes(body.dietaryType) ? body.dietaryType : "Pure Veg";
    const status = ALLOWED_VENDOR_STATUSES.includes(body.status) ? body.status : "Pending";
    const priceMin = cleanNumber(body.pricePerPlateMin, 500, 50, 5e4);
    const priceMax = Math.max(priceMin, cleanNumber(body.pricePerPlateMax, priceMin, 50, 1e5));
    const minGuests = cleanNumber(body.minGuests, 50, 10, 5e3);
    const maxGuests = Math.max(minGuests, cleanNumber(body.maxGuests, minGuests, 10, 2e4));
    let image = "";
    if (body.image) {
      const validated = validateAndNormalizeImageUrl(body.image);
      if (!validated) {
        res.status(400).json({ error: "Invalid vendor image URL." });
        return;
      }
      image = validated;
    } else {
      image = "https://images.unsplash.com/photo-1555244162-803834f70033?auto=format&fit=crop&w=1000&q=80";
    }
    const now = (/* @__PURE__ */ new Date()).toISOString();
    const newVendor = {
      id: `catv-${crypto.randomUUID().slice(0, 8)}`,
      businessName,
      ownerName,
      phone,
      alternatePhone: cleanString(body.alternatePhone, 32),
      email,
      city: cleanString(body.city, 80),
      address: cleanString(body.address, 300),
      specialties,
      dietaryType,
      pricePerPlateMin: priceMin,
      pricePerPlateMax: priceMax,
      minGuests,
      maxGuests,
      experienceYears: cleanNumber(body.experienceYears, 1, 0, 100),
      fssaiLicense: cleanString(body.fssaiLicense, 40),
      rating: cleanNumber(body.rating, 4.5, 1, 5),
      isVerified: Boolean(body.isVerified),
      status,
      featured: Boolean(body.featured),
      image,
      notes: cleanString(body.notes, 800),
      createdAt: now,
      updatedAt: now
    };
    storeCache.cateringVendors.unshift(newVendor);
    await persistStore();
    res.status(201).json({ vendor: newVendor });
  });
  app.put("/api/admin/catering-vendors/:id", requireAdmin, async (req, res) => {
    const id = cleanString(req.params.id, 60);
    const idx = storeCache.cateringVendors.findIndex((v) => v.id === id);
    if (idx === -1) {
      res.status(404).json({ error: "Catering vendor not found." });
      return;
    }
    const existing = storeCache.cateringVendors[idx];
    const body = req.body ?? {};
    const businessName = body.businessName !== void 0 ? cleanString(body.businessName, 140) : existing.businessName;
    const ownerName = body.ownerName !== void 0 ? cleanString(body.ownerName, 120) : existing.ownerName;
    const phone = body.phone !== void 0 ? cleanString(body.phone, 32) : existing.phone;
    if (!businessName || !ownerName || !phone) {
      res.status(400).json({ error: "Business name, owner name, and phone cannot be empty." });
      return;
    }
    const email = body.email !== void 0 ? cleanString(body.email, 140) : existing.email;
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      res.status(400).json({ error: "Please provide a valid email address." });
      return;
    }
    let image = existing.image;
    if (body.image !== void 0) {
      if (!body.image) {
        image = "";
      } else {
        const validated = validateAndNormalizeImageUrl(body.image);
        if (!validated) {
          res.status(400).json({ error: "Invalid vendor image URL." });
          return;
        }
        image = validated;
      }
    }
    const specialties = body.specialties !== void 0 ? Array.isArray(body.specialties) ? body.specialties.map((s) => cleanString(s, 60)).filter(Boolean).slice(0, 15) : typeof body.specialties === "string" ? body.specialties.split(",").map((s) => s.trim().slice(0, 60)).filter(Boolean).slice(0, 15) : existing.specialties : existing.specialties;
    const priceMin = body.pricePerPlateMin !== void 0 ? cleanNumber(body.pricePerPlateMin, existing.pricePerPlateMin, 50, 5e4) : existing.pricePerPlateMin;
    const priceMax = Math.max(
      priceMin,
      body.pricePerPlateMax !== void 0 ? cleanNumber(body.pricePerPlateMax, existing.pricePerPlateMax, 50, 1e5) : existing.pricePerPlateMax
    );
    const minGuests = body.minGuests !== void 0 ? cleanNumber(body.minGuests, existing.minGuests, 10, 5e3) : existing.minGuests;
    const maxGuests = Math.max(
      minGuests,
      body.maxGuests !== void 0 ? cleanNumber(body.maxGuests, existing.maxGuests, 10, 2e4) : existing.maxGuests
    );
    const updated = {
      ...existing,
      businessName,
      ownerName,
      phone,
      alternatePhone: body.alternatePhone !== void 0 ? cleanString(body.alternatePhone, 32) : existing.alternatePhone,
      email,
      city: body.city !== void 0 ? cleanString(body.city, 80) : existing.city,
      address: body.address !== void 0 ? cleanString(body.address, 300) : existing.address,
      specialties,
      dietaryType: body.dietaryType !== void 0 && ALLOWED_DIETARY_TYPES.includes(body.dietaryType) ? body.dietaryType : existing.dietaryType,
      pricePerPlateMin: priceMin,
      pricePerPlateMax: priceMax,
      minGuests,
      maxGuests,
      experienceYears: body.experienceYears !== void 0 ? cleanNumber(body.experienceYears, existing.experienceYears, 0, 100) : existing.experienceYears,
      fssaiLicense: body.fssaiLicense !== void 0 ? cleanString(body.fssaiLicense, 40) : existing.fssaiLicense,
      rating: body.rating !== void 0 ? cleanNumber(body.rating, existing.rating, 1, 5) : existing.rating,
      isVerified: body.isVerified !== void 0 ? Boolean(body.isVerified) : existing.isVerified,
      status: body.status !== void 0 && ALLOWED_VENDOR_STATUSES.includes(body.status) ? body.status : existing.status,
      featured: body.featured !== void 0 ? Boolean(body.featured) : existing.featured,
      image,
      notes: body.notes !== void 0 ? cleanString(body.notes, 800) : existing.notes,
      updatedAt: (/* @__PURE__ */ new Date()).toISOString()
    };
    const prevImage = existing.image || "";
    storeCache.cateringVendors[idx] = updated;
    await persistStore();
    if (prevImage && prevImage !== updated.image) {
      await cleanupUnreferencedUpload(prevImage);
    }
    res.json({ vendor: updated });
  });
  app.patch("/api/admin/catering-vendors/:id", requireAdmin, async (req, res) => {
    const id = cleanString(req.params.id, 60);
    const idx = storeCache.cateringVendors.findIndex((v) => v.id === id);
    if (idx === -1) {
      res.status(404).json({ error: "Catering vendor not found." });
      return;
    }
    const existing = storeCache.cateringVendors[idx];
    const body = req.body ?? {};
    const updated = {
      ...existing,
      isVerified: body.isVerified !== void 0 ? Boolean(body.isVerified) : existing.isVerified,
      status: body.status !== void 0 && ALLOWED_VENDOR_STATUSES.includes(body.status) ? body.status : existing.status,
      featured: body.featured !== void 0 ? Boolean(body.featured) : existing.featured,
      updatedAt: (/* @__PURE__ */ new Date()).toISOString()
    };
    storeCache.cateringVendors[idx] = updated;
    await persistStore();
    res.json({ vendor: updated });
  });
  app.delete("/api/admin/catering-vendors/:id", requireAdmin, async (req, res) => {
    const id = cleanString(req.params.id, 60);
    const idx = storeCache.cateringVendors.findIndex((v) => v.id === id);
    if (idx === -1) {
      res.status(404).json({ error: "Catering vendor not found." });
      return;
    }
    const [removed] = storeCache.cateringVendors.splice(idx, 1);
    await persistStore();
    if (removed.image) {
      await cleanupUnreferencedUpload(removed.image);
    }
    res.json({ ok: true, id: removed.id });
  });
  app.use("/api", (_req, res) => {
    res.status(404).json({ error: "API endpoint not found." });
  });
  if (enableVite) {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa"
    });
    app.use(vite.middlewares);
  } else if (serveStatic) {
    const distPath = path.resolve(PROJECT_ROOT, "dist");
    if (fsSync.existsSync(distPath)) {
      app.use(express.static(distPath));
      app.get("*", (_req, res) => {
        res.sendFile(path.resolve(distPath, "index.html"));
      });
    }
  }
  return app;
}
async function startServer() {
  const hasBuiltDist = fsSync.existsSync(path.resolve(PROJECT_ROOT, "dist", "index.html"));
  const isDevLifecycle = process.env.npm_lifecycle_event === "dev";
  const useStaticProd = IS_PROD || hasBuiltDist && !isDevLifecycle;
  const app = await createApp({
    enableVite: !useStaticProd && !IS_NETLIFY,
    serveStatic: useStaticProd && !IS_NETLIFY
  });
  app.listen(PORT, "0.0.0.0", () => {
    console.log(`SurziRaj server running on http://localhost:${PORT} (mode=${useStaticProd ? "prod" : "dev"})`);
  });
}
var isDirectEntry = !IS_NETLIFY && Boolean(process.argv[1]) && path.resolve(process.argv[1]) === path.resolve(__filename);
if (isDirectEntry) {
  startServer().catch((err) => {
    console.error("Failed to start server:", err);
    process.exit(1);
  });
}
export {
  createApp
};

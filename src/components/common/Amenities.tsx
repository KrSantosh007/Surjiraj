import React, { useState } from 'react';
import {
  Wind,
  Car,
  Sparkles,
  UtensilsCrossed,
  ShieldCheck,
  Zap,
  Music,
  Heart,
  Accessibility,
  Wifi,
  Crown,
  Coffee,
  CheckCircle2,
  ArrowRight,
} from 'lucide-react';

interface AmenitiesProps {
  onNavigate?: (tab: string, param?: string) => void;
}

export const Amenities: React.FC<AmenitiesProps> = ({ onNavigate }) => {
  const [activeCategory, setActiveCategory] = useState<'all' | 'comfort' | 'av' | 'hospitality' | 'logistics'>('all');

  const amenitiesList = [
    {
      id: 'ac',
      category: 'comfort',
      title: 'Central Air Conditioning',
      description: 'High-capacity HVAC system with rapid climate turnover to keep all banquet halls pleasantly cool throughout peak summer festivities.',
      icon: Wind,
      badge: 'All Venues',
      highlight: 'Continuous fresh air filtration',
    },
    {
      id: 'parking',
      category: 'logistics',
      title: '350+ Car Parking & Valet',
      description: 'Expansive private paved parking area with trained uniformed valet captains and 24/7 CCTV security surveillance.',
      icon: Car,
      badge: 'Complimentary Valet',
      highlight: 'Dedicated VIP drop-off porch',
    },
    {
      id: 'bridal',
      category: 'comfort',
      title: 'Luxury Bridal & Groom Suites',
      description: 'Private air-conditioned dressing suites equipped with full-length Hollywood mirrors, vanity seating, attached luxury washrooms & lockers.',
      icon: Crown,
      badge: 'Private Suites',
      highlight: 'Secure personal keycard entry',
    },
    {
      id: 'mandap',
      category: 'comfort',
      title: 'Grand Elevated Royal Stage',
      description: 'Engineered raised ceremonial stage with high-load capacity, heavy floral truss suspension, and unobstructed viewing from all angles.',
      icon: Sparkles,
      badge: 'High Load Capacity',
      highlight: 'Customizable backdrop rigging',
    },
    {
      id: 'dining',
      category: 'hospitality',
      title: 'Dedicated Dining & Live Counters',
      description: 'Separate 10,000+ sq.ft dining halls featuring live culinary stations, beverage bars, and hygienic wash counters for up to 800 dining guests.',
      icon: UtensilsCrossed,
      badge: 'Segregated Halls',
      highlight: 'Pure veg & live tandoor setups',
    },
    {
      id: 'av',
      category: 'av',
      title: 'Acoustic Sound & Intelligent Lighting',
      description: 'Concert-grade line-array sound systems, wireless microphones, moving heads, follow spotlights, and warm ambient architectural illumination.',
      icon: Music,
      badge: 'Pro AV Console',
      highlight: 'DJ & Live orchestra ready',
    },
    {
      id: 'power',
      category: 'logistics',
      title: '100% Dual Generator Backup',
      description: 'Twin 150 kVA silent soundproof diesel generators with automated instant transfer switches to ensure zero interruption.',
      icon: Zap,
      badge: 'Zero Interruption',
      highlight: 'Auto phase synchronizers',
    },
    {
      id: 'access',
      category: 'logistics',
      title: 'Wheelchair & Elder Accessibility',
      description: 'Ramps, wide automated doorway entries, elevator access to upper lounge levels, and specialized handicap-accessible restrooms.',
      icon: Accessibility,
      badge: 'Barrier-Free',
      highlight: 'Dedicated companion assistance',
    },
    {
      id: 'security',
      category: 'hospitality',
      title: '24/7 Security & CCTV Monitoring',
      description: '64 high-definition night-vision cameras monitoring all gates, lawns, and perimeters along with licensed security guards.',
      icon: ShieldCheck,
      badge: 'Fully Monitored',
      highlight: 'Emergency fire & medical response',
    },
    {
      id: 'wifi',
      category: 'av',
      title: 'High-Speed Guest Wi-Fi & Lounge',
      description: 'Commercial optical fiber network coverage across all halls for live video streaming of rituals to family abroad.',
      icon: Wifi,
      badge: 'Gigabit Bandwidth',
      highlight: 'Seamless 4K live streaming',
    },
    {
      id: 'hospitality',
      category: 'hospitality',
      title: 'VIP Hospitality & Guest Lounges',
      description: 'Plush Chesterfield sofas, executive coffee bars, and dedicated host stewards to attend to special family dignitaries.',
      icon: Coffee,
      badge: 'Host Stewards',
      highlight: 'Complimentary tea & beverage bar',
    },
    {
      id: 'event-captain',
      category: 'hospitality',
      title: 'Dedicated Wedding Coordinator',
      description: 'Experienced on-site operations manager dedicated to your booking to coordinate vendor entries, ceremony cues, and catering.',
      icon: Heart,
      badge: 'Personal Concierge',
      highlight: 'From setup to final send-off',
    },
  ];

  const filteredAmenities =
    activeCategory === 'all'
      ? amenitiesList
      : amenitiesList.filter((item) => item.category === activeCategory);

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      {/* Editorial Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-end justify-between mb-8 gap-4 border-b border-stone-200 pb-6">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-[#C99A3A]">
            World-Class Facilities
          </span>
          <h2 className="font-serif text-2xl sm:text-4xl font-extrabold text-[#7A1020] mt-1">
            Amenities for Grand Celebrations
          </h2>
          <p className="text-xs sm:text-sm text-stone-600 mt-1 max-w-2xl">
            Thoughtfully engineered spaces, modern infrastructure, and luxury conveniences to ensure seamless comfort for you and your cherished guests.
          </p>
        </div>

        {/* Category Filter Pills */}
        <div className="flex flex-wrap gap-1.5 shrink-0">
          {[
            { id: 'all', label: 'All Amenities' },
            { id: 'comfort', label: 'Comfort & Suites' },
            { id: 'logistics', label: 'Parking & Power' },
            { id: 'av', label: 'Sound & Lighting' },
            { id: 'hospitality', label: 'Hospitality & Dining' },
          ].map((cat) => (
            <button
              key={cat.id}
              onClick={() => setActiveCategory(cat.id as any)}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors ${
                activeCategory === cat.id
                  ? 'bg-[#7A1020] text-white shadow-xs'
                  : 'bg-white border border-stone-200 text-stone-700 hover:bg-stone-50'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>
      </div>

      {/* Amenities Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredAmenities.map((amenity) => {
          const Icon = amenity.icon;
          return (
            <div
              key={amenity.id}
              className="bg-[#FFFDF8] rounded-2xl border border-[#E8E2DA] p-6 shadow-xs hover:shadow-md transition-all duration-300 flex flex-col justify-between group hover:border-[#C99A3A]/60"
            >
              <div>
                <div className="flex items-start justify-between gap-3 mb-4">
                  <div className="w-12 h-12 rounded-xl bg-[#FFF2F2] text-[#7A1020] flex items-center justify-center group-hover:bg-[#7A1020] group-hover:text-amber-200 transition-colors shadow-2xs">
                    <Icon className="w-6 h-6" />
                  </div>
                  <span className="text-[10px] font-bold uppercase tracking-wider bg-stone-100 text-stone-700 px-2.5 py-1 rounded-md border border-stone-200 group-hover:border-[#C99A3A]/40 transition-colors">
                    {amenity.badge}
                  </span>
                </div>

                <h3 className="font-serif text-base font-bold text-stone-900 group-hover:text-[#7A1020] transition-colors">
                  {amenity.title}
                </h3>
                <p className="text-xs text-stone-600 mt-2 leading-relaxed">
                  {amenity.description}
                </p>
              </div>

              <div className="mt-4 pt-3 border-t border-stone-200/60 flex items-center gap-2 text-[11px] font-semibold text-emerald-800">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                <span>{amenity.highlight}</span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Trust & Guarantee Banner */}
      <div className="mt-10 bg-gradient-to-r from-[#3B0B12] to-[#5A0815] text-white rounded-2xl p-6 sm:p-8 shadow-lg flex flex-col md:flex-row items-center justify-between gap-6 border border-[#C99A3A]/40">
        <div className="space-y-1 text-center md:text-left">
          <span className="text-[10px] uppercase tracking-widest text-[#C99A3A] font-bold">
            Zero Disruption Assurance
          </span>
          <h4 className="font-serif text-lg sm:text-xl font-bold text-amber-100">
            Have Specific Setup or Technical Requirements?
          </h4>
          <p className="text-xs text-stone-300 max-w-xl">
            Our infrastructure supports custom stages, specialized regional mandaps, satellite live broadcast vans, and bespoke catering configurations.
          </p>
        </div>

        {onNavigate && (
          <div className="flex items-center gap-3 shrink-0">
            <button
              onClick={() => onNavigate('contact')}
              className="bg-white/10 hover:bg-white/20 text-white border border-white/20 px-5 py-2.5 rounded-xl text-xs font-semibold transition-colors"
            >
              Schedule Site Visit
            </button>
            <button
              onClick={() => onNavigate('booking-wizard')}
              className="bg-[#C99A3A] hover:bg-[#b0842d] text-[#3B0B12] px-5 py-2.5 rounded-xl text-xs font-bold transition-colors shadow-md flex items-center gap-1.5"
            >
              <span>Book Event</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        )}
      </div>
    </section>
  );
};

import React, { useState } from 'react';
import { useContent } from '../context/ContentContext';
import { useBooking } from '../context/BookingContext';
import {
  Star,
  Users,
  Heart,
  Share2,
  CheckCircle2,
  Calendar,
  Phone,
  Mail,
  Clock,
  MapPin,
  ChevronRight,
  Maximize2,
  X,
  ChevronLeft,
  Sparkles,
} from 'lucide-react';

interface VenueDetailsProps {
  venueSlug: string;
  onNavigate: (tab: string, param?: string) => void;
  onStartBookingWithVenue: (venueId: string) => void;
}

export const VenueDetails: React.FC<VenueDetailsProps> = ({
  venueSlug,
  onNavigate,
  onStartBookingWithVenue,
}) => {
  const { wishlist, toggleWishlist, checkAvailability, updateDraft } = useBooking();
  const { venues } = useContent();
  const venue = venues.find((v) => v.slug === venueSlug) || venues[0];

  const [activeTab, setActiveTab] = useState<'overview' | 'amenities' | 'floorplan' | 'reviews' | 'faqs'>('overview');
  const [selectedPhotoIndex, setSelectedPhotoIndex] = useState<number>(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [checkDate, setCheckDate] = useState('2026-12-25');
  const [availabilityResult, setAvailabilityResult] = useState<{
    checked: boolean;
    available: boolean;
    message: string;
  }>({ checked: false, available: true, message: '' });

  const [floorPlanModalOpen, setFloorPlanModalOpen] = useState(false);
  const [quoteModalOpen, setQuoteModalOpen] = useState(false);
  const [quoteSent, setQuoteSent] = useState(false);

  const isSaved = wishlist.includes(venue.id);

  const handleCheckAvailability = () => {
    const res = checkAvailability(venue.id, checkDate);
    setAvailabilityResult({
      checked: true,
      available: res.available,
      message: res.message,
    });
  };

  const handleBookNow = () => {
    updateDraft({
      venueId: venue.id,
      eventDate: checkDate,
    });
    onStartBookingWithVenue(venue.id);
  };

  const handleShare = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(window.location.href);
      alert('Venue link copied to clipboard!');
    }
  };

  const similarVenues = venues.filter((v) => v.id !== venue.id).slice(0, 2);

  return (
    <div className="pb-20 bg-[#FCFAF7]">
      {/* Top Breadcrumb & Hero Header */}
      <div className="bg-[#3B0B12] text-white py-8 px-4 sm:px-6 lg:px-8 border-b border-[#C99A3A]/40">
        <div className="max-w-7xl mx-auto">
          {/* Breadcrumb */}
          <div className="flex items-center gap-2 text-xs text-amber-200/80 mb-2">
            <button onClick={() => onNavigate('home')} className="hover:underline">
              Home
            </button>
            <span>/</span>
            <button onClick={() => onNavigate('venues')} className="hover:underline">
              Venues
            </button>
            <span>/</span>
            <span className="text-white font-medium">{venue.name}</span>
          </div>

          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mt-2">
            <div>
              <div className="flex items-center gap-3">
                <h1 className="font-serif text-2xl sm:text-4xl font-extrabold text-amber-100">
                  {venue.name}
                </h1>
                {venue.featured && (
                  <span className="bg-[#C99A3A] text-[#3B0B12] text-[10px] font-bold px-2.5 py-0.5 rounded-full uppercase tracking-wider">
                    Best Seller
                  </span>
                )}
              </div>
              <p className="text-xs sm:text-sm text-stone-300 mt-1">{venue.tagline}</p>
              <div className="flex flex-wrap items-center gap-4 text-xs text-stone-300 mt-2">
                <div className="flex items-center gap-1 font-bold text-amber-300">
                  <Star className="w-3.5 h-3.5 fill-amber-300" />
                  <span>{venue.rating} ({venue.reviewCount} Reviews)</span>
                </div>
                <span>·</span>
                <div className="flex items-center gap-1 text-stone-300">
                  <MapPin className="w-3.5 h-3.5 text-[#C99A3A]" />
                  <span>{venue.location}</span>
                </div>
                <span>·</span>
                <div className="flex items-center gap-1 text-stone-300">
                  <Users className="w-3.5 h-3.5 text-[#C99A3A]" />
                  <span>500+ Events Hosted</span>
                </div>
              </div>
            </div>

            {/* Action buttons */}
            <div className="flex items-center gap-2.5 shrink-0">
              <button
                onClick={() => toggleWishlist(venue.id)}
                className={`px-4 py-2 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all border ${
                  isSaved
                    ? 'bg-red-600 text-white border-red-500'
                    : 'bg-white/10 text-white border-white/20 hover:bg-white/20'
                }`}
              >
                <Heart className={`w-3.5 h-3.5 ${isSaved ? 'fill-current' : ''}`} />
                <span>{isSaved ? 'Saved' : 'Save Venue'}</span>
              </button>
              <button
                onClick={handleShare}
                className="px-4 py-2 rounded-lg text-xs font-semibold bg-white/10 hover:bg-white/20 text-white border border-white/20 flex items-center gap-1.5 transition-all"
              >
                <Share2 className="w-3.5 h-3.5" />
                <span>Share</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6">
        {/* Photo Gallery Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5 rounded-2xl overflow-hidden shadow-md">
          {/* Main big image */}
          <div className="lg:col-span-8 relative h-72 sm:h-96 lg:h-[450px] overflow-hidden group cursor-pointer" onClick={() => setLightboxOpen(true)}>
            <img
              src={venue.images[selectedPhotoIndex] || venue.images[0]}
              alt={venue.name}
              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-102"
            />
            <div className="absolute bottom-4 left-4 bg-black/70 text-white text-xs px-3 py-1 rounded-md backdrop-blur-xs flex items-center gap-1.5">
              <span>{selectedPhotoIndex + 1} / {venue.images.length + 20} Photos</span>
            </div>
            <button
              onClick={(e) => {
                e.stopPropagation();
                setSelectedPhotoIndex((prev) => (prev > 0 ? prev - 1 : venue.images.length - 1));
              }}
              className="absolute left-3 top-1/2 -translate-y-1/2 p-2 rounded-full bg-black/50 text-white hover:bg-black/80 transition-colors"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button
              onClick={(e) => {
                e.stopPropagation();
                setSelectedPhotoIndex((prev) => (prev + 1) % venue.images.length);
              }}
              className="absolute right-3 top-1/2 -translate-y-1/2 p-2 rounded-full bg-black/50 text-white hover:bg-black/80 transition-colors"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>

          {/* 3 Right Thumbnail tiles */}
          <div className="lg:col-span-4 grid grid-cols-2 lg:grid-cols-1 gap-3.5 h-72 sm:h-96 lg:h-[450px]">
            {venue.images.slice(1, 3).map((img, idx) => (
              <div
                key={idx}
                onClick={() => setSelectedPhotoIndex(idx + 1)}
                className="relative h-full overflow-hidden cursor-pointer group"
              >
                <img
                  src={img}
                  alt={`${venue.name} preview ${idx + 2}`}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
              </div>
            ))}
            {/* View All Photos tile */}
            <div
              onClick={() => setLightboxOpen(true)}
              className="relative h-full overflow-hidden cursor-pointer group bg-stone-900"
            >
              <img
                src={venue.images[3] || venue.images[0]}
                alt="More gallery photos"
                className="w-full h-full object-cover opacity-60 group-hover:scale-105 transition-all duration-300"
              />
              <div className="absolute inset-0 flex flex-col items-center justify-center text-white bg-black/40 hover:bg-black/30 transition-colors">
                <span className="font-serif text-xl sm:text-2xl font-bold">+20</span>
                <span className="text-xs uppercase tracking-wider font-semibold">More Photos</span>
              </div>
            </div>
          </div>
        </div>

        {/* Content Tabs Navigation Bar */}
        <div className="mt-8 border-b border-stone-200 bg-white rounded-xl shadow-2xs px-4 flex items-center justify-between overflow-x-auto">
          <div className="flex items-center gap-8">
            {[
              { id: 'overview', label: 'Overview' },
              { id: 'amenities', label: 'Amenities' },
              { id: 'floorplan', label: 'Floor Plan' },
              { id: 'reviews', label: 'Reviews' },
              { id: 'faqs', label: 'FAQs' },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`py-4 text-xs sm:text-sm font-semibold transition-colors relative whitespace-nowrap ${
                  activeTab === tab.id ? 'text-[#7A1020]' : 'text-stone-500 hover:text-stone-800'
                }`}
              >
                {tab.label}
                {activeTab === tab.id && (
                  <span className="absolute bottom-0 left-0 w-full h-0.5 bg-[#7A1020]" />
                )}
              </button>
            ))}
          </div>
        </div>

        {/* Two-Column Grid: Content Left & Sticky Sidebar Right */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mt-8">
          {/* Main Left Details */}
          <div className="lg:col-span-8 space-y-10">
            {/* Tab: Overview */}
            {activeTab === 'overview' && (
              <div className="space-y-8">
                {/* About Section */}
                <div className="bg-white p-6 rounded-2xl border border-stone-200 shadow-xs">
                  <h2 className="font-serif text-xl font-bold text-stone-900 mb-3">
                    About This Venue
                  </h2>
                  <p className="text-xs sm:text-sm text-stone-600 leading-relaxed">
                    {venue.description}
                  </p>

                  <div className="mt-6 pt-6 border-t border-stone-100">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-[#7A1020] mb-3">
                      Key Highlights
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs text-stone-700">
                      {venue.keyHighlights.map((hl, i) => (
                        <div key={i} className="flex items-start gap-2">
                          <CheckCircle2 className="w-4 h-4 text-[#C99A3A] shrink-0 mt-0.5" />
                          <span>{hl}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Seating Capacity Breakdown */}
                <div className="bg-white p-6 rounded-2xl border border-stone-200 shadow-xs">
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="font-serif text-xl font-bold text-stone-900">
                      Seating Capacity &amp; Arrangements
                    </h2>
                    <span className="text-xs text-stone-500">Max {venue.capacityMax} Guests</span>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 text-center">
                    <div className="bg-stone-50 p-3.5 rounded-xl border border-stone-200">
                      <span className="text-lg">🎭</span>
                      <p className="font-bold text-sm text-stone-900 mt-1">{venue.seatingCapacity.theatre}</p>
                      <p className="text-[10px] text-stone-500 uppercase font-semibold">Theatre Style</p>
                    </div>
                    <div className="bg-stone-50 p-3.5 rounded-xl border border-stone-200">
                      <span className="text-lg">🍽️</span>
                      <p className="font-bold text-sm text-stone-900 mt-1">{venue.seatingCapacity.cluster}</p>
                      <p className="text-[10px] text-stone-500 uppercase font-semibold">Cluster Round</p>
                    </div>
                    <div className="bg-stone-50 p-3.5 rounded-xl border border-stone-200">
                      <span className="text-lg">🧲</span>
                      <p className="font-bold text-sm text-stone-900 mt-1">{venue.seatingCapacity.uShape}</p>
                      <p className="text-[10px] text-stone-500 uppercase font-semibold">U-Shape</p>
                    </div>
                    <div className="bg-stone-50 p-3.5 rounded-xl border border-stone-200">
                      <span className="text-lg">📚</span>
                      <p className="font-bold text-sm text-stone-900 mt-1">{venue.seatingCapacity.classroom}</p>
                      <p className="text-[10px] text-stone-500 uppercase font-semibold">Classroom</p>
                    </div>
                    <div className="bg-[#FFF2F2] p-3.5 rounded-xl border border-red-200 col-span-2 sm:col-span-1">
                      <span className="text-lg">🥂</span>
                      <p className="font-bold text-sm text-[#7A1020] mt-1">{venue.seatingCapacity.floating}</p>
                      <p className="text-[10px] text-[#7A1020] uppercase font-bold">Floating Gala</p>
                    </div>
                  </div>
                </div>

                {/* Floor Plan Preview Component */}
                <div className="bg-white p-6 rounded-2xl border border-stone-200 shadow-xs">
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <h2 className="font-serif text-xl font-bold text-stone-900">
                        Venue Floor Plan &amp; Layout
                      </h2>
                      <p className="text-xs text-stone-500">Interactive architectural space schematic</p>
                    </div>
                    <button
                      onClick={() => setFloorPlanModalOpen(true)}
                      className="text-xs font-bold text-[#7A1020] hover:underline flex items-center gap-1"
                    >
                      <Maximize2 className="w-3.5 h-3.5" /> View Full Size
                    </button>
                  </div>

                  <div className="bg-[#FAF7F2] p-4 rounded-xl border-2 border-dashed border-stone-300">
                    <div className="grid grid-cols-12 gap-2 text-center text-xs font-semibold text-stone-700 min-h-[220px]">
                      {/* Entrance */}
                      <div className="col-span-2 bg-amber-100 border border-amber-300 rounded-lg p-3 flex flex-col justify-center items-center">
                        <span className="text-[10px] uppercase font-bold text-amber-900">Grand Foyer</span>
                        <span className="text-[9px] text-amber-700">Entrance &amp; Valet</span>
                      </div>

                      {/* Main Hall */}
                      <div className="col-span-6 bg-white border-2 border-[#C99A3A] rounded-lg p-4 flex flex-col justify-between shadow-2xs">
                        <div className="text-[11px] font-bold text-[#7A1020] uppercase">
                          Central Hall &amp; Guest Seating (Ballroom)
                        </div>
                        <div className="py-6 text-stone-400 text-[10px]">
                          [Round Banquet Tables &amp; Chandelier Canopy]
                        </div>
                        <div className="bg-[#7A1020] text-amber-200 py-1.5 rounded-sm text-[10px] font-bold">
                          ★ Elevated Royal Stage / Mandap Area ★
                        </div>
                      </div>

                      {/* Side wings */}
                      <div className="col-span-4 flex flex-col gap-2">
                        <div className="bg-rose-50 border border-rose-200 rounded-lg p-2.5 grow flex flex-col justify-center">
                          <span className="text-[10px] font-bold text-rose-800 uppercase">Bridal Suite</span>
                          <span className="text-[9px] text-rose-600">Attached Vanity &amp; Washroom</span>
                        </div>
                        <div className="bg-emerald-50 border border-emerald-200 rounded-lg p-2.5 grow flex flex-col justify-center">
                          <span className="text-[10px] font-bold text-emerald-800 uppercase">Dining Area</span>
                          <span className="text-[9px] text-emerald-600">Live Buffet &amp; Beverage Bar</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Tab: Amenities */}
            {activeTab === 'amenities' && (
              <div className="bg-white p-6 rounded-2xl border border-stone-200 shadow-xs space-y-6">
                <h2 className="font-serif text-xl font-bold text-stone-900">
                  Included Amenities &amp; Facilities
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {venue.amenities.map((amenity, i) => (
                    <div key={i} className="flex items-center gap-3 p-3 bg-stone-50 rounded-xl border border-stone-100">
                      <div className="w-8 h-8 rounded-full bg-[#FFF2F2] text-[#7A1020] flex items-center justify-center text-xs font-bold">
                        ✓
                      </div>
                      <span className="text-xs font-semibold text-stone-800">{amenity}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Tab: Floor Plan */}
            {activeTab === 'floorplan' && (
              <div className="bg-white p-6 rounded-2xl border border-stone-200 shadow-xs space-y-6">
                <h2 className="font-serif text-xl font-bold text-stone-900">
                  Detailed Architectural Floor Plan
                </h2>
                <p className="text-xs text-stone-600">
                  Engineered with expansive 14-foot ceiling clearances, high-volume HVAC air turnover, and barrier-free ramps.
                </p>
                <div className="bg-[#FAF7F2] p-8 rounded-2xl border-2 border-stone-300 text-center">
                  <p className="font-mono text-xs text-stone-500 mb-4">Dimension: 120ft x 85ft · 10,200 sq.ft</p>
                  <div className="border border-stone-400 bg-white p-6 max-w-lg mx-auto rounded-xl shadow-inner">
                    <div className="bg-[#7A1020] text-amber-200 p-2 text-xs font-bold uppercase rounded-sm mb-6">
                      Raised Royal Stage (35ft x 15ft)
                    </div>
                    <div className="grid grid-cols-3 gap-3 my-8">
                      <div className="border border-dashed border-stone-300 p-3 rounded-md text-[10px] text-stone-500">Zone A (VIP Seating)</div>
                      <div className="border border-dashed border-stone-300 p-3 rounded-md text-[10px] text-stone-500">Zone B (Central Tables)</div>
                      <div className="border border-dashed border-stone-300 p-3 rounded-md text-[10px] text-stone-500">Zone C (Family Lounge)</div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="bg-rose-50 border border-rose-200 p-2 text-[10px] font-bold text-rose-800">Bridal Room Suite</div>
                      <div className="bg-emerald-50 border border-emerald-200 p-2 text-[10px] font-bold text-emerald-800">Catering Annex</div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Tab: Reviews */}
            {activeTab === 'reviews' && (
              <div className="bg-white p-6 rounded-2xl border border-stone-200 shadow-xs space-y-6">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="font-serif text-xl font-bold text-stone-900">
                      Verified Host Reviews
                    </h2>
                    <p className="text-xs text-stone-500">4.8 out of 5 based on 120 verified wedding hosts</p>
                  </div>
                </div>

                <div className="space-y-4">
                  {venue.reviews.map((rev) => (
                    <div key={rev.id} className="p-4 bg-stone-50 rounded-xl border border-stone-200">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-xs text-stone-900">{rev.userName}</span>
                        <span className="text-[11px] text-stone-400">{rev.date}</span>
                      </div>
                      <div className="flex text-amber-500 mt-1">
                        {[...Array(rev.rating)].map((_, i) => (
                          <Star key={i} className="w-3 h-3 fill-amber-500" />
                        ))}
                      </div>
                      <p className="text-xs text-stone-600 mt-2">{rev.comment}</p>
                      <span className="inline-block bg-white text-stone-500 text-[10px] px-2 py-0.5 rounded-md mt-2 border border-stone-200">
                        {rev.eventType}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Tab: FAQs */}
            {activeTab === 'faqs' && (
              <div className="bg-white p-6 rounded-2xl border border-stone-200 shadow-xs space-y-4">
                <h2 className="font-serif text-xl font-bold text-stone-900 mb-2">
                  Frequently Asked Questions
                </h2>
                {venue.faqs.map((faq, i) => (
                  <div key={i} className="p-4 bg-stone-50 rounded-xl border border-stone-100">
                    <p className="font-bold text-xs text-stone-900">{faq.question}</p>
                    <p className="text-xs text-stone-600 mt-1">{faq.answer}</p>
                  </div>
                ))}
              </div>
            )}

            {/* Similar Venues */}
            <div className="pt-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-serif text-lg font-bold text-stone-900">
                  Similar Venues You May Like
                </h3>
                <button
                  onClick={() => onNavigate('venues')}
                  className="text-xs font-bold text-[#7A1020] hover:underline"
                >
                  View All Venues →
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {similarVenues.map((v) => (
                  <div
                    key={v.id}
                    className="bg-white p-3.5 rounded-xl border border-stone-200 flex items-center gap-3.5 shadow-2xs hover:shadow-md transition-shadow"
                  >
                    <img
                      src={v.images[0]}
                      alt={v.name}
                      className="w-20 h-20 rounded-lg object-cover"
                    />
                    <div className="grow">
                      <h4 className="font-serif font-bold text-xs text-stone-900">{v.name}</h4>
                      <p className="text-[11px] text-stone-500">
                        {v.capacityMin} - {v.capacityMax} Guests
                      </p>
                      <p className="text-xs font-bold text-[#7A1020] mt-1">
                        ₹{v.startingPrice.toLocaleString('en-IN')}{' '}
                        <span className="text-[10px] text-stone-400 font-normal">/day</span>
                      </p>
                      <button
                        onClick={() => onNavigate('venue-details', v.slug)}
                        className="text-[11px] text-[#7A1020] font-bold hover:underline mt-1 block"
                      >
                        View Details →
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right Sticky Booking & Availability Card */}
          <div className="lg:col-span-4">
            <div className="bg-[#FFFDF8] rounded-2xl border border-[#E8E2DA] p-6 shadow-md sticky top-24 space-y-6">
              {/* Price Banner */}
              <div className="border-b border-stone-200 pb-4">
                <div className="flex items-baseline justify-between">
                  <div>
                    <span className="text-[10px] uppercase font-bold text-stone-400">Starting from</span>
                    <div className="text-2xl font-black text-[#7A1020] font-serif">
                      ₹{venue.startingPrice.toLocaleString('en-IN')}{' '}
                      <span className="text-xs font-medium text-stone-500">/day</span>
                    </div>
                  </div>
                  <span className="bg-[#FFF2F2] text-[#7A1020] text-xs font-bold px-2.5 py-1 rounded-md border border-red-200">
                    Most Popular
                  </span>
                </div>
                <p className="text-[11px] text-stone-500 mt-1">
                  Flexible packages available. Includes basic AC, stage setup &amp; valet.
                </p>
              </div>

              {/* Primary Booking CTA */}
              <div className="space-y-2.5">
                <button
                  onClick={handleBookNow}
                  className="w-full bg-[#7A1020] hover:bg-[#5A0815] text-white py-3.5 rounded-xl text-xs sm:text-sm font-bold shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2"
                >
                  <Calendar className="w-4 h-4 text-amber-200" />
                  Book This Venue
                </button>
                <button
                  onClick={() => setQuoteModalOpen(true)}
                  className="w-full border border-[#7A1020] text-[#7A1020] hover:bg-[#FFF2F2] py-2.5 rounded-xl text-xs font-bold transition-colors"
                >
                  Get a Customized Quote
                </button>
              </div>

              {/* Check Availability Box */}
              <div className="bg-stone-50 p-4 rounded-xl border border-stone-200 space-y-3">
                <div className="flex items-center justify-between text-xs font-bold text-stone-800">
                  <span className="flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5 text-[#7A1020]" /> Check Date Availability
                  </span>
                </div>
                <input
                  type="date"
                  value={checkDate}
                  onChange={(e) => setCheckDate(e.target.value)}
                  min="2026-01-01"
                  className="w-full bg-white border border-stone-300 rounded-lg px-3 py-2 text-xs font-medium text-stone-800 focus:outline-hidden focus:border-[#7A1020]"
                />
                <button
                  onClick={handleCheckAvailability}
                  className="w-full bg-[#3B0B12] hover:bg-[#26050B] text-white py-2 rounded-lg text-xs font-bold transition-colors"
                >
                  Check Availability
                </button>

                {availabilityResult.checked && (
                  <div
                    className={`p-2.5 rounded-lg text-xs font-semibold flex items-center gap-2 ${
                      availabilityResult.available
                        ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                        : 'bg-red-50 text-red-800 border border-red-200'
                    }`}
                  >
                    {availabilityResult.available ? (
                      <>
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                        <span>Available on {checkDate}!</span>
                      </>
                    ) : (
                      <>
                        <X className="w-4 h-4 text-red-600 shrink-0" />
                        <span>{availabilityResult.message}</span>
                      </>
                    )}
                  </div>
                )}
              </div>

              {/* Need Help? Box */}
              <div className="border-t border-stone-200 pt-4 space-y-2 text-xs">
                <p className="font-bold text-stone-900">Need Help? Talk to Our Team</p>
                <p className="text-stone-500">Our event specialists are here to assist you.</p>
                <div className="pt-1 space-y-1.5 text-stone-700">
                  <a href="tel:+919876543210" className="flex items-center gap-2 hover:text-[#7A1020]">
                    <Phone className="w-3.5 h-3.5 text-[#C99A3A]" /> +91 98765 43210
                  </a>
                  <a href="mailto:info@surziraj.com" className="flex items-center gap-2 hover:text-[#7A1020]">
                    <Mail className="w-3.5 h-3.5 text-[#C99A3A]" /> info@surziraj.com
                  </a>
                  <div className="flex items-center gap-2 text-stone-500">
                    <Clock className="w-3.5 h-3.5 text-[#C99A3A]" /> Mon - Sun: 9:00 AM - 9:00 PM
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Quote Request Modal */}
      {quoteModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="bg-white rounded-2xl p-6 max-w-md w-full border border-stone-200 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-stone-100">
              <h3 className="font-serif font-bold text-stone-900 text-base">
                Request a Custom Quote
              </h3>
              <button
                onClick={() => setQuoteModalOpen(false)}
                className="text-stone-400 hover:text-stone-700"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {quoteSent ? (
              <div className="py-8 text-center space-y-3">
                <CheckCircle2 className="w-12 h-12 text-emerald-600 mx-auto" />
                <h4 className="font-serif font-bold text-stone-900">Quote Request Submitted!</h4>
                <p className="text-xs text-stone-600">
                  Our senior wedding planner will contact you within 2 hours with customized pricing and catering options.
                </p>
                <button
                  onClick={() => {
                    setQuoteSent(false);
                    setQuoteModalOpen(false);
                  }}
                  className="bg-[#7A1020] text-white px-5 py-2 rounded-lg text-xs font-bold"
                >
                  Close
                </button>
              </div>
            ) : (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  setQuoteSent(true);
                }}
                className="space-y-3.5 mt-4 text-xs"
              >
                <div>
                  <label className="block text-stone-600 font-bold mb-1">Your Name</label>
                  <input
                    type="text"
                    required
                    placeholder="Full Name"
                    defaultValue="Santosh Singh"
                    className="w-full bg-stone-50 border border-stone-300 rounded-lg p-2.5"
                  />
                </div>
                <div>
                  <label className="block text-stone-600 font-bold mb-1">Phone Number</label>
                  <input
                    type="tel"
                    required
                    placeholder="+91 98765 43210"
                    defaultValue="+91 98765 43210"
                    className="w-full bg-stone-50 border border-stone-300 rounded-lg p-2.5"
                  />
                </div>
                <div>
                  <label className="block text-stone-600 font-bold mb-1">Expected Guests &amp; Occasion</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. 300 Guests, Wedding & Sangeet"
                    className="w-full bg-stone-50 border border-stone-300 rounded-lg p-2.5"
                  />
                </div>
                <button
                  type="submit"
                  className="w-full bg-[#7A1020] text-white py-2.5 rounded-lg font-bold"
                >
                  Send Inquiry Now
                </button>
              </form>
            )}
          </div>
        </div>
      )}

      {/* Full Photo Lightbox Modal */}
      {lightboxOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/90">
          <button
            onClick={() => setLightboxOpen(false)}
            className="absolute top-6 right-6 p-2 text-white/80 hover:text-white"
          >
            <X className="w-8 h-8" />
          </button>
          <div className="max-w-4xl w-full">
            <img
              src={venue.images[selectedPhotoIndex] || venue.images[0]}
              alt={venue.name}
              className="w-full max-h-[80vh] object-contain rounded-xl"
            />
            <div className="flex items-center justify-center gap-2 mt-4 overflow-x-auto py-2">
              {venue.images.map((img, i) => (
                <button
                  key={i}
                  onClick={() => setSelectedPhotoIndex(i)}
                  className={`w-14 h-14 rounded-lg overflow-hidden border-2 shrink-0 ${
                    selectedPhotoIndex === i ? 'border-amber-400 scale-105' : 'border-transparent opacity-60'
                  }`}
                >
                  <img src={img} alt="" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Full Size Floor Plan Modal */}
      {floorPlanModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-xs">
          <div className="bg-white rounded-2xl p-6 max-w-2xl w-full border border-stone-200">
            <div className="flex items-center justify-between pb-3 border-b border-stone-200">
              <h3 className="font-serif font-bold text-stone-900 text-lg">
                {venue.name} — Full Floor Plan Schematic
              </h3>
              <button onClick={() => setFloorPlanModalOpen(false)}>
                <X className="w-5 h-5 text-stone-500" />
              </button>
            </div>
            <div className="py-6">
              <div className="border-2 border-stone-800 p-6 rounded-xl bg-stone-50 text-center space-y-4">
                <div className="bg-[#7A1020] text-amber-200 font-bold p-3 rounded-lg text-sm uppercase">
                  Royal Mandap &amp; Couple Stage (Zone 1)
                </div>
                <div className="grid grid-cols-2 gap-4 py-8">
                  <div className="border-2 border-dashed border-stone-400 p-6 rounded-lg text-xs font-semibold text-stone-600">
                    Grand Seating Hall (Zone 2)<br />Round Cluster Setup (500 pax)
                  </div>
                  <div className="border-2 border-dashed border-stone-400 p-6 rounded-lg text-xs font-semibold text-stone-600">
                    Air-Conditioned Buffet &amp; Dining Hall (Zone 3)<br />Live Culinary Kiosks
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-3 text-xs">
                  <div className="bg-rose-100 text-rose-900 p-2.5 rounded-lg font-bold">Bridal Dressing Suite</div>
                  <div className="bg-amber-100 text-amber-900 p-2.5 rounded-lg font-bold">VIP Hospitality Lounge</div>
                  <div className="bg-emerald-100 text-emerald-900 p-2.5 rounded-lg font-bold">Covered Valet Entry</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

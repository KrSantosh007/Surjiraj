import React, { useState } from 'react';
import { useBooking } from '../context/BookingContext';
import { useContent } from '../context/ContentContext';
import { SafeImage } from '../components/common/SafeImage';
import { Amenities } from '../components/common/Amenities';
import {
  Calendar,
  Users,
  Search,
  ChevronRight,
  Star,
  Sparkles,
  Award,
  Utensils,
  Music,
  HeartHandshake,
  ArrowRight,
  ShieldCheck,
} from 'lucide-react';

interface HomeProps {
  onNavigate: (tab: string, param?: string) => void;
  onSelectVenueForBooking?: (venueId: string) => void;
}

export const Home: React.FC<HomeProps> = ({ onNavigate, onSelectVenueForBooking }) => {
  const { updateDraft, checkAvailability } = useBooking();
  const { venues, events, gallery, siteSettings } = useContent();

  const [eventType, setEventType] = useState('Wedding');
  const [eventDate, setEventDate] = useState('2026-12-25');
  const [guestCount, setGuestCount] = useState(250);
  const [searchResult, setSearchResult] = useState<{
    show: boolean;
    availableCount: number;
  }>({ show: false, availableCount: 0 });

  const handleSearchAvailability = (e: React.FormEvent) => {
    e.preventDefault();
    updateDraft({
      eventType,
      eventDate,
      guestCount: Number(guestCount) || 200,
    });

    // Check how many venues are available
    const available = venues.filter(
      (v) =>
        v.capacityMax >= guestCount &&
        checkAvailability(v.id, eventDate).available
    ).length;

    setSearchResult({ show: true, availableCount: available });
  };

  const handleBookVenue = (venueId: string) => {
    updateDraft({ venueId, eventType, eventDate, guestCount });
    if (onSelectVenueForBooking) {
      onSelectVenueForBooking(venueId);
    } else {
      onNavigate('booking-wizard');
    }
  };

  const featuredVenues = venues.slice(0, 4);
  const featuredEvents = events.slice(0, 3);
  const galleryHighlights = gallery.slice(0, 4);

  return (
    <div className="space-y-16 sm:space-y-24 pb-16">
      {/* Hero Section with Search Availability Section Appearing Over the Banner in the Bottom */}
      <section className="relative min-h-[620px] lg:min-h-[680px] flex flex-col justify-between bg-gradient-to-b from-[#3B0B12] via-[#5A0815] to-[#26050B] text-white overflow-hidden">
        {/* Background Overlay with Royal Wedding Motif */}
        <div
          className="absolute inset-0 opacity-25 mix-blend-overlay bg-cover bg-center"
          style={{
            backgroundImage: `url('${siteSettings.heroImage}')`,
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#26050B] via-transparent to-black/60" />

        {/* Floating Decorative Gold Script Accent */}
        <div className="absolute top-12 right-8 hidden lg:block opacity-60">
          <div className="border border-amber-300/30 rounded-2xl p-4 text-center max-w-[170px] bg-black/30 backdrop-blur-xs">
            <span className="font-cursive text-2xl text-amber-200 block">Your Special Day</span>
            <span className="text-[11px] text-amber-100 font-serif uppercase tracking-widest block mt-1">
              Our Priority
            </span>
            <span className="text-amber-400 text-xs mt-1 block">♥</span>
          </div>
        </div>

        <div className="relative max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center pt-16 sm:pt-20 pb-6 z-10">
          <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-[#DFBE72] bg-amber-400/10 border border-amber-400/30 px-3.5 py-1 rounded-full mb-5">
            <Sparkles className="w-3.5 h-3.5" /> Welcome to {siteSettings.brandName}
          </span>

          <h1 className="font-serif text-3xl sm:text-5xl lg:text-6xl font-black text-white tracking-tight leading-tight sm:leading-none">
            {siteSettings.heroTitle} <br className="hidden sm:block" />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-200 via-[#DFBE72] to-amber-100 font-serif italic">
              {siteSettings.heroHighlight}
            </span>
          </h1>

          <p className="mt-4 text-sm sm:text-base lg:text-lg text-stone-200 max-w-2xl mx-auto font-light leading-relaxed">
            {siteSettings.heroSubtitle}
          </p>

          <div className="mt-7 flex flex-wrap items-center justify-center gap-4">
            <button
              onClick={() => onNavigate('booking-wizard')}
              className="bg-[#7A1020] hover:bg-[#9E1428] text-white px-7 py-3.5 rounded-xl text-xs sm:text-sm font-bold shadow-xl hover:shadow-2xl transition-all border border-amber-400/40 flex items-center gap-2"
            >
              <Calendar className="w-4 h-4 text-amber-200" />
              Check Availability
            </button>
            <button
              onClick={() => onNavigate('venues')}
              className="bg-white/10 hover:bg-white/20 text-white backdrop-blur-md px-7 py-3.5 rounded-xl text-xs sm:text-sm font-semibold transition-all border border-white/20 flex items-center gap-2"
            >
              Explore Venues <ArrowRight className="w-4 h-4 text-amber-300" />
            </button>
          </div>

          {/* Quick Trust Badges */}
          <div className="mt-8 flex flex-wrap items-center justify-center gap-6 sm:gap-10 text-xs text-amber-200/90 font-medium">
            <div className="flex items-center gap-2">
              <Award className="w-4 h-4 text-[#C99A3A]" />
              <span>Elegant Venues</span>
            </div>
            <div className="flex items-center gap-2">
              <Utensils className="w-4 h-4 text-[#C99A3A]" />
              <span>Delicious Catering</span>
            </div>
            <div className="flex items-center gap-2">
              <HeartHandshake className="w-4 h-4 text-[#C99A3A]" />
              <span>End-to-End Support</span>
            </div>
          </div>
        </div>

        {/* "Find Your Perfect Venue" Availability Search Card - Appearing Over the Banner in the Bottom */}
        <div className="relative max-w-5xl mx-auto px-4 w-full z-20 mb-[14px]" style={{ marginBottom: '14px' }}>
          <div className="bg-[#FFFDF8] rounded-2xl shadow-2xl border border-[#E8E2DA] p-5 sm:p-7 text-stone-900">
            <div className="flex items-center justify-between mb-4 border-b border-stone-100 pb-3">
              <div>
                <h2 className="font-serif text-lg sm:text-xl font-bold text-[#7A1020]">
                  Find Your Perfect Venue
                </h2>
                <p className="text-xs text-stone-500">
                  Check instant real-time hall availability for your preferred date and guest count
                </p>
              </div>
              <span className="hidden md:inline-flex items-center gap-1.5 text-xs text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-md font-medium border border-emerald-200">
                <ShieldCheck className="w-3.5 h-3.5" /> Instant Slot Confirmation
              </span>
            </div>

            <form onSubmit={handleSearchAvailability} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {/* Event Type */}
              <div>
                <label htmlFor="home-event-type" className="block text-[11px] font-bold uppercase tracking-wider text-stone-500 mb-1.5">
                  Event Type
                </label>
                <div className="relative">
                  <select
                    id="home-event-type"
                    value={eventType}
                    onChange={(e) => setEventType(e.target.value)}
                    className="w-full bg-stone-50 border border-stone-300 rounded-lg px-3 py-2.5 text-xs font-medium text-stone-800 focus:outline-hidden focus:border-[#7A1020]"
                  >
                    <option value="Wedding">Wedding</option>
                    <option value="Reception">Reception</option>
                    <option value="Engagement">Engagement / Roka</option>
                    <option value="Birthday Party">Birthday Party</option>
                    <option value="Corporate Event">Corporate Event</option>
                    <option value="Anniversary">Anniversary Celebration</option>
                  </select>
                </div>
              </div>

              {/* Event Date */}
              <div>
                <label htmlFor="home-event-date" className="block text-[11px] font-bold uppercase tracking-wider text-stone-500 mb-1.5">
                  Event Date
                </label>
                <input
                  id="home-event-date"
                  type="date"
                  value={eventDate}
                  onChange={(e) => setEventDate(e.target.value)}
                  min="2026-01-01"
                  className="w-full bg-stone-50 border border-stone-300 rounded-lg px-3 py-2 text-xs font-medium text-stone-800 focus:outline-hidden focus:border-[#7A1020]"
                  required
                />
              </div>

              {/* Number of Guests */}
              <div>
                <label htmlFor="home-guest-count" className="block text-[11px] font-bold uppercase tracking-wider text-stone-500 mb-1.5">
                  No. of Guests
                </label>
                <div className="relative">
                  <input
                    id="home-guest-count"
                    type="number"
                    value={guestCount}
                    onChange={(e) => setGuestCount(Number(e.target.value))}
                    placeholder="e.g. 250"
                    min="30"
                    max="2000"
                    className="w-full bg-stone-50 border border-stone-300 rounded-lg pl-8 pr-3 py-2.5 text-xs font-medium text-stone-800 focus:outline-hidden focus:border-[#7A1020]"
                    required
                  />
                  <Users className="w-4 h-4 text-stone-400 absolute left-2.5 top-3" />
                </div>
              </div>

              {/* Submit Button */}
              <div className="flex items-end">
                <button
                  type="submit"
                  className="w-full bg-[#7A1020] hover:bg-[#5A0815] text-white py-2.5 px-4 rounded-lg text-xs font-bold shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2 h-[42px]"
                >
                  <Search className="w-4 h-4 text-amber-200" />
                  Search Availability
                </button>
              </div>
            </form>

            {/* Quick Search Results Alert */}
            {searchResult.show && (
              <div className="mt-4 p-3 bg-amber-50 border border-amber-200 rounded-xl flex items-center justify-between gap-4">
                <div className="text-xs text-stone-800">
                  <span className="font-bold text-[#7A1020]">{searchResult.availableCount} Venues Available</span> for{' '}
                  <span className="font-semibold">{eventType}</span> on{' '}
                  <span className="font-semibold">{eventDate}</span> ({guestCount} guests).
                </div>
                <button
                  onClick={() => onNavigate('venues')}
                  className="text-xs font-bold text-[#7A1020] hover:text-[#5A0815] flex items-center gap-1 shrink-0 underline"
                >
                  View Results <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Our Premium Venues Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row items-start sm:items-end justify-between mb-10 gap-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-[#C99A3A]">
              Exclusive Venues
            </span>
            <h2 className="font-serif text-2xl sm:text-4xl font-extrabold text-[#7A1020] mt-1">
              Our Premium Venues
            </h2>
            <p className="text-xs sm:text-sm text-stone-600 mt-1">
              Beautiful spaces for your special celebrations with world-class amenities
            </p>
          </div>
          <button
            onClick={() => onNavigate('venues')}
            className="text-xs font-bold text-[#7A1020] hover:text-[#5A0815] flex items-center gap-1 group py-1"
          >
            View All Venues
            <ChevronRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {featuredVenues.map((venue) => (
            <div
              key={venue.id}
              className="bg-white rounded-2xl shadow-md border border-[#E8E2DA] overflow-hidden flex flex-col hover:shadow-xl transition-all duration-300 group"
            >
              <div className="relative h-48 overflow-hidden">
                <img
                  src={venue.images[0]}
                  alt={venue.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute top-3 left-3 bg-[#3B0B12]/80 backdrop-blur-xs text-amber-200 text-[10px] font-bold px-2 py-0.5 rounded-md uppercase tracking-wider">
                  {venue.venueType}
                </div>
                <div className="absolute top-3 right-3 bg-white/90 backdrop-blur-xs text-stone-900 text-xs font-bold px-2 py-0.5 rounded-md flex items-center gap-1 shadow-xs">
                  <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
                  <span>{venue.rating}</span>
                </div>
              </div>

              <div className="p-4 sm:p-5 flex flex-col grow">
                <h3 className="font-serif text-lg font-bold text-stone-900 group-hover:text-[#7A1020] transition-colors">
                  {venue.name}
                </h3>
                <p className="text-xs text-stone-500 line-clamp-1 mt-0.5">{venue.tagline}</p>

                <div className="flex items-center gap-3 text-xs text-stone-600 mt-3 pt-3 border-t border-stone-100">
                  <div className="flex items-center gap-1 text-stone-500">
                    <Users className="w-3.5 h-3.5 text-[#C99A3A]" />
                    <span>{venue.capacityMin} - {venue.capacityMax} Guests</span>
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t border-stone-100 flex items-center justify-between">
                  <div>
                    <span className="text-[10px] text-stone-400 block uppercase">Starting Price</span>
                    <span className="text-sm font-bold text-[#7A1020]">
                      ₹{venue.startingPrice.toLocaleString('en-IN')} <span className="text-xs font-normal text-stone-500">/day</span>
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => onNavigate('venue-details', venue.slug)}
                      className="px-2.5 py-1.5 text-xs font-semibold text-stone-700 hover:text-[#7A1020] transition-colors"
                    >
                      Details
                    </button>
                    <button
                      onClick={() => handleBookVenue(venue.id)}
                      className="bg-[#7A1020] hover:bg-[#5A0815] text-white px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all shadow-xs"
                    >
                      Book Now
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Our Services Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <span className="text-xs font-bold uppercase tracking-wider text-[#C99A3A]">
            Comprehensive Solutions
          </span>
          <h2 className="font-serif text-2xl sm:text-4xl font-extrabold text-[#7A1020] mt-1">
            Our Services
          </h2>
          <p className="text-xs sm:text-sm text-stone-600 mt-1">
            Everything you need for a flawless, stress-free celebration
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-5">
          <div className="bg-[#FFFDF8] rounded-xl p-5 border border-stone-200 hover:border-[#C99A3A] transition-all group">
            <div className="w-10 h-10 rounded-lg bg-[#FFF2F2] text-[#7A1020] flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
              <Award className="w-5 h-5" />
            </div>
            <h3 className="font-serif text-base font-bold text-stone-900">Venue Booking</h3>
            <p className="text-xs text-stone-600 mt-1">
              Elegant halls &amp; lush lawns for every celebration size with instant calendar checking.
            </p>
          </div>

          <div className="bg-[#FFFDF8] rounded-xl p-5 border border-stone-200 hover:border-[#C99A3A] transition-all group">
            <div className="w-10 h-10 rounded-lg bg-[#FFF2F2] text-[#7A1020] flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
              <Utensils className="w-5 h-5" />
            </div>
            <h3 className="font-serif text-base font-bold text-stone-900">Catering Services</h3>
            <p className="text-xs text-stone-600 mt-1">
              Delicious multi-cuisine menus curated for your royal guests with live counters.
            </p>
          </div>

          <div className="bg-[#FFFDF8] rounded-xl p-5 border border-stone-200 hover:border-[#C99A3A] transition-all group">
            <div className="w-10 h-10 rounded-lg bg-[#FFF2F2] text-[#7A1020] flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
              <Sparkles className="w-5 h-5" />
            </div>
            <h3 className="font-serif text-base font-bold text-stone-900">Event Management</h3>
            <p className="text-xs text-stone-600 mt-1">
              From mandap decor to high-energy entertainment &amp; hospitality, we handle it all.
            </p>
          </div>

          <div className="bg-[#FFFDF8] rounded-xl p-5 border border-stone-200 hover:border-[#C99A3A] transition-all group">
            <div className="w-10 h-10 rounded-lg bg-[#FFF2F2] text-[#7A1020] flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
              <Music className="w-5 h-5" />
            </div>
            <h3 className="font-serif text-base font-bold text-stone-900">Custom Packages</h3>
            <p className="text-xs text-stone-600 mt-1">
              Tailored combinations designed specifically for your auspicious dates and budget.
            </p>
          </div>

          {/* Highlight "Make Your Event Truly Special" Card */}
          <div className="bg-gradient-to-br from-[#7A1020] via-[#5A0815] to-[#3B0B12] text-white rounded-xl p-5 shadow-lg flex flex-col justify-between">
            <div>
              <span className="font-cursive text-amber-300 text-lg block">Bespoke Celebrations</span>
              <h3 className="font-serif text-base font-bold text-white mt-1">
                Make Your Event Truly Special
              </h3>
              <p className="text-[11px] text-amber-100/80 mt-1">
                Get a customized quote as per your requirements and guest count.
              </p>
            </div>
            <button
              onClick={() => onNavigate('contact')}
              className="mt-4 bg-[#C99A3A] hover:bg-[#B3872E] text-[#3B0B12] py-2 px-3 rounded-lg text-xs font-bold text-center transition-colors flex items-center justify-center gap-1.5"
            >
              Request a Quote →
            </button>
          </div>
        </div>
      </section>

      {/* Featured Events & Celebrations (Live from Admin Backend) */}
      {featuredEvents.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row items-start sm:items-end justify-between mb-10 gap-4">
            <div>
              <span className="text-xs font-semibold text-[#C99A3A]">
                Upcoming Showcases
              </span>
              <h2 className="font-serif text-2xl sm:text-4xl font-bold text-[#7A1020] mt-1">
                Featured Events &amp; Experiences
              </h2>
              <p className="text-sm text-stone-600 mt-1">
                Explore curated celebration setups published by our event management desk
              </p>
            </div>
            <button
              onClick={() => onNavigate('event-management')}
              className="text-xs font-bold text-[#7A1020] hover:text-[#5A0815] flex items-center gap-1 group py-1"
            >
              View All Events
              <ChevronRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {featuredEvents.map((evt) => (
              <div
                key={evt.id}
                className="bg-white rounded-xl border border-[#E8E2DA] overflow-hidden flex flex-col justify-between"
              >
                <div>
                  <div className="h-48 overflow-hidden bg-stone-900">
                    <SafeImage
                      src={evt.image}
                      alt={evt.title}
                      fallbackLabel={evt.title}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="p-5">
                    <div className="flex items-center gap-2 text-xs text-stone-500">
                      <span className="text-[#7A1020] font-semibold">{evt.category}</span>
                      <span aria-hidden="true">·</span>
                      <span>{evt.venueName}</span>
                    </div>
                    <h3 className="font-serif text-lg font-bold text-stone-900 mt-1.5">
                      {evt.title}
                    </h3>
                    <p className="text-xs text-stone-600 mt-1 line-clamp-2">
                      {evt.summary || evt.description}
                    </p>
                  </div>
                </div>
                <div className="px-5 pb-5 pt-3 border-t border-stone-100 flex items-center justify-between">
                  <div className="text-xs text-stone-600 tabular-nums">
                    <span>{evt.date}</span>
                    <span className="mx-1.5 text-stone-300">·</span>
                    <span>{evt.expectedGuests} guests</span>
                  </div>
                  <button
                    onClick={() => handleBookVenue(evt.venueId)}
                    className="text-xs font-bold text-[#7A1020] hover:underline"
                  >
                    Book Setup →
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Gallery Preview (Live from Admin Backend) */}
      {galleryHighlights.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row items-start sm:items-end justify-between mb-8 gap-4">
            <div>
              <span className="text-xs font-semibold text-[#C99A3A]">
                Recent Celebrations
              </span>
              <h2 className="font-serif text-2xl sm:text-4xl font-bold text-[#7A1020] mt-1">
                From Our Gallery
              </h2>
            </div>
            <button
              onClick={() => onNavigate('gallery')}
              className="text-xs font-bold text-[#7A1020] hover:text-[#5A0815] flex items-center gap-1 py-1"
            >
              Open Full Gallery
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {galleryHighlights.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate('gallery')}
                className="group relative h-52 rounded-xl overflow-hidden bg-stone-900 text-left"
              >
                <SafeImage
                  src={item.imageUrl}
                  alt={item.altText || item.title}
                  fallbackLabel={item.title}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent p-4 flex flex-col justify-end text-white">
                  <span className="text-xs text-amber-200">{item.category}</span>
                  <p className="font-serif font-bold text-sm line-clamp-1">{item.title}</p>
                </div>
              </button>
            ))}
          </div>
        </section>
      )}

      {/* World-Class Amenities Section */}
      <Amenities onNavigate={onNavigate} />

      {/* About SurziRaj & Experience Statistics */}
      <section className="bg-stone-100/70 border-y border-[#E8E2DA] py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-6 space-y-4">
              <span className="text-xs font-bold uppercase tracking-wider text-[#C99A3A]">
                More Than a Venue: It&apos;s a Celebration Destination
              </span>
              <h2 className="font-serif text-2xl sm:text-4xl font-extrabold text-[#7A1020]">
                About SurziRaj
              </h2>
              <p className="text-xs sm:text-sm text-stone-600 leading-relaxed">
                At SurziRaj Marriage &amp; Lounge, we believe every event is a story worth celebrating.
                With stunning architectural venues, exceptional catering, and professional event management,
                we turn your most cherished dreams into seamless reality.
              </p>
              <p className="text-xs sm:text-sm text-stone-600 leading-relaxed">
                Our venues are designed to accommodate intimate gatherings of 50 to mega wedding galas of 1,000+
                guests, supported by ample valet parking, dedicated bridal lounge suites, and backup power.
              </p>

              {/* 4 Counter Statistics */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-4">
                <div className="bg-white p-3.5 rounded-xl border border-stone-200 text-center shadow-2xs">
                  <span className="font-serif text-2xl sm:text-3xl font-extrabold text-[#7A1020] block">
                    10+
                  </span>
                  <span className="text-[11px] text-stone-500 font-medium">Years of Experience</span>
                </div>
                <div className="bg-white p-3.5 rounded-xl border border-stone-200 text-center shadow-2xs">
                  <span className="font-serif text-2xl sm:text-3xl font-extrabold text-[#7A1020] block">
                    500+
                  </span>
                  <span className="text-[11px] text-stone-500 font-medium">Happy Weddings</span>
                </div>
                <div className="bg-white p-3.5 rounded-xl border border-stone-200 text-center shadow-2xs">
                  <span className="font-serif text-2xl sm:text-3xl font-extrabold text-[#7A1020] block">
                    50+
                  </span>
                  <span className="text-[11px] text-stone-500 font-medium">Corporate Events</span>
                </div>
                <div className="bg-white p-3.5 rounded-xl border border-stone-200 text-center shadow-2xs">
                  <span className="font-serif text-2xl sm:text-3xl font-extrabold text-[#7A1020] block">
                    100%
                  </span>
                  <span className="text-[11px] text-stone-500 font-medium">Customer Satisfaction</span>
                </div>
              </div>
            </div>

            <div className="lg:col-span-6 relative">
              <div className="relative rounded-2xl overflow-hidden shadow-2xl border-4 border-white">
                <img
                  src="https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=1000&q=80"
                  alt="SurziRaj Royal Banquet"
                  className="w-full h-80 sm:h-96 object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
                <div className="absolute bottom-6 left-6 right-6 text-white">
                  <p className="font-cursive text-2xl text-amber-200">Cherished Moments Begin Here</p>
                  <p className="text-xs text-stone-200 mt-1">
                    Book your venue early to lock in your auspicious wedding muhurat dates.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <span className="text-xs font-bold uppercase tracking-wider text-[#C99A3A]">
            Real Stories From Our Happy Clients
          </span>
          <h2 className="font-serif text-2xl sm:text-4xl font-extrabold text-[#7A1020] mt-1">
            What Our Customers Say
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white p-6 rounded-2xl border border-stone-200 shadow-xs relative">
            <span className="text-3xl text-amber-400 font-serif leading-none">&ldquo;</span>
            <p className="text-xs text-stone-600 italic mt-2 leading-relaxed">
              Our wedding at SurziRaj was a dream come true. The hall, decor, royal stage, and food arrangements were impeccable. Highly recommended!
            </p>
            <div className="mt-4 pt-3 border-t border-stone-100 flex items-center justify-between">
              <div>
                <p className="text-xs font-bold text-stone-900">Priya &amp; Rohit</p>
                <p className="text-[11px] text-stone-500">Wedding &amp; Reception</p>
              </div>
              <div className="flex text-amber-500">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="w-3.5 h-3.5 fill-amber-500" />
                ))}
              </div>
            </div>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-stone-200 shadow-xs relative">
            <span className="text-3xl text-amber-400 font-serif leading-none">&ldquo;</span>
            <p className="text-xs text-stone-600 italic mt-2 leading-relaxed">
              Excellent food, beautiful decor, and very professional staff. They handled our 400-guest corporate convention smoothly.
            </p>
            <div className="mt-4 pt-3 border-t border-stone-100 flex items-center justify-between">
              <div>
                <p className="text-xs font-bold text-stone-900">Amit Sharma</p>
                <p className="text-[11px] text-stone-500">Corporate Event</p>
              </div>
              <div className="flex text-amber-500">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="w-3.5 h-3.5 fill-amber-500" />
                ))}
              </div>
            </div>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-stone-200 shadow-xs relative">
            <span className="text-3xl text-amber-400 font-serif leading-none">&ldquo;</span>
            <p className="text-xs text-stone-600 italic mt-2 leading-relaxed">
              Best marriage hall in the city! Spacious, elegant chandeliers, clean bridal suites, and gracious hospitality.
            </p>
            <div className="mt-4 pt-3 border-t border-stone-100 flex items-center justify-between">
              <div>
                <p className="text-xs font-bold text-stone-900">Neha Verma</p>
                <p className="text-[11px] text-stone-500">Family Engagement</p>
              </div>
              <div className="flex text-amber-500">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="w-3.5 h-3.5 fill-amber-500" />
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

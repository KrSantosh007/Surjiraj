import React, { useState, useMemo } from 'react';
import { useContent } from '../context/ContentContext';
import { useBooking } from '../context/BookingContext';
import {
  Star,
  Users,
  Heart,
  Grid,
  List,
  SlidersHorizontal,
  ChevronRight,
  Check,
  RotateCcw,
} from 'lucide-react';

interface VenuesProps {
  onNavigate: (tab: string, param?: string) => void;
  onSelectVenueForBooking?: (venueId: string) => void;
}

export const Venues: React.FC<VenuesProps> = ({ onNavigate, onSelectVenueForBooking }) => {
  const { wishlist, toggleWishlist, updateDraft } = useBooking();
  const { venues } = useContent();

  const [selectedTypes, setSelectedTypes] = useState<string[]>([]);
  const [selectedCapacityRange, setSelectedCapacityRange] = useState<string>('all');
  const [maxPrice, setMaxPrice] = useState<number>(200000);
  const [selectedAmenities, setSelectedAmenities] = useState<string[]>([]);
  const [sortBy, setSortBy] = useState<string>('popular');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

  const venueTypes = [
    'Indoor Hall',
    'Banquet Hall',
    'Outdoor Lawn',
    'Rooftop',
    'Conference Hall',
  ];

  const amenityOptions = [
    'Central AC',
    'Ample Parking',
    'Royal Stage',
    'Buffet Dining',
    'Bridal Lounge Suite',
    'Sound System & AV',
    'Wheelchair Accessible',
  ];

  const handleTypeToggle = (type: string) => {
    if (selectedTypes.includes(type)) {
      setSelectedTypes(selectedTypes.filter((t) => t !== type));
    } else {
      setSelectedTypes([...selectedTypes, type]);
    }
  };

  const handleAmenityToggle = (amenity: string) => {
    if (selectedAmenities.includes(amenity)) {
      setSelectedAmenities(selectedAmenities.filter((a) => a !== amenity));
    } else {
      setSelectedAmenities([...selectedAmenities, amenity]);
    }
  };

  const resetFilters = () => {
    setSelectedTypes([]);
    setSelectedCapacityRange('all');
    setMaxPrice(200000);
    setSelectedAmenities([]);
    setSortBy('popular');
  };

  const filteredVenues = useMemo(() => {
    return venues.filter((venue) => {
      // Type filter
      if (selectedTypes.length > 0 && !selectedTypes.includes(venue.venueType)) {
        return false;
      }

      // Price filter
      if (venue.startingPrice > maxPrice) {
        return false;
      }

      // Capacity filter
      if (selectedCapacityRange === 'upto100' && venue.capacityMax > 150) return false;
      if (selectedCapacityRange === '101-250' && (venue.capacityMax < 100 || venue.capacityMin > 250)) return false;
      if (selectedCapacityRange === '251-500' && (venue.capacityMax < 250 || venue.capacityMin > 500)) return false;
      if (selectedCapacityRange === '500+' && venue.capacityMax < 500) return false;

      // Amenities filter
      if (selectedAmenities.length > 0) {
        const hasAllAmenities = selectedAmenities.every((amenity) =>
          venue.amenities.some((a) => a.toLowerCase().includes(amenity.toLowerCase().slice(0, 4)))
        );
        if (!hasAllAmenities) return false;
      }

      return true;
    }).sort((a, b) => {
      if (sortBy === 'price-low') return a.startingPrice - b.startingPrice;
      if (sortBy === 'price-high') return b.startingPrice - a.startingPrice;
      if (sortBy === 'rating') return b.rating - a.rating;
      if (sortBy === 'capacity') return b.capacityMax - a.capacityMax;
      // Default: Most Popular (rating * reviewCount)
      return b.rating * b.reviewCount - a.rating * a.reviewCount;
    });
  }, [venues, selectedTypes, selectedCapacityRange, maxPrice, selectedAmenities, sortBy]);

  const handleBookVenue = (venueId: string) => {
    updateDraft({ venueId });
    if (onSelectVenueForBooking) {
      onSelectVenueForBooking(venueId);
    } else {
      onNavigate('booking-wizard');
    }
  };

  return (
    <div className="pb-20">
      {/* Top Page Banner */}
      <div className="bg-[#3B0B12] text-white py-12 px-4 sm:px-6 lg:px-8 border-b border-[#C99A3A]/40 relative overflow-hidden">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs text-amber-200/80 mb-2">
              <button onClick={() => onNavigate('home')} className="hover:underline">
                Home
              </button>
              <span>/</span>
              <span className="text-white font-medium">Venues</span>
            </div>
            <h1 className="font-serif text-3xl sm:text-4xl font-extrabold text-amber-100">
              Explore Our Venues
            </h1>
            <p className="text-xs sm:text-sm text-stone-300 mt-1 max-w-xl">
              Find the perfect venue for your special occasion. From majestic indoor marriage halls to fairy-lit garden lawns.
            </p>
          </div>

          <div className="flex items-center gap-4 text-xs text-amber-200">
            <span className="hidden sm:inline">★ Premium Locations</span>
            <span className="hidden sm:inline">·</span>
            <span className="hidden sm:inline">★ Modern Amenities</span>
            <span className="hidden sm:inline">·</span>
            <span>★ Memorable Experiences</span>
          </div>
        </div>
      </div>

      {/* Main Filter & Results Container */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Left Filter Sidebar */}
          <div className="lg:col-span-3">
            <div className="bg-[#FFFDF8] rounded-2xl border border-[#E8E2DA] p-5 shadow-xs sticky top-24 space-y-6">
              <div className="flex items-center justify-between border-b border-stone-200 pb-3">
                <div className="flex items-center gap-2 font-bold text-sm text-[#7A1020]">
                  <SlidersHorizontal className="w-4 h-4" />
                  <span>Filter Venues</span>
                </div>
                <button
                  onClick={resetFilters}
                  className="text-xs text-stone-500 hover:text-[#7A1020] flex items-center gap-1 font-medium transition-colors"
                >
                  <RotateCcw className="w-3 h-3" /> Reset All
                </button>
              </div>

              {/* Venue Type */}
              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-stone-700 mb-2.5">
                  Venue Type
                </h3>
                <div className="space-y-2 text-xs">
                  {venueTypes.map((type) => (
                    <label
                      key={type}
                      className="flex items-center gap-2.5 text-stone-700 hover:text-stone-900 cursor-pointer"
                    >
                      <input
                        type="checkbox"
                        checked={selectedTypes.includes(type)}
                        onChange={() => handleTypeToggle(type)}
                        className="rounded border-stone-300 text-[#7A1020] focus:ring-[#7A1020]"
                      />
                      <span>{type}</span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Guest Capacity */}
              <div className="border-t border-stone-200 pt-5">
                <h3 className="text-xs font-bold uppercase tracking-wider text-stone-700 mb-2.5">
                  Guest Capacity
                </h3>
                <div className="space-y-2 text-xs">
                  {[
                    { id: 'all', label: 'All Capacities' },
                    { id: 'upto100', label: 'Up to 100 Guests' },
                    { id: '101-250', label: '101 - 250 Guests' },
                    { id: '251-500', label: '251 - 500 Guests' },
                    { id: '500+', label: '500+ Guests' },
                  ].map((range) => (
                    <label
                      key={range.id}
                      className="flex items-center gap-2.5 text-stone-700 hover:text-stone-900 cursor-pointer"
                    >
                      <input
                        type="radio"
                        name="capacity-range"
                        checked={selectedCapacityRange === range.id}
                        onChange={() => setSelectedCapacityRange(range.id)}
                        className="text-[#7A1020] focus:ring-[#7A1020]"
                      />
                      <span>{range.label}</span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Price Range Slider */}
              <div className="border-t border-stone-200 pt-5">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-stone-700">
                    Max Price (per day)
                  </h3>
                  <span className="text-xs font-bold text-[#7A1020]">
                    ₹{maxPrice.toLocaleString('en-IN')}
                  </span>
                </div>
                <input
                  type="range"
                  min="35000"
                  max="150000"
                  step="5000"
                  value={maxPrice}
                  onChange={(e) => setMaxPrice(Number(e.target.value))}
                  className="w-full accent-[#7A1020] cursor-pointer"
                />
                <div className="flex justify-between text-[10px] text-stone-400 mt-1">
                  <span>₹35,000</span>
                  <span>₹1,50,000+</span>
                </div>
              </div>

              {/* Amenities */}
              <div className="border-t border-stone-200 pt-5">
                <h3 className="text-xs font-bold uppercase tracking-wider text-stone-700 mb-2.5">
                  Amenities
                </h3>
                <div className="space-y-2 text-xs">
                  {amenityOptions.map((amenity) => (
                    <label
                      key={amenity}
                      className="flex items-center gap-2.5 text-stone-700 hover:text-stone-900 cursor-pointer"
                    >
                      <input
                        type="checkbox"
                        checked={selectedAmenities.includes(amenity)}
                        onChange={() => handleAmenityToggle(amenity)}
                        className="rounded border-stone-300 text-[#7A1020] focus:ring-[#7A1020]"
                      />
                      <span>{amenity}</span>
                    </label>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Right Results Column */}
          <div className="lg:col-span-9 space-y-6">
            {/* Top Toolbar */}
            <div className="bg-white p-4 rounded-xl border border-stone-200 shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="font-serif text-lg font-bold text-stone-900">
                  {filteredVenues.length} Venues Available
                </h2>
                <p className="text-xs text-stone-500">
                  Discover our handpicked venues for unforgettable celebrations
                </p>
              </div>

              <div className="flex items-center gap-3">
                {/* Sort dropdown */}
                <div className="flex items-center gap-2 text-xs">
                  <span className="text-stone-500 font-medium">Sort by:</span>
                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value)}
                    className="bg-stone-50 border border-stone-300 rounded-lg px-2.5 py-1.5 text-xs font-medium text-stone-800 focus:outline-hidden focus:border-[#7A1020]"
                  >
                    <option value="popular">Most Popular</option>
                    <option value="price-low">Price: Low to High</option>
                    <option value="price-high">Price: High to Low</option>
                    <option value="rating">Highest Rated</option>
                    <option value="capacity">Guest Capacity</option>
                  </select>
                </div>

                {/* View switcher */}
                <div className="flex items-center bg-stone-100 p-1 rounded-lg">
                  <button
                    onClick={() => setViewMode('grid')}
                    title="Grid view"
                    className={`p-1.5 rounded-md transition-colors ${
                      viewMode === 'grid' ? 'bg-white shadow-2xs text-[#7A1020]' : 'text-stone-500'
                    }`}
                  >
                    <Grid className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => setViewMode('list')}
                    title="List view"
                    className={`p-1.5 rounded-md transition-colors ${
                      viewMode === 'list' ? 'bg-white shadow-2xs text-[#7A1020]' : 'text-stone-500'
                    }`}
                  >
                    <List className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>

            {/* Venues Grid / List */}
            {filteredVenues.length === 0 ? (
              <div className="bg-white p-12 text-center rounded-2xl border border-stone-200">
                <p className="font-serif text-lg font-bold text-stone-800">No venues match your current filters</p>
                <p className="text-xs text-stone-500 mt-1">Try widening your price range or clearing selected amenities.</p>
                <button
                  onClick={resetFilters}
                  className="mt-4 bg-[#7A1020] text-white text-xs font-bold px-4 py-2 rounded-lg"
                >
                  Reset All Filters
                </button>
              </div>
            ) : viewMode === 'grid' ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredVenues.map((venue) => {
                  const saved = wishlist.includes(venue.id);
                  return (
                    <div
                      key={venue.id}
                      className="bg-white rounded-2xl shadow-sm border border-[#E8E2DA] overflow-hidden flex flex-col hover:shadow-xl transition-all duration-300 group"
                    >
                      {/* Image + Wishlist */}
                      <div className="relative h-48 overflow-hidden">
                        <img
                          src={venue.images[0]}
                          alt={venue.name}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        />
                        <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
                          <span className="bg-[#3B0B12]/85 backdrop-blur-xs text-amber-200 text-[10px] font-bold px-2 py-0.5 rounded-md uppercase">
                            {venue.venueType}
                          </span>
                          {venue.bestValue && (
                            <span className="bg-emerald-700/90 text-white text-[10px] font-bold px-2 py-0.5 rounded-md">
                              Best Value
                            </span>
                          )}
                          {venue.featured && (
                            <span className="bg-[#C99A3A] text-[#3B0B12] text-[10px] font-bold px-2 py-0.5 rounded-md">
                              Popular
                            </span>
                          )}
                        </div>
                        <button
                          onClick={() => toggleWishlist(venue.id)}
                          title={saved ? 'Remove from wishlist' : 'Save to wishlist'}
                          className={`absolute top-3 right-3 p-1.5 rounded-full backdrop-blur-md transition-transform active:scale-90 ${
                            saved
                              ? 'bg-red-500 text-white'
                              : 'bg-white/80 text-stone-700 hover:text-red-500'
                          }`}
                        >
                          <Heart className={`w-4 h-4 ${saved ? 'fill-current' : ''}`} />
                        </button>
                      </div>

                      {/* Card Content */}
                      <div className="p-4 sm:p-5 flex flex-col grow">
                        <div className="flex items-start justify-between gap-2">
                          <h3 className="font-serif text-lg font-bold text-stone-900 group-hover:text-[#7A1020] transition-colors">
                            {venue.name}
                          </h3>
                          <div className="flex items-center gap-1 text-xs font-bold text-stone-800 shrink-0">
                            <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
                            <span>{venue.rating}</span>
                            <span className="text-[11px] text-stone-400 font-normal">({venue.reviewCount})</span>
                          </div>
                        </div>

                        <p className="text-xs text-stone-500 mt-1 line-clamp-1">{venue.tagline}</p>

                        <div className="flex items-center gap-2 text-xs text-stone-600 mt-3 pt-3 border-t border-stone-100">
                          <Users className="w-3.5 h-3.5 text-[#C99A3A]" />
                          <span>{venue.capacityMin} - {venue.capacityMax} Guests</span>
                        </div>

                        {/* Starting Price & Actions */}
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
                              View Details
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
                  );
                })}
              </div>
            ) : (
              /* List View */
              <div className="space-y-4">
                {filteredVenues.map((venue) => {
                  const saved = wishlist.includes(venue.id);
                  return (
                    <div
                      key={venue.id}
                      className="bg-white rounded-2xl shadow-sm border border-[#E8E2DA] overflow-hidden flex flex-col sm:flex-row hover:shadow-lg transition-all group"
                    >
                      <div className="relative sm:w-64 h-48 sm:h-auto overflow-hidden shrink-0">
                        <img
                          src={venue.images[0]}
                          alt={venue.name}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        />
                        <button
                          onClick={() => toggleWishlist(venue.id)}
                          className={`absolute top-3 right-3 p-1.5 rounded-full backdrop-blur-md ${
                            saved ? 'bg-red-500 text-white' : 'bg-white/80 text-stone-700 hover:text-red-500'
                          }`}
                        >
                          <Heart className={`w-4 h-4 ${saved ? 'fill-current' : ''}`} />
                        </button>
                      </div>

                      <div className="p-5 flex flex-col justify-between grow">
                        <div>
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <span className="text-[10px] uppercase font-bold text-[#C99A3A] tracking-wider">
                                {venue.venueType}
                              </span>
                              <h3 className="font-serif text-xl font-bold text-stone-900 group-hover:text-[#7A1020] transition-colors">
                                {venue.name}
                              </h3>
                            </div>
                            <div className="flex items-center gap-1 text-xs font-bold text-stone-800">
                              <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
                              <span>{venue.rating}</span>
                              <span className="text-stone-400 font-normal">({venue.reviewCount})</span>
                            </div>
                          </div>
                          <p className="text-xs text-stone-600 mt-2 line-clamp-2">{venue.description}</p>
                          <div className="flex flex-wrap gap-2 mt-3 text-xs text-stone-500">
                            <span className="flex items-center gap-1">
                              <Users className="w-3.5 h-3.5 text-[#C99A3A]" /> {venue.capacityMin} - {venue.capacityMax} Guests
                            </span>
                            <span>·</span>
                            <span>{venue.amenities.slice(0, 4).join(', ')}</span>
                          </div>
                        </div>

                        <div className="mt-4 pt-3 border-t border-stone-100 flex items-center justify-between">
                          <div>
                            <span className="text-[10px] text-stone-400 block uppercase">Starting Price</span>
                            <span className="text-base font-bold text-[#7A1020]">
                              ₹{venue.startingPrice.toLocaleString('en-IN')} <span className="text-xs font-normal text-stone-500">/day</span>
                            </span>
                          </div>
                          <div className="flex items-center gap-2">
                            <button
                              onClick={() => onNavigate('venue-details', venue.slug)}
                              className="px-3 py-2 text-xs font-semibold text-stone-700 hover:text-[#7A1020] transition-colors"
                            >
                              View Details
                            </button>
                            <button
                              onClick={() => handleBookVenue(venue.id)}
                              className="bg-[#7A1020] hover:bg-[#5A0815] text-white px-4 py-2 rounded-lg text-xs font-bold transition-all shadow-xs"
                            >
                              Book Now
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

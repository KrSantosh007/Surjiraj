import React, { useState } from 'react';
import { CATERING_PACKAGES, INDIVIDUAL_MENU_ITEMS } from '../data/catering';
import { useBooking } from '../context/BookingContext';
import { useContent } from '../context/ContentContext';
import { SafeImage } from '../components/common/SafeImage';
import {
  Utensils,
  CheckCircle2,
  ArrowRight,
  BadgeCheck,
  MapPin,
  Phone,
  Star,
  Users,
} from 'lucide-react';

interface CateringPageProps {
  onNavigate: (tab: string, param?: string) => void;
}

export const CateringPage: React.FC<CateringPageProps> = ({ onNavigate }) => {
  const { updateDraft } = useBooking();
  const { cateringVendors } = useContent();
  const [selectedCategory, setSelectedCategory] = useState<string>('All Menus');
  const [guestCount, setGuestCount] = useState<number>(150);
  const [selectedItems, setSelectedItems] = useState<{ [id: string]: number }>({
    m1: 150,
    m3: 150,
    m7: 150,
  });

  const categories = [
    'All Menus',
    'Vegetarian',
    'Non-Vegetarian',
    'Starters',
    'Main Course',
    'Desserts',
  ];

  const handleAddItem = (id: string) => {
    setSelectedItems((prev) => ({
      ...prev,
      [id]: prev[id] ? prev[id] : guestCount,
    }));
  };

  const handleRemoveItem = (id: string) => {
    const updated = { ...selectedItems };
    delete updated[id];
    setSelectedItems(updated);
  };

  const handleProceedToBookingWithCatering = (pkgId: string) => {
    updateDraft({
      cateringPackageId: pkgId,
      guestCount,
    });
    onNavigate('booking-wizard');
  };

  const filteredItems = INDIVIDUAL_MENU_ITEMS.filter((item) => {
    if (selectedCategory === 'All Menus') return true;
    if (selectedCategory === 'Vegetarian') return item.isVeg;
    if (selectedCategory === 'Non-Vegetarian') return !item.isVeg;
    return item.category === selectedCategory;
  });

  // Calculate estimated cost for individual menu selection
  const estimatedDishCost = Object.entries(selectedItems).reduce((acc, [id, count]) => {
    const item = INDIVIDUAL_MENU_ITEMS.find((m) => m.id === id);
    return acc + (item ? item.pricePerPerson * count : 0);
  }, 0);

  return (
    <div className="pb-20 bg-[#FCFAF7]">
      {/* Hero Banner matching Screen 06 / Page 14 */}
      <div className="bg-[#3B0B12] text-white py-14 px-4 sm:px-6 lg:px-8 border-b border-[#C99A3A]/40 relative overflow-hidden">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center justify-between gap-6 relative z-10">
          <div>
            <span className="text-[11px] uppercase tracking-widest text-[#C99A3A] font-bold">
              Premium Catering Services
            </span>
            <h1 className="font-serif text-3xl sm:text-5xl font-extrabold text-amber-100 mt-1">
              Exquisite Flavors <br />for Every Celebration
            </h1>
            <p className="text-xs sm:text-sm text-stone-300 mt-2 max-w-xl leading-relaxed">
              From traditional Indian royal delicacies to global continental cuisines, our expert chefs craft unforgettable dining experiences for your special occasions.
            </p>

            <div className="flex flex-wrap items-center gap-4 text-xs text-amber-200 mt-5">
              <span className="flex items-center gap-1.5"><CheckCircle2 className="w-4 h-4 text-[#C99A3A]" /> Customizable Menus</span>
              <span className="flex items-center gap-1.5"><CheckCircle2 className="w-4 h-4 text-[#C99A3A]" /> Hygienic Preparation</span>
              <span className="flex items-center gap-1.5"><CheckCircle2 className="w-4 h-4 text-[#C99A3A]" /> Premium Ingredients</span>
              <span className="flex items-center gap-1.5"><CheckCircle2 className="w-4 h-4 text-[#C99A3A]" /> Master Indian Chefs</span>
            </div>
          </div>

          <div className="hidden lg:block text-right">
            <span className="font-cursive text-3xl text-amber-300 block -rotate-3">
              Great Food Brings People Together ♥
            </span>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10">
        {/* Full Packages Grid */}
        <div className="mb-14">
          <div className="text-center max-w-2xl mx-auto mb-8">
            <span className="text-xs font-bold uppercase tracking-wider text-[#C99A3A]">
              Chef Curated Spreads
            </span>
            <h2 className="font-serif text-2xl sm:text-3xl font-extrabold text-[#7A1020] mt-1">
              Catering Packages
            </h2>
            <p className="text-xs sm:text-sm text-stone-600 mt-1">
              Comprehensive banquet spreads inclusive of welcome mocktails, live counters, main gravies, and desserts
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {CATERING_PACKAGES.map((pkg) => (
              <div
                key={pkg.id}
                className={`bg-white rounded-2xl border p-6 flex flex-col justify-between shadow-xs hover:shadow-xl transition-all duration-300 ${
                  pkg.isPopular ? 'border-[#7A1020] ring-2 ring-[#7A1020]/20' : 'border-stone-200'
                }`}
              >
                <div>
                  {pkg.isPopular && (
                    <span className="bg-[#7A1020] text-amber-200 text-[10px] font-bold px-2.5 py-0.5 rounded-full uppercase tracking-wider inline-block mb-2">
                      Most Popular
                    </span>
                  )}
                  <h3 className="font-serif text-lg font-bold text-stone-900">{pkg.name}</h3>
                  <p className="text-xs text-stone-500 mt-0.5">{pkg.tagline}</p>
                  <div className="mt-4 font-serif text-2xl font-black text-[#7A1020]">
                    ₹{pkg.pricePerGuest.toLocaleString('en-IN')}{' '}
                    <span className="text-xs font-normal text-stone-500">/ per guest</span>
                  </div>

                  <ul className="mt-5 space-y-2 text-xs text-stone-600">
                    {pkg.features.map((f, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <span className="text-[#C99A3A] font-bold">✓</span>
                        <span>{f}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-6 pt-4 border-t border-stone-100">
                  <button
                    onClick={() => handleProceedToBookingWithCatering(pkg.id)}
                    className="w-full bg-[#7A1020] hover:bg-[#5A0815] text-white py-2.5 rounded-xl text-xs font-bold transition-colors flex items-center justify-center gap-1.5"
                  >
                    Select Package <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Interactive Custom Menu Builder & Dish Showcase */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 pt-6 border-t border-stone-200">
          <div className="lg:col-span-8 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="font-serif text-xl sm:text-2xl font-bold text-stone-900">
                  Our Menu Specialties
                </h2>
                <p className="text-xs text-stone-500">
                  A delightful range of authentic regional dishes to make your event truly special.
                </p>
              </div>

              {/* Category Pills */}
              <div className="flex flex-wrap gap-1.5">
                {categories.map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setSelectedCategory(cat)}
                    className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors ${
                      selectedCategory === cat
                        ? 'bg-[#7A1020] text-white'
                        : 'bg-white border border-stone-200 text-stone-600 hover:bg-stone-50'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            {/* Dish Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {filteredItems.map((dish) => {
                const isSelected = !!selectedItems[dish.id];
                return (
                  <div
                    key={dish.id}
                    className="bg-white rounded-2xl border border-stone-200 p-3.5 shadow-2xs flex items-center gap-3.5 hover:shadow-md transition-shadow"
                  >
                    <img
                      src={dish.image}
                      alt={dish.name}
                      className="w-20 h-20 rounded-xl object-cover shrink-0"
                    />
                    <div className="grow">
                      <div className="flex items-center gap-1.5">
                        <span
                          className={`w-2 h-2 rounded-full ${
                            dish.isVeg ? 'bg-emerald-600' : 'bg-red-600'
                          }`}
                        />
                        <h4 className="font-bold text-xs text-stone-900">{dish.name}</h4>
                      </div>
                      <p className="text-[11px] text-stone-500 line-clamp-1 mt-0.5">
                        {dish.description}
                      </p>
                      <p className="text-xs font-bold text-[#7A1020] mt-1">
                        ₹{dish.pricePerPerson} <span className="text-[10px] text-stone-400 font-normal">/person</span>
                      </p>
                    </div>
                    <button
                      onClick={() => (isSelected ? handleRemoveItem(dish.id) : handleAddItem(dish.id))}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold shrink-0 transition-colors ${
                        isSelected
                          ? 'bg-emerald-600 text-white'
                          : 'bg-stone-100 text-stone-700 hover:bg-stone-200'
                      }`}
                    >
                      {isSelected ? 'Added ✓' : '+ Add'}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right Live Catering Selection Box */}
          <div className="lg:col-span-4">
            <div className="bg-[#FFFDF8] rounded-2xl border border-[#E8E2DA] p-6 shadow-xs sticky top-24 space-y-5">
              <div className="border-b border-stone-200 pb-3">
                <h3 className="font-serif text-base font-bold text-stone-900 flex items-center gap-2">
                  <Utensils className="w-4 h-4 text-[#7A1020]" /> Your Catering Selection
                </h3>
                <p className="text-xs text-stone-500 mt-0.5">
                  {Object.keys(selectedItems).length} Special Dishes Selected
                </p>
              </div>

              {/* Guest Counter */}
              <div>
                <label className="block text-xs font-bold text-stone-700 mb-1">
                  Expected Guests: {guestCount}
                </label>
                <input
                  type="range"
                  min="50"
                  max="1000"
                  step="25"
                  value={guestCount}
                  onChange={(e) => setGuestCount(Number(e.target.value))}
                  className="w-full accent-[#7A1020] cursor-pointer"
                />
              </div>

              {/* Selected Items List */}
              <div className="space-y-2 text-xs divide-y divide-stone-100 max-h-48 overflow-y-auto">
                {Object.keys(selectedItems).length === 0 ? (
                  <p className="text-stone-400 text-center py-4">No dishes added yet</p>
                ) : (
                  Object.entries(selectedItems).map(([id, count]) => {
                    const dish = INDIVIDUAL_MENU_ITEMS.find((d) => d.id === id);
                    if (!dish) return null;
                    return (
                      <div key={id} className="pt-2 flex items-center justify-between text-stone-700">
                        <div>
                          <p className="font-semibold">{dish.name}</p>
                          <p className="text-[10px] text-stone-400">₹{dish.pricePerPerson} / person</p>
                        </div>
                        <button
                          onClick={() => handleRemoveItem(id)}
                          className="text-red-500 hover:text-red-700 font-bold text-xs"
                        >
                          ✕
                        </button>
                      </div>
                    );
                  })
                )}
              </div>

              {/* Estimated Total */}
              <div className="border-t border-stone-200 pt-3 flex justify-between items-center text-sm font-bold text-stone-900">
                <span>Estimated Cost:</span>
                <span className="font-mono text-[#7A1020] text-base">
                  ₹{estimatedDishCost.toLocaleString('en-IN')}
                </span>
              </div>

              <button
                onClick={() => {
                  updateDraft({ guestCount });
                  onNavigate('booking-wizard');
                }}
                className="w-full bg-[#7A1020] hover:bg-[#5A0815] text-white py-3 rounded-xl text-xs font-bold shadow-md transition-all flex items-center justify-center gap-2"
              >
                Proceed to Booking <ArrowRight className="w-4 h-4" />
              </button>

              {/* Trust Box */}
              <div className="bg-stone-50 p-3 rounded-xl border border-stone-200 text-[11px] text-stone-500 space-y-1">
                <p className="font-bold text-stone-800">Tasting Session Available</p>
                <p>Book a dedicated menu tasting session before your big event day.</p>
              </div>
            </div>
          </div>
        </div>

        {/* Active Catering Vendor Partners managed from Admin Dashboard */}
        {cateringVendors.length > 0 && (
          <div className="mt-16 pt-12 border-t border-stone-200">
            <div className="text-center max-w-2xl mx-auto mb-8">
              <span className="text-xs font-bold uppercase tracking-wider text-[#C99A3A]">
                Trusted Culinary Partners
              </span>
              <h2 className="font-serif text-2xl sm:text-3xl font-extrabold text-[#7A1020] mt-1">
                Empaneled Catering Vendors
              </h2>
              <p className="text-xs sm:text-sm text-stone-600 mt-1">
                Verified and approved catering partners offering specialized regional cuisines and
                live counters for your events.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {cateringVendors.map((vendor) => (
                <div
                  key={vendor.id}
                  className="bg-white border border-stone-200 rounded-2xl overflow-hidden shadow-xs hover:shadow-lg transition-shadow flex flex-col justify-between"
                >
                  <div>
                    <div className="h-44 relative bg-stone-100">
                      <SafeImage
                        src={vendor.image}
                        alt={vendor.businessName}
                        fallbackLabel={vendor.businessName}
                        className="w-full h-full object-cover"
                      />
                      <span className="absolute top-3 left-3 bg-white/95 text-stone-800 text-[10px] font-bold px-2.5 py-1 rounded-full shadow-xs">
                        {vendor.dietaryType}
                      </span>
                      <span className="absolute top-3 right-3 bg-[#3B0B12]/90 text-amber-200 text-[11px] font-bold px-2 py-0.5 rounded-full inline-flex items-center gap-1">
                        <Star className="w-3 h-3 fill-amber-300 text-amber-300" />
                        {vendor.rating.toFixed(1)}
                      </span>
                    </div>

                    <div className="p-5 space-y-2.5">
                      <div>
                        <h3 className="font-serif text-lg font-bold text-stone-900 flex items-center gap-1.5">
                          <span className="truncate">{vendor.businessName}</span>
                          {vendor.isVerified && (
                            <BadgeCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                          )}
                        </h3>
                        <p className="text-xs text-stone-500">
                          {vendor.city ? `${vendor.city} · ` : ''}
                          {vendor.experienceYears} years experience
                        </p>
                      </div>

                      <div className="text-sm font-bold text-[#7A1020] tabular-nums">
                        ₹{vendor.pricePerPlateMin.toLocaleString('en-IN')} – ₹
                        {vendor.pricePerPlateMax.toLocaleString('en-IN')}{' '}
                        <span className="text-xs font-normal text-stone-500">/ plate</span>
                      </div>

                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-stone-600">
                        <span className="inline-flex items-center gap-1 tabular-nums">
                          <Users className="w-3.5 h-3.5 text-[#C99A3A]" />
                          {vendor.minGuests}–{vendor.maxGuests} guests
                        </span>
                        {vendor.city && (
                          <span className="inline-flex items-center gap-1">
                            <MapPin className="w-3.5 h-3.5 text-[#C99A3A]" />
                            {vendor.city}
                          </span>
                        )}
                      </div>

                      {vendor.specialties.length > 0 && (
                        <div className="flex flex-wrap gap-1.5 pt-1">
                          {vendor.specialties.slice(0, 4).map((sp) => (
                            <span
                              key={sp}
                              className="px-2 py-0.5 rounded bg-[#FCFAF7] border border-[#E8E2DA] text-[10px] font-medium text-stone-700"
                            >
                              {sp}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="px-5 py-3.5 border-t border-stone-100 bg-stone-50/70 flex items-center justify-between text-xs">
                    <span className="inline-flex items-center gap-1.5 font-semibold text-stone-700 tabular-nums">
                      <Phone className="w-3.5 h-3.5 text-[#7A1020]" />
                      {vendor.phone}
                    </span>
                    <button
                      type="button"
                      onClick={() => onNavigate('booking-wizard')}
                      className="font-bold text-[#7A1020] hover:underline"
                    >
                      Book Event →
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

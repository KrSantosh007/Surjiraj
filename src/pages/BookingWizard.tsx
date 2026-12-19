import React, { useState } from 'react';
import { useBooking } from '../context/BookingContext';
import { useContent } from '../context/ContentContext';
import { CATERING_PACKAGES } from '../data/catering';
import { Booking, PaymentMethod } from '../types';
import { InvoiceModal } from '../components/common/InvoiceModal';
import {
  Check,
  Calendar,
  Users,
  Clock,
  ShieldCheck,
  CheckCircle2,
  Download,
  Share2,
  Printer,
  ChevronRight,
  ChevronLeft,
  QrCode,
  CreditCard,
  Building,
  Wallet,
  ArrowRight,
  Heart,
  Phone,
  HelpCircle,
} from 'lucide-react';

interface BookingWizardProps {
  onNavigate: (tab: string, param?: string) => void;
  initialStep?: number;
}

export const BookingWizard: React.FC<BookingWizardProps> = ({ onNavigate, initialStep = 1 }) => {
  const {
    currentDraft,
    updateDraft,
    calculatePricing,
    checkAvailability,
    createBooking,
    user,
  } = useBooking();
  const { venues: VENUES, services: EVENT_SERVICES } = useContent();

  const [step, setStep] = useState<number>(initialStep);
  const [confirmedBooking, setConfirmedBooking] = useState<Booking | null>(null);
  const [showInvoiceModal, setShowInvoiceModal] = useState(false);

  // Form states for Step 2
  const [eventType, setEventType] = useState(currentDraft.eventType || 'Wedding');
  const [eventName, setEventName] = useState(currentDraft.eventName || 'Rahul & Priya Wedding');
  const [eventDate, setEventDate] = useState(currentDraft.eventDate || '2026-12-25');
  const [startTime, setStartTime] = useState(currentDraft.startTime || '09:00 AM');
  const [endTime, setEndTime] = useState(currentDraft.endTime || '11:00 PM');
  const [guestCount, setGuestCount] = useState(currentDraft.guestCount || 250);
  const [seatingArrangement, setSeatingArrangement] = useState(currentDraft.seatingArrangement || 'Theatre Style');
  const [occasionType, setOccasionType] = useState(currentDraft.occasionType || 'Traditional');
  const [specialRequests, setSpecialRequests] = useState(currentDraft.specialRequests || '');

  // Step 3 states
  const [selectedCateringId, setSelectedCateringId] = useState(currentDraft.cateringPackageId || 'pkg-royal');
  const [selectedServiceIds, setSelectedServiceIds] = useState<string[]>(currentDraft.selectedServiceIds || ['srv-decor', 'srv-dj']);

  // Step 4 states
  const [paymentOption, setPaymentOption] = useState<'advance_30' | 'full'>('advance_30');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('UPI');
  const [upiId, setUpiId] = useState('santosh@oksbi');
  const [cardDetails, setCardDetails] = useState({
    nameOnCard: 'Santosh Singh',
    cardNumber: '4532 8901 2345 6789',
    expiryDate: '12/28',
    cvv: '891',
  });
  const [termsAccepted, setTermsAccepted] = useState(true);
  const [isProcessingPayment, setIsProcessingPayment] = useState(false);

  const selectedVenue = VENUES.find((v) => v.id === currentDraft.venueId) || VENUES[0];

  const pricing = calculatePricing({
    ...currentDraft,
    guestCount,
    cateringPackageId: selectedCateringId,
    selectedServiceIds,
    paymentOption,
  });

  const handleVenueSelect = (venueId: string) => {
    updateDraft({ venueId });
    setStep(2);
  };

  const handleServiceToggle = (srvId: string) => {
    if (selectedServiceIds.includes(srvId)) {
      setSelectedServiceIds(selectedServiceIds.filter((id) => id !== srvId));
    } else {
      setSelectedServiceIds([...selectedServiceIds, srvId]);
    }
  };

  const handleProceedToStep3 = (e: React.FormEvent) => {
    e.preventDefault();
    updateDraft({
      eventType,
      eventName,
      eventDate,
      startTime,
      endTime,
      guestCount,
      seatingArrangement,
      occasionType,
      specialRequests,
    });
    setStep(3);
  };

  const handleProceedToStep4 = () => {
    updateDraft({
      cateringPackageId: selectedCateringId,
      selectedServiceIds,
    });
    setStep(4);
  };

  const handleFinalPaymentAndConfirm = () => {
    if (!termsAccepted) {
      alert('Please agree to the Terms & Conditions and Cancellation Policy to proceed.');
      return;
    }

    setIsProcessingPayment(true);

    setTimeout(() => {
      updateDraft({
        paymentOption,
        paymentMethod,
        cateringPackageId: selectedCateringId,
        selectedServiceIds,
        guestCount,
      });

      const newBooking = createBooking({
        method: paymentMethod,
        ref: paymentMethod === 'UPI' ? 'UPI789456123' : `TXN${Date.now().toString().slice(-8)}`,
      });

      setConfirmedBooking(newBooking);
      setIsProcessingPayment(false);
      setStep(5);
    }, 1200);
  };

  const handleDownloadCalendar = () => {
    const booking = confirmedBooking || {
      eventName: 'SurziRaj Wedding Celebration',
      eventDate: '2026-12-25',
      venueName: selectedVenue.name,
      address: selectedVenue.address,
    };
    const icsContent = `BEGIN:VCALENDAR\nVERSION:2.0\nBEGIN:VEVENT\nSUMMARY:${booking.eventName}\nDESCRIPTION:Event celebration at ${booking.venueName}\nLOCATION:${booking.venueName}, ${selectedVenue.address}\nDTSTART:${booking.eventDate.replace(/-/g, '')}T090000Z\nDTEND:${booking.eventDate.replace(/-/g, '')}T230000Z\nSTATUS:CONFIRMED\nEND:VEVENT\nEND:VCALENDAR`;
    const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `Event-${booking.eventDate}.ics`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="pb-24 bg-[#FCFAF7] min-h-screen">
      {/* Top Banner with Stepper */}
      <div className="bg-[#3B0B12] text-white pt-10 pb-8 px-4 sm:px-6 lg:px-8 border-b border-[#C99A3A]/40 relative overflow-hidden">
        <div className="max-w-6xl mx-auto text-center relative z-10">
          <h1 className="font-serif text-2xl sm:text-4xl font-extrabold text-amber-100">
            {step === 5 ? 'Booking Confirmed!' : 'Book a New Event'}
          </h1>
          <p className="text-xs sm:text-sm text-stone-300 mt-1 max-w-xl mx-auto">
            {step === 5
              ? 'Thank you for choosing SurziRaj Marriage & Lounge. Your celebration is in safe hands!'
              : "Let's make your special day unforgettable. Choose your venue, customize your event and we'll take care of the rest."}
          </p>

          {/* Stepper (1 to 5) */}
          <div className="mt-8 max-w-3xl mx-auto">
            <div className="flex items-center justify-between relative">
              {/* Connecting line */}
              <div className="absolute top-1/2 left-4 right-4 -translate-y-1/2 h-0.5 bg-stone-700 z-0" />
              <div
                className="absolute top-1/2 left-4 -translate-y-1/2 h-0.5 bg-[#C99A3A] transition-all duration-500 z-0"
                style={{ width: `${((step - 1) / 4) * 100}%` }}
              />

              {[
                { num: 1, label: 'Select Venue' },
                { num: 2, label: 'Event Details' },
                { num: 3, label: 'Catering & Services' },
                { num: 4, label: 'Review & Payment' },
                { num: 5, label: 'Confirmation' },
              ].map((s) => {
                const isCompleted = step > s.num;
                const isCurrent = step === s.num;

                return (
                  <div key={s.num} className="relative z-10 flex flex-col items-center">
                    <button
                      onClick={() => s.num < step && setStep(s.num)}
                      disabled={s.num > step}
                      className={`w-9 h-9 sm:w-10 sm:h-10 rounded-full flex items-center justify-center text-xs font-bold transition-all ${
                        isCompleted
                          ? 'bg-emerald-600 text-white'
                          : isCurrent
                          ? 'bg-[#7A1020] text-amber-200 ring-4 ring-[#C99A3A] scale-110 shadow-lg'
                          : 'bg-stone-800 text-stone-400 border border-stone-600'
                      }`}
                    >
                      {isCompleted ? <Check className="w-4 h-4" /> : s.num}
                    </button>
                    <span
                      className={`text-[10px] sm:text-xs font-medium mt-2 whitespace-nowrap ${
                        isCurrent
                          ? 'text-amber-300 font-bold'
                          : isCompleted
                          ? 'text-stone-300'
                          : 'text-stone-500'
                      }`}
                    >
                      {s.label}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* STEP 1: Select Venue */}
      {step === 1 && (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-8 space-y-6">
              <div className="bg-white p-5 rounded-2xl border border-stone-200 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h2 className="font-serif text-xl font-bold text-stone-900">
                    Select Your Venue
                  </h2>
                  <p className="text-xs text-stone-500">
                    Choose the perfect space for your celebration. Explore our indoor halls and scenic outdoor lawns.
                  </p>
                </div>
                <div className="text-xs font-semibold text-[#7A1020] bg-[#FFF2F2] px-3 py-1.5 rounded-lg border border-red-200 shrink-0">
                  {VENUES.length} Verified Venues
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                {VENUES.map((v) => {
                  const isSelected = v.id === currentDraft.venueId;
                  return (
                    <div
                      key={v.id}
                      className={`bg-white rounded-2xl border transition-all duration-300 overflow-hidden shadow-xs hover:shadow-lg flex flex-col ${
                        isSelected
                          ? 'border-[#7A1020] ring-2 ring-[#7A1020]'
                          : 'border-stone-200'
                      }`}
                    >
                      <div className="relative h-44 overflow-hidden">
                        <img
                          src={v.images[0]}
                          alt={v.name}
                          className="w-full h-full object-cover"
                        />
                        <div className="absolute top-3 left-3 bg-[#3B0B12]/80 text-amber-200 text-[10px] font-bold px-2 py-0.5 rounded-md uppercase">
                          {v.venueType}
                        </div>
                        {v.featured && (
                          <div className="absolute top-3 right-3 bg-[#C99A3A] text-[#3B0B12] text-[10px] font-bold px-2 py-0.5 rounded-md">
                            Most Popular ★
                          </div>
                        )}
                      </div>

                      <div className="p-4 sm:p-5 flex flex-col grow">
                        <h3 className="font-serif text-base font-bold text-stone-900">
                          {v.name}
                        </h3>
                        <p className="text-xs text-stone-500 line-clamp-1 mt-0.5">{v.tagline}</p>

                        <div className="flex items-center gap-3 text-xs text-stone-600 mt-2.5 pt-2.5 border-t border-stone-100">
                          <span className="flex items-center gap-1">
                            <Users className="w-3.5 h-3.5 text-[#C99A3A]" /> {v.capacityMin} - {v.capacityMax} Guests
                          </span>
                        </div>

                        <div className="mt-4 pt-3 border-t border-stone-100 flex items-center justify-between">
                          <div>
                            <span className="text-[10px] text-stone-400 block uppercase">Starting Price</span>
                            <span className="text-sm font-bold text-[#7A1020]">
                              ₹{v.startingPrice.toLocaleString('en-IN')}{' '}
                              <span className="text-xs text-stone-500 font-normal">/day</span>
                            </span>
                          </div>
                          <div className="flex items-center gap-2">
                            <button
                              onClick={() => onNavigate('venue-details', v.slug)}
                              className="text-xs text-stone-600 hover:text-stone-900"
                            >
                              Details
                            </button>
                            <button
                              onClick={() => handleVenueSelect(v.id)}
                              className={`px-4 py-2 rounded-lg text-xs font-bold transition-all shadow-xs ${
                                isSelected
                                  ? 'bg-emerald-600 text-white'
                                  : 'bg-[#7A1020] hover:bg-[#5A0815] text-white'
                              }`}
                            >
                              {isSelected ? 'Selected ✓' : 'Select Venue'}
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Right Booking Journey Box */}
            <div className="lg:col-span-4 space-y-6">
              <div className="bg-[#FFFDF8] rounded-2xl border border-[#E8E2DA] p-6 shadow-xs space-y-5">
                <div className="border-b border-stone-200 pb-3">
                  <h3 className="font-serif text-base font-bold text-stone-900">
                    Your Booking Journey
                  </h3>
                  <p className="text-xs text-stone-500 mt-0.5">
                    Just a few quick steps to create your unforgettable celebration.
                  </p>
                </div>

                <div className="bg-stone-50 p-4 rounded-xl border border-stone-200 text-center">
                  <p className="font-cursive text-xl text-amber-800">
                    &ldquo;Every celebration tells a story&rdquo;
                  </p>
                  <p className="text-[10px] text-stone-400 uppercase font-semibold mt-1">
                    SurziRaj Hospitality
                  </p>
                </div>

                {/* Preferred Date & Time preview */}
                <div className="space-y-2 text-xs">
                  <span className="font-bold text-stone-800 flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5 text-[#7A1020]" /> Preferred Date
                  </span>
                  <input
                    type="date"
                    value={eventDate}
                    onChange={(e) => {
                      setEventDate(e.target.value);
                      updateDraft({ eventDate: e.target.value });
                    }}
                    min="2026-01-01"
                    className="w-full bg-white border border-stone-300 rounded-lg p-2 font-medium"
                  />
                </div>

                <div className="border-t border-stone-200 pt-4 text-xs space-y-2">
                  <p className="font-bold text-stone-900">Need Guidance?</p>
                  <p className="text-stone-500">
                    Our wedding managers will help you select the ideal hall based on your guest count.
                  </p>
                  <a
                    href="tel:+919876543210"
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-[#7A1020] hover:underline"
                  >
                    <Phone className="w-3.5 h-3.5" /> +91 98765 43210
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* STEP 2: Event Details */}
      {step === 2 && (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* Form */}
            <div className="lg:col-span-8">
              <div className="bg-white rounded-2xl border border-stone-200 p-6 sm:p-8 shadow-xs">
                <div className="border-b border-stone-100 pb-4 mb-6">
                  <h2 className="font-serif text-xl sm:text-2xl font-bold text-stone-900">
                    Event Details
                  </h2>
                  <p className="text-xs text-stone-500 mt-1">
                    Tell us more about your event so we can customize the best experience for you.
                  </p>
                </div>

                <form onSubmit={handleProceedToStep3} className="space-y-6">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                    <div>
                      <label className="block font-bold uppercase tracking-wider text-stone-600 mb-1.5">
                        Event Type *
                      </label>
                      <select
                        value={eventType}
                        onChange={(e) => setEventType(e.target.value)}
                        className="w-full bg-stone-50 border border-stone-300 rounded-lg p-2.5 font-medium"
                        required
                      >
                        <option value="Wedding">Wedding</option>
                        <option value="Reception">Reception</option>
                        <option value="Engagement">Engagement</option>
                        <option value="Birthday Party">Birthday Party</option>
                        <option value="Corporate Event">Corporate Event</option>
                        <option value="Anniversary">Anniversary</option>
                      </select>
                    </div>

                    <div>
                      <label className="block font-bold uppercase tracking-wider text-stone-600 mb-1.5">
                        Event Name / Couple Name *
                      </label>
                      <input
                        type="text"
                        value={eventName}
                        onChange={(e) => setEventName(e.target.value)}
                        placeholder="e.g. Rahul & Priya Wedding"
                        className="w-full bg-stone-50 border border-stone-300 rounded-lg p-2.5 font-medium"
                        required
                      />
                    </div>

                    <div>
                      <label className="block font-bold uppercase tracking-wider text-stone-600 mb-1.5">
                        Event Date *
                      </label>
                      <input
                        type="date"
                        value={eventDate}
                        onChange={(e) => setEventDate(e.target.value)}
                        min="2026-01-01"
                        className="w-full bg-stone-50 border border-stone-300 rounded-lg p-2.5 font-medium"
                        required
                      />
                    </div>

                    <div>
                      <label className="block font-bold uppercase tracking-wider text-stone-600 mb-1.5">
                        Expected Guests (Capacity max: {selectedVenue.capacityMax}) *
                      </label>
                      <input
                        type="number"
                        value={guestCount}
                        onChange={(e) => setGuestCount(Number(e.target.value))}
                        min={selectedVenue.capacityMin}
                        max={selectedVenue.capacityMax}
                        className="w-full bg-stone-50 border border-stone-300 rounded-lg p-2.5 font-medium"
                        required
                      />
                    </div>

                    <div>
                      <label className="block font-bold uppercase tracking-wider text-stone-600 mb-1.5">
                        Start Time *
                      </label>
                      <input
                        type="text"
                        value={startTime}
                        onChange={(e) => setStartTime(e.target.value)}
                        placeholder="09:00 AM"
                        className="w-full bg-stone-50 border border-stone-300 rounded-lg p-2.5 font-medium"
                        required
                      />
                    </div>

                    <div>
                      <label className="block font-bold uppercase tracking-wider text-stone-600 mb-1.5">
                        End Time *
                      </label>
                      <input
                        type="text"
                        value={endTime}
                        onChange={(e) => setEndTime(e.target.value)}
                        placeholder="11:00 PM"
                        className="w-full bg-stone-50 border border-stone-300 rounded-lg p-2.5 font-medium"
                        required
                      />
                    </div>

                    <div>
                      <label className="block font-bold uppercase tracking-wider text-stone-600 mb-1.5">
                        Seating Arrangement *
                      </label>
                      <select
                        value={seatingArrangement}
                        onChange={(e) => setSeatingArrangement(e.target.value)}
                        className="w-full bg-stone-50 border border-stone-300 rounded-lg p-2.5 font-medium"
                        required
                      >
                        <option value="Theatre Style">Theatre Style</option>
                        <option value="Cluster / Round Tables">Cluster / Round Tables</option>
                        <option value="U-Shape">U-Shape</option>
                        <option value="Classroom">Classroom</option>
                        <option value="Floating Gala">Floating Gala Reception</option>
                      </select>
                    </div>

                    <div>
                      <label className="block font-bold uppercase tracking-wider text-stone-600 mb-1.5">
                        Occasion Type
                      </label>
                      <select
                        value={occasionType}
                        onChange={(e) => setOccasionType(e.target.value)}
                        className="w-full bg-stone-50 border border-stone-300 rounded-lg p-2.5 font-medium"
                      >
                        <option value="Traditional">Traditional Indian Wedding</option>
                        <option value="Royal Rajputana">Royal Rajputana Grandeur</option>
                        <option value="Contemporary">Contemporary Minimalist</option>
                        <option value="Corporate Formal">Corporate Formal</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block font-bold uppercase tracking-wider text-xs text-stone-600 mb-1.5">
                      Special Requirements &amp; Notes (Optional)
                    </label>
                    <textarea
                      rows={3}
                      value={specialRequests}
                      onChange={(e) => setSpecialRequests(e.target.value)}
                      placeholder="e.g. Stage decoration in pastel shades, special entry lighting, DJ setup, vegetarian buffet counter..."
                      className="w-full bg-stone-50 border border-stone-300 rounded-lg p-3 text-xs font-medium"
                    />
                  </div>

                  {/* Actions */}
                  <div className="flex items-center justify-between pt-4 border-t border-stone-100">
                    <button
                      type="button"
                      onClick={() => setStep(1)}
                      className="px-5 py-2.5 border border-stone-300 rounded-xl text-xs font-bold text-stone-700 hover:bg-stone-50 flex items-center gap-1.5"
                    >
                      <ChevronLeft className="w-4 h-4" /> Back to Venues
                    </button>
                    <button
                      type="submit"
                      className="bg-[#7A1020] hover:bg-[#5A0815] text-white px-7 py-3 rounded-xl text-xs sm:text-sm font-bold shadow-md hover:shadow-lg transition-all flex items-center gap-2"
                    >
                      Continue to Catering &amp; Services <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                </form>
              </div>
            </div>

            {/* Right Summary Sidebar */}
            <div className="lg:col-span-4 space-y-6">
              <div className="bg-[#FFFDF8] rounded-2xl border border-[#E8E2DA] p-6 shadow-xs space-y-5">
                <div className="flex items-center justify-between border-b border-stone-200 pb-3">
                  <h3 className="font-serif text-base font-bold text-stone-900">
                    Your Selected Venue
                  </h3>
                  <button
                    onClick={() => setStep(1)}
                    className="text-xs font-bold text-[#7A1020] hover:underline"
                  >
                    Change
                  </button>
                </div>

                <div className="space-y-3">
                  <img
                    src={selectedVenue.images[0]}
                    alt={selectedVenue.name}
                    className="w-full h-36 rounded-xl object-cover"
                  />
                  <div>
                    <h4 className="font-serif font-bold text-stone-900 text-sm">{selectedVenue.name}</h4>
                    <p className="text-[11px] text-stone-500">{selectedVenue.tagline}</p>
                    <div className="flex flex-wrap gap-2 text-[10px] text-stone-600 mt-2">
                      <span className="bg-stone-100 px-2 py-0.5 rounded-sm">{selectedVenue.venueType}</span>
                      <span className="bg-stone-100 px-2 py-0.5 rounded-sm">Central AC</span>
                      <span className="bg-stone-100 px-2 py-0.5 rounded-sm">Parking</span>
                    </div>
                  </div>

                  <div className="border-t border-stone-200 pt-3 flex justify-between text-xs font-bold text-stone-900">
                    <span>Base Venue Charges:</span>
                    <span className="text-[#7A1020] font-mono">₹{selectedVenue.startingPrice.toLocaleString('en-IN')}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* STEP 3: Catering & Services */}
      {step === 3 && (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* Catering & Services options */}
            <div className="lg:col-span-8 space-y-8">
              {/* Catering Packages */}
              <div className="bg-white rounded-2xl border border-stone-200 p-6 sm:p-8 shadow-xs space-y-6">
                <div>
                  <h2 className="font-serif text-xl sm:text-2xl font-bold text-stone-900">
                    Catering Packages
                  </h2>
                  <p className="text-xs text-stone-500 mt-1">
                    Choose a catering package that suits your taste, traditions, and budget.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  {CATERING_PACKAGES.map((pkg) => {
                    const isSelected = selectedCateringId === pkg.id;
                    return (
                      <div
                        key={pkg.id}
                        onClick={() => setSelectedCateringId(pkg.id)}
                        className={`p-5 rounded-2xl border-2 cursor-pointer transition-all flex flex-col justify-between ${
                          isSelected
                            ? 'border-[#7A1020] bg-[#FFF2F2]/40 shadow-md ring-2 ring-[#7A1020]'
                            : 'border-stone-200 hover:border-stone-400 bg-white'
                        }`}
                      >
                        <div>
                          <div className="flex items-start justify-between">
                            <div>
                              <h3 className="font-serif font-bold text-stone-900 text-base">{pkg.name}</h3>
                              <p className="text-[11px] text-stone-500 mt-0.5">{pkg.tagline}</p>
                            </div>
                            {pkg.isPopular && (
                              <span className="bg-[#7A1020] text-amber-200 text-[10px] font-bold px-2 py-0.5 rounded-full">
                                Most Popular
                              </span>
                            )}
                          </div>

                          <div className="mt-3 text-lg font-black text-[#7A1020] font-serif">
                            ₹{pkg.pricePerGuest.toLocaleString('en-IN')}{' '}
                            <span className="text-xs font-normal text-stone-500">/ per guest</span>
                          </div>

                          <ul className="mt-4 space-y-1.5 text-xs text-stone-600">
                            {pkg.features.map((feat, i) => (
                              <li key={i} className="flex items-start gap-1.5">
                                <span className="text-[#C99A3A] font-bold">✓</span>
                                <span className="line-clamp-1">{feat}</span>
                              </li>
                            ))}
                          </ul>
                        </div>

                        <div className="mt-5 pt-3 border-t border-stone-200/60 flex items-center justify-between">
                          <span className="text-xs font-semibold text-stone-500">
                            Est: ₹{(pkg.pricePerGuest * guestCount).toLocaleString('en-IN')}
                          </span>
                          <button
                            type="button"
                            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                              isSelected
                                ? 'bg-[#7A1020] text-white'
                                : 'bg-stone-100 text-stone-700 hover:bg-stone-200'
                            }`}
                          >
                            {isSelected ? 'Selected ✓' : 'Select Package'}
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Additional Event Services */}
              <div className="bg-white rounded-2xl border border-stone-200 p-6 sm:p-8 shadow-xs space-y-6">
                <div>
                  <h2 className="font-serif text-xl sm:text-2xl font-bold text-stone-900">
                    Additional Event Services
                  </h2>
                  <p className="text-xs text-stone-500 mt-1">
                    Enhance your event with our specialized verified wedding partners and equipment.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {EVENT_SERVICES.map((srv) => {
                    const isAdded = selectedServiceIds.includes(srv.id);
                    return (
                      <div
                        key={srv.id}
                        className={`p-3.5 rounded-xl border flex items-center gap-3 transition-all ${
                          isAdded
                            ? 'border-[#7A1020] bg-[#FFF2F2]/30'
                            : 'border-stone-200 bg-stone-50'
                        }`}
                      >
                        <img
                          src={srv.image}
                          alt={srv.name}
                          className="w-16 h-16 rounded-lg object-cover shrink-0"
                        />
                        <div className="grow">
                          <h3 className="font-bold text-xs text-stone-900">{srv.name}</h3>
                          <p className="text-[10px] text-stone-500 line-clamp-1">{srv.description}</p>
                          <span className="text-xs font-bold text-[#7A1020] mt-0.5 block">
                            ₹{srv.price.toLocaleString('en-IN')}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleServiceToggle(srv.id)}
                          className={`px-3 py-1.5 rounded-lg text-xs font-bold shrink-0 transition-colors ${
                            isAdded
                              ? 'bg-emerald-600 text-white'
                              : 'bg-white border border-stone-300 text-stone-700 hover:border-[#7A1020]'
                          }`}
                        >
                          {isAdded ? 'Added ✓' : '+ Add'}
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center justify-between pt-2">
                <button
                  type="button"
                  onClick={() => setStep(2)}
                  className="px-5 py-2.5 border border-stone-300 rounded-xl text-xs font-bold text-stone-700 hover:bg-stone-50 flex items-center gap-1.5"
                >
                  <ChevronLeft className="w-4 h-4" /> Back to Event Details
                </button>
                <button
                  type="button"
                  onClick={handleProceedToStep4}
                  className="bg-[#7A1020] hover:bg-[#5A0815] text-white px-7 py-3 rounded-xl text-xs sm:text-sm font-bold shadow-md hover:shadow-lg transition-all flex items-center gap-2"
                >
                  Continue to Review &amp; Payment <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Right Summary Sidebar */}
            <div className="lg:col-span-4 space-y-6">
              <div className="bg-[#FFFDF8] rounded-2xl border border-[#E8E2DA] p-6 shadow-xs sticky top-24 space-y-5">
                <div className="border-b border-stone-200 pb-3">
                  <h3 className="font-serif text-base font-bold text-stone-900">
                    Your Booking Summary
                  </h3>
                  <p className="text-xs text-stone-500">{selectedVenue.name}</p>
                </div>

                <div className="space-y-3 text-xs">
                  <div className="flex justify-between text-stone-600">
                    <span>Venue Charges (1 Day):</span>
                    <span className="font-mono font-bold text-stone-900">₹{pricing.venueCharges.toLocaleString('en-IN')}</span>
                  </div>

                  <div className="flex justify-between text-stone-600">
                    <div>
                      <span>Catering ({guestCount} Guests):</span>
                      <p className="text-[10px] text-stone-400">
                        {CATERING_PACKAGES.find((p) => p.id === selectedCateringId)?.name}
                      </p>
                    </div>
                    <span className="font-mono font-bold text-stone-900">₹{pricing.cateringCharges.toLocaleString('en-IN')}</span>
                  </div>

                  {selectedServiceIds.length > 0 && (
                    <div className="border-t border-stone-100 pt-2 space-y-1.5">
                      <p className="font-bold text-stone-700">Selected Services ({selectedServiceIds.length}):</p>
                      {selectedServiceIds.map((id) => {
                        const srv = EVENT_SERVICES.find((s) => s.id === id);
                        return (
                          <div key={id} className="flex justify-between text-stone-500 text-[11px]">
                            <span>• {srv?.name}</span>
                            <span className="font-mono">₹{srv?.price.toLocaleString('en-IN')}</span>
                          </div>
                        );
                      })}
                    </div>
                  )}

                  <div className="border-t border-stone-200 pt-3 space-y-1.5">
                    <div className="flex justify-between text-stone-600">
                      <span>Subtotal:</span>
                      <span className="font-mono font-semibold">₹{pricing.subtotal.toLocaleString('en-IN')}</span>
                    </div>
                    <div className="flex justify-between text-stone-600">
                      <span>GST (18%):</span>
                      <span className="font-mono font-semibold">₹{pricing.taxAmount.toLocaleString('en-IN')}</span>
                    </div>
                    <div className="border-t border-stone-200 pt-2 flex justify-between text-base font-bold text-stone-900">
                      <span>Estimated Total:</span>
                      <span className="font-mono text-[#7A1020]">₹{pricing.totalAmount.toLocaleString('en-IN')}</span>
                    </div>
                  </div>
                </div>

                <div className="bg-stone-50 p-3 rounded-xl border border-stone-200 text-center">
                  <p className="font-cursive text-sm text-stone-600">
                    &ldquo;Good Food Brings People Together&rdquo; ♥
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* STEP 4: Review & Payment */}
      {step === 4 && (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-8 space-y-8">
              {/* Event Details & Venue Review Card */}
              <div className="bg-white rounded-2xl border border-stone-200 p-6 sm:p-8 shadow-xs space-y-6">
                <div className="flex items-center justify-between border-b border-stone-100 pb-3">
                  <h2 className="font-serif text-lg sm:text-xl font-bold text-stone-900">
                    1. Booking Review
                  </h2>
                  <button
                    onClick={() => setStep(2)}
                    className="text-xs font-bold text-[#7A1020] hover:underline"
                  >
                    Edit Details
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs text-stone-700">
                  <div className="bg-stone-50 p-4 rounded-xl space-y-1.5 border border-stone-200">
                    <p className="text-[10px] uppercase font-bold text-stone-400">Venue &amp; Schedule</p>
                    <p className="font-bold text-sm text-stone-900">{selectedVenue.name}</p>
                    <p>Date: <span className="font-semibold">{eventDate}</span></p>
                    <p>Timing: <span className="font-semibold">{startTime} - {endTime}</span></p>
                    <p>Expected Guests: <span className="font-semibold">{guestCount} pax</span></p>
                  </div>

                  <div className="bg-stone-50 p-4 rounded-xl space-y-1.5 border border-stone-200">
                    <p className="text-[10px] uppercase font-bold text-stone-400">Catering &amp; Add-ons</p>
                    <p className="font-bold text-sm text-stone-900">
                      {CATERING_PACKAGES.find((p) => p.id === selectedCateringId)?.name}
                    </p>
                    <p>Price: <span className="font-semibold">₹{CATERING_PACKAGES.find((p) => p.id === selectedCateringId)?.pricePerGuest} / person</span></p>
                    <p>Services: <span className="font-semibold">{selectedServiceIds.length} Add-on Services</span></p>
                  </div>
                </div>
              </div>

              {/* Payment Option Choice (Advance 30% vs Full) */}
              <div className="bg-white rounded-2xl border border-stone-200 p-6 sm:p-8 shadow-xs space-y-4">
                <h2 className="font-serif text-lg font-bold text-stone-900">
                  2. Choose Payment Amount
                </h2>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <label
                    className={`p-4 rounded-xl border-2 cursor-pointer transition-all flex flex-col justify-between ${
                      paymentOption === 'advance_30'
                        ? 'border-[#7A1020] bg-[#FFF2F2]/30 ring-1 ring-[#7A1020]'
                        : 'border-stone-200 hover:border-stone-300'
                    }`}
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex items-center gap-2">
                        <input
                          type="radio"
                          name="payment_opt"
                          checked={paymentOption === 'advance_30'}
                          onChange={() => setPaymentOption('advance_30')}
                          className="text-[#7A1020] focus:ring-[#7A1020]"
                        />
                        <span className="font-bold text-xs text-stone-900">Pay Advance (30%)</span>
                      </div>
                      <span className="bg-amber-100 text-amber-900 text-[10px] font-bold px-2 py-0.5 rounded-sm">
                        Recommended
                      </span>
                    </div>
                    <div className="mt-3">
                      <span className="text-xl font-black text-[#7A1020] font-mono">
                        ₹{pricing.advanceAmount.toLocaleString('en-IN')}
                      </span>
                      <p className="text-[11px] text-stone-500 mt-0.5">
                        Remaining ₹{pricing.remainingAmount.toLocaleString('en-IN')} payable before event day.
                      </p>
                    </div>
                  </label>

                  <label
                    className={`p-4 rounded-xl border-2 cursor-pointer transition-all flex flex-col justify-between ${
                      paymentOption === 'full'
                        ? 'border-[#7A1020] bg-[#FFF2F2]/30 ring-1 ring-[#7A1020]'
                        : 'border-stone-200 hover:border-stone-300'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <input
                        type="radio"
                        name="payment_opt"
                        checked={paymentOption === 'full'}
                        onChange={() => setPaymentOption('full')}
                        className="text-[#7A1020] focus:ring-[#7A1020]"
                      />
                      <span className="font-bold text-xs text-stone-900">Pay Full Amount (100%)</span>
                    </div>
                    <div className="mt-3">
                      <span className="text-xl font-black text-[#7A1020] font-mono">
                        ₹{pricing.totalAmount.toLocaleString('en-IN')}
                      </span>
                      <p className="text-[11px] text-stone-500 mt-0.5">
                        Complete payment now with zero pending balance.
                      </p>
                    </div>
                  </label>
                </div>
              </div>

              {/* Payment Methods */}
              <div className="bg-white rounded-2xl border border-stone-200 p-6 sm:p-8 shadow-xs space-y-6">
                <div className="border-b border-stone-100 pb-3">
                  <h2 className="font-serif text-lg font-bold text-stone-900">
                    3. Payment Method
                  </h2>
                  <p className="text-xs text-stone-500">
                    Select your preferred secure payment method to complete the booking.
                  </p>
                </div>

                <div className="flex items-center gap-2 overflow-x-auto pb-2">
                  {[
                    { id: 'UPI', label: 'UPI (Recommended)', icon: QrCode },
                    { id: 'Credit/Debit Card', label: 'Credit / Debit Card', icon: CreditCard },
                    { id: 'Net Banking', label: 'Net Banking', icon: Building },
                    { id: 'Wallets', label: 'Wallets', icon: Wallet },
                  ].map((m) => {
                    const isSelected = paymentMethod === m.id;
                    const Icon = m.icon;
                    return (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => setPaymentMethod(m.id as any)}
                        className={`px-4 py-2.5 rounded-xl text-xs font-bold flex items-center gap-2 transition-all whitespace-nowrap ${
                          isSelected
                            ? 'bg-[#7A1020] text-white shadow-xs'
                            : 'bg-stone-100 text-stone-700 hover:bg-stone-200'
                        }`}
                      >
                        <Icon className="w-4 h-4" />
                        <span>{m.label}</span>
                      </button>
                    );
                  })}
                </div>

                {/* UPI Panel */}
                {paymentMethod === 'UPI' && (
                  <div className="bg-stone-50 p-6 rounded-2xl border border-stone-200 flex flex-col sm:flex-row items-center gap-6">
                    <div className="bg-white p-3 rounded-xl border border-stone-200 shadow-xs text-center shrink-0">
                      {/* Stylized QR representation */}
                      <div className="w-36 h-36 bg-gradient-to-br from-[#3B0B12] to-[#7A1020] p-2 rounded-lg flex items-center justify-center text-white">
                        <div className="bg-white p-2 rounded-md w-full h-full flex flex-col items-center justify-center">
                          <QrCode className="w-24 h-24 text-stone-900" />
                        </div>
                      </div>
                      <span className="text-[10px] text-stone-500 block mt-1.5 font-mono">
                        surziraj@upi
                      </span>
                    </div>

                    <div className="space-y-3 text-xs grow">
                      <p className="font-bold text-stone-800 text-sm">Pay via UPI QR or VPA</p>
                      <p className="text-stone-500">
                        Scan the QR code with any UPI app (Google Pay, PhonePe, Paytm, BHIM) to pay{' '}
                        <span className="font-bold text-[#7A1020]">
                          ₹{(paymentOption === 'advance_30' ? pricing.advanceAmount : pricing.totalAmount).toLocaleString('en-IN')}
                        </span>
                      </p>

                      <div className="pt-2">
                        <label className="block text-[11px] font-bold text-stone-600 mb-1">
                          Or Enter Your UPI ID / VPA:
                        </label>
                        <div className="flex gap-2">
                          <input
                            type="text"
                            value={upiId}
                            onChange={(e) => setUpiId(e.target.value)}
                            placeholder="username@oksbi"
                            className="bg-white border border-stone-300 rounded-lg px-3 py-2 text-xs font-mono grow"
                          />
                          <button
                            type="button"
                            className="bg-stone-200 hover:bg-stone-300 text-stone-800 font-bold px-3 py-2 rounded-lg text-xs"
                          >
                            Verify
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* Card Panel */}
                {paymentMethod === 'Credit/Debit Card' && (
                  <div className="space-y-4 bg-stone-50 p-6 rounded-2xl border border-stone-200 text-xs">
                    <div>
                      <label className="block font-bold text-stone-600 mb-1">Cardholder Name</label>
                      <input
                        type="text"
                        value={cardDetails.nameOnCard}
                        onChange={(e) => setCardDetails({ ...cardDetails, nameOnCard: e.target.value })}
                        className="w-full bg-white border border-stone-300 rounded-lg p-2.5 font-medium"
                      />
                    </div>
                    <div>
                      <label className="block font-bold text-stone-600 mb-1">Card Number</label>
                      <input
                        type="text"
                        value={cardDetails.cardNumber}
                        onChange={(e) => setCardDetails({ ...cardDetails, cardNumber: e.target.value })}
                        className="w-full bg-white border border-stone-300 rounded-lg p-2.5 font-mono"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block font-bold text-stone-600 mb-1">Expiry Date</label>
                        <input
                          type="text"
                          value={cardDetails.expiryDate}
                          onChange={(e) => setCardDetails({ ...cardDetails, expiryDate: e.target.value })}
                          placeholder="MM/YY"
                          className="w-full bg-white border border-stone-300 rounded-lg p-2.5 font-mono"
                        />
                      </div>
                      <div>
                        <label className="block font-bold text-stone-600 mb-1">CVV / Security Code</label>
                        <input
                          type="password"
                          maxLength={4}
                          value={cardDetails.cvv}
                          onChange={(e) => setCardDetails({ ...cardDetails, cvv: e.target.value })}
                          placeholder="•••"
                          className="w-full bg-white border border-stone-300 rounded-lg p-2.5 font-mono"
                        />
                      </div>
                    </div>
                  </div>
                )}

                {/* Net Banking & Wallets */}
                {(paymentMethod === 'Net Banking' || paymentMethod === 'Wallets') && (
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                    {['HDFC Bank', 'ICICI Bank', 'SBI', 'Axis Bank', 'Paytm Wallet', 'Amazon Pay'].map((provider) => (
                      <button
                        key={provider}
                        type="button"
                        className="p-3 bg-stone-50 border border-stone-200 rounded-xl hover:border-[#7A1020] font-medium text-stone-800 text-center"
                      >
                        {provider}
                      </button>
                    ))}
                  </div>
                )}

                {/* Terms agreement */}
                <div className="border-t border-stone-100 pt-4">
                  <label className="flex items-start gap-2.5 text-xs text-stone-600 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={termsAccepted}
                      onChange={(e) => setTermsAccepted(e.target.checked)}
                      className="rounded border-stone-300 text-[#7A1020] focus:ring-[#7A1020] mt-0.5"
                    />
                    <span>
                      I agree to the <span className="text-[#7A1020] font-semibold underline">Terms &amp; Conditions</span> and{' '}
                      <span className="text-[#7A1020] font-semibold underline">Cancellation Policy</span>. Free cancellation up to 7 days before the event date.
                    </span>
                  </label>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => setStep(3)}
                  className="px-5 py-2.5 border border-stone-300 rounded-xl text-xs font-bold text-stone-700 hover:bg-stone-50 flex items-center gap-1.5"
                >
                  <ChevronLeft className="w-4 h-4" /> Back to Catering &amp; Services
                </button>
                <button
                  type="button"
                  onClick={handleFinalPaymentAndConfirm}
                  disabled={isProcessingPayment}
                  className="bg-[#7A1020] hover:bg-[#5A0815] text-white px-8 py-3.5 rounded-xl text-sm font-bold shadow-lg hover:shadow-xl transition-all flex items-center gap-2"
                >
                  {isProcessingPayment ? (
                    <span>Verifying Secure Payment...</span>
                  ) : (
                    <>
                      <span>
                        Pay ₹{(paymentOption === 'advance_30' ? pricing.advanceAmount : pricing.totalAmount).toLocaleString('en-IN')} &amp; Confirm
                      </span>
                      <ArrowRight className="w-4 h-4 text-amber-200" />
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Right Booking Summary Breakdown */}
            <div className="lg:col-span-4 space-y-6">
              <div className="bg-[#FFFDF8] rounded-2xl border border-[#E8E2DA] p-6 shadow-xs sticky top-24 space-y-5">
                <div className="border-b border-stone-200 pb-3">
                  <h3 className="font-serif text-base font-bold text-stone-900">
                    Booking Summary
                  </h3>
                  <p className="text-xs text-stone-500">{selectedVenue.name}</p>
                </div>

                <div className="space-y-3 text-xs">
                  <div className="flex justify-between text-stone-600">
                    <span>Venue Charges (1 Day):</span>
                    <span className="font-mono font-medium">₹{pricing.venueCharges.toLocaleString('en-IN')}</span>
                  </div>

                  <div className="flex justify-between text-stone-600">
                    <span>Catering ({guestCount} guests):</span>
                    <span className="font-mono font-medium">₹{pricing.cateringCharges.toLocaleString('en-IN')}</span>
                  </div>

                  <div className="flex justify-between text-stone-600">
                    <span>Additional Services:</span>
                    <span className="font-mono font-medium">₹{pricing.servicesCharges.toLocaleString('en-IN')}</span>
                  </div>

                  <div className="border-t border-stone-200 pt-2 space-y-1.5">
                    <div className="flex justify-between text-stone-600">
                      <span>Subtotal:</span>
                      <span className="font-mono">₹{pricing.subtotal.toLocaleString('en-IN')}</span>
                    </div>
                    <div className="flex justify-between text-stone-600">
                      <span>GST (18%):</span>
                      <span className="font-mono">₹{pricing.taxAmount.toLocaleString('en-IN')}</span>
                    </div>
                    <div className="border-t border-stone-200 pt-2 flex justify-between text-base font-bold text-stone-900">
                      <span>Total Amount:</span>
                      <span className="font-mono text-[#7A1020]">₹{pricing.totalAmount.toLocaleString('en-IN')}</span>
                    </div>
                  </div>

                  <div className="bg-amber-50 p-3 rounded-xl border border-amber-200 space-y-1 text-xs">
                    <div className="flex justify-between font-bold text-amber-950">
                      <span>Payable Now ({paymentOption === 'advance_30' ? '30% Advance' : '100%'}):</span>
                      <span className="font-mono text-base text-[#7A1020]">
                        ₹{(paymentOption === 'advance_30' ? pricing.advanceAmount : pricing.totalAmount).toLocaleString('en-IN')}
                      </span>
                    </div>
                    {paymentOption === 'advance_30' && (
                      <p className="text-[10px] text-amber-800">
                        Remaining balance of ₹{pricing.remainingAmount.toLocaleString('en-IN')} due before event date.
                      </p>
                    )}
                  </div>
                </div>

                <div className="border-t border-stone-200 pt-4 flex items-center justify-center gap-4 text-xs text-stone-500">
                  <span className="flex items-center gap-1">
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" /> 100% Secure Payment
                  </span>
                  <span>·</span>
                  <span>Easy Cancellation</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* STEP 5: Booking Confirmation & Success */}
      {step === 5 && confirmedBooking && (
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 space-y-8">
          {/* Green Celebration Card */}
          <div className="bg-white rounded-2xl border border-emerald-200 p-8 shadow-xl text-center space-y-4">
            <div className="w-16 h-16 bg-emerald-100 text-emerald-700 rounded-full flex items-center justify-center mx-auto shadow-inner">
              <Check className="w-8 h-8 stroke-[3]" />
            </div>

            <div>
              <h2 className="font-serif text-2xl sm:text-3xl font-extrabold text-stone-900">
                Payment Successful!
              </h2>
              <p className="font-serif italic text-base text-[#7A1020] mt-1">
                Thank you, {user.name}!
              </p>
              <p className="text-xs text-stone-500 max-w-md mx-auto mt-1">
                Your booking has been confirmed and payment has been received. We look forward to making your special day unforgettable.
              </p>
            </div>

            {/* Quick Badges */}
            <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
              <div className="bg-stone-50 border border-stone-200 px-3.5 py-1.5 rounded-lg text-xs">
                <span className="text-stone-400 block text-[10px] uppercase font-bold">Booking ID</span>
                <span className="font-mono font-bold text-stone-900">{confirmedBooking.bookingNumber}</span>
              </div>
              <div className="bg-emerald-50 border border-emerald-200 px-3.5 py-1.5 rounded-lg text-xs">
                <span className="text-emerald-700 block text-[10px] uppercase font-bold">Payment Status</span>
                <span className="font-bold text-emerald-800">{confirmedBooking.paymentStatus}</span>
              </div>
              <div className="bg-stone-50 border border-stone-200 px-3.5 py-1.5 rounded-lg text-xs">
                <span className="text-stone-400 block text-[10px] uppercase font-bold">Booking Date</span>
                <span className="font-medium text-stone-800">{confirmedBooking.bookedOnDate}</span>
              </div>
            </div>

            {/* Action Buttons Row */}
            <div className="flex flex-wrap items-center justify-center gap-3 pt-4">
              <button
                onClick={() => onNavigate('dashboard', 'bookings')}
                className="bg-[#7A1020] hover:bg-[#5A0815] text-white px-5 py-2.5 rounded-xl text-xs font-bold shadow-md hover:shadow-lg transition-all"
              >
                View in My Bookings
              </button>
              <button
                onClick={() => setShowInvoiceModal(true)}
                className="border-2 border-stone-300 hover:border-stone-400 text-stone-800 px-5 py-2.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors"
              >
                <Download className="w-4 h-4 text-[#7A1020]" />
                Download Tax Invoice
              </button>
              <button
                onClick={handleDownloadCalendar}
                className="border-2 border-stone-300 hover:border-stone-400 text-stone-800 px-5 py-2.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors"
              >
                <Calendar className="w-4 h-4 text-[#7A1020]" />
                Add to Calendar (.ics)
              </button>
            </div>
          </div>

          {/* Full Booking Breakdown Summary Cards matching Screen 10 & 15 */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Left Card: Booking & Catering Details */}
            <div className="bg-white rounded-2xl border border-stone-200 p-6 shadow-xs space-y-4">
              <h3 className="font-serif text-base font-bold text-stone-900 border-b border-stone-100 pb-2">
                Booking &amp; Service Details
              </h3>
              <div className="flex items-center gap-3.5">
                <img
                  src={confirmedBooking.venueImage}
                  alt={confirmedBooking.venueName}
                  className="w-20 h-20 rounded-xl object-cover"
                />
                <div>
                  <h4 className="font-serif font-bold text-sm text-stone-900">{confirmedBooking.venueName}</h4>
                  <p className="text-xs text-stone-500">{confirmedBooking.venueType}</p>
                  <p className="text-xs text-stone-600 mt-1 font-semibold">{confirmedBooking.eventName}</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 text-xs pt-2">
                <div>
                  <span className="text-stone-400 block text-[10px] uppercase font-bold">Event Date</span>
                  <span className="font-semibold text-stone-800">{confirmedBooking.eventDate}</span>
                </div>
                <div>
                  <span className="text-stone-400 block text-[10px] uppercase font-bold">Event Timing</span>
                  <span className="font-semibold text-stone-800">{confirmedBooking.startTime} - {confirmedBooking.endTime}</span>
                </div>
                <div>
                  <span className="text-stone-400 block text-[10px] uppercase font-bold">Expected Guests</span>
                  <span className="font-semibold text-stone-800">{confirmedBooking.guestCount} Guests</span>
                </div>
                <div>
                  <span className="text-stone-400 block text-[10px] uppercase font-bold">Arrangement</span>
                  <span className="font-semibold text-stone-800">{confirmedBooking.seatingArrangement}</span>
                </div>
              </div>

              <div className="border-t border-stone-100 pt-3 space-y-1 text-xs">
                <p className="font-bold text-stone-800">Catering: {confirmedBooking.cateringPackageName}</p>
                <p className="text-stone-500">
                  {confirmedBooking.guestCount} Guests @ ₹{confirmedBooking.cateringPricePerGuest}/guest
                </p>
                {confirmedBooking.services.length > 0 && (
                  <div className="pt-2">
                    <p className="font-bold text-stone-800">Additional Services:</p>
                    {confirmedBooking.services.map((s) => (
                      <p key={s.serviceId} className="text-stone-600 text-[11px]">• {s.serviceName}</p>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Right Card: Payment Summary */}
            <div className="bg-white rounded-2xl border border-stone-200 p-6 shadow-xs space-y-4 flex flex-col justify-between">
              <div>
                <h3 className="font-serif text-base font-bold text-stone-900 border-b border-stone-100 pb-2">
                  Payment Summary
                </h3>

                <div className="space-y-2 text-xs text-stone-600 pt-2">
                  <div className="flex justify-between">
                    <span>Venue Charges:</span>
                    <span className="font-mono">₹{confirmedBooking.venueCharges.toLocaleString('en-IN')}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Catering Charges:</span>
                    <span className="font-mono">₹{confirmedBooking.cateringCharges.toLocaleString('en-IN')}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Additional Services:</span>
                    <span className="font-mono">₹{confirmedBooking.servicesCharges.toLocaleString('en-IN')}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>GST (18%):</span>
                    <span className="font-mono">₹{confirmedBooking.taxAmount.toLocaleString('en-IN')}</span>
                  </div>

                  <div className="border-t border-stone-200 pt-2 flex justify-between text-sm font-bold text-stone-900">
                    <span>Total Amount:</span>
                    <span className="font-mono text-[#7A1020]">₹{confirmedBooking.totalAmount.toLocaleString('en-IN')}</span>
                  </div>

                  <div className="bg-emerald-50 border border-emerald-200 p-3 rounded-xl flex justify-between items-center text-xs font-bold text-emerald-900 mt-3">
                    <div>
                      <span>Amount Paid ({confirmedBooking.paymentMethod}):</span>
                      <p className="text-[10px] text-emerald-700 font-mono font-normal">
                        Ref: {confirmedBooking.paymentReference}
                      </p>
                    </div>
                    <span className="font-mono text-sm">₹{confirmedBooking.amountPaid.toLocaleString('en-IN')}</span>
                  </div>

                  {confirmedBooking.amountDue > 0 && (
                    <div className="bg-amber-50 border border-amber-200 p-3 rounded-xl flex justify-between items-center text-xs font-bold text-amber-900">
                      <span>Remaining Balance Due:</span>
                      <span className="font-mono text-sm">₹{confirmedBooking.amountDue.toLocaleString('en-IN')}</span>
                    </div>
                  )}
                </div>
              </div>

              <div className="pt-4 border-t border-stone-100 text-center">
                <span className="font-cursive text-lg text-amber-800">
                  Thank you for Choosing SurziRaj ♥
                </span>
              </div>
            </div>
          </div>

          {/* Visual Booking Timeline Tracker matching Mockup */}
          <div className="bg-white p-6 rounded-2xl border border-stone-200 shadow-xs">
            <h3 className="font-serif text-sm font-bold text-stone-900 mb-4">
              Your Booking Journey Status
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 text-xs">
              <div className="flex items-center gap-3 p-3 bg-emerald-50 rounded-xl border border-emerald-200">
                <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                <div>
                  <p className="font-bold text-emerald-950">Booking Request</p>
                  <p className="text-[10px] text-emerald-700">Created</p>
                </div>
              </div>
              <div className="flex items-center gap-3 p-3 bg-emerald-50 rounded-xl border border-emerald-200">
                <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                <div>
                  <p className="font-bold text-emerald-950">Payment Received</p>
                  <p className="text-[10px] text-emerald-700">{confirmedBooking.paymentMethod}</p>
                </div>
              </div>
              <div className="flex items-center gap-3 p-3 bg-emerald-50 rounded-xl border border-emerald-200">
                <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                <div>
                  <p className="font-bold text-emerald-950">Booking Confirmed</p>
                  <p className="text-[10px] text-emerald-700">Slot Locked</p>
                </div>
              </div>
              <div className="flex items-center gap-3 p-3 bg-amber-50 rounded-xl border border-amber-200">
                <Calendar className="w-5 h-5 text-amber-700 shrink-0" />
                <div>
                  <p className="font-bold text-amber-950">Event Day</p>
                  <p className="text-[10px] text-amber-700">{confirmedBooking.eventDate}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Printable Invoice Modal */}
      {showInvoiceModal && confirmedBooking && (
        <InvoiceModal
          booking={confirmedBooking}
          onClose={() => setShowInvoiceModal(false)}
        />
      )}
    </div>
  );
};

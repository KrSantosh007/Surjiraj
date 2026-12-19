import React from 'react';
import { Calendar, Users } from 'lucide-react';
import { useBooking } from '../context/BookingContext';
import { useContent } from '../context/ContentContext';
import { SafeImage } from '../components/common/SafeImage';

interface EventManagementPageProps {
  onNavigate: (tab: string, param?: string) => void;
}

export const EventManagementPage: React.FC<EventManagementPageProps> = ({ onNavigate }) => {
  const { updateDraft } = useBooking();
  const { events, services } = useContent();

  return (
    <div className="pb-24 bg-[#FCFAF7]">
      {/* Banner */}
      <div className="bg-[#3B0B12] text-white py-14 px-4 sm:px-6 lg:px-8 border-b border-[#C99A3A]/40">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <span className="text-xs font-medium text-[#DFBE72]">
              End-to-End Event Coordination
            </span>
            <h1 className="font-serif text-3xl sm:text-5xl font-bold text-amber-100 mt-1">
              Flawless Weddings &amp; Events
            </h1>
            <p className="text-sm text-stone-300 mt-2 max-w-xl leading-relaxed">
              We take the stress out of event planning. Our dedicated team of stage designers, sound engineers, and hospitality managers curate bespoke experiences tailored to your dreams.
            </p>
          </div>
          <button
            onClick={() => onNavigate('booking-wizard')}
            className="bg-[#C99A3A] hover:bg-[#b0842d] text-[#3B0B12] px-6 py-3 rounded-lg font-bold text-sm transition-colors shrink-0 whitespace-nowrap"
          >
            Plan Your Event Now
          </button>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 space-y-16">
        {/* Live Featured Events Showcase (Managed via Admin Dashboard) */}
        {events.length > 0 && (
          <div>
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
              <div>
                <span className="text-xs font-semibold text-[#C99A3A]">
                  Curated Celebrations
                </span>
                <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#7A1020] mt-1">
                  Featured Events &amp; Showcases
                </h2>
                <p className="text-sm text-stone-600 mt-1">
                  Live schedule managed by our hospitality team. Reserve a similar setup for your celebration.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {events.map((evt) => (
                <div
                  key={evt.id}
                  className="bg-white rounded-xl border border-stone-200 overflow-hidden flex flex-col justify-between"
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
                      <h3 className="font-serif font-bold text-lg text-stone-900 mt-1.5">
                        {evt.title}
                      </h3>
                      <p className="text-xs text-stone-600 mt-1.5 line-clamp-2 leading-relaxed">
                        {evt.summary || evt.description}
                      </p>
                      <div className="mt-4 pt-3 border-t border-stone-100 flex items-center justify-between text-xs text-stone-600 tabular-nums">
                        <span className="flex items-center gap-1.5">
                          <Calendar className="w-3.5 h-3.5 text-[#C99A3A]" />
                          {evt.date}
                        </span>
                        <span className="flex items-center gap-1.5">
                          <Users className="w-3.5 h-3.5 text-[#C99A3A]" />
                          {evt.expectedGuests} guests
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="px-5 pb-5 flex items-center justify-between gap-3">
                    <div>
                      <span className="text-[11px] text-stone-500 block">Starting from</span>
                      <span className="font-serif font-bold text-sm text-[#7A1020] tabular-nums">
                        ₹{evt.priceStarting.toLocaleString('en-IN')}
                      </span>
                    </div>
                    <button
                      onClick={() => {
                        updateDraft({
                          venueId: evt.venueId,
                          eventType: evt.category === 'Corporate Event' ? 'Corporate Event' : 'Wedding',
                          eventName: evt.title,
                          eventDate: evt.date,
                          guestCount: evt.expectedGuests,
                        });
                        onNavigate('booking-wizard');
                      }}
                      className="bg-[#7A1020] hover:bg-[#5A0815] text-white px-4 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap"
                    >
                      Book Similar
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Core Services Grid */}
        <div>
          <div className="text-center max-w-2xl mx-auto mb-10">
            <span className="text-xs font-semibold text-[#C99A3A]">
              Comprehensive Offerings
            </span>
            <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#7A1020] mt-1">
              Everything Your Event Needs
            </h2>
            <p className="text-sm text-stone-600 mt-1">
              Hand-picked verified service partners managed directly under one single contract and billing point.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {services.map((srv) => (
              <div
                key={srv.id}
                className="bg-white rounded-xl border border-stone-200 overflow-hidden flex flex-col justify-between"
              >
                <div>
                  <SafeImage
                    src={srv.image}
                    alt={srv.name}
                    fallbackLabel={srv.name}
                    className="w-full h-44 object-cover"
                  />
                  <div className="p-5">
                    <span className="text-xs font-medium text-[#C99A3A]">
                      {srv.category}
                    </span>
                    <h3 className="font-serif font-bold text-base text-stone-900 mt-0.5">
                      {srv.name}
                    </h3>
                    <p className="text-xs text-stone-500 mt-1 line-clamp-2">
                      {srv.description}
                    </p>
                    <div className="mt-4 pt-3 border-t border-stone-100 flex items-center justify-between">
                      <span className="font-bold text-[#7A1020] font-serif text-sm tabular-nums">
                        ₹{srv.price.toLocaleString('en-IN')}
                      </span>
                      <span className="text-xs text-stone-400">Fixed Package</span>
                    </div>
                  </div>
                </div>
                <div className="p-5 pt-0">
                  <button
                    onClick={() => {
                      updateDraft({ selectedServiceIds: [srv.id] });
                      onNavigate('booking-wizard');
                    }}
                    className="w-full bg-stone-100 hover:bg-[#7A1020] hover:text-white text-stone-800 py-2 rounded-lg text-xs font-semibold transition-colors"
                  >
                    Include in Event
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Why Choose Our Management */}
        <div className="bg-[#FFFDF8] rounded-2xl border border-[#E8E2DA] p-8 sm:p-12">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-center">
            <div className="space-y-3">
              <div className="w-12 h-12 rounded-xl bg-[#FFF2F2] text-[#7A1020] flex items-center justify-center mx-auto text-xl font-bold tabular-nums">
                1
              </div>
              <h4 className="font-serif font-bold text-base text-stone-900">Dedicated Event Captain</h4>
              <p className="text-xs text-stone-600">
                A single point of contact on-site from sunrise to send-off to coordinate timings, arrivals, and sound cues.
              </p>
            </div>
            <div className="space-y-3">
              <div className="w-12 h-12 rounded-xl bg-[#FFF2F2] text-[#7A1020] flex items-center justify-center mx-auto text-xl font-bold tabular-nums">
                2
              </div>
              <h4 className="font-serif font-bold text-base text-stone-900">Zero Hidden Surcharges</h4>
              <p className="text-xs text-stone-600">
                Transparent itemized billing with 18% GST tax receipts, electricity generator backup, and valet included.
              </p>
            </div>
            <div className="space-y-3">
              <div className="w-12 h-12 rounded-xl bg-[#FFF2F2] text-[#7A1020] flex items-center justify-center mx-auto text-xl font-bold tabular-nums">
                3
              </div>
              <h4 className="font-serif font-bold text-base text-stone-900">Emergency Redundancy</h4>
              <p className="text-xs text-stone-600">
                Dual 150 kVA soundproof silent generators, backup audio consoles, and emergency medical kits on standby.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

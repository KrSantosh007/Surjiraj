import React from 'react';
import { Calendar, Sparkles, ShieldCheck } from 'lucide-react';
import { useContent } from '../../context/ContentContext';
import { SafeImage } from '../common/SafeImage';

interface AuthBrandPanelProps {
  badgeText: string;
  heading: string;
  description: string;
  onNavigateHome: () => void;
}

export const AuthBrandPanel: React.FC<AuthBrandPanelProps> = ({
  badgeText,
  heading,
  description,
  onNavigateHome,
}) => {
  const { siteSettings } = useContent();
  const brandName = (siteSettings.brandName || 'Surziraj').trim();
  const brandInitials =
    brandName
      .split(/\s+/)
      .map((w) => w[0] || '')
      .join('')
      .slice(0, 2)
      .toUpperCase() || 'SR';

  return (
    <div className="lg:col-span-5 bg-gradient-to-br from-[#3B0B12] via-[#5A0815] to-[#26050B] text-white p-8 sm:p-10 flex flex-col justify-between relative overflow-hidden">
      <div className="absolute -top-20 -right-20 w-56 h-56 rounded-full bg-[#C99A3A]/15 blur-3xl pointer-events-none" />
      <div className="absolute -bottom-24 -left-16 w-64 h-64 rounded-full bg-[#7A1020]/40 blur-3xl pointer-events-none" />

      <div className="relative z-10 space-y-6">
        <button
          type="button"
          onClick={onNavigateHome}
          className="inline-flex items-center gap-3 focus:outline-hidden group"
        >
          {siteSettings.logoUrl ? (
            <div className="bg-[#FFFDF8] px-4 py-2.5 rounded-2xl shadow-md">
              <SafeImage
                src={siteSettings.logoUrl}
                alt={brandName}
                fallbackLabel={brandInitials}
                className="h-14 w-auto max-w-[190px] object-contain"
              />
            </div>
          ) : (
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-full bg-[#7A1020] border-2 border-[#C99A3A] flex items-center justify-center font-serif font-bold text-amber-200 text-lg">
                {brandInitials}
              </div>
              <span className="font-serif text-2xl font-bold text-amber-100">{brandName}</span>
            </div>
          )}
        </button>

        <div className="space-y-3 pt-2">
          <p className="text-[11px] uppercase tracking-[0.22em] text-[#DFBE72] font-semibold">
            {badgeText}
          </p>
          <h1 className="font-serif text-3xl sm:text-4xl font-bold text-amber-50 leading-tight">
            {heading}
          </h1>
          <p className="text-sm text-amber-100/80 leading-relaxed">{description}</p>
        </div>

        <div className="space-y-3 pt-4 border-t border-white/10">
          <div className="flex items-start gap-3">
            <div className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center shrink-0">
              <Calendar className="w-4 h-4 text-[#DFBE72]" />
            </div>
            <div>
              <p className="text-xs font-bold text-amber-100">Easy Booking Management</p>
              <p className="text-[11px] text-amber-100/70">
                Track muhurat dates, payments, and event schedules in one place.
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <div className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center shrink-0">
              <Sparkles className="w-4 h-4 text-[#DFBE72]" />
            </div>
            <div>
              <p className="text-xs font-bold text-amber-100">Saved Venues &amp; Wishlists</p>
              <p className="text-[11px] text-amber-100/70">
                Bookmark your favourite lawns, banquet halls, and lounges anytime.
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <div className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center shrink-0">
              <ShieldCheck className="w-4 h-4 text-emerald-300" />
            </div>
            <div>
              <p className="text-xs font-bold text-amber-100">Verified Guest Status</p>
              <p className="text-[11px] text-amber-100/70">
                Accounts are reviewed quickly so your bookings receive priority support.
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="relative z-10 mt-8 pt-6 border-t border-white/10">
        <p className="font-cursive text-2xl text-amber-200/95">
          Where Dreams Meet Celebrations
        </p>
      </div>
    </div>
  );
};

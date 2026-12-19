import React, { useState } from 'react';
import {
  Phone,
  Mail,
  MapPin,
  Clock,
  Send,
  Heart,
  CheckCircle2,
} from 'lucide-react';
import { useContent } from '../../context/ContentContext';
import { SafeImage } from '../common/SafeImage';

interface FooterProps {
  onNavigate: (tab: string, param?: string) => void;
}

export const Footer: React.FC<FooterProps> = ({ onNavigate }) => {
  const { siteSettings } = useContent();
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (email.trim()) {
      setSubscribed(true);
      setEmail('');
      setTimeout(() => setSubscribed(false), 4000);
    }
  };

  return (
    <footer className="bg-[#3B0B12] text-stone-300 relative overflow-hidden border-t-4 border-[#C99A3A]">
      {/* Top Pre-Footer Call to Action Banner */}
      <div className="bg-gradient-to-r from-[#5A0815] via-[#7A1020] to-[#5A0815] py-10 px-4 sm:px-6 lg:px-8 border-b border-amber-500/20">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
          <div>
            <h3 className="font-serif text-2xl sm:text-3xl font-bold text-amber-100">
              Ready to Plan Your Special Event?
            </h3>
            <p className="text-amber-200/80 text-sm mt-1">
              Let&apos;s make it unforgettable together. Discover luxury venues, royal decor &amp; master catering.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3.5">
            <button
              onClick={() => onNavigate('booking-wizard')}
              className="bg-[#FFFDF8] hover:bg-amber-50 text-[#7A1020] px-6 py-3 rounded-lg text-xs sm:text-sm font-bold shadow-md hover:shadow-lg transition-all"
            >
              Check Availability
            </button>
            <button
              onClick={() => onNavigate('contact')}
              className="border-2 border-amber-300/40 hover:border-amber-300 hover:bg-white/10 text-white px-6 py-3 rounded-lg text-xs sm:text-sm font-semibold transition-all"
            >
              Contact Us
            </button>
          </div>
        </div>
      </div>

      {/* Main 4-Column Footer */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10">
          {/* Brand Col */}
          <div className="lg:col-span-4 space-y-4">
            <div className="flex items-center gap-3">
              {siteSettings.logoUrl ? (
                <div className="bg-[#FFFDF8] px-3.5 py-2 rounded-xl shadow-sm inline-flex items-center justify-center shrink-0">
                  <SafeImage
                    src={siteSettings.logoUrl}
                    alt={siteSettings.brandName || 'Surjiraj Marriage Lawn'}
                    fallbackLabel={(siteSettings.brandName || 'SR').slice(0, 2).toUpperCase()}
                    className="h-14 w-auto max-w-[190px] object-contain"
                  />
                </div>
              ) : (
                <>
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#C99A3A] to-[#9E741E] flex items-center justify-center text-[#3B0B12] font-serif font-bold text-lg shrink-0">
                    {(siteSettings.brandName || 'SR')
                      .split(/\s+/)
                      .map((w) => w[0] || '')
                      .join('')
                      .slice(0, 2)
                      .toUpperCase() || 'SR'}
                  </div>
                  <div>
                    <h4 className="font-serif text-xl font-bold text-white tracking-wide">
                      {siteSettings.brandName || 'SurziRaj'}
                    </h4>
                    {siteSettings.headerSubBrand && (
                      <p className="text-[10px] uppercase tracking-widest text-[#C99A3A] font-medium -mt-1">
                        {siteSettings.headerSubBrand}
                      </p>
                    )}
                  </div>
                </>
              )}
            </div>
            <p className="text-xs text-stone-300 leading-relaxed max-w-sm">
              Creating beautiful moments for your most special celebrations. Premium marriage halls,
              exquisite catering, and end-to-end event management under one roof.
            </p>

            {/* Social icons */}
            <div className="flex items-center gap-3 pt-2">
              <a
                href="#facebook"
                aria-label="Facebook"
                className="w-8 h-8 rounded-full bg-white/10 hover:bg-[#C99A3A] hover:text-[#3B0B12] flex items-center justify-center transition-colors text-white"
              >
                <span className="text-xs font-bold">f</span>
              </a>
              <a
                href="#instagram"
                aria-label="Instagram"
                className="w-8 h-8 rounded-full bg-white/10 hover:bg-[#C99A3A] hover:text-[#3B0B12] flex items-center justify-center transition-colors text-white"
              >
                <span className="text-xs font-bold">in</span>
              </a>
              <a
                href="#youtube"
                aria-label="YouTube"
                className="w-8 h-8 rounded-full bg-white/10 hover:bg-[#C99A3A] hover:text-[#3B0B12] flex items-center justify-center transition-colors text-white"
              >
                <span className="text-xs font-bold">▶</span>
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div className="lg:col-span-2">
            <h5 className="font-serif text-sm font-semibold text-amber-200 tracking-wider uppercase mb-4 border-b border-white/10 pb-1">
              Quick Links
            </h5>
            <ul className="space-y-2 text-xs">
              <li>
                <button
                  onClick={() => onNavigate('home')}
                  className="hover:text-amber-300 transition-colors"
                >
                  Home
                </button>
              </li>
              <li>
                <button
                  onClick={() => onNavigate('about')}
                  className="hover:text-amber-300 transition-colors"
                >
                  About Us
                </button>
              </li>
              <li>
                <button
                  onClick={() => onNavigate('venues')}
                  className="hover:text-amber-300 transition-colors"
                >
                  Venues &amp; Halls
                </button>
              </li>
              <li>
                <button
                  onClick={() => onNavigate('catering')}
                  className="hover:text-amber-300 transition-colors"
                >
                  Catering Menus
                </button>
              </li>
              <li>
                <button
                  onClick={() => onNavigate('event-management')}
                  className="hover:text-amber-300 transition-colors"
                >
                  Event Management
                </button>
              </li>
              <li>
                <button
                  onClick={() => onNavigate('gallery')}
                  className="hover:text-amber-300 transition-colors"
                >
                  Photo Gallery
                </button>
              </li>
              <li>
                <button
                  onClick={() => onNavigate('contact')}
                  className="hover:text-amber-300 transition-colors"
                >
                  Contact Us
                </button>
              </li>
            </ul>
          </div>

          {/* Our Services */}
          <div className="lg:col-span-3">
            <h5 className="font-serif text-sm font-semibold text-amber-200 tracking-wider uppercase mb-4 border-b border-white/10 pb-1">
              Our Services
            </h5>
            <ul className="space-y-2 text-xs">
              <li>
                <button
                  onClick={() => onNavigate('venues')}
                  className="hover:text-amber-300 transition-colors"
                >
                  Wedding &amp; Reception Halls
                </button>
              </li>
              <li>
                <button
                  onClick={() => onNavigate('venues')}
                  className="hover:text-amber-300 transition-colors"
                >
                  Engagement &amp; Ring Ceremonies
                </button>
              </li>
              <li>
                <button
                  onClick={() => onNavigate('venues')}
                  className="hover:text-amber-300 transition-colors"
                >
                  Birthday &amp; Private Parties
                </button>
              </li>
              <li>
                <button
                  onClick={() => onNavigate('venues')}
                  className="hover:text-amber-300 transition-colors"
                >
                  Corporate Events &amp; Summits
                </button>
              </li>
              <li>
                <button
                  onClick={() => onNavigate('catering')}
                  className="hover:text-amber-300 transition-colors"
                >
                  Royal Multi-Cuisine Catering
                </button>
              </li>
              <li>
                <button
                  onClick={() => onNavigate('event-management')}
                  className="hover:text-amber-300 transition-colors"
                >
                  Mandap &amp; Floral Decoration
                </button>
              </li>
              <li>
                <button
                  onClick={() => onNavigate('booking-wizard')}
                  className="hover:text-amber-300 transition-colors text-amber-300 font-semibold"
                >
                  Customized Wedding Packages →
                </button>
              </li>
            </ul>
          </div>

          {/* Get In Touch & Newsletter */}
          <div className="lg:col-span-3 space-y-5">
            <div>
              <h5 className="font-serif text-sm font-semibold text-amber-200 tracking-wider uppercase mb-4 border-b border-white/10 pb-1">
                Get In Touch
              </h5>
              <div className="space-y-2.5 text-xs text-stone-300">
                <div className="flex items-start gap-2.5">
                  <MapPin className="w-4 h-4 text-[#C99A3A] shrink-0 mt-0.5" />
                  <span>{siteSettings.address}</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <Phone className="w-4 h-4 text-[#C99A3A] shrink-0" />
                  <a href={`tel:${siteSettings.hotlinePhone.replace(/[^+\d]/g, '')}`} className="hover:text-white">
                    {siteSettings.hotlinePhone}
                  </a>
                </div>
                <div className="flex items-center gap-2.5">
                  <Mail className="w-4 h-4 text-[#C99A3A] shrink-0" />
                  <a href={`mailto:${siteSettings.contactEmail}`} className="hover:text-white">
                    {siteSettings.contactEmail}
                  </a>
                </div>
                <div className="flex items-center gap-2.5">
                  <Clock className="w-4 h-4 text-[#C99A3A] shrink-0" />
                  <span>{siteSettings.businessHours}</span>
                </div>
              </div>
            </div>

            {/* Newsletter Subscription */}
            <div>
              <p className="text-xs font-semibold text-amber-100 mb-2">
                Subscribe to Our Newsletter
              </p>
              <form onSubmit={handleSubscribe} className="flex items-center gap-1.5">
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Your email address"
                  className="bg-white/10 border border-white/20 rounded-md px-3 py-2 text-xs text-white placeholder-stone-400 focus:outline-hidden focus:border-[#C99A3A] grow"
                  required
                />
                <button
                  type="submit"
                  title="Subscribe"
                  className="bg-[#7A1020] hover:bg-[#9E1428] text-white p-2 rounded-md transition-colors shrink-0"
                >
                  <Send className="w-3.5 h-3.5 text-amber-200" />
                </button>
              </form>
              {subscribed && (
                <p className="text-[11px] text-emerald-400 mt-1 flex items-center gap-1">
                  <CheckCircle2 className="w-3 h-3" /> Thank you for subscribing!
                </p>
              )}
            </div>

            {/* Cursive Heart Tagline */}
            <div className="pt-2 text-right">
              <span className="font-cursive text-2xl text-amber-300 block -rotate-3">
                Making Every Celebration Special <Heart className="w-3.5 h-3.5 inline text-red-400 fill-red-400 ml-1" />
              </span>
            </div>
          </div>
        </div>

        {/* Bottom copyright & legal */}
        <div className="mt-14 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between text-xs text-stone-400 gap-4">
          <p>© 2026 SurziRaj Marriage &amp; Lounge. All rights reserved.</p>
          <div className="flex items-center gap-4 text-xs">
            <button
              onClick={() => onNavigate('contact')}
              className="hover:text-stone-200 transition-colors"
            >
              Terms &amp; Conditions
            </button>
            <span>·</span>
            <button
              onClick={() => onNavigate('contact')}
              className="hover:text-stone-200 transition-colors"
            >
              Privacy Policy
            </button>
            <span>·</span>
            <button
              onClick={() => onNavigate('venues')}
              className="hover:text-stone-200 transition-colors"
            >
              Sitemap
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
};

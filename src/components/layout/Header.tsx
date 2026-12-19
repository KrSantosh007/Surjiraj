import React, { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { useBooking } from '../../context/BookingContext';
import {
  Calendar,
  ChevronDown,
  Menu,
  X,
  User,
  Heart,
  Search,
  Phone,
  Bookmark,
  LogOut,
  Bell,
  Home,
  Building2,
  UtensilsCrossed,
  Sparkles,
  Image,
  Info,
  MapPin,
  ChevronRight,
  ShieldCheck,
  ArrowRight,
  Lock,
  Star,
  Clock,
  LogIn,
  UserPlus,
} from 'lucide-react';
import { useContent } from '../../context/ContentContext';
import { DEFAULT_HEADER_MENU } from '../../data/defaults';
import type { HeaderMenuIcon } from '../../types';
import { SafeImage } from '../common/SafeImage';

const MENU_ICON_MAP: Record<HeaderMenuIcon, React.ElementType> = {
  home: Home,
  venues: Building2,
  catering: UtensilsCrossed,
  'event-management': Sparkles,
  gallery: Image,
  about: Info,
  contact: MapPin,
  booking: Calendar,
  calendar: Calendar,
  star: Star,
};

interface HeaderProps {
  currentTab: string;
  onNavigate: (tab: string, param?: string) => void;
  onOpenSearch?: () => void;
}

export const Header: React.FC<HeaderProps> = ({ currentTab, onNavigate, onOpenSearch }) => {
  const { user, isAuthenticated, logoutUser, refreshAuthUser, bookings, wishlist, notifications } =
    useBooking();
  const { siteSettings } = useContent();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);
  const [accountDropdownOpen, setAccountDropdownOpen] = useState(false);
  const [notifDropdownOpen, setNotifDropdownOpen] = useState(false);

  const actionsRef = useRef<HTMLDivElement | null>(null);

  const userInitials = (user.name || 'U')
    .split(/\s+/)
    .map((w) => w[0] || '')
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const handleSignOut = async () => {
    setMobileMenuOpen(false);
    setUserDropdownOpen(false);
    setAccountDropdownOpen(false);
    setNotifDropdownOpen(false);
    await logoutUser();
    onNavigate('home');
  };

  // Close dropdowns on outside click / tap (avoids fixed overlay trapped inside backdrop-blur header)
  useEffect(() => {
    const anyDropdownOpen = userDropdownOpen || accountDropdownOpen || notifDropdownOpen;
    if (!anyDropdownOpen) return;
    const handlePointerDown = (event: PointerEvent) => {
      if (actionsRef.current && !actionsRef.current.contains(event.target as Node)) {
        setUserDropdownOpen(false);
        setAccountDropdownOpen(false);
        setNotifDropdownOpen(false);
      }
    };
    document.addEventListener('pointerdown', handlePointerDown);
    return () => document.removeEventListener('pointerdown', handlePointerDown);
  }, [userDropdownOpen, accountDropdownOpen, notifDropdownOpen]);

  // Close menu/dropdowns on Escape key & auto-close drawer when resizing to desktop
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMobileMenuOpen(false);
        setUserDropdownOpen(false);
        setAccountDropdownOpen(false);
        setNotifDropdownOpen(false);
      }
    };
    const handleResize = () => {
      if (window.innerWidth >= 1024) {
        setMobileMenuOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('resize', handleResize);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  // Prevent background scroll when mobile menu is open
  useEffect(() => {
    if (mobileMenuOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [mobileMenuOpen]);

  const activeBookingsCount = bookings.filter(
    (b) => b.status === 'Upcoming' || b.status === 'Confirmed'
  ).length;

  const unreadNotifsCount = notifications.filter((n) => !n.read).length;

  const configuredMenu =
    siteSettings.headerMenu && siteSettings.headerMenu.length > 0
      ? siteSettings.headerMenu
      : DEFAULT_HEADER_MENU;

  const navLinks = [...configuredMenu]
    .filter((item) => item.visible !== false)
    .sort((a, b) => a.sortOrder - b.sortOrder)
    .map((item) => ({
      id: item.targetTab,
      key: item.id,
      label: item.label,
      icon: (item.icon && MENU_ICON_MAP[item.icon]) || Star,
      subtitle: item.subtitle || '',
      badge: item.badge || '',
    }));

  const brandName = (siteSettings.brandName ?? '').trim();
  const brandInitials =
    (brandName || 'SR')
      .split(/\s+/)
      .map((w) => w[0] || '')
      .join('')
      .slice(0, 2)
      .toUpperCase() || 'SR';
  const subBrand = (siteSettings.headerSubBrand ?? '').trim();
  const headerTagline = (siteSettings.tagline ?? '').trim();
  const logoUrl = siteSettings.logoUrl || '';
  const showBrandText = Boolean(siteSettings.showBrandNameInHeader && brandName);
  const showSubBrandText = Boolean(siteSettings.showSubBrandInHeader && subBrand);
  const showTaglineText = Boolean(siteSettings.showHeaderTagline && headerTagline);
  const hasAnyHeaderText = showBrandText || showSubBrandText || showTaglineText;

  const handleNavClick = (target: string, param?: string) => {
    setMobileMenuOpen(false);
    setUserDropdownOpen(false);
    setAccountDropdownOpen(false);
    setNotifDropdownOpen(false);
    if (/^https?:\/\//i.test(target)) {
      const a = document.createElement('a');
      a.href = target;
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
      a.click();
      return;
    }
    onNavigate(target, param);
  };

  return (
    <header className="sticky top-0 z-40 bg-[#FFFDF8]/95 backdrop-blur-md border-b border-[#E8E2DA] shadow-xs">
      {/* Top micro announcement / hotline banner */}
      <div className="bg-[#3B0B12] text-amber-100/90 text-xs px-3 sm:px-4 py-1.5 border-b border-[#C99A3A]/20">
        <div className="max-w-7xl mx-auto w-full flex items-center justify-between">
          <div className="flex items-center gap-2 sm:gap-4 truncate">
            {headerTagline && (
              <span className="font-serif italic text-amber-200 text-[11px] sm:text-xs truncate">
                {headerTagline}
              </span>
            )}
            {headerTagline && siteSettings.announcementText && (
              <span className="hidden md:inline text-amber-300/40">|</span>
            )}
            {siteSettings.announcementText && (
              <span className="hidden md:inline text-stone-300 text-xs">
                {siteSettings.announcementText}
              </span>
            )}
          </div>
          <div className="flex items-center gap-3 sm:gap-4 shrink-0 text-[11px] sm:text-xs">
            <a
              href={`tel:${siteSettings.hotlinePhone.replace(/[^+\d]/g, '')}`}
              className="flex items-center gap-1.5 hover:text-white transition-colors"
            >
              <Phone className="w-3.5 h-3.5 text-[#C99A3A]" />
              <span className="font-medium">{siteSettings.hotlinePhone}</span>
            </a>
            <span className="hidden sm:inline text-stone-400">·</span>
            <span className="hidden sm:inline text-stone-300">9 AM - 9 PM</span>
          </div>
        </div>
      </div>

      {/* Main navigation row */}
      <div className="max-w-7xl mx-auto px-2.5 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between gap-2 h-16 sm:h-20">
          {/* LEFT SIDE: Hamburger menu icon positioned on the LEFT side of Logo */}
          <div className="flex items-center gap-1.5 sm:gap-3 min-w-0">
            {/* Hamburger button (visible on mobile and tablet) */}
            <button
              type="button"
              onClick={() => {
                setUserDropdownOpen(false);
                setAccountDropdownOpen(false);
                setNotifDropdownOpen(false);
                setMobileMenuOpen(true);
              }}
              className="lg:hidden flex items-center justify-center w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-[#FFF2F2] hover:bg-[#FFE6E6] active:bg-[#FCD8D8] text-[#7A1020] border border-[#7A1020]/25 transition-all shadow-2xs shrink-0 focus:outline-hidden"
              aria-label="Open Navigation Menu"
              aria-expanded={mobileMenuOpen}
              title="Open Navigation Menu"
            >
              <Menu className="w-5 h-5 text-[#7A1020]" />
            </button>

            {/* Logo */}
            <button
              type="button"
              onClick={() => handleNavClick('home')}
              aria-label={brandName || 'Home'}
              className="flex items-center gap-2 sm:gap-3 text-left group focus:outline-hidden min-w-0 py-1"
            >
              {logoUrl ? (
                <SafeImage
                  src={logoUrl}
                  alt={brandName || 'Surjiraj Marriage Lawn'}
                  fallbackLabel={brandInitials}
                  className="h-10 sm:h-14 lg:h-[68px] w-auto max-w-[116px] sm:max-w-[200px] lg:max-w-[220px] object-contain shrink-0 transition-transform duration-200 group-hover:scale-[1.02]"
                />
              ) : (
                <div className="w-9 h-9 sm:w-11 sm:h-11 rounded-full bg-gradient-to-br from-[#7A1020] via-[#5A0815] to-[#3B0B12] border-2 border-[#C99A3A] flex items-center justify-center shadow-xs shrink-0">
                  <span className="font-serif font-bold text-amber-200 text-base sm:text-xl tracking-tight">
                    {brandInitials}
                  </span>
                </div>
              )}
              {(!logoUrl || hasAnyHeaderText) && (
                <div className="min-w-0 truncate">
                  <div className="flex items-baseline gap-1 sm:gap-1.5">
                    {(showBrandText || !logoUrl) && (
                      <span className="font-serif text-lg sm:text-2xl font-extrabold tracking-wide text-[#7A1020]">
                        {brandName || 'SurziRaj'}
                      </span>
                    )}
                    {showSubBrandText && (
                      <span className="hidden sm:inline text-[11px] uppercase tracking-widest font-semibold text-[#C99A3A]">
                        {subBrand}
                      </span>
                    )}
                  </div>
                  {showTaglineText && (
                    <p className="font-cursive text-xs sm:text-sm text-[#8B6B23] -mt-1 hidden sm:block">
                      {headerTagline}
                    </p>
                  )}
                </div>
              )}
            </button>
          </div>

          {/* Desktop Navigation Links (Center) */}
          <nav className="hidden lg:flex items-center gap-5 xl:gap-7">
            {navLinks.map((link) => {
              const isActive = currentTab === link.id;
              return (
                <button
                  key={link.key}
                  onClick={() => handleNavClick(link.id)}
                  className={`text-sm font-medium transition-colors py-1 relative whitespace-nowrap ${
                    isActive
                      ? 'text-[#7A1020] font-bold'
                      : 'text-stone-700 hover:text-[#7A1020]'
                  }`}
                >
                  {link.label}
                  {isActive && (
                    <span className="absolute bottom-0 left-0 w-full h-0.5 bg-[#C99A3A] rounded-full" />
                  )}
                </button>
              );
            })}
          </nav>

          {/* RIGHT SIDE: Action buttons, Notifications, and User Dropdown Menu */}
          <div ref={actionsRef} className="flex items-center gap-1 sm:gap-2.5 shrink-0">
            {/* Search icon trigger */}
            <button
              type="button"
              onClick={() => (onOpenSearch ? onOpenSearch() : handleNavClick('venues'))}
              title="Search Venues & Availability"
              aria-label="Search Venues"
              className="p-1.5 sm:p-2 text-stone-600 hover:text-[#7A1020] hover:bg-stone-100 rounded-full transition-colors"
            >
              <Search className="w-4 h-4 sm:w-5 sm:h-5" />
            </button>

            {/* Wishlist quick link (visible on sm+) */}
            <button
              onClick={() => handleNavClick('dashboard', 'wishlist')}
              title="Saved Venues"
              className="hidden sm:flex p-2 text-stone-600 hover:text-[#7A1020] hover:bg-stone-100 rounded-full transition-colors relative"
            >
              <Heart className="w-5 h-5" />
              {wishlist.length > 0 && (
                <span className="absolute top-1 right-1 w-4 h-4 bg-[#7A1020] text-white text-[10px] font-bold rounded-full flex items-center justify-center">
                  {wishlist.length}
                </span>
              )}
            </button>

            {/* Notification bell dropdown */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setNotifDropdownOpen(!notifDropdownOpen);
                  setUserDropdownOpen(false);
                  setAccountDropdownOpen(false);
                }}
                title="Notifications"
                aria-label="Notifications"
                className="p-1.5 sm:p-2 text-stone-600 hover:text-[#7A1020] hover:bg-stone-100 rounded-full transition-colors relative"
              >
                <Bell className="w-4 h-4 sm:w-5 sm:h-5" />
                {unreadNotifsCount > 0 && (
                  <span className="absolute top-1 right-1 w-2.5 h-2.5 bg-red-600 rounded-full animate-pulse" />
                )}
              </button>

              {notifDropdownOpen && (
                <div className="absolute right-0 mt-2 w-72 max-w-[calc(100vw-1.5rem)] sm:w-80 bg-white rounded-xl shadow-xl border border-stone-200 py-2 z-50">
                  <div className="px-4 py-2 border-b border-stone-100 flex items-center justify-between">
                    <span className="text-sm font-semibold text-stone-800">Notifications</span>
                    <span className="text-xs text-[#7A1020]">{notifications.length} updates</span>
                  </div>
                  <div className="max-h-64 overflow-y-auto divide-y divide-stone-100">
                    {notifications.map((n) => (
                      <div key={n.id} className="p-3 hover:bg-stone-50 transition-colors">
                        <p className="text-xs font-semibold text-stone-800">{n.title}</p>
                        <p className="text-xs text-stone-600 mt-0.5 line-clamp-2">{n.message}</p>
                        <span className="text-[10px] text-stone-400 mt-1 block">{n.timestamp}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* AUTH / USER DROPDOWN MENU: Storefront is strictly for normal & registered users */}
            {isAuthenticated ? (
              <div className="relative">
                <button
                  onClick={() => {
                    const nextOpen = !userDropdownOpen;
                    setUserDropdownOpen(nextOpen);
                    setNotifDropdownOpen(false);
                    if (nextOpen) {
                      void refreshAuthUser();
                    }
                  }}
                  className="flex items-center gap-1.5 sm:gap-2 p-1 sm:px-2.5 sm:py-1.5 rounded-full hover:bg-stone-100 transition-colors border border-transparent hover:border-stone-200"
                  aria-label="User account menu"
                  title="Account & Profile"
                >
                  <div className="relative">
                    {user.profileImage ? (
                      <img
                        src={user.profileImage}
                        alt={user.name}
                        className="w-8 h-8 sm:w-9 sm:h-9 rounded-full object-cover border-2 border-[#C99A3A] shadow-2xs"
                      />
                    ) : (
                      <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-gradient-to-br from-[#7A1020] to-[#3B0B12] border-2 border-[#C99A3A] flex items-center justify-center text-amber-100 text-xs font-bold shadow-2xs">
                        {userInitials}
                      </div>
                    )}
                    <span
                      className={`absolute bottom-0 right-0 w-2.5 h-2.5 border-2 border-white rounded-full ${
                        user.isVerified ? 'bg-emerald-500' : 'bg-amber-400'
                      }`}
                    />
                  </div>
                  <span className="text-xs font-semibold text-stone-800 hidden md:inline">
                    Hi, {user.name.split(' ')[0]}
                  </span>
                  <ChevronDown className="w-3.5 h-3.5 text-stone-500 hidden sm:inline" />
                </button>

                {/* User Dropdown Panel */}
                {userDropdownOpen && (
                  <div className="absolute right-0 mt-2 w-64 max-w-[calc(100vw-1.5rem)] bg-white rounded-2xl shadow-xl border border-stone-200 py-2 z-50 divide-y divide-stone-100">
                      {/* User profile brief */}
                      <div className="px-4 py-2.5 bg-stone-50/70 rounded-t-xl">
                        <div className="flex items-center gap-2.5 mb-1.5">
                          {user.profileImage ? (
                            <img
                              src={user.profileImage}
                              alt={user.name}
                              className="w-8 h-8 rounded-full object-cover border border-[#C99A3A]"
                            />
                          ) : (
                            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[#7A1020] to-[#3B0B12] border border-[#C99A3A] flex items-center justify-center text-amber-100 text-xs font-bold shrink-0">
                              {userInitials}
                            </div>
                          )}
                          <div className="min-w-0">
                            <p className="text-xs font-bold text-stone-900 truncate">{user.name}</p>
                            <p className="text-[10px] text-stone-500 truncate">{user.email}</p>
                          </div>
                        </div>
                        {user.isVerified ? (
                          <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                            <ShieldCheck className="w-3 h-3 text-emerald-600" />
                            Verified Host Member
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-amber-800 bg-amber-50 px-2 py-0.5 rounded-full border border-amber-200">
                            <Clock className="w-3 h-3 text-amber-600" />
                            Pending Verification
                          </span>
                        )}
                      </div>

                      {/* Menu links (normal/registered user only) */}
                      <div className="py-1">
                        <button
                          onClick={() => handleNavClick('dashboard', 'overview')}
                          className="w-full text-left px-4 py-2 text-xs text-stone-700 hover:bg-[#FFF2F2] hover:text-[#7A1020] flex items-center gap-2.5 transition-colors"
                        >
                          <User className="w-3.5 h-3.5 text-[#7A1020]" />
                          <span>Customer Dashboard</span>
                        </button>
                        <button
                          onClick={() => handleNavClick('dashboard', 'bookings')}
                          className="w-full text-left px-4 py-2 text-xs text-stone-700 hover:bg-[#FFF2F2] hover:text-[#7A1020] flex items-center justify-between transition-colors"
                        >
                          <div className="flex items-center gap-2.5">
                            <Calendar className="w-3.5 h-3.5 text-[#7A1020]" />
                            <span>My Bookings</span>
                          </div>
                          {activeBookingsCount > 0 && (
                            <span className="bg-[#7A1020] text-white text-[10px] font-bold px-1.5 py-0.2 rounded-full">
                              {activeBookingsCount}
                            </span>
                          )}
                        </button>
                        <button
                          onClick={() => handleNavClick('dashboard', 'wishlist')}
                          className="w-full text-left px-4 py-2 text-xs text-stone-700 hover:bg-[#FFF2F2] hover:text-[#7A1020] flex items-center justify-between transition-colors"
                        >
                          <div className="flex items-center gap-2.5">
                            <Bookmark className="w-3.5 h-3.5 text-[#C99A3A]" />
                            <span>Saved Venues</span>
                          </div>
                          {wishlist.length > 0 && (
                            <span className="bg-[#C99A3A] text-[#3B0B12] text-[10px] font-bold px-1.5 py-0.2 rounded-full">
                              {wishlist.length}
                            </span>
                          )}
                        </button>
                        <button
                          onClick={() => handleNavClick('dashboard', 'password')}
                          className="w-full text-left px-4 py-2 text-xs text-stone-700 hover:bg-[#FFF2F2] hover:text-[#7A1020] flex items-center gap-2.5 transition-colors"
                        >
                          <Lock className="w-3.5 h-3.5 text-stone-600" />
                          <span>Change Password</span>
                        </button>
                        <button
                          onClick={() => handleNavClick('dashboard', 'profile')}
                          className="w-full text-left px-4 py-2 text-xs text-stone-700 hover:bg-[#FFF2F2] hover:text-[#7A1020] flex items-center gap-2.5 transition-colors"
                        >
                          <ShieldCheck className="w-3.5 h-3.5 text-stone-500" />
                          <span>Account Profile &amp; Settings</span>
                        </button>
                      </div>

                      {/* Bottom action: Sign Out */}
                      <div className="pt-1">
                        <button
                          onClick={handleSignOut}
                          className="w-full text-left px-4 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-50 flex items-center gap-2.5 transition-colors"
                        >
                          <LogOut className="w-3.5 h-3.5 text-rose-600" />
                          <span>Sign Out</span>
                        </button>
                      </div>
                    </div>
                )}
              </div>
            ) : (
              <div className="relative">
                <button
                  onClick={() => {
                    setAccountDropdownOpen(!accountDropdownOpen);
                    setNotifDropdownOpen(false);
                    setUserDropdownOpen(false);
                  }}
                  aria-label="Account menu"
                  aria-expanded={accountDropdownOpen}
                  className="flex items-center gap-1 sm:gap-1.5 px-2.5 sm:px-3.5 py-1.5 sm:py-2 rounded-lg text-[11px] sm:text-xs font-semibold text-[#7A1020] bg-[#FFF2F2] hover:bg-[#FDE4E4] border border-[#C99A3A]/50 transition-colors shadow-2xs whitespace-nowrap"
                >
                  <User className="w-3.5 h-3.5 text-[#7A1020] shrink-0" />
                  <span>Account</span>
                  <ChevronDown
                    className={`w-3 h-3 sm:w-3.5 sm:h-3.5 text-[#9E741E] transition-transform duration-150 ${
                      accountDropdownOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>

                {accountDropdownOpen && (
                  <div className="absolute right-0 mt-2 w-52 max-w-[calc(100vw-1.5rem)] bg-white rounded-2xl shadow-xl border border-stone-200 py-2 z-50 divide-y divide-stone-100">
                    <div className="px-4 py-2 bg-stone-50/70 rounded-t-xl">
                      <p className="text-[11px] font-bold uppercase tracking-wider text-[#7A1020]">
                        Account
                      </p>
                      <p className="text-[10px] text-stone-500">
                        Login or create a guest account
                      </p>
                    </div>
                    <div className="py-1">
                      <button
                        type="button"
                        onClick={() => handleNavClick('login')}
                        className="w-full text-left px-4 py-2.5 text-xs font-semibold text-stone-700 hover:bg-[#FFF2F2] hover:text-[#7A1020] flex items-center gap-2.5 transition-colors"
                      >
                        <LogIn className="w-4 h-4 text-[#7A1020]" />
                        <span>Login</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleNavClick('register')}
                        className="w-full text-left px-4 py-2.5 text-xs font-semibold text-stone-700 hover:bg-[#FFF2F2] hover:text-[#7A1020] flex items-center gap-2.5 transition-colors"
                      >
                        <UserPlus className="w-4 h-4 text-[#9E741E]" />
                        <span>Register</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Desktop Primary CTA: "My Bookings" button */}
            <button
              onClick={() => handleNavClick('dashboard', 'bookings')}
              className="hidden lg:flex items-center gap-2 bg-[#7A1020] hover:bg-[#5A0815] text-white px-4 py-2.5 rounded-lg text-xs font-semibold shadow-xs transition-all hover:shadow-md"
            >
              <Calendar className="w-4 h-4 text-amber-200" />
              <span>My Bookings</span>
              {activeBookingsCount > 0 && (
                <span className="bg-[#C99A3A] text-[#3B0B12] text-[10px] font-bold px-1.5 py-0.5 rounded-full">
                  {activeBookingsCount}
                </span>
              )}
            </button>

            {/* Mobile/Tablet "Book" button (hidden on very narrow phones to prevent header crowding; always accessible in drawer) */}
            <button
              type="button"
              onClick={() => handleNavClick('booking-wizard')}
              className="hidden sm:flex lg:hidden items-center gap-1 bg-[#7A1020] hover:bg-[#5A0815] text-white px-3 py-2 rounded-lg text-xs font-bold shadow-xs active:scale-95 transition-transform shrink-0"
            >
              <Calendar className="w-3.5 h-3.5 text-amber-200" />
              <span>Book</span>
            </button>
          </div>
        </div>
      </div>

      {/* LUXURY SLIDE-OVER MOBILE MENU DRAWER (Portaled to document.body to escape backdrop-blur containing block) */}
      {typeof document !== 'undefined' &&
        createPortal(
          <div
            className={`fixed inset-0 z-[100] lg:hidden flex justify-start transition-opacity duration-250 ${
              mobileMenuOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
            }`}
            aria-hidden={!mobileMenuOpen}
          >
            {/* Dark Backdrop Overlay */}
            <div
              className="fixed inset-0 bg-black/60 backdrop-blur-xs transition-opacity duration-250"
              onClick={() => setMobileMenuOpen(false)}
              aria-hidden="true"
            />

            {/* Slide-over Drawer Panel from the LEFT (matching the left hamburger icon) */}
            <div
              role="dialog"
              aria-modal="true"
              aria-label="Mobile Navigation Menu"
              className={`relative w-[86vw] max-w-[330px] sm:max-w-sm bg-[#FFFDF8] h-dvh max-h-dvh shadow-2xl flex flex-col z-10 border-r border-[#E8E2DA] overflow-hidden transform transition-transform duration-300 ease-out ${
                mobileMenuOpen ? 'translate-x-0' : '-translate-x-full'
              }`}
            >
            {/* Drawer Top Header in Royal Maroon Gradient */}
            <div className="bg-gradient-to-br from-[#3B0B12] via-[#5A0815] to-[#26050B] text-white p-5 border-b border-[#C99A3A]/40 relative shrink-0">
              <div className="flex items-center justify-between">
                {/* Brand Identity */}
                <div className="flex items-center gap-2.5">
                  {logoUrl ? (
                    <div className="bg-[#FFFDF8] px-3 py-1.5 rounded-xl shadow-xs shrink-0 flex items-center justify-center">
                      <SafeImage
                        src={logoUrl}
                        alt={brandName || 'Surjiraj Marriage Lawn'}
                        fallbackLabel={brandInitials}
                        className="h-11 w-auto max-w-[160px] object-contain"
                      />
                    </div>
                  ) : (
                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#7A1020] to-[#3B0B12] border border-[#C99A3A] flex items-center justify-center shadow-xs">
                      <span className="font-serif font-bold text-amber-200 text-base">
                        {brandInitials}
                      </span>
                    </div>
                  )}
                  {(!logoUrl || showBrandText || showSubBrandText) && (
                    <div>
                      {(showBrandText || !logoUrl) && (
                        <h3 className="font-serif font-bold text-lg text-amber-100 leading-tight">
                          {brandName || 'SurziRaj'}
                        </h3>
                      )}
                      {showSubBrandText && (
                        <p className="text-[10px] uppercase tracking-widest text-[#DFBE72] font-semibold">
                          {subBrand}
                        </p>
                      )}
                    </div>
                  )}
                </div>

                {/* Close Drawer Button */}
                <button
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 active:bg-white/30 text-amber-100 flex items-center justify-center transition-colors focus:outline-hidden"
                  aria-label="Close menu"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* User Profile / Guest Card within Menu */}
              {isAuthenticated ? (
                <div className="mt-4 pt-3 border-t border-white/10 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5 min-w-0">
                    {user.profileImage ? (
                      <img
                        src={user.profileImage}
                        alt={user.name}
                        className="w-9 h-9 rounded-full object-cover border border-[#C99A3A] shrink-0"
                      />
                    ) : (
                      <div className="w-9 h-9 rounded-full bg-[#7A1020] border border-[#C99A3A] flex items-center justify-center text-amber-100 text-xs font-bold shrink-0">
                        {userInitials}
                      </div>
                    )}
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-white truncate">{user.name}</p>
                      <p className="text-[10px] text-amber-200/90 truncate flex items-center gap-1">
                        {user.isVerified ? (
                          <>
                            <ShieldCheck className="w-3 h-3 text-emerald-400 shrink-0" />
                            <span>Verified Host Member</span>
                          </>
                        ) : (
                          <>
                            <Clock className="w-3 h-3 text-amber-300 shrink-0" />
                            <span>Pending Verification</span>
                          </>
                        )}
                      </p>
                    </div>
                  </div>

                  <button
                    onClick={() => handleNavClick('dashboard', 'profile')}
                    className="text-[11px] font-semibold text-[#DFBE72] hover:text-white underline shrink-0"
                  >
                    Profile
                  </button>
                </div>
              ) : (
                <div className="mt-4 pt-3 border-t border-white/10 flex items-center gap-2">
                  <button
                    onClick={() => handleNavClick('login')}
                    className="flex-1 bg-white/15 hover:bg-white/25 text-white py-2 rounded-lg text-xs font-bold transition-colors flex items-center justify-center gap-1.5"
                  >
                    <LogIn className="w-3.5 h-3.5 text-amber-200" />
                    <span>Sign In</span>
                  </button>
                  <button
                    onClick={() => handleNavClick('register')}
                    className="flex-1 bg-[#C99A3A] hover:bg-[#DFBE72] text-[#3B0B12] py-2 rounded-lg text-xs font-bold transition-colors flex items-center justify-center gap-1.5"
                  >
                    <UserPlus className="w-3.5 h-3.5" />
                    <span>Register</span>
                  </button>
                </div>
              )}
            </div>

            {/* Scrollable Navigation Body */}
            <div className="grow overflow-y-auto overscroll-contain px-4 py-4 space-y-5">
              {/* PRIMARY NAVIGATION LINKS: Home, Venues, Catering, Event Management, Gallery, About, Contact */}
              <div>
                <div className="flex items-center justify-between mb-2.5 px-1">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-[#7A1020]">
                    Menu
                  </p>
                  <span className="text-[10px] text-stone-400 font-medium">Explore All</span>
                </div>

                <div className="space-y-1.5">
                  {navLinks.map((link) => {
                    const Icon = link.icon;
                    const isActive = currentTab === link.id;
                    return (
                      <button
                        key={link.key}
                        onClick={() => handleNavClick(link.id)}
                        className={`w-full flex items-center justify-between p-3 rounded-xl transition-all text-left group ${
                          isActive
                            ? 'bg-[#7A1020] text-white shadow-sm border border-[#C99A3A]/40'
                            : 'bg-white hover:bg-[#FFF2F2] text-stone-800 border border-stone-200/80 hover:border-[#7A1020]/40'
                        }`}
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <div
                            className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 transition-colors ${
                              isActive
                                ? 'bg-white/15 text-amber-200'
                                : 'bg-[#FFF2F2] text-[#7A1020] group-hover:bg-[#7A1020] group-hover:text-amber-100'
                            }`}
                          >
                            <Icon className="w-4.5 h-4.5" />
                          </div>
                          <div className="min-w-0">
                            <div className="flex items-center gap-2">
                              <span className="text-xs font-bold block truncate">{link.label}</span>
                              {link.badge && (
                                <span
                                  className={`text-[9px] font-semibold px-1.5 py-0.2 rounded-md ${
                                    isActive
                                      ? 'bg-amber-400/20 text-amber-200 border border-amber-300/30'
                                      : 'bg-stone-100 text-stone-500 border border-stone-200'
                                  }`}
                                >
                                  {link.badge}
                                </span>
                              )}
                            </div>
                            {link.subtitle && (
                              <span
                                className={`text-[10px] block truncate mt-0.5 ${
                                  isActive ? 'text-amber-100/80' : 'text-stone-400'
                                }`}
                              >
                                {link.subtitle}
                              </span>
                            )}
                          </div>
                        </div>
                        <ChevronRight
                          className={`w-4 h-4 shrink-0 transition-transform group-hover:translate-x-0.5 ${
                            isActive ? 'text-amber-200' : 'text-stone-400'
                          }`}
                        />
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* QUICK ACCESS USER TILES */}
              <div className="pt-2 border-t border-stone-200">
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#7A1020] mb-2.5 px-1">
                  My Bookings &amp; Account
                </p>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={() => handleNavClick('dashboard', 'bookings')}
                    className="p-3 bg-white rounded-xl border border-stone-200 hover:border-[#7A1020] text-left transition-all shadow-2xs group"
                  >
                    <div className="flex items-center justify-between mb-1.5">
                      <div className="w-7 h-7 rounded-lg bg-[#FFF2F2] text-[#7A1020] flex items-center justify-center group-hover:bg-[#7A1020] group-hover:text-white transition-colors">
                        <Calendar className="w-3.5 h-3.5" />
                      </div>
                      {activeBookingsCount > 0 && (
                        <span className="bg-[#7A1020] text-white text-[9px] font-bold px-1.5 py-0.2 rounded-full">
                          {activeBookingsCount}
                        </span>
                      )}
                    </div>
                    <span className="text-xs font-bold text-stone-800 block">My Bookings</span>
                    <span className="text-[10px] text-stone-500">History &amp; passes</span>
                  </button>

                  <button
                    onClick={() => handleNavClick('dashboard', 'wishlist')}
                    className="p-3 bg-white rounded-xl border border-stone-200 hover:border-[#7A1020] text-left transition-all shadow-2xs group"
                  >
                    <div className="flex items-center justify-between mb-1.5">
                      <div className="w-7 h-7 rounded-lg bg-amber-50 text-[#C99A3A] flex items-center justify-center group-hover:bg-[#C99A3A] group-hover:text-white transition-colors">
                        <Heart className="w-3.5 h-3.5" />
                      </div>
                      {wishlist.length > 0 && (
                        <span className="bg-[#C99A3A] text-[#3B0B12] text-[9px] font-bold px-1.5 py-0.2 rounded-full">
                          {wishlist.length}
                        </span>
                      )}
                    </div>
                    <span className="text-xs font-bold text-stone-800 block">Wishlist</span>
                    <span className="text-[10px] text-stone-500">Saved spaces</span>
                  </button>

                  <button
                    onClick={() => handleNavClick('dashboard', 'overview')}
                    className="p-3 bg-white rounded-xl border border-stone-200 hover:border-[#7A1020] text-left transition-all shadow-2xs group"
                  >
                    <div className="w-7 h-7 rounded-lg bg-stone-100 text-stone-700 flex items-center justify-center group-hover:bg-stone-800 group-hover:text-white transition-colors mb-1.5">
                      <User className="w-3.5 h-3.5" />
                    </div>
                    <span className="text-xs font-bold text-stone-800 block">Dashboard</span>
                    <span className="text-[10px] text-stone-500">Overview stats</span>
                  </button>

                  <button
                    onClick={() => handleNavClick('dashboard', 'password')}
                    className="p-3 bg-white rounded-xl border border-stone-200 hover:border-[#7A1020] text-left transition-all shadow-2xs group"
                  >
                    <div className="w-7 h-7 rounded-lg bg-emerald-50 text-emerald-700 flex items-center justify-center group-hover:bg-emerald-700 group-hover:text-white transition-colors mb-1.5">
                      <Lock className="w-3.5 h-3.5" />
                    </div>
                    <span className="text-xs font-bold text-stone-800 block">Security</span>
                    <span className="text-[10px] text-stone-500">Change Password</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Pinned Bottom Drawer Actions */}
            <div className="p-4 pb-[max(1rem,env(safe-area-inset-bottom))] bg-white border-t border-stone-200 space-y-2 shrink-0 shadow-md">
              <button
                type="button"
                onClick={() => handleNavClick('booking-wizard')}
                className="w-full bg-[#7A1020] hover:bg-[#5A0815] active:bg-[#43040c] text-white py-3 rounded-xl font-bold text-xs shadow-md transition-all flex items-center justify-center gap-2"
              >
                <Calendar className="w-4 h-4 text-amber-200" />
                <span>Book Event / Check Muhurat</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>

              {isAuthenticated && (
                <button
                  type="button"
                  onClick={handleSignOut}
                  className="w-full bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-700 py-2.5 rounded-xl font-semibold text-xs transition-colors flex items-center justify-center gap-2"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Sign Out</span>
                </button>
              )}

              <a
                href={`tel:${siteSettings.hotlinePhone.replace(/[^+\d]/g, '')}`}
                className="w-full bg-[#FFFDF8] border border-stone-300 hover:border-[#C99A3A] text-stone-800 py-2.5 rounded-xl font-semibold text-xs transition-colors flex items-center justify-center gap-2"
              >
                <Phone className="w-3.5 h-3.5 text-[#C99A3A]" />
                <span>Hotline: {siteSettings.hotlinePhone}</span>
              </a>
            </div>
          </div>
        </div>,
        document.body
      )}
    </header>
  );
};

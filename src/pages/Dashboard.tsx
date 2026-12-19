import React, { useState, useEffect } from 'react';
import { useBooking } from '../context/BookingContext';
import { VENUES } from '../data/venues';
import { Booking } from '../types';
import { InvoiceModal } from '../components/common/InvoiceModal';
import { changeStorefrontUserPassword } from '../lib/api';
import {
  Calendar,
  Clock,
  Users,
  CheckCircle2,
  AlertCircle,
  FileText,
  CreditCard,
  Lock,
  User,
  Heart,
  HelpCircle,
  ChevronRight,
  Printer,
  X,
  Phone,
  Mail,
  ShieldCheck,
  Plus,
  RefreshCw,
  Eye,
  EyeOff,
  Check,
  Star,
  LogOut,
} from 'lucide-react';

interface DashboardProps {
  initialSubTab?: string;
  onNavigate: (tab: string, param?: string) => void;
}

export const Dashboard: React.FC<DashboardProps> = ({ initialSubTab = 'overview', onNavigate }) => {
  const {
    user,
    authToken,
    logoutUser,
    refreshAuthUser,
    bookings,
    wishlist,
    toggleWishlist,
    updateUserProfile,
    payRemainingAmount,
    cancelBooking,
  } = useBooking();

  const [activeTab, setActiveTab] = useState<string>(initialSubTab);

  useEffect(() => {
    setActiveTab(initialSubTab);
  }, [initialSubTab]);

  useEffect(() => {
    void refreshAuthUser();
  }, [refreshAuthUser]);
  const [bookingFilter, setBookingFilter] = useState<'all' | 'upcoming' | 'completed' | 'cancelled'>('all');
  const [selectedBookingForInvoice, setSelectedBookingForInvoice] = useState<Booking | null>(null);
  const [selectedBookingDetails, setSelectedBookingDetails] = useState<Booking | null>(null);

  // Profile edit states
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [profileForm, setProfileForm] = useState({
    name: user.name,
    email: user.email,
    phone: user.phone,
    address: user.address,
    dateOfBirth: user.dateOfBirth || '15 Aug 1990',
    gender: user.gender || 'Male',
  });
  const [profileSuccessMsg, setProfileSuccessMsg] = useState('');

  useEffect(() => {
    setProfileForm({
      name: user.name,
      email: user.email,
      phone: user.phone,
      address: user.address,
      dateOfBirth: user.dateOfBirth || '15 Aug 1990',
      gender: user.gender || 'Male',
    });
  }, [user.name, user.email, user.phone, user.address, user.dateOfBirth, user.gender]);

  // Change password states
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passwordMsg, setPasswordMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Password visibility states
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  // Real-time password criteria tips evaluation
  const isLengthValid = newPassword.length >= 8;
  const hasUpperAndLower = /[a-z]/.test(newPassword) && /[A-Z]/.test(newPassword);
  const hasNumber = /\d/.test(newPassword);
  const hasSpecialChar = /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(newPassword);
  const passwordsMatch = newPassword.length > 0 && confirmPassword.length > 0 && newPassword === confirmPassword;

  const passedTipsCount = [isLengthValid, hasUpperAndLower, hasNumber, hasSpecialChar].filter(Boolean).length;
  const allTipsMet = isLengthValid && hasUpperAndLower && hasNumber && hasSpecialChar;
  const isPasswordFormComplete = currentPassword.trim().length > 0 && allTipsMet && passwordsMatch;

  // Support inquiry state
  const [supportMessage, setSupportMessage] = useState('');
  const [supportSent, setSupportSent] = useState(false);

  const totalCount = bookings.length;
  const upcomingCount = bookings.filter((b) => b.status === 'Upcoming' || b.status === 'Confirmed').length;
  const completedCount = bookings.filter((b) => b.status === 'Completed').length;
  const cancelledCount = bookings.filter((b) => b.status === 'Cancelled').length;

  const filteredBookings = bookings.filter((b) => {
    if (bookingFilter === 'all') return true;
    if (bookingFilter === 'upcoming') return b.status === 'Upcoming' || b.status === 'Confirmed';
    if (bookingFilter === 'completed') return b.status === 'Completed';
    if (bookingFilter === 'cancelled') return b.status === 'Cancelled';
    return true;
  });

  const nextUpcomingBooking = bookings.find((b) => b.status === 'Upcoming' || b.status === 'Confirmed');

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    updateUserProfile(profileForm);
    setIsEditingProfile(false);
    setProfileSuccessMsg('Profile information updated successfully!');
    setTimeout(() => setProfileSuccessMsg(''), 4000);
  };

  const handlePasswordUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentPassword.trim()) {
      setPasswordMsg({ type: 'error', text: 'Please enter your current password.' });
      return;
    }
    if (!isLengthValid) {
      setPasswordMsg({ type: 'error', text: 'Password must be at least 8 characters long.' });
      return;
    }
    if (!hasUpperAndLower) {
      setPasswordMsg({ type: 'error', text: 'Password must include both uppercase and lowercase letters.' });
      return;
    }
    if (!hasNumber) {
      setPasswordMsg({ type: 'error', text: 'Password must include at least one number.' });
      return;
    }
    if (!hasSpecialChar) {
      setPasswordMsg({ type: 'error', text: 'Password must include at least one special character (@, #, $, %, etc.).' });
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordMsg({ type: 'error', text: 'Confirm password does not match new password.' });
      return;
    }

    if (authToken) {
      try {
        await changeStorefrontUserPassword(authToken, currentPassword, newPassword);
      } catch (err) {
        setPasswordMsg({
          type: 'error',
          text: err instanceof Error ? err.message : 'Unable to update password right now.',
        });
        return;
      }
    }

    setPasswordMsg({ type: 'success', text: 'Password changed successfully! Your account is now secured.' });
    setCurrentPassword('');
    setNewPassword('');
    setConfirmPassword('');
    setTimeout(() => setPasswordMsg(null), 5000);
  };

  const handleSupportSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSupportSent(true);
    setSupportMessage('');
    setTimeout(() => setSupportSent(false), 5000);
  };

  return (
    <div className="pb-24 bg-[#FCFAF7] min-h-screen">
      {/* Top Banner with Welcome Santosh */}
      <div className="bg-[#3B0B12] text-white py-10 px-4 sm:px-6 lg:px-8 border-b border-[#C99A3A]/40 relative overflow-hidden">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center justify-between gap-4 relative z-10">
          <div>
            <h1 className="font-serif text-2xl sm:text-4xl font-extrabold text-amber-100">
              Welcome Back, {user.name.split(' ')[0]}!
            </h1>
            <p className="text-xs sm:text-sm text-stone-300 mt-1">
              Manage your bookings and create more memorable moments with SurziRaj.
            </p>
          </div>

          <div className="hidden lg:flex items-center gap-4">
            <span className="font-cursive text-2xl text-amber-300">
              Good Events Happier You ♥
            </span>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Left Sidebar Navigation */}
          <div className="lg:col-span-3 space-y-6">
            {/* User Profile Card */}
            <div className="bg-white rounded-2xl border border-stone-200 p-5 shadow-xs text-center">
              <div className="relative w-20 h-20 mx-auto">
                {user.profileImage ? (
                  <img
                    src={user.profileImage}
                    alt={user.name}
                    className="w-full h-full rounded-full object-cover border-2 border-[#C99A3A] shadow-xs"
                  />
                ) : (
                  <div className="w-full h-full rounded-full bg-gradient-to-br from-[#7A1020] to-[#3B0B12] border-2 border-[#C99A3A] shadow-xs flex items-center justify-center text-amber-100 font-serif font-bold text-2xl">
                    {(user.name || 'U')
                      .split(/\s+/)
                      .map((w) => w[0] || '')
                      .join('')
                      .slice(0, 2)
                      .toUpperCase()}
                  </div>
                )}
                <span
                  className={`absolute bottom-0 right-0 w-5 h-5 border-2 border-white rounded-full flex items-center justify-center text-white text-[10px] font-bold ${
                    user.isVerified ? 'bg-emerald-600' : 'bg-amber-500'
                  }`}
                  title={user.isVerified ? 'Verified User' : 'Pending Verification'}
                >
                  {user.isVerified ? '✓' : '…'}
                </span>
              </div>
              <h2 className="font-serif text-base font-bold text-stone-900 mt-3">{user.name}</h2>
              <p className="text-xs text-stone-500 truncate">{user.email}</p>
              {user.isVerified ? (
                <span className="inline-block bg-emerald-50 text-emerald-800 text-[10px] font-bold px-2 py-0.5 rounded-md mt-2 border border-emerald-200">
                  Verified Customer
                </span>
              ) : (
                <span className="inline-block bg-amber-50 text-amber-800 text-[10px] font-bold px-2 py-0.5 rounded-md mt-2 border border-amber-200">
                  Pending Verification
                </span>
              )}
            </div>

            {/* Nav Menu Links */}
            <div className="bg-white rounded-2xl border border-stone-200 p-3 shadow-xs space-y-1 text-xs">
              {[
                { id: 'overview', label: 'Dashboard', icon: Calendar },
                { id: 'bookings', label: `My Bookings (${bookings.length})`, icon: Calendar },
                { id: 'profile', label: 'My Profile', icon: User },
                { id: 'password', label: 'Change Password', icon: Lock },
                { id: 'wishlist', label: `Saved Venues (${wishlist.length})`, icon: Heart },
                { id: 'payment-methods', label: 'Payment Methods', icon: CreditCard },
                { id: 'support', label: 'Help & Support', icon: HelpCircle },
              ].map((item) => {
                const Icon = item.icon;
                const isSelected = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => setActiveTab(item.id)}
                    className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl transition-all ${
                      isSelected
                        ? 'bg-[#FFF2F2] text-[#7A1020] font-bold shadow-2xs'
                        : 'text-stone-700 hover:bg-stone-50 hover:text-stone-900 font-medium'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <Icon className="w-4 h-4" />
                      <span>{item.label}</span>
                    </div>
                    {isSelected && <ChevronRight className="w-3.5 h-3.5" />}
                  </button>
                );
              })}

              <div className="pt-2 mt-2 border-t border-stone-100">
                <button
                  onClick={async () => {
                    await logoutUser();
                    onNavigate('home');
                  }}
                  className="w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-rose-700 hover:bg-rose-50 font-semibold transition-all"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Sign Out</span>
                </button>
              </div>
            </div>

            {/* Cursive Quote Widget */}
            <div className="bg-[#FFFDF8] p-4 rounded-xl border border-stone-200 text-center">
              <p className="font-cursive text-base text-amber-800">
                &ldquo;Celebrations Are Happier When Shared&rdquo;
              </p>
              <p className="text-[10px] text-stone-400 uppercase font-semibold mt-1">
                SurziRaj Marriage &amp; Lounge
              </p>
            </div>
          </div>

          {/* Main Center Content Column */}
          <div className="lg:col-span-6 space-y-6">
            {/* KPI Stat Cards matching Mockups (Screens 12, 16, 20) */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
              <div className="bg-white p-4 rounded-2xl border border-stone-200 shadow-2xs flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#FFF2F2] text-[#7A1020] flex items-center justify-center font-bold">
                  <Calendar className="w-5 h-5" />
                </div>
                <div>
                  <span className="font-serif text-xl font-extrabold text-stone-900 block">{totalCount}</span>
                  <span className="text-[11px] text-stone-500 font-medium">Total Bookings</span>
                </div>
              </div>

              <div className="bg-white p-4 rounded-2xl border border-stone-200 shadow-2xs flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center font-bold">
                  <Clock className="w-5 h-5" />
                </div>
                <div>
                  <span className="font-serif text-xl font-extrabold text-stone-900 block">{upcomingCount}</span>
                  <span className="text-[11px] text-stone-500 font-medium">Upcoming</span>
                </div>
              </div>

              <div className="bg-white p-4 rounded-2xl border border-stone-200 shadow-2xs flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-700 flex items-center justify-center font-bold">
                  <CheckCircle2 className="w-5 h-5" />
                </div>
                <div>
                  <span className="font-serif text-xl font-extrabold text-stone-900 block">{completedCount}</span>
                  <span className="text-[11px] text-stone-500 font-medium">Completed</span>
                </div>
              </div>

              <div className="bg-white p-4 rounded-2xl border border-stone-200 shadow-2xs flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-red-50 text-red-700 flex items-center justify-center font-bold">
                  <AlertCircle className="w-5 h-5" />
                </div>
                <div>
                  <span className="font-serif text-xl font-extrabold text-stone-900 block">{cancelledCount}</span>
                  <span className="text-[11px] text-stone-500 font-medium">Cancelled</span>
                </div>
              </div>
            </div>

            {/* TAB: Bookings or Overview */}
            {(activeTab === 'overview' || activeTab === 'bookings') && (
              <div className="space-y-4">
                {/* Header with "+ Book a New Event" */}
                <div className="bg-white p-5 rounded-2xl border border-stone-200 shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <h2 className="font-serif text-lg font-bold text-stone-900">
                      My Bookings
                    </h2>
                    <p className="text-xs text-stone-500">
                      View and manage all your event bookings, payments and invoices.
                    </p>
                  </div>
                  <button
                    onClick={() => onNavigate('booking-wizard')}
                    className="bg-[#7A1020] hover:bg-[#5A0815] text-white px-4 py-2.5 rounded-xl text-xs font-bold shadow-xs flex items-center gap-2 transition-all shrink-0"
                  >
                    <Plus className="w-4 h-4" /> Book a New Event
                  </button>
                </div>

                {/* Sub-Filter Tabs */}
                <div className="flex items-center gap-2 text-xs overflow-x-auto pb-1">
                  {[
                    { id: 'all', label: `All Bookings (${totalCount})` },
                    { id: 'upcoming', label: `Upcoming (${upcomingCount})` },
                    { id: 'completed', label: `Completed (${completedCount})` },
                    { id: 'cancelled', label: `Cancelled (${cancelledCount})` },
                  ].map((f) => (
                    <button
                      key={f.id}
                      onClick={() => setBookingFilter(f.id as any)}
                      className={`px-3.5 py-1.5 rounded-lg font-semibold transition-colors whitespace-nowrap ${
                        bookingFilter === f.id
                          ? 'bg-[#7A1020] text-white'
                          : 'bg-white border border-stone-200 text-stone-700 hover:bg-stone-50'
                      }`}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>

                {/* Bookings Card List */}
                <div className="space-y-4">
                  {filteredBookings.length === 0 ? (
                    <div className="bg-white p-12 text-center rounded-2xl border border-stone-200">
                      <p className="font-serif text-base font-bold text-stone-800">No bookings in this category</p>
                      <p className="text-xs text-stone-500 mt-1">Create a new celebration booking today!</p>
                      <button
                        onClick={() => onNavigate('booking-wizard')}
                        className="mt-4 bg-[#7A1020] text-white px-4 py-2 rounded-lg text-xs font-bold"
                      >
                        Book an Event
                      </button>
                    </div>
                  ) : (
                    filteredBookings.map((b) => {
                      const isUpcoming = b.status === 'Upcoming' || b.status === 'Confirmed';
                      const isCompleted = b.status === 'Completed';
                      const isCancelled = b.status === 'Cancelled';

                      return (
                        <div
                          key={b.id}
                          className="bg-white rounded-2xl border border-stone-200 p-5 shadow-xs hover:shadow-md transition-shadow space-y-4"
                        >
                          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-stone-100 pb-3">
                            <div className="flex items-center gap-3">
                              <img
                                src={b.venueImage}
                                alt={b.venueName}
                                className="w-14 h-14 rounded-xl object-cover"
                              />
                              <div>
                                <h3 className="font-serif font-bold text-stone-900 text-sm">
                                  {b.venueName}
                                </h3>
                                <p className="text-[11px] text-stone-500">
                                  {b.venueType} · {b.eventType} ({b.eventName})
                                </p>
                              </div>
                            </div>

                            <div className="flex sm:flex-col items-end justify-between sm:justify-start">
                              <span
                                className={`text-[10px] font-bold uppercase px-2.5 py-1 rounded-md ${
                                  isUpcoming
                                    ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                                    : isCompleted
                                    ? 'bg-blue-50 text-blue-800 border border-blue-200'
                                    : 'bg-red-50 text-red-800 border border-red-200'
                                }`}
                              >
                                ● {b.status}
                              </span>
                              <span className="text-[10px] text-stone-400 font-mono mt-1">
                                ID: {b.bookingNumber}
                              </span>
                            </div>
                          </div>

                          {/* Event Specs */}
                          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs text-stone-600 bg-stone-50 p-3 rounded-xl border border-stone-100">
                            <div>
                              <span className="text-[10px] text-stone-400 block uppercase font-bold">Event Date</span>
                              <span className="font-semibold text-stone-900">{b.eventDate}</span>
                            </div>
                            <div>
                              <span className="text-[10px] text-stone-400 block uppercase font-bold">Timing</span>
                              <span className="font-semibold text-stone-900">{b.startTime} - {b.endTime}</span>
                            </div>
                            <div>
                              <span className="text-[10px] text-stone-400 block uppercase font-bold">Guests</span>
                              <span className="font-semibold text-stone-900">{b.guestCount} Guests</span>
                            </div>
                            <div>
                              <span className="text-[10px] text-stone-400 block uppercase font-bold">Total Amount</span>
                              <span className="font-bold text-[#7A1020] font-mono">₹{b.totalAmount.toLocaleString('en-IN')}</span>
                            </div>
                          </div>

                          {/* Action Buttons */}
                          <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                            <div className="text-xs text-stone-500">
                              Payment: <span className="font-semibold text-stone-800">{b.paymentStatus}</span> (Paid: ₹{b.amountPaid.toLocaleString('en-IN')})
                            </div>

                            <div className="flex items-center gap-2">
                              <button
                                onClick={() => setSelectedBookingDetails(b)}
                                className="px-3 py-1.5 border border-stone-300 hover:border-stone-400 rounded-lg text-xs font-semibold text-stone-700 hover:text-stone-900"
                              >
                                View Details
                              </button>
                              <button
                                onClick={() => setSelectedBookingForInvoice(b)}
                                className="px-3 py-1.5 border border-stone-300 hover:border-stone-400 rounded-lg text-xs font-semibold text-stone-700 hover:text-stone-900 flex items-center gap-1.5"
                              >
                                <Printer className="w-3.5 h-3.5 text-[#7A1020]" />
                                Invoice
                              </button>

                              {b.amountDue > 0 && isUpcoming && (
                                <button
                                  onClick={() => payRemainingAmount(b.id)}
                                  className="bg-[#7A1020] hover:bg-[#5A0815] text-white px-3 py-1.5 rounded-lg text-xs font-bold shadow-2xs"
                                >
                                  Pay Balance (₹{b.amountDue.toLocaleString('en-IN')})
                                </button>
                              )}

                              {isCancelled && (
                                <button
                                  onClick={() => onNavigate('booking-wizard')}
                                  className="bg-stone-800 hover:bg-black text-white px-3 py-1.5 rounded-lg text-xs font-bold"
                                >
                                  Rebook Venue
                                </button>
                              )}
                            </div>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            )}

            {/* TAB: Profile Information */}
            {activeTab === 'profile' && (
              <div className="bg-white rounded-2xl border border-stone-200 p-6 shadow-xs space-y-6">
                <div className="flex items-center justify-between border-b border-stone-100 pb-3">
                  <div>
                    <h2 className="font-serif text-lg font-bold text-stone-900">
                      Profile Information
                    </h2>
                    <p className="text-xs text-stone-500">Keep your personal information up to date.</p>
                  </div>
                  <button
                    onClick={() => setIsEditingProfile(!isEditingProfile)}
                    className="text-xs font-bold text-[#7A1020] hover:underline"
                  >
                    {isEditingProfile ? 'Cancel' : 'Edit Profile'}
                  </button>
                </div>

                {profileSuccessMsg && (
                  <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs rounded-xl flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span>{profileSuccessMsg}</span>
                  </div>
                )}

                <form onSubmit={handleSaveProfile} className="space-y-4 text-xs">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block font-bold text-stone-600 mb-1">Full Name</label>
                      <input
                        type="text"
                        disabled={!isEditingProfile}
                        value={profileForm.name}
                        onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })}
                        className="w-full bg-stone-50 border border-stone-300 rounded-lg p-2.5 font-medium disabled:opacity-75"
                        required
                      />
                    </div>
                    <div>
                      <label className="block font-bold text-stone-600 mb-1">Email Address</label>
                      <input
                        type="email"
                        disabled={!isEditingProfile}
                        value={profileForm.email}
                        onChange={(e) => setProfileForm({ ...profileForm, email: e.target.value })}
                        className="w-full bg-stone-50 border border-stone-300 rounded-lg p-2.5 font-medium disabled:opacity-75"
                        required
                      />
                    </div>
                    <div>
                      <label className="block font-bold text-stone-600 mb-1">Mobile Number</label>
                      <input
                        type="tel"
                        disabled={!isEditingProfile}
                        value={profileForm.phone}
                        onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })}
                        className="w-full bg-stone-50 border border-stone-300 rounded-lg p-2.5 font-medium disabled:opacity-75"
                        required
                      />
                    </div>
                    <div>
                      <label className="block font-bold text-stone-600 mb-1">Date of Birth</label>
                      <input
                        type="text"
                        disabled={!isEditingProfile}
                        value={profileForm.dateOfBirth}
                        onChange={(e) => setProfileForm({ ...profileForm, dateOfBirth: e.target.value })}
                        className="w-full bg-stone-50 border border-stone-300 rounded-lg p-2.5 font-medium disabled:opacity-75"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block font-bold text-stone-600 mb-1">Address</label>
                    <textarea
                      rows={2}
                      disabled={!isEditingProfile}
                      value={profileForm.address}
                      onChange={(e) => setProfileForm({ ...profileForm, address: e.target.value })}
                      className="w-full bg-stone-50 border border-stone-300 rounded-lg p-2.5 font-medium disabled:opacity-75"
                    />
                  </div>

                  {isEditingProfile && (
                    <div className="pt-2">
                      <button
                        type="submit"
                        className="bg-[#7A1020] text-white font-bold px-6 py-2.5 rounded-lg text-xs shadow-xs"
                      >
                        Save Profile Changes
                      </button>
                    </div>
                  )}
                </form>
              </div>
            )}

            {/* TAB: Change Password */}
            {activeTab === 'password' && (
              <div className="bg-white rounded-2xl border border-stone-200 p-6 sm:p-7 shadow-xs space-y-6 max-w-xl">
                <div className="border-b border-stone-100 pb-3">
                  <h2 className="font-serif text-lg font-bold text-stone-900">
                    Change Password
                  </h2>
                  <p className="text-xs text-stone-500">Keep your account secure with a strong password.</p>
                </div>

                {passwordMsg && (
                  <div
                    className={`p-3.5 rounded-xl border text-xs flex items-center gap-2.5 ${
                      passwordMsg.type === 'success'
                        ? 'bg-emerald-50 border-emerald-300 text-emerald-800'
                        : 'bg-rose-50 border-rose-300 text-rose-800'
                    }`}
                  >
                    {passwordMsg.type === 'success' ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                    ) : (
                      <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
                    )}
                    <span>{passwordMsg.text}</span>
                  </div>
                )}

                <form onSubmit={handlePasswordUpdate} className="space-y-4 text-xs">
                  {/* Current Password */}
                  <div>
                    <label className="block font-bold text-stone-600 mb-1">Current Password *</label>
                    <div className="relative">
                      <input
                        type={showCurrentPassword ? 'text' : 'password'}
                        value={currentPassword}
                        onChange={(e) => setCurrentPassword(e.target.value)}
                        placeholder="Enter current password"
                        className="w-full bg-stone-50 border border-stone-300 rounded-lg pl-3 pr-10 py-2.5 font-medium text-stone-800 focus:outline-hidden focus:border-[#7A1020]"
                        required
                      />
                      <button
                        type="button"
                        onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                        className="absolute right-3 top-2.5 text-stone-400 hover:text-stone-700 transition-colors"
                        aria-label="Toggle current password visibility"
                      >
                        {showCurrentPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>

                  {/* New Password */}
                  <div>
                    <label className="block font-bold text-stone-600 mb-1">New Password *</label>
                    <div className="relative">
                      <input
                        type={showNewPassword ? 'text' : 'password'}
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        placeholder="Create strong new password"
                        className="w-full bg-stone-50 border border-stone-300 rounded-lg pl-3 pr-10 py-2.5 font-medium text-stone-800 focus:outline-hidden focus:border-[#7A1020]"
                        required
                      />
                      <button
                        type="button"
                        onClick={() => setShowNewPassword(!showNewPassword)}
                        className="absolute right-3 top-2.5 text-stone-400 hover:text-stone-700 transition-colors"
                        aria-label="Toggle new password visibility"
                      >
                        {showNewPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>

                  {/* Confirm New Password */}
                  <div>
                    <label className="block font-bold text-stone-600 mb-1">Confirm New Password *</label>
                    <div className="relative">
                      <input
                        type={showConfirmPassword ? 'text' : 'password'}
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        placeholder="Re-enter new password"
                        className="w-full bg-stone-50 border border-stone-300 rounded-lg pl-3 pr-10 py-2.5 font-medium text-stone-800 focus:outline-hidden focus:border-[#7A1020]"
                        required
                      />
                      <button
                        type="button"
                        onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                        className="absolute right-3 top-2.5 text-stone-400 hover:text-stone-700 transition-colors"
                        aria-label="Toggle confirm password visibility"
                      >
                        {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>

                  {/* Password Tips: Dynamically Checked and Green as User Fulfills Each Tip */}
                  <div className="bg-[#FFFDF8] p-4 rounded-xl border border-[#E8E2DA] space-y-3 shadow-2xs">
                    <div className="flex items-center justify-between border-b border-stone-100 pb-2">
                      <p className="font-bold text-stone-800 flex items-center gap-1.5">
                        <ShieldCheck className="w-4 h-4 text-[#C99A3A]" />
                        <span>Password Tips:</span>
                      </p>
                      <span
                        className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full border transition-all ${
                          passedTipsCount === 4
                            ? 'bg-emerald-100 text-emerald-800 border-emerald-300'
                            : passedTipsCount >= 2
                            ? 'bg-amber-50 text-amber-800 border-amber-200'
                            : newPassword.length > 0
                            ? 'bg-rose-50 text-rose-700 border-rose-200'
                            : 'bg-stone-100 text-stone-500 border-stone-200'
                        }`}
                      >
                        {passedTipsCount === 4 ? 'All Tips Fulfilled ✓' : `${passedTipsCount} of 4 tips fulfilled`}
                      </span>
                    </div>

                    {/* Progress indicator bar */}
                    <div className="w-full bg-stone-100 h-1.5 rounded-full overflow-hidden border border-stone-200/60">
                      <div
                        className={`h-full transition-all duration-300 ${
                          passedTipsCount === 4
                            ? 'bg-emerald-600 w-full'
                            : passedTipsCount === 3
                            ? 'bg-amber-500 w-3/4'
                            : passedTipsCount === 2
                            ? 'bg-amber-400 w-2/4'
                            : passedTipsCount === 1
                            ? 'bg-rose-500 w-1/4'
                            : 'w-0'
                        }`}
                      />
                    </div>

                    {/* One-by-one tips checklist */}
                    <ul className="space-y-1.5 text-xs">
                      {/* Tip 1: Length */}
                      <li
                        className={`flex items-center gap-2.5 p-2 rounded-lg transition-all duration-200 ${
                          isLengthValid
                            ? 'bg-emerald-50 text-emerald-800 border border-emerald-200 font-semibold'
                            : 'bg-stone-50/70 text-stone-500 border border-transparent'
                        }`}
                      >
                        {isLengthValid ? (
                          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                        ) : (
                          <div className="w-4 h-4 rounded-full border border-stone-300 flex items-center justify-center shrink-0">
                            <span className="w-1.5 h-1.5 rounded-full bg-stone-300" />
                          </div>
                        )}
                        <span>Use at least 8 characters</span>
                      </li>

                      {/* Tip 2: Uppercase and Lowercase */}
                      <li
                        className={`flex items-center gap-2.5 p-2 rounded-lg transition-all duration-200 ${
                          hasUpperAndLower
                            ? 'bg-emerald-50 text-emerald-800 border border-emerald-200 font-semibold'
                            : 'bg-stone-50/70 text-stone-500 border border-transparent'
                        }`}
                      >
                        {hasUpperAndLower ? (
                          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                        ) : (
                          <div className="w-4 h-4 rounded-full border border-stone-300 flex items-center justify-center shrink-0">
                            <span className="w-1.5 h-1.5 rounded-full bg-stone-300" />
                          </div>
                        )}
                        <span>Include both uppercase and lowercase letters</span>
                      </li>

                      {/* Tip 3: Numbers */}
                      <li
                        className={`flex items-center gap-2.5 p-2 rounded-lg transition-all duration-200 ${
                          hasNumber
                            ? 'bg-emerald-50 text-emerald-800 border border-emerald-200 font-semibold'
                            : 'bg-stone-50/70 text-stone-500 border border-transparent'
                        }`}
                      >
                        {hasNumber ? (
                          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                        ) : (
                          <div className="w-4 h-4 rounded-full border border-stone-300 flex items-center justify-center shrink-0">
                            <span className="w-1.5 h-1.5 rounded-full bg-stone-300" />
                          </div>
                        )}
                        <span>Include at least one number (0-9)</span>
                      </li>

                      {/* Tip 4: Special Characters */}
                      <li
                        className={`flex items-center gap-2.5 p-2 rounded-lg transition-all duration-200 ${
                          hasSpecialChar
                            ? 'bg-emerald-50 text-emerald-800 border border-emerald-200 font-semibold'
                            : 'bg-stone-50/70 text-stone-500 border border-transparent'
                        }`}
                      >
                        {hasSpecialChar ? (
                          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                        ) : (
                          <div className="w-4 h-4 rounded-full border border-stone-300 flex items-center justify-center shrink-0">
                            <span className="w-1.5 h-1.5 rounded-full bg-stone-300" />
                          </div>
                        )}
                        <span>Include at least one special character (@, #, $, %, etc.)</span>
                      </li>

                      {/* Bonus Tip: Password Confirmation Match */}
                      {confirmPassword.length > 0 && (
                        <li
                          className={`flex items-center gap-2.5 p-2 rounded-lg transition-all duration-200 ${
                            passwordsMatch
                              ? 'bg-emerald-50 text-emerald-800 border border-emerald-200 font-semibold'
                              : 'bg-rose-50 text-rose-700 border border-rose-200'
                          }`}
                        >
                          {passwordsMatch ? (
                            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                          ) : (
                            <div className="w-4 h-4 rounded-full border border-rose-300 flex items-center justify-center shrink-0 text-[10px] text-rose-600">
                              ✕
                            </div>
                          )}
                          <span>
                            {passwordsMatch ? 'Both passwords match perfectly' : 'Passwords do not match yet'}
                          </span>
                        </li>
                      )}
                    </ul>
                  </div>

                  <div className="pt-2">
                    <button
                      type="submit"
                      disabled={!isPasswordFormComplete}
                      className={`w-full sm:w-auto px-6 py-3 rounded-xl font-bold text-xs shadow-sm transition-all flex items-center justify-center gap-2 ${
                        isPasswordFormComplete
                          ? 'bg-[#7A1020] hover:bg-[#5A0815] text-white cursor-pointer shadow-md'
                          : 'bg-stone-200 text-stone-400 cursor-not-allowed'
                      }`}
                    >
                      <Lock className="w-4 h-4 text-amber-200" />
                      <span>Update Password</span>
                    </button>
                  </div>
                </form>
              </div>
            )}

            {/* TAB: Saved Venues / Wishlist */}
            {activeTab === 'wishlist' && (
              <div className="space-y-4">
                <div className="bg-white p-5 rounded-2xl border border-stone-200 shadow-2xs">
                  <h2 className="font-serif text-lg font-bold text-stone-900">
                    Saved Venues ({wishlist.length})
                  </h2>
                  <p className="text-xs text-stone-500">Venues you bookmarked for upcoming celebrations.</p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {wishlist.map((venueId) => {
                    const v = VENUES.find((ven) => ven.id === venueId);
                    if (!v) return null;
                    return (
                      <div key={v.id} className="bg-white rounded-2xl border border-stone-200 p-4 shadow-xs flex flex-col justify-between">
                        <div>
                          <img src={v.images[0]} alt={v.name} className="w-full h-32 rounded-xl object-cover mb-3" />
                          <h3 className="font-serif font-bold text-sm text-stone-900">{v.name}</h3>
                          <p className="text-xs text-stone-500">{v.venueType} · Max {v.capacityMax} Guests</p>
                          <p className="text-xs font-bold text-[#7A1020] mt-2">
                            ₹{v.startingPrice.toLocaleString('en-IN')} /day
                          </p>
                        </div>
                        <div className="mt-4 pt-3 border-t border-stone-100 flex items-center justify-between">
                          <button
                            onClick={() => toggleWishlist(v.id)}
                            className="text-xs text-red-600 hover:underline"
                          >
                            Remove
                          </button>
                          <button
                            onClick={() => {
                              onNavigate('venue-details', v.slug);
                            }}
                            className="bg-[#7A1020] text-white px-3 py-1.5 rounded-lg text-xs font-bold"
                          >
                            Book Now
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* TAB: Support / Help */}
            {activeTab === 'support' && (
              <div className="bg-white rounded-2xl border border-stone-200 p-6 shadow-xs space-y-6">
                <div className="border-b border-stone-100 pb-3">
                  <h2 className="font-serif text-lg font-bold text-stone-900">
                    Dedicated Host Support
                  </h2>
                  <p className="text-xs text-stone-500">
                    Need help modifying a date, upgrading catering, or coordinating stage decor? We are here 24/7.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                  <div className="p-4 bg-stone-50 rounded-xl border border-stone-200 space-y-1">
                    <Phone className="w-4 h-4 text-[#C99A3A]" />
                    <p className="font-bold text-stone-900">Direct VIP Concierge</p>
                    <p className="text-stone-600">+91 98765 43210</p>
                    <p className="text-[10px] text-stone-400">Available 9:00 AM - 9:00 PM</p>
                  </div>
                  <div className="p-4 bg-stone-50 rounded-xl border border-stone-200 space-y-1">
                    <Mail className="w-4 h-4 text-[#C99A3A]" />
                    <p className="font-bold text-stone-900">Email Support</p>
                    <p className="text-stone-600">support@surziraj.com</p>
                    <p className="text-[10px] text-stone-400">Response within 2 hours</p>
                  </div>
                </div>

                <form onSubmit={handleSupportSubmit} className="space-y-3 text-xs">
                  <label className="block font-bold text-stone-700">Send an inquiry to our wedding operations team:</label>
                  <textarea
                    rows={4}
                    required
                    value={supportMessage}
                    onChange={(e) => setSupportMessage(e.target.value)}
                    placeholder="Describe your request or reference your Booking ID..."
                    className="w-full bg-stone-50 border border-stone-300 rounded-xl p-3"
                  />
                  <button
                    type="submit"
                    className="bg-[#7A1020] text-white font-bold px-6 py-2.5 rounded-lg"
                  >
                    Submit Support Ticket
                  </button>
                  {supportSent && (
                    <p className="text-emerald-700 font-semibold mt-2">
                      Thank you! Your ticket has been logged with reference #SR-SUP-9012. Our coordinator will call you.
                    </p>
                  )}
                </form>
              </div>
            )}
          </div>

          {/* Right Sidebar: Upcoming Event + Calendar + Need Help */}
          <div className="lg:col-span-3 space-y-6">
            {/* Upcoming Event Card matching Mockup */}
            {nextUpcomingBooking && (
              <div className="bg-[#FFFDF8] rounded-2xl border border-[#E8E2DA] p-5 shadow-xs space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] uppercase font-bold text-[#C99A3A] tracking-wider">
                    Upcoming Event
                  </span>
                  <span className="text-[11px] text-stone-400">
                    {nextUpcomingBooking.eventDate}
                  </span>
                </div>

                <img
                  src={nextUpcomingBooking.venueImage}
                  alt={nextUpcomingBooking.venueName}
                  className="w-full h-28 rounded-xl object-cover"
                />

                <div>
                  <h3 className="font-serif font-bold text-stone-900 text-sm">{nextUpcomingBooking.venueName}</h3>
                  <p className="text-xs text-stone-600">{nextUpcomingBooking.eventName}</p>
                  <p className="text-xs text-stone-500 mt-1 flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-[#C99A3A]" /> {nextUpcomingBooking.startTime} - {nextUpcomingBooking.endTime}
                  </p>
                  <p className="text-xs text-stone-500 flex items-center gap-1.5">
                    <Users className="w-3.5 h-3.5 text-[#C99A3A]" /> {nextUpcomingBooking.guestCount} Guests
                  </p>
                </div>

                <div className="border-t border-stone-200 pt-3 flex justify-between items-center">
                  <span className="font-mono text-sm font-bold text-[#7A1020]">
                    ₹{nextUpcomingBooking.totalAmount.toLocaleString('en-IN')}
                  </span>
                  <button
                    onClick={() => setSelectedBookingDetails(nextUpcomingBooking)}
                    className="text-xs font-bold text-[#7A1020] hover:underline"
                  >
                    View Details →
                  </button>
                </div>
              </div>
            )}

            {/* Interactive Calendar Widget matching Mockup */}
            <div className="bg-white rounded-2xl border border-stone-200 p-5 shadow-xs text-center space-y-3">
              <div className="flex items-center justify-between text-xs font-bold text-stone-800">
                <span className="flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5 text-[#7A1020]" /> December 2026
                </span>
                <span className="text-[10px] text-[#7A1020] font-semibold">1 Event Booked</span>
              </div>

              <div className="grid grid-cols-7 gap-1 text-[10px] font-semibold text-stone-400 pt-1">
                <span>Su</span><span>Mo</span><span>Tu</span><span>We</span><span>Th</span><span>Fr</span><span>Sa</span>
              </div>
              <div className="grid grid-cols-7 gap-1 text-xs text-stone-700">
                <span className="text-stone-300">29</span><span className="text-stone-300">30</span>
                <span>1</span><span>2</span><span>3</span><span>4</span><span>5</span>
                <span>6</span><span>7</span><span>8</span><span>9</span><span>10</span><span>11</span><span>12</span>
                <span>13</span><span>14</span><span>15</span><span>16</span><span>17</span><span>18</span><span>19</span>
                <span>20</span><span>21</span><span>22</span><span>23</span><span>24</span>
                {/* Booked Date Highlight 25th */}
                <span className="bg-[#7A1020] text-amber-200 font-bold rounded-md shadow-xs" title="Royal Grand Hall Booking!">
                  25
                </span>
                <span>26</span><span>27</span><span>28</span><span>29</span><span>30</span><span>31</span>
              </div>

              <div className="pt-2 flex items-center justify-center gap-3 text-[10px] text-stone-500 border-t border-stone-100">
                <span className="flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full bg-[#7A1020]" /> Your Booking
                </span>
                <span className="flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full bg-stone-300" /> Available
                </span>
              </div>
            </div>

            {/* Quick Actions Card */}
            <div className="bg-white rounded-2xl border border-stone-200 p-5 shadow-xs space-y-2 text-xs">
              <h3 className="font-serif font-bold text-stone-900 mb-2">Quick Actions</h3>
              <button
                onClick={() => onNavigate('booking-wizard')}
                className="w-full text-left p-2 rounded-lg hover:bg-[#FFF2F2] hover:text-[#7A1020] transition-colors flex items-center justify-between font-medium"
              >
                <span>Book a New Event</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={() => setActiveTab('wishlist')}
                className="w-full text-left p-2 rounded-lg hover:bg-[#FFF2F2] hover:text-[#7A1020] transition-colors flex items-center justify-between font-medium"
              >
                <span>View Saved Venues</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={() => setActiveTab('profile')}
                className="w-full text-left p-2 rounded-lg hover:bg-[#FFF2F2] hover:text-[#7A1020] transition-colors flex items-center justify-between font-medium"
              >
                <span>Update Profile</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={() => setActiveTab('password')}
                className="w-full text-left p-2 rounded-lg hover:bg-[#FFF2F2] hover:text-[#7A1020] transition-colors flex items-center justify-between font-medium"
              >
                <span>Change Password</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Booking Details Modal / Drawer (Screen 11 / Screen 22 in PDF) */}
      {selectedBookingDetails && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 sm:p-8 border border-stone-200 space-y-6">
            <div className="flex items-center justify-between border-b border-stone-200 pb-3">
              <div>
                <span className="text-[10px] uppercase font-bold text-stone-400">Booking Details</span>
                <h3 className="font-serif text-xl font-bold text-stone-900">
                  {selectedBookingDetails.venueName}
                </h3>
                <p className="text-xs text-stone-500 font-mono">{selectedBookingDetails.bookingNumber}</p>
              </div>
              <button
                onClick={() => setSelectedBookingDetails(null)}
                className="p-1.5 text-stone-400 hover:text-stone-700"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs bg-stone-50 p-4 rounded-xl">
              <div>
                <span className="text-stone-400 block text-[10px] uppercase font-bold">Event Type</span>
                <span className="font-bold text-stone-900">{selectedBookingDetails.eventType}</span>
              </div>
              <div>
                <span className="text-stone-400 block text-[10px] uppercase font-bold">Event Date</span>
                <span className="font-bold text-stone-900">{selectedBookingDetails.eventDate}</span>
              </div>
              <div>
                <span className="text-stone-400 block text-[10px] uppercase font-bold">Guests</span>
                <span className="font-bold text-stone-900">{selectedBookingDetails.guestCount} Guests</span>
              </div>
              <div>
                <span className="text-stone-400 block text-[10px] uppercase font-bold">Status</span>
                <span className="font-bold text-emerald-700">{selectedBookingDetails.status}</span>
              </div>
            </div>

            {/* Itemized pricing breakdown */}
            <div className="space-y-2 text-xs border border-stone-200 p-4 rounded-xl">
              <p className="font-bold text-stone-800 text-sm mb-2">Itemized Charges</p>
              <div className="flex justify-between text-stone-600">
                <span>Venue Rental ({selectedBookingDetails.venueName}):</span>
                <span className="font-mono">₹{selectedBookingDetails.venueCharges.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between text-stone-600">
                <span>Catering ({selectedBookingDetails.cateringPackageName || 'Package'}):</span>
                <span className="font-mono">₹{selectedBookingDetails.cateringCharges.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between text-stone-600">
                <span>Additional Services:</span>
                <span className="font-mono">₹{selectedBookingDetails.servicesCharges.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between text-stone-600">
                <span>GST (18%):</span>
                <span className="font-mono">₹{selectedBookingDetails.taxAmount.toLocaleString('en-IN')}</span>
              </div>
              <div className="border-t border-stone-200 pt-2 flex justify-between font-bold text-sm text-stone-900">
                <span>Total Amount:</span>
                <span className="font-mono text-[#7A1020]">₹{selectedBookingDetails.totalAmount.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between text-emerald-700 font-semibold pt-1">
                <span>Amount Paid ({selectedBookingDetails.paymentMethod}):</span>
                <span className="font-mono">₹{selectedBookingDetails.amountPaid.toLocaleString('en-IN')}</span>
              </div>
              {selectedBookingDetails.amountDue > 0 && (
                <div className="flex justify-between text-amber-800 font-bold bg-amber-50 p-2 rounded-lg">
                  <span>Balance Due:</span>
                  <span className="font-mono">₹{selectedBookingDetails.amountDue.toLocaleString('en-IN')}</span>
                </div>
              )}
            </div>

            {/* Actions */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
              <button
                onClick={() => {
                  setSelectedBookingForInvoice(selectedBookingDetails);
                }}
                className="bg-[#7A1020] text-white px-4 py-2 rounded-lg text-xs font-bold flex items-center gap-1.5"
              >
                <Printer className="w-3.5 h-3.5" /> Download / Print Tax Invoice
              </button>

              {selectedBookingDetails.status !== 'Cancelled' && (
                <button
                  onClick={() => {
                    if (confirm('Are you sure you want to cancel this booking? Refund will be initiated as per cancellation policy.')) {
                      cancelBooking(selectedBookingDetails.id);
                      setSelectedBookingDetails(null);
                    }
                  }}
                  className="text-xs text-red-600 hover:underline font-semibold"
                >
                  Cancel Booking
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Invoice Modal Trigger */}
      {selectedBookingForInvoice && (
        <InvoiceModal
          booking={selectedBookingForInvoice}
          onClose={() => setSelectedBookingForInvoice(null)}
        />
      )}
    </div>
  );
};

import React, { useCallback, useEffect, useState } from 'react';
import {
  LayoutDashboard,
  CalendarDays,
  Images,
  Building2,
  ClipboardList,
  SlidersHorizontal,
  ExternalLink,
  LogOut,
  Lock,
  Loader2,
  Menu,
  X,
  CheckCircle2,
  AlertCircle,
  Plus,
  Upload,
  Users,
  UtensilsCrossed,
  BadgeCheck,
  PanelTop,
} from 'lucide-react';
import { useContent } from '../context/ContentContext';
import { onAuthStateChanged } from 'firebase/auth';
import { ADMIN_BOOTSTRAP_EMAIL, auth, checkIsAdminUser } from '../lib/firebase';
import {
  fetchAdminAuthStatus,
  fetchAdminOverview,
  loginAdmin,
  logoutAdmin,
  seedInitialStorefrontData,
  setupAdminPassword,
  signInAdminWithGoogle,
  type AdminOverviewPayload,
} from '../lib/api';
import { EventsManager } from '../components/admin/EventsManager';
import { GalleryManager } from '../components/admin/GalleryManager';
import { CatalogManager } from '../components/admin/CatalogManager';
import { BookingsManager } from '../components/admin/BookingsManager';
import { UsersManager } from '../components/admin/UsersManager';
import { CateringVendorsManager } from '../components/admin/CateringVendorsManager';
import { HeaderMenuManager } from '../components/admin/HeaderMenuManager';
import { SiteSettingsManager } from '../components/admin/SiteSettingsManager';
import { SafeImage } from '../components/common/SafeImage';

type AdminSection =
  | 'overview'
  | 'events'
  | 'gallery'
  | 'catalog'
  | 'catering-vendors'
  | 'users'
  | 'bookings'
  | 'header'
  | 'settings';

interface AdminDashboardProps {
  onNavigate: (tab: string, param?: string) => void;
}

const SECTION_LABELS: Record<AdminSection, string> = {
  overview: 'Overview',
  events: 'Events',
  gallery: 'Gallery',
  catalog: 'Venues & Services',
  'catering-vendors': 'Catering Vendors',
  users: 'Registered Users',
  bookings: 'Bookings',
  header: 'Header & Logo',
  settings: 'Site Settings',
};

export const AdminDashboard: React.FC<AdminDashboardProps> = ({ onNavigate }) => {
  const { refreshContent } = useContent();

  // Keep Bearer session token strictly in React memory (never localStorage/sessionStorage)
  const [token, setToken] = useState<string | null>(null);
  const [authMode, setAuthMode] = useState<'env' | 'local' | 'unconfigured'>('unconfigured');
  const [authLoading, setAuthLoading] = useState(true);
  const [authError, setAuthError] = useState<string | null>(null);

  // Login / setup form state
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [submittingAuth, setSubmittingAuth] = useState(false);

  // Workspace state
  const [activeSection, setActiveSection] = useState<AdminSection>('overview');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [overview, setOverview] = useState<AdminOverviewPayload | null>(null);
  const [loadingData, setLoadingData] = useState(false);
  const [toast, setToast] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const showToast = useCallback((type: 'success' | 'error', text: string) => {
    setToast({ type, text });
    window.setTimeout(() => {
      setToast((prev) => (prev?.text === text ? null : prev));
    }, 4000);
  }, []);

  const loadAuthStatus = useCallback(async () => {
    setAuthLoading(true);
    try {
      const status = await fetchAdminAuthStatus(token);
      setAuthMode(status.mode);
      if (!status.authenticated && token) {
        setToken(null);
      }
    } catch {
      setAuthError('Unable to reach the backend server. Please refresh and try again.');
    } finally {
      setAuthLoading(false);
    }
  }, [token]);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (fbUser) => {
      try {
        if (fbUser && (await checkIsAdminUser(fbUser))) {
          const freshToken = await fbUser.getIdToken();
          setToken(freshToken);
          setAuthMode('env');
        } else {
          setToken(null);
          await loadAuthStatus();
        }
      } finally {
        setAuthLoading(false);
      }
    });
    return unsub;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const loadAdminData = useCallback(
    async (activeToken: string) => {
      setLoadingData(true);
      try {
        const data = await fetchAdminOverview(activeToken);
        setOverview(data);
        await refreshContent();
      } catch (err) {
        const status = (err as { status?: number }).status;
        if (status === 401) {
          setToken(null);
          setOverview(null);
          setAuthError('Session expired. Please sign in again.');
        } else {
          showToast('error', err instanceof Error ? err.message : 'Failed to load admin data.');
        }
      } finally {
        setLoadingData(false);
      }
    },
    [refreshContent, showToast]
  );

  useEffect(() => {
    if (token) {
      void loadAdminData(token);
    }
  }, [token, loadAdminData]);

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    const trimmedUser = username.trim();
    if (!trimmedUser || !password) {
      setAuthError('Please enter both Admin ID and password.');
      return;
    }

    if (authMode === 'unconfigured') {
      if (trimmedUser.length < 3) {
        setAuthError('Admin ID must be at least 3 characters.');
        return;
      }
      if (password.length < 4) {
        setAuthError('Choose a password with at least 4 characters.');
        return;
      }
      if (password !== confirmPassword) {
        setAuthError('Passwords do not match.');
        return;
      }
    }

    setSubmittingAuth(true);
    try {
      if (authMode === 'unconfigured') {
        const res = await setupAdminPassword(trimmedUser, password);
        setAuthMode(res.mode);
        setToken(res.token);
      } else {
        const res = await loginAdmin(trimmedUser, password);
        setAuthMode(res.mode);
        setToken(res.token);
      }
      setUsername('');
      setPassword('');
      setConfirmPassword('');
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Authentication failed.');
    } finally {
      setSubmittingAuth(false);
    }
  };

  const handleGoogleAdminSignIn = async () => {
    setAuthError(null);
    setSubmittingAuth(true);
    try {
      const res = await signInAdminWithGoogle();
      setAuthMode('env');
      setToken(res.token);
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Google Admin sign-in failed.');
    } finally {
      setSubmittingAuth(false);
    }
  };

  const handleSeedData = async () => {
    if (!token) return;
    setLoadingData(true);
    try {
      const { seededCollections } = await seedInitialStorefrontData();
      if (seededCollections.length > 0) {
        showToast(
          'success',
          `Firestore seeded: ${seededCollections.join(', ')}. Refreshing dashboard...`
        );
      } else {
        showToast('success', 'All storefront collections already exist in Firestore.');
      }
      await loadAdminData(token);
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Failed to seed Firestore.');
    } finally {
      setLoadingData(false);
    }
  };

  const handleLogout = async () => {
    await logoutAdmin(token);
    setToken(null);
    setOverview(null);
    setActiveSection('overview');
  };

  // --- Auth Loading Gate ---
  if (authLoading) {
    return (
      <div className="min-h-screen bg-[#F7F4EF] flex items-center justify-center p-6">
        <div className="flex items-center gap-2.5 text-sm text-stone-700 font-medium">
          <Loader2 className="w-5 h-5 animate-spin text-[#7A1020]" />
          <span>Connecting to Admin Backend...</span>
        </div>
      </div>
    );
  }

  // --- Auth Gate (First-Run Setup or Sign-In) ---
  if (!token) {
    const isSetup = authMode === 'unconfigured';
    return (
      <div className="min-h-screen bg-[#F7F4EF] flex flex-col justify-center items-center px-4 py-12">
        <div className="w-full max-w-md bg-white border border-stone-200 rounded-xl p-8 space-y-6">
          <div className="space-y-2 text-center">
            <div className="w-12 h-12 rounded-full bg-[#3B0B12] border-2 border-[#C99A3A] flex items-center justify-center mx-auto text-amber-200 font-serif font-bold text-lg">
              SR
            </div>
            <h1 className="font-serif text-2xl font-bold text-stone-900">
              {isSetup ? 'Set Up Admin Access' : 'Admin Dashboard Sign In'}
            </h1>
            <p className="text-xs text-stone-600 leading-relaxed">
              {isSetup
                ? 'Create your admin password once to lock backend management for events, gallery uploads, and site content.'
                : 'Sign in to manage events, upload gallery images, and update the live storefront.'}
            </p>
          </div>

          {authError && (
            <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-800 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{authError}</span>
            </div>
          )}

          <div className="space-y-3">
            <button
              type="button"
              disabled={submittingAuth}
              onClick={() => void handleGoogleAdminSignIn()}
              className="w-full inline-flex items-center justify-center gap-2.5 bg-white hover:bg-stone-50 border border-stone-300 text-stone-900 py-2.5 rounded-lg text-sm font-semibold transition-colors disabled:opacity-60"
            >
              {submittingAuth ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <svg className="w-4 h-4" viewBox="0 0 24 24" aria-hidden="true">
                  <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                  <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                  <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
                  <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
                </svg>
              )}
              Sign in with Google (Admin)
            </button>
            <p className="text-[11px] text-center text-stone-500">
              Authorized admin email: <span className="font-semibold text-stone-700">{ADMIN_BOOTSTRAP_EMAIL}</span>
            </p>
            <div className="flex items-center gap-3 text-[11px] text-stone-400">
              <span className="h-px flex-1 bg-stone-200" />
              <span>or Email / Password</span>
              <span className="h-px flex-1 bg-stone-200" />
            </div>
          </div>

          <form onSubmit={handleAuthSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-stone-700 mb-1">
                Admin ID
              </label>
              <input
                type="text"
                required
                autoComplete="username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Enter Admin ID"
                className="w-full border border-stone-300 rounded-lg px-3 py-2.5 text-sm text-stone-900 focus:outline-hidden focus:border-[#7A1020]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-stone-700 mb-1">
                {isSetup ? 'Create Admin Password (min 4 chars)' : 'Admin Password'}
              </label>
              <input
                type="password"
                required
                autoComplete={isSetup ? 'new-password' : 'current-password'}
                minLength={isSetup ? 4 : 1}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={isSetup ? 'Choose a password' : 'Enter your admin password'}
                className="w-full border border-stone-300 rounded-lg px-3 py-2.5 text-sm text-stone-900 focus:outline-hidden focus:border-[#7A1020]"
              />
            </div>

            {isSetup && (
              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1">
                  Confirm Password
                </label>
                <input
                  type="password"
                  required
                  minLength={4}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-enter your password"
                  className="w-full border border-stone-300 rounded-lg px-3 py-2.5 text-sm text-stone-900 focus:outline-hidden focus:border-[#7A1020]"
                />
              </div>
            )}

            <button
              type="submit"
              disabled={submittingAuth}
              className="w-full inline-flex items-center justify-center gap-2 bg-[#7A1020] hover:bg-[#5A0815] text-white py-2.5 rounded-lg text-sm font-semibold transition-colors disabled:opacity-60"
            >
              {submittingAuth ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Lock className="w-4 h-4" />
              )}
              {isSetup ? 'Save Password & Enter Admin' : 'Sign In'}
            </button>
          </form>

          <div className="pt-4 border-t border-stone-100 text-center">
            <button
              type="button"
              onClick={() => onNavigate('home')}
              className="text-xs font-medium text-stone-600 hover:text-[#7A1020]"
            >
              ← Return to SurziRaj Storefront
            </button>
          </div>
        </div>
      </div>
    );
  }

  const navItems: { id: AdminSection; label: string; icon: React.ElementType; count?: number }[] = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    {
      id: 'events',
      label: 'Events',
      icon: CalendarDays,
      count: overview?.stats.totalEvents,
    },
    {
      id: 'gallery',
      label: 'Gallery',
      icon: Images,
      count: overview?.stats.totalGalleryImages,
    },
    {
      id: 'catalog',
      label: 'Venues & Services',
      icon: Building2,
    },
    {
      id: 'catering-vendors',
      label: 'Catering Vendors',
      icon: UtensilsCrossed,
      count: overview?.stats.totalVendors,
    },
    {
      id: 'users',
      label: 'Registered Users',
      icon: Users,
      count: overview?.stats.totalUsers,
    },
    {
      id: 'bookings',
      label: 'Bookings',
      icon: ClipboardList,
      count: overview?.stats.totalBookings,
    },
    { id: 'header', label: 'Header & Logo', icon: PanelTop },
    { id: 'settings', label: 'Site Settings', icon: SlidersHorizontal },
  ];

  const handleRefreshAll = async () => {
    await loadAdminData(token);
  };

  return (
    <div className="min-h-screen bg-[#F7F4EF] flex text-stone-900">
      {/* Mobile Sidebar Backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed lg:sticky top-0 left-0 z-50 h-screen w-64 bg-[#3B0B12] text-stone-200 flex flex-col justify-between shrink-0 transition-transform duration-200 lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex flex-col min-h-0">
          {/* Brand Header */}
          <div className="h-16 px-5 border-b border-white/10 flex items-center justify-between shrink-0">
            <button
              type="button"
              onClick={() => setActiveSection('overview')}
              className="flex items-center gap-2.5 text-left"
            >
              <div className="w-8 h-8 rounded-full bg-[#7A1020] border border-[#C99A3A] flex items-center justify-center text-amber-200 font-serif font-bold text-sm">
                SR
              </div>
              <div>
                <span className="font-serif text-base font-bold text-white block leading-none">
                  SurziRaj
                </span>
                <span className="text-[11px] text-[#DFBE72] block mt-0.5">Admin Console</span>
              </div>
            </button>
            <button
              type="button"
              onClick={() => setSidebarOpen(false)}
              className="lg:hidden p-1.5 text-stone-300 hover:text-white"
              aria-label="Close sidebar"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Nav Links */}
          <nav className="p-3 space-y-1 overflow-y-auto">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeSection === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setActiveSection(item.id);
                    setSidebarOpen(false);
                  }}
                  className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
                    isActive
                      ? 'bg-[#7A1020] text-white'
                      : 'text-stone-300 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    <Icon className={`w-4 h-4 ${isActive ? 'text-[#DFBE72]' : 'text-stone-400'}`} />
                    {item.label}
                  </span>
                  {item.count !== undefined && (
                    <span className="text-[11px] tabular-nums text-amber-200/80">{item.count}</span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Bottom Actions */}
        <div className="p-3 border-t border-white/10 space-y-1 shrink-0">
          <button
            type="button"
            onClick={() => onNavigate('home')}
            className="w-full flex items-center gap-2.5 px-3.5 py-2 rounded-lg text-xs font-medium text-amber-200 hover:bg-white/10 transition-colors"
          >
            <ExternalLink className="w-4 h-4" />
            View Live Storefront
          </button>
          <button
            type="button"
            onClick={() => void handleLogout()}
            className="w-full flex items-center gap-2.5 px-3.5 py-2 rounded-lg text-xs font-medium text-stone-300 hover:bg-white/10 hover:text-white transition-colors"
          >
            <LogOut className="w-4 h-4" />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Breadcrumb Bar */}
        <header className="sticky top-0 z-30 h-16 bg-white border-b border-stone-200 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open navigation"
              className="lg:hidden p-2 rounded-lg border border-stone-200 text-stone-700 hover:bg-stone-50"
            >
              <Menu className="w-4 h-4" />
            </button>
            <div className="text-xs sm:text-sm text-stone-500 flex items-center gap-2 truncate">
              <button
                type="button"
                onClick={() => setActiveSection('overview')}
                className="hover:text-stone-900 whitespace-nowrap"
              >
                Admin
              </button>
              <span aria-hidden="true">/</span>
              <span className="font-semibold text-stone-900 truncate">
                {SECTION_LABELS[activeSection]}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => onNavigate('gallery')}
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-stone-200 text-xs font-medium text-stone-700 hover:bg-stone-50 whitespace-nowrap"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              Gallery Page
            </button>
            <button
              type="button"
              onClick={() => onNavigate('home')}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#7A1020] hover:bg-[#5A0815] text-white text-xs font-semibold whitespace-nowrap"
            >
              Live Site
            </button>
          </div>
        </header>

        {/* Feedback Toast */}
        {toast && (
          <div className="px-4 sm:px-6 lg:px-8 pt-4">
            <div
              className={`flex items-center justify-between gap-3 px-4 py-2.5 rounded-lg border text-xs font-medium ${
                toast.type === 'success'
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                  : 'bg-red-50 border-red-200 text-red-900'
              }`}
            >
              <span className="flex items-center gap-2">
                {toast.type === 'success' ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                ) : (
                  <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
                )}
                {toast.text}
              </span>
              <button type="button" onClick={() => setToast(null)} aria-label="Dismiss notification">
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* Section Content */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          {loadingData && !overview ? (
            <div className="space-y-6">
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                {[...Array(4)].map((_, idx) => (
                  <div key={idx} className="h-24 rounded-xl bg-stone-200/70 animate-pulse" />
                ))}
              </div>
              <div className="h-72 rounded-xl bg-stone-200/70 animate-pulse" />
            </div>
          ) : !overview ? (
            <div className="bg-white border border-stone-200 rounded-xl p-10 text-center">
              <p className="font-serif text-lg font-bold text-stone-900">
                Could not load backend data
              </p>
              <button
                type="button"
                onClick={() => void handleRefreshAll()}
                className="mt-4 bg-[#7A1020] text-white px-4 py-2 rounded-lg text-xs font-semibold"
              >
                Retry Connection
              </button>
            </div>
          ) : (
            <>
              {activeSection === 'overview' && (
                <div className="space-y-8">
                  <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                    <div>
                      <h1 className="font-serif text-3xl font-bold text-stone-900">
                        Backend Management Overview
                      </h1>
                      <p className="text-sm text-stone-600 mt-1">
                        Every change saved here updates the live SurziRaj storefront immediately.
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      {(overview.stats.totalEvents === 0 ||
                        overview.stats.totalVenues === 0 ||
                        overview.stats.totalGalleryImages === 0) && (
                        <button
                          type="button"
                          onClick={() => void handleSeedData()}
                          className="inline-flex items-center gap-1.5 bg-amber-600 hover:bg-amber-700 text-white px-4 py-2 rounded-lg text-xs font-semibold whitespace-nowrap"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          Seed Initial Firestore Data
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => setActiveSection('events')}
                        className="inline-flex items-center gap-1.5 bg-[#7A1020] hover:bg-[#5A0815] text-white px-4 py-2 rounded-lg text-xs font-semibold whitespace-nowrap"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        New Event
                      </button>
                      <button
                        type="button"
                        onClick={() => setActiveSection('gallery')}
                        className="inline-flex items-center gap-1.5 bg-white border border-stone-300 hover:bg-stone-50 text-stone-800 px-4 py-2 rounded-lg text-xs font-semibold whitespace-nowrap"
                      >
                        <Upload className="w-3.5 h-3.5" />
                        Upload Photo
                      </button>
                    </div>
                  </div>

                  {/* 4-column KPI strip */}
                  <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                    <div className="bg-white border border-stone-200 rounded-xl p-5">
                      <p className="text-xs text-stone-500 font-medium">Published Events</p>
                      <p className="font-serif text-3xl font-bold text-stone-900 mt-1 tabular-nums">
                        {overview.stats.publishedEvents}
                      </p>
                      <p className="text-xs text-stone-500 mt-1 tabular-nums">
                        {overview.stats.totalEvents} total · {overview.stats.draftEvents} drafts
                      </p>
                    </div>

                    <div className="bg-white border border-stone-200 rounded-xl p-5">
                      <p className="text-xs text-stone-500 font-medium">Gallery Photos</p>
                      <p className="font-serif text-3xl font-bold text-stone-900 mt-1 tabular-nums">
                        {overview.stats.totalGalleryImages}
                      </p>
                      <p className="text-xs text-stone-500 mt-1 tabular-nums">
                        {overview.stats.uploadedImages} uploaded files
                      </p>
                    </div>

                    <div className="bg-white border border-stone-200 rounded-xl p-5">
                      <p className="text-xs text-stone-500 font-medium">Venues &amp; Services</p>
                      <p className="font-serif text-3xl font-bold text-stone-900 mt-1 tabular-nums">
                        {overview.stats.totalVenues}
                      </p>
                      <p className="text-xs text-stone-500 mt-1 tabular-nums">
                        {overview.stats.totalServices} active add-on services
                      </p>
                    </div>

                    <div className="bg-white border border-stone-200 rounded-xl p-5">
                      <p className="text-xs text-stone-500 font-medium">Collected Revenue</p>
                      <p className="font-serif text-3xl font-bold text-[#7A1020] mt-1 tabular-nums">
                        ₹{overview.stats.totalRevenue.toLocaleString('en-IN')}
                      </p>
                      <p className="text-xs text-stone-500 mt-1 tabular-nums">
                        {overview.stats.totalBookings} recorded bookings
                      </p>
                    </div>
                  </div>

                  {/* Registered Users & Catering Vendors Summary */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <button
                      type="button"
                      onClick={() => setActiveSection('users')}
                      className="bg-white border border-stone-200 hover:border-[#7A1020]/50 rounded-xl p-5 text-left flex items-center justify-between gap-4 transition-colors"
                    >
                      <div className="flex items-center gap-3.5">
                        <div className="w-11 h-11 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-700 shrink-0">
                          <BadgeCheck className="w-5 h-5" />
                        </div>
                        <div>
                          <p className="text-xs font-medium text-stone-500">Registered Users</p>
                          <p className="font-serif text-2xl font-bold text-stone-900 tabular-nums">
                            {overview.stats.totalUsers}
                          </p>
                          <p className="text-xs text-stone-600 mt-0.5 tabular-nums">
                            <span className="text-emerald-700 font-semibold">
                              {overview.stats.verifiedUsers} verified
                            </span>{' '}
                            · {overview.stats.pendingUsers} pending review
                          </p>
                        </div>
                      </div>
                      <span className="text-xs font-semibold text-[#7A1020] whitespace-nowrap">
                        Verify →
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setActiveSection('catering-vendors')}
                      className="bg-white border border-stone-200 hover:border-[#7A1020]/50 rounded-xl p-5 text-left flex items-center justify-between gap-4 transition-colors"
                    >
                      <div className="flex items-center gap-3.5">
                        <div className="w-11 h-11 rounded-xl bg-amber-50 border border-amber-200 flex items-center justify-center text-[#7A1020] shrink-0">
                          <UtensilsCrossed className="w-5 h-5" />
                        </div>
                        <div>
                          <p className="text-xs font-medium text-stone-500">Catering Vendors</p>
                          <p className="font-serif text-2xl font-bold text-stone-900 tabular-nums">
                            {overview.stats.totalVendors}
                          </p>
                          <p className="text-xs text-stone-600 mt-0.5 tabular-nums">
                            <span className="text-emerald-700 font-semibold">
                              {overview.stats.activeVendors} active
                            </span>{' '}
                            · {overview.stats.verifiedVendors} verified
                          </p>
                        </div>
                      </div>
                      <span className="text-xs font-semibold text-[#7A1020] whitespace-nowrap">
                        Manage →
                      </span>
                    </button>
                  </div>

                  {/* Recent Events & Gallery Split */}
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                    <div className="lg:col-span-7 bg-white border border-stone-200 rounded-xl overflow-hidden">
                      <div className="px-5 py-4 border-b border-stone-200 flex items-center justify-between">
                        <h2 className="font-serif text-lg font-bold text-stone-900">
                          Latest Events
                        </h2>
                        <button
                          type="button"
                          onClick={() => setActiveSection('events')}
                          className="text-xs font-semibold text-[#7A1020] hover:underline"
                        >
                          Manage All →
                        </button>
                      </div>
                      <div className="divide-y divide-stone-100">
                        {overview.events.slice(0, 5).map((evt) => (
                          <div
                            key={evt.id}
                            className="px-5 py-3 flex items-center justify-between gap-4 hover:bg-stone-50/60"
                          >
                            <div className="flex items-center gap-3 min-w-0">
                              <SafeImage
                                src={evt.image}
                                alt={evt.title}
                                fallbackLabel={evt.title}
                                className="w-11 h-9 rounded-md object-cover shrink-0"
                              />
                              <div className="min-w-0">
                                <p className="text-xs font-semibold text-stone-900 truncate">
                                  {evt.title}
                                </p>
                                <p className="text-[11px] text-stone-500 truncate tabular-nums">
                                  {evt.venueName} · {evt.date} · {evt.status}
                                </p>
                              </div>
                            </div>
                            <span className="text-xs font-semibold text-stone-800 tabular-nums shrink-0">
                              ₹{evt.priceStarting.toLocaleString('en-IN')}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="lg:col-span-5 bg-white border border-stone-200 rounded-xl overflow-hidden">
                      <div className="px-5 py-4 border-b border-stone-200 flex items-center justify-between">
                        <h2 className="font-serif text-lg font-bold text-stone-900">
                          Recent Gallery Photos
                        </h2>
                        <button
                          type="button"
                          onClick={() => setActiveSection('gallery')}
                          className="text-xs font-semibold text-[#7A1020] hover:underline"
                        >
                          Open Manager →
                        </button>
                      </div>
                      <div className="p-4 grid grid-cols-2 gap-3">
                        {overview.gallery.slice(0, 4).map((item) => (
                          <button
                            key={item.id}
                            type="button"
                            onClick={() => setActiveSection('gallery')}
                            className="group relative h-28 rounded-lg overflow-hidden bg-stone-900 text-left"
                          >
                            <SafeImage
                              src={item.imageUrl}
                              alt={item.altText || item.title}
                              fallbackLabel={item.title}
                              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent p-2.5 flex flex-col justify-end text-white">
                              <span className="text-[11px] font-medium truncate">
                                {item.title}
                              </span>
                            </div>
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {activeSection === 'events' && (
                <EventsManager
                  token={token}
                  events={overview.events}
                  venues={overview.venues}
                  onRefresh={handleRefreshAll}
                  onToast={showToast}
                />
              )}

              {activeSection === 'gallery' && (
                <GalleryManager
                  token={token}
                  gallery={overview.gallery}
                  venues={overview.venues}
                  onRefresh={handleRefreshAll}
                  onToast={showToast}
                />
              )}

              {activeSection === 'catalog' && (
                <CatalogManager
                  token={token}
                  venues={overview.venues}
                  services={overview.services}
                  onRefresh={handleRefreshAll}
                  onToast={showToast}
                />
              )}

              {activeSection === 'catering-vendors' && (
                <CateringVendorsManager
                  token={token}
                  vendors={overview.cateringVendors || []}
                  onRefresh={handleRefreshAll}
                  onToast={showToast}
                />
              )}

              {activeSection === 'users' && (
                <UsersManager
                  token={token}
                  users={overview.users || []}
                  bookings={overview.bookings}
                  onRefresh={handleRefreshAll}
                  onToast={showToast}
                />
              )}

              {activeSection === 'bookings' && (
                <BookingsManager
                  token={token}
                  bookings={overview.bookings}
                  onRefresh={handleRefreshAll}
                  onToast={showToast}
                />
              )}

              {activeSection === 'header' && (
                <HeaderMenuManager
                  token={token}
                  siteSettings={overview.siteSettings}
                  onRefresh={handleRefreshAll}
                  onToast={showToast}
                />
              )}

              {activeSection === 'settings' && (
                <SiteSettingsManager
                  token={token}
                  authMode={authMode}
                  siteSettings={overview.siteSettings}
                  onRefresh={handleRefreshAll}
                  onToast={showToast}
                />
              )}
            </>
          )}
        </main>
      </div>
    </div>
  );
};

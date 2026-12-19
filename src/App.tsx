import React, { useEffect, useState } from 'react';
import { CheckCircle2, Clock, ShieldCheck, X, ArrowRight } from 'lucide-react';
import { BookingProvider, useBooking } from './context/BookingContext';
import { ContentProvider } from './context/ContentContext';
import { Header } from './components/layout/Header';
import { Footer } from './components/layout/Footer';
import { Home } from './pages/Home';
import { Venues } from './pages/Venues';
import { VenueDetails } from './pages/VenueDetails';
import { BookingWizard } from './pages/BookingWizard';
import { Dashboard } from './pages/Dashboard';
import { CateringPage } from './pages/CateringPage';
import { EventManagementPage } from './pages/EventManagementPage';
import { GalleryPage } from './pages/GalleryPage';
import { AboutPage } from './pages/AboutPage';
import { ContactPage } from './pages/ContactPage';
import { LoginPage } from './pages/LoginPage';
import { RegisterPage } from './pages/RegisterPage';
import { ForgotPasswordPage } from './pages/ForgotPasswordPage';
import { AdminDashboard } from './pages/AdminDashboard';

interface AuthSuccessPopupState {
  mode: 'login' | 'register';
  name: string;
  email: string;
  isVerified: boolean;
}

function getInitialRoute(): string {
  if (typeof window === 'undefined') return 'home';
  const path = window.location.pathname.replace(/\/+$/, '');
  if (path === '/admin' || window.location.hash === '#admin') {
    return 'admin';
  }
  if (path === '/login' || window.location.hash === '#login') {
    return 'login';
  }
  if (path === '/register' || window.location.hash === '#register') {
    return 'register';
  }
  if (path === '/forgot-password' || window.location.hash === '#forgot-password') {
    return 'forgot-password';
  }
  return 'home';
}

function clearAuthOrAdminUrlIfNeeded(tab: string) {
  const path = window.location.pathname.replace(/\/+$/, '');
  const hash = window.location.hash;
  if (tab === 'admin') {
    window.history.replaceState(null, '', '#admin');
    return;
  }
  if (
    hash === '#admin' ||
    path === '/admin' ||
    hash === '#login' ||
    path === '/login' ||
    hash === '#register' ||
    path === '/register' ||
    hash === '#forgot-password' ||
    path === '/forgot-password'
  ) {
    window.history.replaceState(null, '', '/');
  }
}

export function AppContent() {
  const { isAuthenticated } = useBooking();
  const [activeTab, setActiveTab] = useState<string>(getInitialRoute);
  const [routeParam, setRouteParam] = useState<string | undefined>(undefined);
  const [postAuthTarget, setPostAuthTarget] = useState<{ tab: string; param?: string } | undefined>(
    undefined
  );
  const [authSuccessPopup, setAuthSuccessPopup] = useState<AuthSuccessPopupState | null>(null);
  const [prefilledLoginEmail, setPrefilledLoginEmail] = useState('');

  useEffect(() => {
    const syncRouteFromLocation = () => {
      const path = window.location.pathname.replace(/\/+$/, '');
      if (path === '/admin' || window.location.hash === '#admin') {
        setActiveTab('admin');
      } else if (path === '/login' || window.location.hash === '#login') {
        setActiveTab(isAuthenticated ? 'dashboard' : 'login');
      } else if (path === '/register' || window.location.hash === '#register') {
        setActiveTab(isAuthenticated ? 'dashboard' : 'register');
      } else if (path === '/forgot-password' || window.location.hash === '#forgot-password') {
        setActiveTab(isAuthenticated ? 'dashboard' : 'forgot-password');
      }
    };
    window.addEventListener('hashchange', syncRouteFromLocation);
    window.addEventListener('popstate', syncRouteFromLocation);
    return () => {
      window.removeEventListener('hashchange', syncRouteFromLocation);
      window.removeEventListener('popstate', syncRouteFromLocation);
    };
  }, [isAuthenticated]);

  const handleNavigate = (tab: string, param?: string) => {
    if (tab === 'dashboard' && !isAuthenticated) {
      setPostAuthTarget({ tab: 'dashboard', param: param || 'overview' });
      setActiveTab('login');
      setRouteParam(undefined);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    if ((tab === 'login' || tab === 'register' || tab === 'forgot-password') && isAuthenticated) {
      setActiveTab('dashboard');
      setRouteParam('overview');
      clearAuthOrAdminUrlIfNeeded('dashboard');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    if (tab !== 'login' && tab !== 'register' && tab !== 'forgot-password') {
      setPostAuthTarget(undefined);
    }

    setActiveTab(tab);
    setRouteParam(param);
    clearAuthOrAdminUrlIfNeeded(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleRegisterSuccess = (payload: { name: string; email: string }) => {
    setPrefilledLoginEmail(payload.email);
    setActiveTab('login');
    setRouteParam(undefined);
    clearAuthOrAdminUrlIfNeeded('login');
    setAuthSuccessPopup({
      mode: 'register',
      name: payload.name,
      email: payload.email,
      isVerified: false,
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleLoginSuccess = (payload: {
    name: string;
    email: string;
    isVerified: boolean;
    redirectTo?: { tab: string; param?: string };
  }) => {
    const destTab = payload.redirectTo?.tab || 'dashboard';
    const destParam = payload.redirectTo?.param || 'overview';
    setPostAuthTarget(undefined);
    setPrefilledLoginEmail('');
    setActiveTab(destTab);
    setRouteParam(destParam);
    clearAuthOrAdminUrlIfNeeded(destTab);
    setAuthSuccessPopup({
      mode: 'login',
      name: payload.name,
      email: payload.email,
      isVerified: payload.isVerified,
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (activeTab === 'admin') {
    return <AdminDashboard onNavigate={handleNavigate} />;
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#FCFAF7] text-stone-900 font-sans selection:bg-[#7A1020] selection:text-amber-100">
      <Header currentTab={activeTab} onNavigate={handleNavigate} />

      <main className="grow">
        {activeTab === 'home' && <Home onNavigate={handleNavigate} />}

        {activeTab === 'venues' && (
          <Venues
            onNavigate={handleNavigate}
            onSelectVenueForBooking={(venueId) => handleNavigate('booking-wizard', venueId)}
          />
        )}

        {activeTab === 'venue-details' && (
          <VenueDetails
            venueSlug={routeParam || 'royal-grand-hall'}
            onNavigate={handleNavigate}
            onStartBookingWithVenue={(venueId) => handleNavigate('booking-wizard', venueId)}
          />
        )}

        {activeTab === 'booking-wizard' && (
          <BookingWizard onNavigate={handleNavigate} />
        )}

        {activeTab === 'login' &&
          (isAuthenticated ? (
            <Dashboard initialSubTab="overview" onNavigate={handleNavigate} />
          ) : (
            <LoginPage
              prefilledEmail={prefilledLoginEmail}
              redirectTo={postAuthTarget}
              onNavigate={handleNavigate}
              onLoginSuccess={handleLoginSuccess}
            />
          ))}

        {activeTab === 'register' &&
          (isAuthenticated ? (
            <Dashboard initialSubTab="overview" onNavigate={handleNavigate} />
          ) : (
            <RegisterPage
              onNavigate={handleNavigate}
              onRegisterSuccess={handleRegisterSuccess}
            />
          ))}

        {activeTab === 'forgot-password' &&
          (isAuthenticated ? (
            <Dashboard initialSubTab="overview" onNavigate={handleNavigate} />
          ) : (
            <ForgotPasswordPage
              prefilledEmail={routeParam || prefilledLoginEmail}
              onNavigate={handleNavigate}
            />
          ))}

        {activeTab === 'dashboard' &&
          (isAuthenticated ? (
            <Dashboard initialSubTab={routeParam || 'overview'} onNavigate={handleNavigate} />
          ) : (
            <LoginPage
              prefilledEmail={prefilledLoginEmail}
              redirectTo={{ tab: 'dashboard', param: routeParam || 'overview' }}
              onNavigate={handleNavigate}
              onLoginSuccess={handleLoginSuccess}
            />
          ))}

        {activeTab === 'catering' && (
          <CateringPage onNavigate={handleNavigate} />
        )}

        {activeTab === 'event-management' && (
          <EventManagementPage onNavigate={handleNavigate} />
        )}

        {activeTab === 'gallery' && <GalleryPage />}

        {activeTab === 'about' && <AboutPage onNavigate={handleNavigate} />}

        {activeTab === 'contact' && <ContactPage />}
      </main>

      <Footer onNavigate={handleNavigate} />

      {/* Login / Registration Success Pop-up Modal */}
      {authSuccessPopup && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/55 backdrop-blur-xs"
          onClick={() => setAuthSuccessPopup(null)}
          role="dialog"
          aria-modal="true"
          aria-labelledby="auth-success-title"
        >
          <div
            className="relative w-full max-w-md bg-[#FFFDF8] rounded-3xl border border-[#E8E2DA] shadow-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="bg-gradient-to-br from-[#3B0B12] via-[#5A0815] to-[#7A1020] px-6 py-5 text-center relative">
              <button
                type="button"
                onClick={() => setAuthSuccessPopup(null)}
                aria-label="Close popup"
                className="absolute top-3.5 right-3.5 w-8 h-8 rounded-full bg-white/15 hover:bg-white/25 text-amber-100 flex items-center justify-center transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
              <div className="w-14 h-14 mx-auto rounded-full bg-emerald-500/20 border-2 border-emerald-300 flex items-center justify-center shadow-md mb-3">
                <CheckCircle2 className="w-8 h-8 text-emerald-300" />
              </div>
              <h2
                id="auth-success-title"
                className="font-serif text-2xl font-bold text-amber-50"
              >
                {authSuccessPopup.mode === 'register'
                  ? 'Registration Successful!'
                  : 'Login Successful!'}
              </h2>
              <p className="text-xs text-amber-100/85 mt-1">
                {authSuccessPopup.mode === 'register'
                  ? 'Your account has been created. Please login to continue to the storefront.'
                  : 'You are securely signed in to your account.'}
              </p>
            </div>

            <div className="p-6 space-y-4 text-center">
              <div>
                <p className="text-sm font-bold text-stone-900">
                  Welcome{authSuccessPopup.mode === 'login' ? ' back' : ''}, {authSuccessPopup.name}!
                </p>
                <p className="text-xs text-stone-500 mt-0.5 truncate">{authSuccessPopup.email}</p>
              </div>

              {authSuccessPopup.isVerified ? (
                <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold">
                  <ShieldCheck className="w-4 h-4 text-emerald-600" />
                  <span>Verified Host Member</span>
                </div>
              ) : (
                <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs flex items-start gap-2 text-left">
                  <Clock className="w-4 h-4 text-[#9E741E] shrink-0 mt-0.5" />
                  <span>
                    {authSuccessPopup.mode === 'register'
                      ? 'Registration complete! Aapka account Pending Verification status me hai. Ab kripya login karke storefront access karein.'
                      : 'Aapka account Pending Verification status me hai. Team review ke baad ye automatically verified ho jayega.'}
                  </span>
                </div>
              )}

              <button
                type="button"
                onClick={() => setAuthSuccessPopup(null)}
                className="w-full bg-[#7A1020] hover:bg-[#5A0815] text-white py-3 rounded-xl text-sm font-bold shadow-md transition-all flex items-center justify-center gap-2"
              >
                <span>
                  {authSuccessPopup.mode === 'register' ? 'Go to Login' : 'Continue'}
                </span>
                <ArrowRight className="w-4 h-4 text-amber-200" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function App() {
  return (
    <ContentProvider>
      <BookingProvider>
        <AppContent />
      </BookingProvider>
    </ContentProvider>
  );
}

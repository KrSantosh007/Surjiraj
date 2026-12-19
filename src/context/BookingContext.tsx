import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { Booking, UserProfile, NotificationItem, PaymentMethod, RegisteredUser } from '../types';
import { VENUES } from '../data/venues';
import { CATERING_PACKAGES } from '../data/catering';
import { EVENT_SERVICES } from '../data/services';
import { onAuthStateChanged } from 'firebase/auth';
import { auth } from '../lib/firebase';
import {
  submitBookingToBackend,
  cancelCustomerBooking,
  fetchUserBookings,
  loginStorefrontUser,
  loginStorefrontWithGoogle,
  registerStorefrontUser,
  fetchCurrentStorefrontUser,
  logoutStorefrontUser,
  type RegisterUserPayload,
} from '../lib/api';

export interface BookingDraft {
  venueId: string;
  eventType: string;
  eventName: string;
  eventDate: string;
  startTime: string;
  endTime: string;
  guestCount: number;
  seatingArrangement: string;
  occasionType: string;
  specialRequests: string;
  
  cateringPackageId: string;
  selectedServiceIds: string[];
  
  paymentOption: 'advance_30' | 'full';
  paymentMethod: PaymentMethod;
  cardDetails?: {
    nameOnCard: string;
    cardNumber: string;
    expiryDate: string;
    cvv: string;
  };
  upiId?: string;
}

const DEFAULT_DRAFT: BookingDraft = {
  venueId: 'venue-1',
  eventType: 'Wedding',
  eventName: 'Rahul & Priya Wedding',
  eventDate: '2026-12-25',
  startTime: '09:00 AM',
  endTime: '11:00 PM',
  guestCount: 250,
  seatingArrangement: 'Theatre Style',
  occasionType: 'Traditional',
  specialRequests: 'Stage decoration with pastel flowers, royal entry setup, extra guest lounge seating.',
  cateringPackageId: 'pkg-royal',
  selectedServiceIds: ['srv-decor', 'srv-dj'],
  paymentOption: 'advance_30',
  paymentMethod: 'UPI',
  upiId: 'santosh@oksbi',
};

const GUEST_PROFILE: UserProfile = {
  id: 'guest',
  name: 'Guest User',
  email: '',
  phone: '',
  address: '',
  dateOfBirth: '',
  gender: '',
  profileImage: '',
  memberSince: '',
  isVerified: false,
};

function mapRegisteredUserToProfile(reg: RegisteredUser): UserProfile {
  const registeredDate = new Date(reg.registeredAt);
  const memberSince = Number.isNaN(registeredDate.getTime())
    ? 'New Member'
    : registeredDate.toLocaleDateString('en-GB', { month: 'short', year: 'numeric' });
  return {
    id: reg.id,
    name: reg.name,
    email: reg.email,
    phone: reg.phone,
    address: reg.address || reg.city || '',
    dateOfBirth: '',
    gender: '',
    profileImage: '',
    memberSince,
    isVerified: Boolean(reg.isVerified && reg.verificationStatus === 'Verified'),
  };
}

const INITIAL_BOOKINGS: Booking[] = [
  {
    id: 'b-1',
    bookingNumber: 'SR20261225-001',
    userId: 'usr-santosh',
    venueId: 'venue-1',
    venueName: 'Royal Grand Hall',
    venueImage: 'https://images.unsplash.com/photo-1519167758481-83f550bb49b3?auto=format&fit=crop&w=800&q=80',
    venueType: 'Indoor Hall',
    eventType: 'Wedding',
    eventName: 'Rahul & Priya Wedding',
    eventDate: '2026-12-25',
    startTime: '9:00 AM',
    endTime: '11:00 PM',
    guestCount: 250,
    seatingArrangement: 'Theatre Style',
    occasionType: 'Traditional',
    specialRequests: 'Special stage decoration, flower shower on entry, vegetarian counter preference.',
    cateringPackageId: 'pkg-royal',
    cateringPackageName: 'Royal Package (Premium Wedding Menu)',
    cateringPricePerGuest: 850,
    services: [
      { serviceId: 'srv-decor', serviceName: 'Decoration Package (Floral & Thematic)', price: 25000 },
    ],
    venueCharges: 75000,
    cateringCharges: 212500,
    servicesCharges: 25000,
    subtotal: 312500,
    discount: 0,
    taxAmount: 56250,
    totalAmount: 368750,
    amountPaid: 110625,
    amountDue: 258125,
    paymentOption: 'advance_30',
    status: 'Upcoming',
    paymentStatus: 'Advance Paid',
    paymentMethod: 'UPI',
    paymentReference: 'PAY1234567890',
    createdAt: '2026-09-15 16:30',
    bookedOnDate: '15 Sep 2026, 04:30 PM',
    customerName: 'Santosh Singh',
    customerEmail: 'santosh@example.com',
    customerPhone: '+91 98765 43210',
    customerAddress: '123 Celebration Road, Your City, India',
  },
  {
    id: 'b-2',
    bookingNumber: 'SRM20260214003',
    userId: 'usr-santosh',
    venueId: 'venue-7',
    venueName: 'Emerald Lawn',
    venueImage: 'https://images.unsplash.com/photo-1511285560929-80b456fea0bc?auto=format&fit=crop&w=800&q=80',
    venueType: 'Outdoor Lawn',
    eventType: 'Birthday Party',
    eventName: 'Grand Birthday & Anniversary Gala',
    eventDate: '2026-02-14',
    startTime: '6:00 PM',
    endTime: '11:00 PM',
    guestCount: 150,
    seatingArrangement: 'Cluster / Round Tables',
    occasionType: 'Celebration',
    cateringPackageId: 'pkg-trad',
    cateringPackageName: 'Traditional Buffet Feast',
    cateringPricePerGuest: 800,
    services: [
      { serviceId: 'srv-decor', serviceName: 'Lawn Lighting & Floral Canopy', price: 25000 },
      { serviceId: 'srv-dj', serviceName: 'DJ & Sound System', price: 15000 },
    ],
    venueCharges: 95000,
    cateringCharges: 120000,
    servicesCharges: 40000,
    subtotal: 255000,
    discount: 10000,
    taxAmount: 40000,
    totalAmount: 285000,
    amountPaid: 100000,
    amountDue: 185000,
    paymentOption: 'advance_30',
    status: 'Upcoming',
    paymentStatus: 'Advance Paid',
    paymentMethod: 'Credit/Debit Card',
    paymentReference: 'TXN89456123',
    createdAt: '2025-12-05 11:20',
    bookedOnDate: '05 Dec 2025, 11:20 AM',
    customerName: 'Santosh Singh',
    customerEmail: 'santosh@example.com',
    customerPhone: '+91 98765 43210',
    customerAddress: '123 Celebration Road, Your City, India',
  },
  {
    id: 'b-3',
    bookingNumber: 'SRM20251110012',
    userId: 'usr-santosh',
    venueId: 'venue-8',
    venueName: 'Conference Hall',
    venueImage: 'https://images.unsplash.com/photo-1517048676732-d65bc937f952?auto=format&fit=crop&w=800&q=80',
    venueType: 'Indoor Hall',
    eventType: 'Corporate Event',
    eventName: 'Annual Executive Leadership Summit',
    eventDate: '2025-11-10',
    startTime: '10:00 AM',
    endTime: '5:00 PM',
    guestCount: 100,
    seatingArrangement: 'Classroom',
    occasionType: 'Corporate',
    cateringPackageId: 'pkg-trad',
    cateringPackageName: 'Executive High Tea & Lunch',
    cateringPricePerGuest: 700,
    services: [],
    venueCharges: 35000,
    cateringCharges: 70000,
    servicesCharges: 0,
    subtotal: 105000,
    discount: 0,
    taxAmount: 20000,
    totalAmount: 125000,
    amountPaid: 125000,
    amountDue: 0,
    paymentOption: 'full',
    status: 'Completed',
    paymentStatus: 'Paid Successfully',
    paymentMethod: 'Net Banking',
    paymentReference: 'NET99812450',
    createdAt: '2025-10-15 09:15',
    bookedOnDate: '15 Oct 2025, 09:15 AM',
    customerName: 'Santosh Singh',
    customerEmail: 'santosh@example.com',
    customerPhone: '+91 98765 43210',
    customerAddress: '123 Celebration Road, Your City, India',
  },
  {
    id: 'b-4',
    bookingNumber: 'SR20260110-003',
    userId: 'usr-santosh',
    venueId: 'venue-3',
    venueName: 'Crystal Banquet',
    venueImage: 'https://images.unsplash.com/photo-1527529482837-4698179dc6ce?auto=format&fit=crop&w=800&q=80',
    venueType: 'Banquet Hall',
    eventType: 'Engagement',
    eventName: 'Mehta Family Ring Ceremony',
    eventDate: '2026-01-10',
    startTime: '7:00 PM',
    endTime: '11:00 PM',
    guestCount: 200,
    seatingArrangement: 'Cluster / Round Tables',
    occasionType: 'Traditional',
    cateringPackageId: 'pkg-royal',
    cateringPackageName: 'Royal Package (Engagement Reception)',
    cateringPricePerGuest: 500,
    services: [],
    venueCharges: 125000,
    cateringCharges: 100000,
    servicesCharges: 0,
    subtotal: 225000,
    discount: 0,
    taxAmount: 0,
    totalAmount: 225000,
    amountPaid: 50000,
    amountDue: 0,
    paymentOption: 'advance_30',
    status: 'Cancelled',
    paymentStatus: 'Refund Initiated',
    paymentMethod: 'UPI',
    paymentReference: 'UPI77123901',
    createdAt: '2025-11-20 14:00',
    bookedOnDate: '20 Nov 2025, 02:00 PM',
    customerName: 'Santosh Singh',
    customerEmail: 'santosh@example.com',
    customerPhone: '+91 98765 43210',
    customerAddress: '123 Celebration Road, Your City, India',
  },
];

const INITIAL_NOTIFICATIONS: NotificationItem[] = [
  {
    id: 'notif-1',
    title: 'Booking Confirmed!',
    message: 'Your booking for Royal Grand Hall on 25 Dec 2026 has been successfully confirmed. Booking ID: SR20261225-001.',
    timestamp: '2 hours ago',
    read: false,
    type: 'booking',
  },
  {
    id: 'notif-2',
    title: 'Advance Payment Received',
    message: 'Advance payment of ₹1,10,625 via UPI has been verified and credited. Tax invoice generated.',
    timestamp: 'Yesterday',
    read: false,
    type: 'payment',
  },
  {
    id: 'notif-3',
    title: 'Wedding Season Special Offer',
    message: 'Book your wedding catering before end of month and get a complimentary 360-degree Photo Booth setup worth ₹12,000!',
    timestamp: '3 days ago',
    read: true,
    type: 'offer',
  },
];

interface BookingContextType {
  user: UserProfile;
  authUser: RegisteredUser | null;
  authToken: string | null;
  authReady: boolean;
  isAuthenticated: boolean;
  loginUser: (email: string, password: string) => Promise<RegisteredUser>;
  loginWithGoogle: () => Promise<RegisteredUser>;
  registerUser: (payload: RegisterUserPayload) => Promise<RegisteredUser>;
  logoutUser: () => Promise<void>;
  refreshAuthUser: () => Promise<void>;
  bookings: Booking[];
  wishlist: string[];
  notifications: NotificationItem[];
  currentDraft: BookingDraft;
  updateDraft: (fields: Partial<BookingDraft>) => void;
  resetDraft: () => void;
  calculatePricing: (draft: BookingDraft) => {
    venueCharges: number;
    cateringCharges: number;
    servicesCharges: number;
    subtotal: number;
    taxAmount: number;
    totalAmount: number;
    advanceAmount: number;
    remainingAmount: number;
  };
  checkAvailability: (
    venueId: string,
    date: string,
    startTime?: string,
    endTime?: string
  ) => { available: boolean; status: 'Available' | 'Partially Available' | 'Unavailable'; message: string };
  createBooking: (paymentData?: { method: PaymentMethod; ref?: string }) => Booking;
  cancelBooking: (bookingId: string) => void;
  payRemainingAmount: (bookingId: string) => void;
  toggleWishlist: (venueId: string) => void;
  isWishlisted: (venueId: string) => boolean;
  updateUserProfile: (profile: Partial<UserProfile>) => void;
  markNotificationsAsRead: () => void;
  activeBookingModal: Booking | null;
  setActiveBookingModal: (booking: Booking | null) => void;
}

const BookingContext = createContext<BookingContextType | undefined>(undefined);

export const BookingProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Storefront customer auth session tracked via Firebase Auth
  const [authToken, setAuthToken] = useState<string | null>(null);
  const [authUser, setAuthUser] = useState<RegisteredUser | null>(null);
  const [authReady, setAuthReady] = useState<boolean>(false);
  const [user, setUser] = useState<UserProfile>(GUEST_PROFILE);

  const [bookings, setBookings] = useState<Booking[]>(() => {
    const saved = localStorage.getItem('surziraj_bookings');
    return saved ? JSON.parse(saved) : INITIAL_BOOKINGS;
  });

  const [wishlist, setWishlist] = useState<string[]>(() => {
    const saved = localStorage.getItem('surziraj_wishlist');
    return saved ? JSON.parse(saved) : ['venue-1', 'venue-2', 'venue-3'];
  });

  const [notifications, setNotifications] = useState<NotificationItem[]>(() => {
    const saved = localStorage.getItem('surziraj_notifications');
    return saved ? JSON.parse(saved) : INITIAL_NOTIFICATIONS;
  });

  const [currentDraft, setCurrentDraft] = useState<BookingDraft>(() => {
    const saved = localStorage.getItem('surziraj_draft');
    return saved ? JSON.parse(saved) : DEFAULT_DRAFT;
  });

  const [activeBookingModal, setActiveBookingModal] = useState<Booking | null>(null);

  const isAuthenticated = Boolean(authToken && authUser);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (fbUser) => {
      if (!fbUser) {
        setAuthToken(null);
        setAuthUser(null);
        setUser(GUEST_PROFILE);
        setAuthReady(true);
        return;
      }
      try {
        const token = await fbUser.getIdToken();
        const { user: profile } = await fetchCurrentStorefrontUser(token);
        setAuthToken(token);
        setAuthUser(profile);
        setUser(mapRegisteredUserToProfile(profile));
        const remoteBookings = await fetchUserBookings(fbUser.uid).catch(() => []);
        if (remoteBookings.length > 0) {
          setBookings(remoteBookings);
        }
      } catch {
        setAuthToken(null);
        setAuthUser(null);
        setUser(GUEST_PROFILE);
      } finally {
        setAuthReady(true);
      }
    });
    return unsubscribe;
  }, []);

  const loginUser = useCallback(async (email: string, password: string): Promise<RegisteredUser> => {
    const result = await loginStorefrontUser(email, password);
    setAuthToken(result.token);
    setAuthUser(result.user);
    setUser(mapRegisteredUserToProfile(result.user));
    return result.user;
  }, []);

  const loginWithGoogle = useCallback(async (): Promise<RegisteredUser> => {
    const result = await loginStorefrontWithGoogle();
    setAuthToken(result.token);
    setAuthUser(result.user);
    setUser(mapRegisteredUserToProfile(result.user));
    return result.user;
  }, []);

  const registerUser = useCallback(async (payload: RegisterUserPayload): Promise<RegisteredUser> => {
    const result = await registerStorefrontUser(payload);
    return result.user;
  }, []);

  const logoutUser = useCallback(async (): Promise<void> => {
    const tokenToRevoke = authToken;
    setAuthToken(null);
    setAuthUser(null);
    setUser(GUEST_PROFILE);
    if (tokenToRevoke) {
      await logoutStorefrontUser(tokenToRevoke);
    }
  }, [authToken]);

  const refreshAuthUser = useCallback(async (): Promise<void> => {
    if (!authToken) return;
    try {
      const result = await fetchCurrentStorefrontUser(authToken);
      setAuthUser(result.user);
      setUser((prev) => ({
        ...mapRegisteredUserToProfile(result.user),
        dateOfBirth: prev.dateOfBirth,
        gender: prev.gender,
        profileImage: prev.profileImage,
      }));
    } catch (err) {
      const status = (err as { status?: number })?.status;
      if (status === 401 || status === 403) {
        setAuthToken(null);
        setAuthUser(null);
        setUser(GUEST_PROFILE);
      }
    }
  }, [authToken]);

  useEffect(() => {
    localStorage.setItem('surziraj_bookings', JSON.stringify(bookings));
  }, [bookings]);

  useEffect(() => {
    localStorage.setItem('surziraj_wishlist', JSON.stringify(wishlist));
  }, [wishlist]);

  useEffect(() => {
    localStorage.setItem('surziraj_notifications', JSON.stringify(notifications));
  }, [notifications]);

  useEffect(() => {
    localStorage.setItem('surziraj_draft', JSON.stringify(currentDraft));
  }, [currentDraft]);

  const updateDraft = (fields: Partial<BookingDraft>) => {
    setCurrentDraft((prev) => ({ ...prev, ...fields }));
  };

  const resetDraft = () => {
    setCurrentDraft(DEFAULT_DRAFT);
  };

  const calculatePricing = (draft: BookingDraft) => {
    const venue = VENUES.find((v) => v.id === draft.venueId) || VENUES[0];
    const venueCharges = venue.startingPrice;

    const cateringPkg = CATERING_PACKAGES.find((p) => p.id === draft.cateringPackageId);
    const cateringPricePerGuest = cateringPkg ? cateringPkg.pricePerGuest : 0;
    const cateringCharges = cateringPricePerGuest * (draft.guestCount || 100);

    const servicesCharges = (draft.selectedServiceIds || []).reduce((acc, srvId) => {
      const srv = EVENT_SERVICES.find((s) => s.id === srvId);
      return acc + (srv ? srv.price : 0);
    }, 0);

    const subtotal = venueCharges + cateringCharges + servicesCharges;
    const taxAmount = Math.round(subtotal * 0.18); // 18% GST standard Indian banquet rate
    const totalAmount = subtotal + taxAmount;
    const advanceAmount = Math.round(totalAmount * 0.30); // 30% advance
    const remainingAmount = totalAmount - advanceAmount;

    return {
      venueCharges,
      cateringCharges,
      servicesCharges,
      subtotal,
      taxAmount,
      totalAmount,
      advanceAmount,
      remainingAmount,
    };
  };

  const checkAvailability = (
    venueId: string,
    date: string,
    _startTime?: string,
    _endTime?: string
  ) => {
    // Check overlapping confirmed/upcoming bookings for this venue
    const conflicting = bookings.filter(
      (b) =>
        b.venueId === venueId &&
        b.eventDate === date &&
        (b.status === 'Confirmed' || b.status === 'Upcoming')
    );

    if (conflicting.length > 0) {
      // Check if it's booked for that full day
      return {
        available: false,
        status: 'Unavailable' as const,
        message: 'This venue already has a confirmed booking on this date.',
      };
    }

    // Specific maintenance/blocked dates for simulation
    if (date === '2026-12-31' && venueId === 'venue-1') {
      return {
        available: false,
        status: 'Unavailable' as const,
        message: 'Venue is reserved for Grand New Year Gala.',
      };
    }

    return {
      available: true,
      status: 'Available' as const,
      message: 'Venue is fully available for your selected date and time!',
    };
  };

  const createBooking = (paymentData?: { method: PaymentMethod; ref?: string }): Booking => {
    const venue = VENUES.find((v) => v.id === currentDraft.venueId) || VENUES[0];
    const cateringPkg = CATERING_PACKAGES.find((p) => p.id === currentDraft.cateringPackageId);
    const pricing = calculatePricing(currentDraft);

    const now = new Date();
    const dateCode = currentDraft.eventDate.replace(/-/g, '');
    const randomSuffix = Math.floor(100 + Math.random() * 900);
    const bookingNumber = `SR${dateCode}-${randomSuffix}`;
    const paymentRef = paymentData?.ref || `PAY${Date.now().toString().slice(-8)}`;

    const chosenServices = (currentDraft.selectedServiceIds || []).map((id) => {
      const srv = EVENT_SERVICES.find((s) => s.id === id);
      return {
        serviceId: id,
        serviceName: srv ? srv.name : id,
        price: srv ? srv.price : 0,
      };
    });

    const isAdvance = currentDraft.paymentOption === 'advance_30';
    const amountPaid = isAdvance ? pricing.advanceAmount : pricing.totalAmount;
    const amountDue = isAdvance ? pricing.remainingAmount : 0;

    const newBooking: Booking = {
      id: `b-${Date.now()}`,
      bookingNumber,
      userId: user.id,
      venueId: venue.id,
      venueName: venue.name,
      venueImage: venue.images[0],
      venueType: venue.venueType,
      eventType: currentDraft.eventType,
      eventName: currentDraft.eventName || `${user.name}'s Event`,
      eventDate: currentDraft.eventDate,
      startTime: currentDraft.startTime,
      endTime: currentDraft.endTime,
      guestCount: currentDraft.guestCount,
      seatingArrangement: currentDraft.seatingArrangement,
      occasionType: currentDraft.occasionType,
      specialRequests: currentDraft.specialRequests,
      cateringPackageId: cateringPkg?.id,
      cateringPackageName: cateringPkg ? cateringPkg.name : 'Custom Catering',
      cateringPricePerGuest: cateringPkg ? cateringPkg.pricePerGuest : 0,
      services: chosenServices,
      venueCharges: pricing.venueCharges,
      cateringCharges: pricing.cateringCharges,
      servicesCharges: pricing.servicesCharges,
      subtotal: pricing.subtotal,
      discount: 0,
      taxAmount: pricing.taxAmount,
      totalAmount: pricing.totalAmount,
      amountPaid,
      amountDue,
      paymentOption: currentDraft.paymentOption,
      status: 'Upcoming',
      paymentStatus: isAdvance ? 'Advance Paid' : 'Paid Successfully',
      paymentMethod: paymentData?.method || currentDraft.paymentMethod,
      paymentReference: paymentRef,
      createdAt: now.toISOString().replace('T', ' ').slice(0, 16),
      bookedOnDate: `${now.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}, ${now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}`,
      customerName: user.name,
      customerEmail: user.email,
      customerPhone: user.phone,
      customerAddress: user.address,
    };

    setBookings((prev) => [newBooking, ...prev]);

    void submitBookingToBackend(newBooking).catch(() => {
      // Keep local booking even if backend sync is temporarily unavailable
    });

    // Add notification
    const newNotif: NotificationItem = {
      id: `notif-${Date.now()}`,
      title: 'Booking Confirmed!',
      message: `Your booking for ${venue.name} on ${newBooking.eventDate} has been confirmed. Booking ID: ${bookingNumber}`,
      timestamp: 'Just now',
      read: false,
      type: 'booking',
    };
    setNotifications((prev) => [newNotif, ...prev]);

    return newBooking;
  };

  const cancelBooking = (bookingId: string) => {
    setBookings((prev) =>
      prev.map((b) => {
        if (b.id === bookingId) {
          return {
            ...b,
            status: 'Cancelled',
            paymentStatus: 'Refund Initiated',
          };
        }
        return b;
      })
    );

    const cancelledBooking = bookings.find((b) => b.id === bookingId);
    if (cancelledBooking && auth.currentUser) {
      void cancelCustomerBooking(bookingId).catch(() => undefined);
    }
    if (cancelledBooking) {
      setNotifications((prev) => [
        {
          id: `notif-${Date.now()}`,
          title: 'Booking Cancelled',
          message: `Booking ${cancelledBooking.bookingNumber} for ${cancelledBooking.venueName} was cancelled. Refund of ₹${cancelledBooking.amountPaid.toLocaleString('en-IN')} initiated per policy.`,
          timestamp: 'Just now',
          read: false,
          type: 'booking',
        },
        ...prev,
      ]);
    }
  };

  const payRemainingAmount = (bookingId: string) => {
    setBookings((prev) =>
      prev.map((b) => {
        if (b.id === bookingId) {
          return {
            ...b,
            amountPaid: b.totalAmount,
            amountDue: 0,
            paymentStatus: 'Paid Successfully',
            status: 'Confirmed',
          };
        }
        return b;
      })
    );

    setNotifications((prev) => [
      {
        id: `notif-${Date.now()}`,
        title: 'Balance Payment Received',
        message: `Final balance payment cleared for booking ID ${bookingId}. Your booking is 100% confirmed and settled!`,
        timestamp: 'Just now',
        read: false,
        type: 'payment',
      },
      ...prev,
    ]);
  };

  const toggleWishlist = (venueId: string) => {
    setWishlist((prev) =>
      prev.includes(venueId) ? prev.filter((id) => id !== venueId) : [...prev, venueId]
    );
  };

  const isWishlisted = (venueId: string) => wishlist.includes(venueId);

  const updateUserProfile = (profile: Partial<UserProfile>) => {
    setUser((prev) => ({ ...prev, ...profile }));
  };

  const markNotificationsAsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  return (
    <BookingContext.Provider
      value={{
        user,
        authUser,
        authToken,
        authReady,
        isAuthenticated,
        loginUser,
        loginWithGoogle,
        registerUser,
        logoutUser,
        refreshAuthUser,
        bookings,
        wishlist,
        notifications,
        currentDraft,
        updateDraft,
        resetDraft,
        calculatePricing,
        checkAvailability,
        createBooking,
        cancelBooking,
        payRemainingAmount,
        toggleWishlist,
        isWishlisted,
        updateUserProfile,
        markNotificationsAsRead,
        activeBookingModal,
        setActiveBookingModal,
      }}
    >
      {children}
    </BookingContext.Provider>
  );
};

export const useBooking = () => {
  const context = useContext(BookingContext);
  if (!context) {
    throw new Error('useBooking must be used within a BookingProvider');
  }
  return context;
};

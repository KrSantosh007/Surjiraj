import {
  createUserWithEmailAndPassword,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updatePassword,
  EmailAuthProvider,
  reauthenticateWithCredential,
  type User as FirebaseUser,
} from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { getDownloadURL, ref as storageRef, uploadBytes } from 'firebase/storage';
import type {
  AdminAuthStatus,
  Booking,
  CateringVendor,
  EventService,
  GalleryItem,
  HeaderMenuItem,
  ManagedEvent,
  RegisteredUser,
  SiteSettings,
  UserAccountStatus,
  Venue,
  VerificationStatus,
} from '../types';
import {
  DEFAULT_CATERING_VENDORS,
  DEFAULT_EVENTS,
  DEFAULT_GALLERY,
  DEFAULT_HEADER_MENU,
  DEFAULT_SITE_SETTINGS,
} from '../data/defaults';
import { VENUES } from '../data/venues';
import { EVENT_SERVICES } from '../data/services';
import {
  ADMIN_BOOTSTRAP_EMAIL,
  OperationType,
  auth,
  checkIsAdminUser,
  db,
  googleProvider,
  handleFirestoreError,
  storage,
} from './firebase';

export interface StorefrontContent {
  events: ManagedEvent[];
  gallery: GalleryItem[];
  venues: Venue[];
  services: EventService[];
  cateringVendors?: CateringVendor[];
  siteSettings: SiteSettings;
}

export interface AdminOverviewPayload {
  stats: {
    totalEvents: number;
    publishedEvents: number;
    draftEvents: number;
    totalGalleryImages: number;
    uploadedImages: number;
    totalVenues: number;
    totalServices: number;
    totalBookings: number;
    totalRevenue: number;
    totalUsers: number;
    verifiedUsers: number;
    pendingUsers: number;
    totalVendors: number;
    activeVendors: number;
    verifiedVendors: number;
  };
  events: ManagedEvent[];
  gallery: GalleryItem[];
  venues: Venue[];
  services: EventService[];
  bookings: Booking[];
  users: RegisteredUser[];
  cateringVendors: CateringVendor[];
  siteSettings: SiteSettings;
}

export interface RegisterUserPayload {
  name: string;
  email: string;
  phone: string;
  city?: string;
  address?: string;
  password: string;
}

// --- Sanitizers synchronized with firebase-blueprint.json & firestore.rules ---

const ID_REGEX = /^[a-zA-Z0-9_-]+$/;
const DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;

function clip(value: unknown, maxLen: number): string {
  return typeof value === 'string' ? value.trim().slice(0, maxLen) : '';
}

function clampNum(value: unknown, fallback: number, min: number, max: number): number {
  const n = typeof value === 'number' ? value : Number(value);
  if (!Number.isFinite(n)) return fallback;
  return Math.min(max, Math.max(min, n));
}

function safeId(raw: string | undefined, prefix: string): string {
  const cleaned = (raw || '').trim().replace(/[^a-zA-Z0-9_-]/g, '');
  if (cleaned && ID_REGEX.test(cleaned) && cleaned.length <= 64) {
    return cleaned;
  }
  const rand = Math.random().toString(36).slice(2, 10);
  return `${prefix}-${Date.now().toString(36)}-${rand}`.slice(0, 64);
}

function safeDate(raw: unknown): string {
  const str = typeof raw === 'string' ? raw.trim() : '';
  return DATE_REGEX.test(str) ? str : new Date().toISOString().slice(0, 10);
}

function stripUndefined<T extends Record<string, unknown>>(obj: T): T {
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(obj)) {
    if (v !== undefined) {
      out[k] = v;
    }
  }
  return out as T;
}

function normalizeImageUrl(url: string | undefined | null): string {
  if (!url) return '';
  const trimmed = url.trim();
  if (trimmed === '/uploads/surjiraj_logo_transparent.png') {
    return '/branding/surjiraj_logo_transparent.png';
  }
  return trimmed.slice(0, 600);
}

export function isValidDisplayImageUrl(url: string | undefined | null): boolean {
  if (!url) return false;
  if (url.startsWith('/uploads/') || url.startsWith('/branding/') || url.startsWith('/assets/')) {
    return true;
  }
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export async function fileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result);
      } else {
        reject(new Error('Could not read selected file.'));
      }
    };
    reader.onerror = () => reject(new Error('Failed to read image file.'));
    reader.readAsDataURL(file);
  });
}

function mapFirebaseAuthError(err: unknown): string {
  const code = (err as { code?: string })?.code || '';
  switch (code) {
    case 'auth/operation-not-allowed':
      return 'Email/Password sign-in is not enabled yet in Firebase Console. Enable it under Authentication → Sign-in method, or use Continue with Google.';
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
      return 'Invalid email or password. Please check your credentials and try again.';
    case 'auth/email-already-in-use':
      return 'An account with this email already exists. Please login instead.';
    case 'auth/weak-password':
      return 'Password must be at least 6 characters long.';
    case 'auth/invalid-email':
      return 'Please enter a valid email address.';
    case 'auth/popup-closed-by-user':
      return 'Sign-in popup was closed before completing. Please try again.';
    case 'auth/unauthorized-domain':
      return 'This domain is not authorized in Firebase Auth yet. Add your Netlify domain under Firebase Console → Authentication → Settings → Authorized domains.';
    case 'auth/too-many-requests':
      return 'Too many attempts. Please wait a few minutes and try again.';
    default:
      return err instanceof Error ? err.message : 'Authentication failed. Please try again.';
  }
}

function sanitizeSiteSettingsPayload(input: Partial<SiteSettings>, fallback: SiteSettings): SiteSettings {
  const mergedMenu = Array.isArray(input.headerMenu)
    ? input.headerMenu.slice(0, 15).map((item, idx) => ({
        id: safeId(item.id, 'nav'),
        label: clip(item.label, 60) || 'Link',
        targetTab: clip(item.targetTab, 200) || 'home',
        subtitle: clip(item.subtitle, 100),
        badge: clip(item.badge, 30),
        icon: item.icon || 'star',
        visible: Boolean(item.visible),
        sortOrder: clampNum(item.sortOrder, idx + 1, 0, 100),
      }))
    : fallback.headerMenu || DEFAULT_HEADER_MENU;

  return stripUndefined({
    brandName: clip(input.brandName ?? fallback.brandName, 100) || 'SurziRaj',
    tagline: clip(input.tagline ?? fallback.tagline, 200),
    announcementText: clip(input.announcementText ?? fallback.announcementText, 240),
    heroTitle: clip(input.heroTitle ?? fallback.heroTitle, 120) || 'Celebrate Moments',
    heroHighlight: clip(input.heroHighlight ?? fallback.heroHighlight, 120),
    heroSubtitle: clip(input.heroSubtitle ?? fallback.heroSubtitle, 400),
    heroImage: normalizeImageUrl(input.heroImage ?? fallback.heroImage),
    hotlinePhone: clip(input.hotlinePhone ?? fallback.hotlinePhone, 40),
    contactEmail: clip(input.contactEmail ?? fallback.contactEmail, 120),
    address: clip(input.address ?? fallback.address, 300),
    businessHours: clip(input.businessHours ?? fallback.businessHours, 160),
    logoUrl: normalizeImageUrl(input.logoUrl !== undefined ? input.logoUrl : fallback.logoUrl),
    headerSubBrand: clip(input.headerSubBrand ?? fallback.headerSubBrand, 100),
    showBrandNameInHeader: Boolean(
      input.showBrandNameInHeader ?? fallback.showBrandNameInHeader
    ),
    showSubBrandInHeader: Boolean(
      input.showSubBrandInHeader ?? fallback.showSubBrandInHeader
    ),
    showHeaderTagline: Boolean(input.showHeaderTagline ?? fallback.showHeaderTagline),
    headerMenu: mergedMenu,
    updatedAt: new Date().toISOString(),
  });
}

async function getOrCreateUserProfile(
  fbUser: FirebaseUser,
  extra?: { name?: string; phone?: string; city?: string; address?: string }
): Promise<RegisteredUser> {
  const userPath = `users/${fbUser.uid}`;
  try {
    const snap = await getDoc(doc(db, 'users', fbUser.uid));
    if (snap.exists()) {
      return snap.data() as RegisteredUser;
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.GET, userPath);
  }

  const profile: RegisteredUser = stripUndefined({
    id: fbUser.uid,
    name: clip(extra?.name || fbUser.displayName || fbUser.email?.split('@')[0] || 'Guest', 120),
    email: clip(fbUser.email || '', 140),
    phone: clip(extra?.phone || fbUser.phoneNumber || '', 40),
    city: clip(extra?.city || '', 80),
    address: clip(extra?.address || '', 300),
    isVerified: false,
    verificationStatus: 'Pending' as VerificationStatus,
    accountStatus: 'Active' as UserAccountStatus,
    registeredAt: new Date().toISOString(),
  });

  try {
    await setDoc(doc(db, 'users', fbUser.uid), profile);
    return profile;
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, userPath);
  }
}

async function getCurrentSiteSettings(): Promise<SiteSettings> {
  try {
    const snap = await getDoc(doc(db, 'siteSettings', 'main'));
    if (snap.exists()) {
      const data = snap.data() as SiteSettings;
      return {
        ...DEFAULT_SITE_SETTINGS,
        ...data,
        logoUrl: normalizeImageUrl(data.logoUrl ?? DEFAULT_SITE_SETTINGS.logoUrl),
      };
    }
  } catch (err) {
    console.warn('Could not fetch siteSettings from Firestore, using defaults:', err);
  }
  return { ...DEFAULT_SITE_SETTINGS };
}

// --- Public Storefront Reads (Firestore with clean fallback to bundled defaults) ---

export async function fetchStorefrontContent(): Promise<StorefrontContent> {
  try {
    const [settingsSnap, eventsSnap, gallerySnap, venuesSnap, servicesSnap, vendorsSnap] =
      await Promise.all([
        getDoc(doc(db, 'siteSettings', 'main')),
        getDocs(query(collection(db, 'events'), where('status', '==', 'Published'), limit(50))),
        getDocs(query(collection(db, 'gallery'), limit(100))),
        getDocs(query(collection(db, 'venues'), limit(50))),
        getDocs(query(collection(db, 'services'), limit(50))),
        getDocs(query(collection(db, 'cateringVendors'), where('status', '==', 'Active'), limit(50))),
      ]);

    const siteSettings: SiteSettings = settingsSnap.exists()
      ? {
          ...DEFAULT_SITE_SETTINGS,
          ...(settingsSnap.data() as SiteSettings),
          logoUrl: normalizeImageUrl(
            (settingsSnap.data() as SiteSettings).logoUrl ?? DEFAULT_SITE_SETTINGS.logoUrl
          ),
        }
      : { ...DEFAULT_SITE_SETTINGS };

    const events = eventsSnap.empty
      ? DEFAULT_EVENTS.filter((e) => e.status === 'Published')
      : eventsSnap.docs
          .map((d) => d.data() as ManagedEvent)
          .sort((a, b) => Number(b.featured) - Number(a.featured) || a.date.localeCompare(b.date));

    const gallery = gallerySnap.empty
      ? DEFAULT_GALLERY
      : gallerySnap.docs
          .map((d) => d.data() as GalleryItem)
          .sort((a, b) => a.sortOrder - b.sortOrder || b.createdAt.localeCompare(a.createdAt));

    const venues = venuesSnap.empty ? VENUES : venuesSnap.docs.map((d) => d.data() as Venue);
    const services = servicesSnap.empty
      ? EVENT_SERVICES
      : servicesSnap.docs.map((d) => d.data() as EventService);

    const cateringVendors = vendorsSnap.empty
      ? DEFAULT_CATERING_VENDORS.filter((v) => v.status === 'Active')
      : vendorsSnap.docs
          .map((d) => d.data() as CateringVendor)
          .sort((a, b) => Number(b.featured) - Number(a.featured) || b.rating - a.rating);

    return {
      events,
      gallery,
      venues,
      services,
      cateringVendors,
      siteSettings,
    };
  } catch (err) {
    console.warn('Firestore storefront read fallback:', err);
    return {
      events: DEFAULT_EVENTS.filter((e) => e.status === 'Published'),
      gallery: DEFAULT_GALLERY,
      venues: VENUES,
      services: EVENT_SERVICES,
      cateringVendors: DEFAULT_CATERING_VENDORS.filter((v) => v.status === 'Active'),
      siteSettings: { ...DEFAULT_SITE_SETTINGS },
    };
  }
}

export async function fetchUserBookings(uid: string): Promise<Booking[]> {
  if (!uid) return [];
  const path = 'bookings';
  try {
    const snap = await getDocs(
      query(collection(db, path), where('userId', '==', uid), limit(50))
    );
    return snap.docs
      .map((d) => d.data() as Booking)
      .sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

export async function submitBookingToBackend(booking: Booking): Promise<{ booking: Booking }> {
  const currentUser = auth.currentUser;
  if (!currentUser) {
    return { booking };
  }
  const id = safeId(booking.id, 'b');
  const sanitized: Booking = stripUndefined({
    ...booking,
    id,
    bookingNumber: clip(booking.bookingNumber, 40) || `SR-${id.slice(-6).toUpperCase()}`,
    userId: currentUser.uid,
    venueId: safeId(booking.venueId, 'venue'),
    venueName: clip(booking.venueName, 120),
    venueImage: normalizeImageUrl(booking.venueImage),
    venueType: clip(booking.venueType, 60),
    eventType: clip(booking.eventType, 80),
    eventName: clip(booking.eventName, 140),
    eventDate: safeDate(booking.eventDate),
    startTime: clip(booking.startTime, 25),
    endTime: clip(booking.endTime, 25),
    guestCount: clampNum(booking.guestCount, 100, 1, 10000),
    seatingArrangement: clip(booking.seatingArrangement, 80),
    occasionType: clip(booking.occasionType, 80),
    specialRequests: clip(booking.specialRequests, 1000),
    cateringPackageId: booking.cateringPackageId ? clip(booking.cateringPackageId, 64) : undefined,
    cateringPackageName: clip(booking.cateringPackageName, 140),
    cateringPricePerGuest: clampNum(booking.cateringPricePerGuest, 0, 0, 100000),
    services: (booking.services || []).slice(0, 20),
    venueCharges: clampNum(booking.venueCharges, 0, 0, 100000000),
    cateringCharges: clampNum(booking.cateringCharges, 0, 0, 100000000),
    servicesCharges: clampNum(booking.servicesCharges, 0, 0, 100000000),
    subtotal: clampNum(booking.subtotal, 0, 0, 100000000),
    discount: clampNum(booking.discount, 0, 0, 100000000),
    taxAmount: clampNum(booking.taxAmount, 0, 0, 100000000),
    totalAmount: clampNum(booking.totalAmount, 0, 0, 100000000),
    amountPaid: clampNum(booking.amountPaid, 0, 0, 100000000),
    amountDue: clampNum(booking.amountDue, 0, 0, 100000000),
    paymentOption: (booking.paymentOption === 'full' ? 'full' : 'advance_30') as Booking['paymentOption'],
    status: 'Upcoming' as Booking['status'],
    paymentStatus: booking.paymentStatus || 'Payment Pending',
    paymentMethod: clip(booking.paymentMethod, 40) as Booking['paymentMethod'],
    paymentReference: clip(booking.paymentReference, 80),
    createdAt: clip(booking.createdAt, 40) || new Date().toISOString().slice(0, 19),
    bookedOnDate: clip(booking.bookedOnDate, 60),
    customerName: clip(booking.customerName, 120),
    customerEmail: clip(booking.customerEmail || currentUser.email, 140),
    customerPhone: clip(booking.customerPhone, 40),
    customerAddress: clip(booking.customerAddress, 300),
  });

  try {
    await setDoc(doc(db, 'bookings', id), sanitized);
    return { booking: sanitized };
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, `bookings/${id}`);
  }
}

// --- Storefront Customer Auth (Firebase Auth) ---

export async function registerStorefrontUser(
  payload: RegisterUserPayload
): Promise<{ user: RegisteredUser }> {
  try {
    const cred = await createUserWithEmailAndPassword(
      auth,
      payload.email.trim(),
      payload.password
    );
    const profile = await getOrCreateUserProfile(cred.user, {
      name: payload.name,
      phone: payload.phone,
      city: payload.city,
      address: payload.address,
    });
    await sendEmailVerification(cred.user).catch(() => undefined);
    // Keep the user redirected to Login page instead of auto-entering storefront
    await signOut(auth);
    return { user: profile };
  } catch (err) {
    throw new Error(mapFirebaseAuthError(err));
  }
}

export async function loginStorefrontUser(
  email: string,
  password: string
): Promise<{ token: string; user: RegisteredUser }> {
  try {
    const cred = await signInWithEmailAndPassword(auth, email.trim(), password);
    const profile = await getOrCreateUserProfile(cred.user);
    if (profile.accountStatus === 'Suspended') {
      await signOut(auth);
      throw new Error('Your account has been suspended. Please contact support.');
    }
    const token = await cred.user.getIdToken();
    return { token, user: profile };
  } catch (err) {
    throw new Error(mapFirebaseAuthError(err));
  }
}

export async function loginStorefrontWithGoogle(): Promise<{
  token: string;
  user: RegisteredUser;
}> {
  try {
    const cred = await signInWithPopup(auth, googleProvider);
    const profile = await getOrCreateUserProfile(cred.user);
    if (profile.accountStatus === 'Suspended') {
      await signOut(auth);
      throw new Error('Your account has been suspended. Please contact support.');
    }
    const token = await cred.user.getIdToken();
    return { token, user: profile };
  } catch (err) {
    throw new Error(mapFirebaseAuthError(err));
  }
}

export async function fetchCurrentStorefrontUser(
  _token: string
): Promise<{ user: RegisteredUser }> {
  const fbUser = auth.currentUser;
  if (!fbUser) {
    const err = new Error('Not authenticated') as Error & { status?: number };
    err.status = 401;
    throw err;
  }
  const profile = await getOrCreateUserProfile(fbUser);
  if (profile.accountStatus === 'Suspended') {
    await signOut(auth);
    const err = new Error('Your account has been suspended.') as Error & { status?: number };
    err.status = 403;
    throw err;
  }
  return { user: profile };
}

export async function logoutStorefrontUser(_token: string | null): Promise<void> {
  await signOut(auth).catch(() => undefined);
}

export async function changeStorefrontUserPassword(
  _token: string,
  currentPassword: string,
  newPassword: string
): Promise<{ ok: boolean }> {
  const fbUser = auth.currentUser;
  if (!fbUser || !fbUser.email) {
    throw new Error('Please sign in again to change your password.');
  }
  try {
    const cred = EmailAuthProvider.credential(fbUser.email, currentPassword);
    await reauthenticateWithCredential(fbUser, cred);
    await updatePassword(fbUser, newPassword);
    return { ok: true };
  } catch (err) {
    throw new Error(mapFirebaseAuthError(err));
  }
}

export async function requestPasswordReset(
  email: string,
  phone?: string
): Promise<{ ok: boolean; message: string }> {
  const cleanEmail = clip(email, 140).toLowerCase();
  if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
    throw new Error('Please enter a valid registered email address.');
  }

  let firebaseSent = false;
  try {
    await sendPasswordResetEmail(auth, cleanEmail);
    firebaseSent = true;
  } catch (err) {
    const code = (err as { code?: string })?.code || '';
    if (code === 'auth/unauthorized-domain') {
      throw new Error(mapFirebaseAuthError(err));
    }
    // Non-enumerating: continue and log a support ticket below
  }

  const reqId = safeId(undefined, 'pwd');
  try {
    await setDoc(
      doc(db, 'passwordResetRequests', reqId),
      stripUndefined({
        email: cleanEmail,
        phone: clip(phone || '', 40),
        requestedAt: new Date().toISOString(),
        status: 'Open',
      })
    );
  } catch {
    // Non-blocking support log
  }

  return {
    ok: true,
    message: firebaseSent
      ? 'A password reset link has been sent to your email address. Please check your inbox (and spam folder).'
      : 'If an account matches this email, our team will process your password reset request shortly.',
  };
}

// --- Admin Auth (Firebase Google Sign-In locked to Admin email / /admins/{uid}) ---

export async function signInAdminWithGoogle(): Promise<{
  token: string;
  username: string;
}> {
  try {
    const cred = await signInWithPopup(auth, googleProvider);
    const allowed = await checkIsAdminUser(cred.user);
    if (!allowed) {
      await signOut(auth);
      throw new Error(
        `Access denied for ${cred.user.email || 'this account'}. Please sign in with the authorized admin Google account (${ADMIN_BOOTSTRAP_EMAIL}).`
      );
    }
    const token = await cred.user.getIdToken();
    return { token, username: cred.user.email || 'Admin' };
  } catch (err) {
    throw new Error(mapFirebaseAuthError(err));
  }
}

export async function fetchAdminAuthStatus(_token: string | null): Promise<AdminAuthStatus> {
  const fbUser = auth.currentUser;
  const authenticated = await checkIsAdminUser(fbUser);
  return {
    configured: true,
    mode: 'env',
    authenticated,
  };
}

export async function setupAdminPassword(
  _username: string,
  _password: string
): Promise<{ token: string; mode: 'local'; username: string }> {
  throw new Error('Admin access uses Firebase Google Sign-In.');
}

export async function loginAdmin(
  username: string,
  password: string
): Promise<{ token: string; mode: 'env' | 'local'; username: string }> {
  try {
    const cred = await signInWithEmailAndPassword(auth, username.trim(), password);
    const allowed = await checkIsAdminUser(cred.user);
    if (!allowed) {
      await signOut(auth);
      throw new Error('This account does not have Admin permissions.');
    }
    const token = await cred.user.getIdToken();
    return { token, mode: 'env', username: cred.user.email || username };
  } catch (err) {
    throw new Error(mapFirebaseAuthError(err));
  }
}

export async function logoutAdmin(_token: string | null): Promise<void> {
  await signOut(auth).catch(() => undefined);
}

export async function changeAdminPassword(
  _token: string,
  currentPassword: string,
  newPassword: string,
  _newUsername?: string
): Promise<{ ok: boolean; username: string }> {
  await changeStorefrontUserPassword('', currentPassword, newPassword);
  return { ok: true, username: auth.currentUser?.email || 'Admin' };
}

// --- Admin One-Click Initial Seed (Quota-safe explicit user action) ---

export async function seedInitialStorefrontData(): Promise<{
  seededCollections: string[];
}> {
  const seededCollections: string[] = [];
  const batch = writeBatch(db);

  const settingsSnap = await getDoc(doc(db, 'siteSettings', 'main'));
  if (!settingsSnap.exists()) {
    batch.set(
      doc(db, 'siteSettings', 'main'),
      sanitizeSiteSettingsPayload(DEFAULT_SITE_SETTINGS, DEFAULT_SITE_SETTINGS)
    );
    seededCollections.push('siteSettings');
  }

  const [venuesSnap, servicesSnap, eventsSnap, gallerySnap, vendorsSnap] = await Promise.all([
    getDocs(query(collection(db, 'venues'), limit(1))),
    getDocs(query(collection(db, 'services'), limit(1))),
    getDocs(query(collection(db, 'events'), limit(1))),
    getDocs(query(collection(db, 'gallery'), limit(1))),
    getDocs(query(collection(db, 'cateringVendors'), limit(1))),
  ]);

  if (venuesSnap.empty) {
    for (const v of VENUES) {
      batch.set(doc(db, 'venues', safeId(v.id, 'venue')), stripUndefined(v as unknown as Record<string, unknown>));
    }
    seededCollections.push('venues');
  }

  if (servicesSnap.empty) {
    for (const s of EVENT_SERVICES) {
      batch.set(doc(db, 'services', safeId(s.id, 'srv')), stripUndefined(s as unknown as Record<string, unknown>));
    }
    seededCollections.push('services');
  }

  if (eventsSnap.empty) {
    for (const e of DEFAULT_EVENTS) {
      batch.set(doc(db, 'events', safeId(e.id, 'evt')), stripUndefined(e as unknown as Record<string, unknown>));
    }
    seededCollections.push('events');
  }

  if (gallerySnap.empty) {
    for (const g of DEFAULT_GALLERY) {
      batch.set(doc(db, 'gallery', safeId(g.id, 'gal')), stripUndefined(g as unknown as Record<string, unknown>));
    }
    seededCollections.push('gallery');
  }

  if (vendorsSnap.empty) {
    for (const v of DEFAULT_CATERING_VENDORS) {
      batch.set(doc(db, 'cateringVendors', safeId(v.id, 'catv')), stripUndefined(v as unknown as Record<string, unknown>));
    }
    seededCollections.push('cateringVendors');
  }

  if (seededCollections.length > 0) {
    try {
      await batch.commit();
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, 'batch-seed');
    }
  }

  return { seededCollections };
}

// --- Admin Overview & Mutations (All persisted permanently in Firestore) ---

export async function fetchAdminOverview(_token: string): Promise<AdminOverviewPayload> {
  try {
    const [
      settingsSnap,
      eventsSnap,
      gallerySnap,
      venuesSnap,
      servicesSnap,
      bookingsSnap,
      usersSnap,
      vendorsSnap,
    ] = await Promise.all([
      getDoc(doc(db, 'siteSettings', 'main')),
      getDocs(query(collection(db, 'events'), limit(100))),
      getDocs(query(collection(db, 'gallery'), limit(200))),
      getDocs(query(collection(db, 'venues'), limit(50))),
      getDocs(query(collection(db, 'services'), limit(100))),
      getDocs(query(collection(db, 'bookings'), limit(200))),
      getDocs(query(collection(db, 'users'), limit(200))),
      getDocs(query(collection(db, 'cateringVendors'), limit(100))),
    ]);

    const events = eventsSnap.docs
      .map((d) => d.data() as ManagedEvent)
      .sort((a, b) => (b.updatedAt || '').localeCompare(a.updatedAt || ''));

    const gallery = gallerySnap.docs
      .map((d) => d.data() as GalleryItem)
      .sort((a, b) => a.sortOrder - b.sortOrder || (b.createdAt || '').localeCompare(a.createdAt || ''));

    const venues = venuesSnap.docs.map((d) => d.data() as Venue);
    const services = servicesSnap.docs.map((d) => d.data() as EventService);
    const bookings = bookingsSnap.docs
      .map((d) => d.data() as Booking)
      .sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));

    const users = usersSnap.docs.map((d) => {
      const u = d.data() as RegisteredUser;
      const emailLower = (u.email || '').toLowerCase();
      const count = bookings.filter(
        (b) => b.userId === u.id || (emailLower && (b.customerEmail || '').toLowerCase() === emailLower)
      ).length;
      return { ...u, totalBookings: count };
    });

    const cateringVendors = vendorsSnap.docs
      .map((d) => d.data() as CateringVendor)
      .sort((a, b) => (b.updatedAt || '').localeCompare(a.updatedAt || ''));

    const siteSettings: SiteSettings = settingsSnap.exists()
      ? {
          ...DEFAULT_SITE_SETTINGS,
          ...(settingsSnap.data() as SiteSettings),
          logoUrl: normalizeImageUrl(
            (settingsSnap.data() as SiteSettings).logoUrl ?? DEFAULT_SITE_SETTINGS.logoUrl
          ),
        }
      : { ...DEFAULT_SITE_SETTINGS };

    const totalRevenue = bookings
      .filter((b) => b.status !== 'Cancelled' && b.status !== 'Refunded')
      .reduce((sum, b) => sum + (b.amountPaid || 0), 0);

    return {
      stats: {
        totalEvents: events.length,
        publishedEvents: events.filter((e) => e.status === 'Published').length,
        draftEvents: events.filter((e) => e.status === 'Draft').length,
        totalGalleryImages: gallery.length,
        uploadedImages: gallery.filter((g) => g.isUploadedFile).length,
        totalVenues: venues.length,
        totalServices: services.length,
        totalBookings: bookings.length,
        totalRevenue,
        totalUsers: users.length,
        verifiedUsers: users.filter((u) => u.isVerified && u.verificationStatus === 'Verified').length,
        pendingUsers: users.filter((u) => u.verificationStatus === 'Pending').length,
        totalVendors: cateringVendors.length,
        activeVendors: cateringVendors.filter((v) => v.status === 'Active').length,
        verifiedVendors: cateringVendors.filter((v) => v.isVerified).length,
      },
      events,
      gallery,
      venues: venues.length > 0 ? venues : VENUES,
      services: services.length > 0 ? services : EVENT_SERVICES,
      bookings,
      users,
      cateringVendors,
      siteSettings,
    };
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'admin-overview');
  }
}

export async function uploadAdminImage(
  _token: string,
  file: File
): Promise<{ url: string; fileName: string; size: number; mimeType: string }> {
  if (!['image/jpeg', 'image/png', 'image/webp', 'image/gif'].includes(file.type)) {
    throw new Error('Please choose a JPEG, PNG, WebP, or GIF image.');
  }
  if (file.size > 8 * 1024 * 1024) {
    throw new Error('Image size must be under 8 MB.');
  }

  const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_').slice(0, 60);
  const path = `uploads/${Date.now()}-${Math.random().toString(36).slice(2, 8)}-${safeName}`;
  try {
    const fileRef = storageRef(storage, path);
    await uploadBytes(fileRef, file, { contentType: file.type });
    const url = await getDownloadURL(fileRef);
    return {
      url,
      fileName: file.name,
      size: file.size,
      mimeType: file.type,
    };
  } catch {
    throw new Error(
      'Firebase Storage upload failed. Please enable Firebase Storage in your Firebase Console (or paste a direct HTTPS image URL instead).'
    );
  }
}

// --- Events CRUD ---

export async function createAdminEvent(
  _token: string,
  payload: Partial<ManagedEvent>
): Promise<{ event: ManagedEvent }> {
  const id = safeId(undefined, 'evt');
  const now = new Date().toISOString();
  const venue = VENUES.find((v) => v.id === payload.venueId) || VENUES[0];
  const event: ManagedEvent = stripUndefined({
    id,
    title: clip(payload.title, 140) || 'New Event',
    category: (payload.category || 'Wedding') as ManagedEvent['category'],
    status: (payload.status || 'Published') as ManagedEvent['status'],
    venueId: safeId(payload.venueId || venue.id, 'venue'),
    venueName: clip(payload.venueName || venue.name, 120),
    date: safeDate(payload.date),
    startTime: clip(payload.startTime, 25) || '09:00 AM',
    endTime: clip(payload.endTime, 25) || '11:00 PM',
    expectedGuests: clampNum(payload.expectedGuests, 200, 0, 10000),
    priceStarting: clampNum(payload.priceStarting, 75000, 0, 50000000),
    image: normalizeImageUrl(payload.image) || venue.images[0],
    summary: clip(payload.summary, 320),
    description: clip(payload.description, 2500),
    highlights: Array.isArray(payload.highlights)
      ? payload.highlights.map((h) => clip(h, 160)).filter(Boolean).slice(0, 12)
      : [],
    featured: Boolean(payload.featured),
    createdAt: now,
    updatedAt: now,
  });

  try {
    await setDoc(doc(db, 'events', id), event);
    return { event };
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, `events/${id}`);
  }
}

export async function updateAdminEvent(
  _token: string,
  id: string,
  payload: Partial<ManagedEvent>
): Promise<{ event: ManagedEvent }> {
  const ref = doc(db, 'events', id);
  try {
    const snap = await getDoc(ref);
    if (!snap.exists()) throw new Error('Event not found.');
    const existing = snap.data() as ManagedEvent;
    const updated: ManagedEvent = stripUndefined({
      ...existing,
      title: payload.title !== undefined ? clip(payload.title, 140) || existing.title : existing.title,
      category: (payload.category ?? existing.category) as ManagedEvent['category'],
      status: (payload.status ?? existing.status) as ManagedEvent['status'],
      venueId: payload.venueId ? safeId(payload.venueId, 'venue') : existing.venueId,
      venueName: payload.venueName !== undefined ? clip(payload.venueName, 120) : existing.venueName,
      date: payload.date !== undefined ? safeDate(payload.date) : existing.date,
      startTime: payload.startTime !== undefined ? clip(payload.startTime, 25) : existing.startTime,
      endTime: payload.endTime !== undefined ? clip(payload.endTime, 25) : existing.endTime,
      expectedGuests:
        payload.expectedGuests !== undefined
          ? clampNum(payload.expectedGuests, existing.expectedGuests, 0, 10000)
          : existing.expectedGuests,
      priceStarting:
        payload.priceStarting !== undefined
          ? clampNum(payload.priceStarting, existing.priceStarting, 0, 50000000)
          : existing.priceStarting,
      image: payload.image !== undefined ? normalizeImageUrl(payload.image) : existing.image,
      summary: payload.summary !== undefined ? clip(payload.summary, 320) : existing.summary,
      description:
        payload.description !== undefined ? clip(payload.description, 2500) : existing.description,
      highlights: Array.isArray(payload.highlights)
        ? payload.highlights.map((h) => clip(h, 160)).filter(Boolean).slice(0, 12)
        : existing.highlights,
      featured: payload.featured !== undefined ? Boolean(payload.featured) : existing.featured,
      id: existing.id,
      createdAt: existing.createdAt,
      updatedAt: new Date().toISOString(),
    });
    await setDoc(ref, updated);
    return { event: updated };
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `events/${id}`);
  }
}

export async function deleteAdminEvent(_token: string, id: string): Promise<{ ok: boolean }> {
  try {
    await deleteDoc(doc(db, 'events', id));
    return { ok: true };
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, `events/${id}`);
  }
}

// --- Gallery CRUD ---

export async function createAdminGalleryItem(
  _token: string,
  payload: Partial<GalleryItem>
): Promise<{ item: GalleryItem }> {
  const id = safeId(undefined, 'gal');
  const now = new Date().toISOString();
  const imageUrl = normalizeImageUrl(payload.imageUrl);
  if (!imageUrl) throw new Error('A valid image URL is required.');
  const item: GalleryItem = stripUndefined({
    id,
    title: clip(payload.title, 140) || 'Gallery Photo',
    category: (payload.category || 'Weddings') as GalleryItem['category'],
    imageUrl,
    description: clip(payload.description, 600),
    venueName: clip(payload.venueName, 120),
    eventDate: clip(payload.eventDate, 30),
    altText: clip(payload.altText || payload.title, 180),
    featured: Boolean(payload.featured),
    sortOrder: clampNum(payload.sortOrder, 10, 0, 10000),
    isUploadedFile: imageUrl.includes('firebasestorage.googleapis.com'),
    createdAt: now,
    updatedAt: now,
  });
  try {
    await setDoc(doc(db, 'gallery', id), item);
    return { item };
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, `gallery/${id}`);
  }
}

export async function updateAdminGalleryItem(
  _token: string,
  id: string,
  payload: Partial<GalleryItem>
): Promise<{ item: GalleryItem }> {
  const ref = doc(db, 'gallery', id);
  try {
    const snap = await getDoc(ref);
    if (!snap.exists()) throw new Error('Gallery item not found.');
    const existing = snap.data() as GalleryItem;
    const imageUrl =
      payload.imageUrl !== undefined ? normalizeImageUrl(payload.imageUrl) : existing.imageUrl;
    const updated: GalleryItem = stripUndefined({
      ...existing,
      title: payload.title !== undefined ? clip(payload.title, 140) || existing.title : existing.title,
      category: (payload.category ?? existing.category) as GalleryItem['category'],
      imageUrl,
      description:
        payload.description !== undefined ? clip(payload.description, 600) : existing.description,
      venueName: payload.venueName !== undefined ? clip(payload.venueName, 120) : existing.venueName,
      eventDate: payload.eventDate !== undefined ? clip(payload.eventDate, 30) : existing.eventDate,
      altText: payload.altText !== undefined ? clip(payload.altText, 180) : existing.altText,
      featured: payload.featured !== undefined ? Boolean(payload.featured) : existing.featured,
      sortOrder:
        payload.sortOrder !== undefined
          ? clampNum(payload.sortOrder, existing.sortOrder, 0, 10000)
          : existing.sortOrder,
      isUploadedFile: imageUrl.includes('firebasestorage.googleapis.com'),
      id: existing.id,
      createdAt: existing.createdAt,
      updatedAt: new Date().toISOString(),
    });
    await setDoc(ref, updated);
    return { item: updated };
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `gallery/${id}`);
  }
}

export async function deleteAdminGalleryItem(_token: string, id: string): Promise<{ ok: boolean }> {
  try {
    await deleteDoc(doc(db, 'gallery', id));
    return { ok: true };
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, `gallery/${id}`);
  }
}

// --- Venues ---

export async function updateAdminVenue(
  _token: string,
  id: string,
  payload: Partial<Venue> & { coverImage?: string }
): Promise<{ venue: Venue }> {
  const ref = doc(db, 'venues', id);
  try {
    const snap = await getDoc(ref);
    const existing = (snap.exists() ? snap.data() : VENUES.find((v) => v.id === id)) as Venue | undefined;
    if (!existing) throw new Error('Venue not found.');
    let images = existing.images || [];
    if (payload.coverImage) {
      const cover = normalizeImageUrl(payload.coverImage);
      if (cover) {
        images = [cover, ...images.filter((url) => url !== cover)].slice(0, 15);
      }
    }
    const updated: Venue = stripUndefined({
      ...existing,
      id: existing.id,
      name: payload.name !== undefined ? clip(payload.name, 120) || existing.name : existing.name,
      tagline: payload.tagline !== undefined ? clip(payload.tagline, 240) : existing.tagline,
      startingPrice:
        payload.startingPrice !== undefined
          ? clampNum(payload.startingPrice, existing.startingPrice, 0, 50000000)
          : existing.startingPrice,
      capacityMin:
        payload.capacityMin !== undefined
          ? clampNum(payload.capacityMin, existing.capacityMin, 0, 10000)
          : existing.capacityMin,
      capacityMax:
        payload.capacityMax !== undefined
          ? clampNum(payload.capacityMax, existing.capacityMax, 0, 20000)
          : existing.capacityMax,
      featured: payload.featured !== undefined ? Boolean(payload.featured) : existing.featured,
      bestValue: payload.bestValue !== undefined ? Boolean(payload.bestValue) : existing.bestValue,
      images,
    });
    await setDoc(ref, updated);
    return { venue: updated };
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `venues/${id}`);
  }
}

// --- Services CRUD ---

export async function createAdminService(
  _token: string,
  payload: Partial<EventService>
): Promise<{ service: EventService }> {
  const id = safeId(undefined, 'srv');
  const service: EventService = stripUndefined({
    id,
    name: clip(payload.name, 140) || 'New Service',
    category: clip(payload.category, 80) || 'Decor',
    pricingType: (payload.pricingType || 'fixed') as EventService['pricingType'],
    price: clampNum(payload.price, 0, 0, 50000000),
    image: normalizeImageUrl(payload.image),
    description: clip(payload.description, 1000),
    includedItems: Array.isArray(payload.includedItems)
      ? payload.includedItems.map((i) => clip(i, 120)).filter(Boolean).slice(0, 20)
      : [],
  });
  try {
    await setDoc(doc(db, 'services', id), service);
    return { service };
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, `services/${id}`);
  }
}

export async function updateAdminService(
  _token: string,
  id: string,
  payload: Partial<EventService>
): Promise<{ service: EventService }> {
  const ref = doc(db, 'services', id);
  try {
    const snap = await getDoc(ref);
    const existing = (snap.exists() ? snap.data() : EVENT_SERVICES.find((s) => s.id === id)) as EventService | undefined;
    if (!existing) throw new Error('Service not found.');
    const updated: EventService = stripUndefined({
      ...existing,
      id: existing.id,
      name: payload.name !== undefined ? clip(payload.name, 140) || existing.name : existing.name,
      category: payload.category !== undefined ? clip(payload.category, 80) : existing.category,
      pricingType: (payload.pricingType ?? existing.pricingType) as EventService['pricingType'],
      price: payload.price !== undefined ? clampNum(payload.price, existing.price, 0, 50000000) : existing.price,
      image: payload.image !== undefined ? normalizeImageUrl(payload.image) : existing.image,
      description:
        payload.description !== undefined ? clip(payload.description, 1000) : existing.description,
      includedItems: Array.isArray(payload.includedItems)
        ? payload.includedItems.map((i) => clip(i, 120)).filter(Boolean).slice(0, 20)
        : existing.includedItems,
    });
    await setDoc(ref, updated);
    return { service: updated };
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `services/${id}`);
  }
}

export async function deleteAdminService(_token: string, id: string): Promise<{ ok: boolean }> {
  try {
    await deleteDoc(doc(db, 'services', id));
    return { ok: true };
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, `services/${id}`);
  }
}

// --- Site Settings & Header Menu ---

export async function updateAdminSiteSettings(
  _token: string,
  payload: Partial<SiteSettings>
): Promise<{ siteSettings: SiteSettings }> {
  const current = await getCurrentSiteSettings();
  const siteSettings = sanitizeSiteSettingsPayload(payload, current);
  try {
    await setDoc(doc(db, 'siteSettings', 'main'), siteSettings);
    return { siteSettings };
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, 'siteSettings/main');
  }
}

export async function updateAdminHeader(
  _token: string,
  payload: {
    brandName?: string;
    headerSubBrand?: string;
    tagline?: string;
    logoUrl?: string;
    showBrandNameInHeader?: boolean;
    showSubBrandInHeader?: boolean;
    showHeaderTagline?: boolean;
    headerMenu?: HeaderMenuItem[];
  }
): Promise<{ siteSettings: SiteSettings }> {
  return updateAdminSiteSettings('', payload);
}

export async function resetAdminHeaderMenu(
  _token: string
): Promise<{ siteSettings: SiteSettings }> {
  return updateAdminSiteSettings('', { headerMenu: DEFAULT_HEADER_MENU });
}

// --- Bookings ---

export async function updateAdminBooking(
  _token: string,
  id: string,
  payload: Partial<Pick<Booking, 'status' | 'paymentStatus' | 'amountPaid'>>
): Promise<{ booking: Booking }> {
  const ref = doc(db, 'bookings', id);
  try {
    const snap = await getDoc(ref);
    if (!snap.exists()) throw new Error('Booking not found.');
    const existing = snap.data() as Booking;
    const amountPaid =
      payload.amountPaid !== undefined
        ? clampNum(payload.amountPaid, existing.amountPaid, 0, existing.totalAmount)
        : existing.amountPaid;
    const updated: Booking = stripUndefined({
      ...existing,
      status: payload.status ?? existing.status,
      paymentStatus: payload.paymentStatus ?? existing.paymentStatus,
      amountPaid,
      amountDue: Math.max(0, existing.totalAmount - amountPaid),
    });
    await setDoc(ref, updated);
    return { booking: updated };
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `bookings/${id}`);
  }
}

export async function cancelCustomerBooking(id: string): Promise<void> {
  try {
    await updateDoc(doc(db, 'bookings', id), {
      status: 'Cancelled',
      paymentStatus: 'Refund Initiated',
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `bookings/${id}`);
  }
}

export async function deleteAdminBooking(_token: string, id: string): Promise<{ ok: boolean }> {
  try {
    await deleteDoc(doc(db, 'bookings', id));
    return { ok: true };
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, `bookings/${id}`);
  }
}

// --- Registered Users CRUD & Verification ---

export async function createAdminUser(
  _token: string,
  payload: Partial<RegisteredUser>
): Promise<{ user: RegisteredUser }> {
  const id = safeId(undefined, 'usr');
  const status = (payload.verificationStatus || 'Pending') as VerificationStatus;
  const user: RegisteredUser = stripUndefined({
    id,
    name: clip(payload.name, 120) || 'Customer',
    email: clip(payload.email, 140),
    phone: clip(payload.phone, 40),
    city: clip(payload.city, 80),
    address: clip(payload.address, 300),
    isVerified: status === 'Verified',
    verificationStatus: status,
    accountStatus: (payload.accountStatus || 'Active') as UserAccountStatus,
    idProofType: payload.idProofType,
    idProofNumber: clip(payload.idProofNumber, 60),
    registeredAt: new Date().toISOString(),
    verifiedAt: status === 'Verified' ? new Date().toISOString() : undefined,
    notes: clip(payload.notes, 800),
  });
  try {
    await setDoc(doc(db, 'users', id), user);
    return { user };
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, `users/${id}`);
  }
}

export async function updateAdminUser(
  _token: string,
  id: string,
  payload: Partial<RegisteredUser>
): Promise<{ user: RegisteredUser }> {
  const ref = doc(db, 'users', id);
  try {
    const snap = await getDoc(ref);
    if (!snap.exists()) throw new Error('User not found.');
    const existing = snap.data() as RegisteredUser;
    const verificationStatus = (payload.verificationStatus ??
      existing.verificationStatus) as VerificationStatus;
    const updated: RegisteredUser = stripUndefined({
      ...existing,
      id: existing.id,
      email: existing.email,
      registeredAt: existing.registeredAt,
      name: payload.name !== undefined ? clip(payload.name, 120) || existing.name : existing.name,
      phone: payload.phone !== undefined ? clip(payload.phone, 40) : existing.phone,
      city: payload.city !== undefined ? clip(payload.city, 80) : existing.city,
      address: payload.address !== undefined ? clip(payload.address, 300) : existing.address,
      verificationStatus,
      isVerified: verificationStatus === 'Verified',
      verifiedAt:
        verificationStatus === 'Verified'
          ? existing.verifiedAt || new Date().toISOString()
          : existing.verifiedAt,
      accountStatus: (payload.accountStatus ?? existing.accountStatus) as UserAccountStatus,
      idProofType: payload.idProofType ?? existing.idProofType,
      idProofNumber:
        payload.idProofNumber !== undefined
          ? clip(payload.idProofNumber, 60)
          : existing.idProofNumber,
      notes: payload.notes !== undefined ? clip(payload.notes, 800) : existing.notes,
    });
    await setDoc(ref, updated);
    return { user: updated };
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `users/${id}`);
  }
}

export async function updateAdminUserVerification(
  _token: string,
  id: string,
  payload: {
    verificationStatus?: VerificationStatus;
    accountStatus?: UserAccountStatus;
    notes?: string;
  }
): Promise<{ user: RegisteredUser }> {
  return updateAdminUser('', id, payload);
}

export async function resetAdminUserPassword(
  _token: string,
  id: string,
  _newPassword: string
): Promise<{ user: RegisteredUser }> {
  const ref = doc(db, 'users', id);
  const snap = await getDoc(ref);
  if (!snap.exists()) throw new Error('User not found.');
  const user = snap.data() as RegisteredUser;
  if (user.email) {
    await sendPasswordResetEmail(auth, user.email).catch(() => undefined);
  }
  await updateDoc(ref, { notes: clip('Password reset email triggered by admin.', 800) }).catch(
    () => undefined
  );
  return { user };
}

export async function deleteAdminUser(_token: string, id: string): Promise<{ ok: boolean }> {
  try {
    await deleteDoc(doc(db, 'users', id));
    return { ok: true };
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, `users/${id}`);
  }
}

// --- Catering Vendors CRUD ---

export async function createAdminVendor(
  _token: string,
  payload: Partial<CateringVendor>
): Promise<{ vendor: CateringVendor }> {
  const id = safeId(undefined, 'catv');
  const now = new Date().toISOString();
  const vendor: CateringVendor = stripUndefined({
    id,
    businessName: clip(payload.businessName, 140) || 'New Caterer',
    ownerName: clip(payload.ownerName, 120) || 'Owner',
    phone: clip(payload.phone, 40),
    alternatePhone: clip(payload.alternatePhone, 40),
    email: clip(payload.email, 140),
    city: clip(payload.city, 80),
    address: clip(payload.address, 300),
    specialties: Array.isArray(payload.specialties)
      ? payload.specialties.map((s) => clip(s, 60)).filter(Boolean).slice(0, 20)
      : [],
    dietaryType: (payload.dietaryType || 'Pure Veg') as CateringVendor['dietaryType'],
    pricePerPlateMin: clampNum(payload.pricePerPlateMin, 500, 0, 500000),
    pricePerPlateMax: clampNum(payload.pricePerPlateMax, 1200, 0, 500000),
    minGuests: clampNum(payload.minGuests, 100, 0, 20000),
    maxGuests: clampNum(payload.maxGuests, 1000, 0, 50000),
    experienceYears: clampNum(payload.experienceYears, 5, 0, 100),
    fssaiLicense: clip(payload.fssaiLicense, 40),
    rating: clampNum(payload.rating, 4.5, 0, 5),
    isVerified: Boolean(payload.isVerified),
    status: (payload.status || 'Active') as CateringVendor['status'],
    featured: Boolean(payload.featured),
    image: normalizeImageUrl(payload.image),
    notes: clip(payload.notes, 800),
    createdAt: now,
    updatedAt: now,
  });
  try {
    await setDoc(doc(db, 'cateringVendors', id), vendor);
    return { vendor };
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, `cateringVendors/${id}`);
  }
}

export async function updateAdminVendor(
  _token: string,
  id: string,
  payload: Partial<CateringVendor>
): Promise<{ vendor: CateringVendor }> {
  const ref = doc(db, 'cateringVendors', id);
  try {
    const snap = await getDoc(ref);
    if (!snap.exists()) throw new Error('Catering vendor not found.');
    const existing = snap.data() as CateringVendor;
    const updated: CateringVendor = stripUndefined({
      ...existing,
      id: existing.id,
      createdAt: existing.createdAt,
      businessName:
        payload.businessName !== undefined
          ? clip(payload.businessName, 140) || existing.businessName
          : existing.businessName,
      ownerName:
        payload.ownerName !== undefined
          ? clip(payload.ownerName, 120) || existing.ownerName
          : existing.ownerName,
      phone: payload.phone !== undefined ? clip(payload.phone, 40) : existing.phone,
      alternatePhone:
        payload.alternatePhone !== undefined
          ? clip(payload.alternatePhone, 40)
          : existing.alternatePhone,
      email: payload.email !== undefined ? clip(payload.email, 140) : existing.email,
      city: payload.city !== undefined ? clip(payload.city, 80) : existing.city,
      address: payload.address !== undefined ? clip(payload.address, 300) : existing.address,
      specialties: Array.isArray(payload.specialties)
        ? payload.specialties.map((s) => clip(s, 60)).filter(Boolean).slice(0, 20)
        : existing.specialties,
      dietaryType: (payload.dietaryType ?? existing.dietaryType) as CateringVendor['dietaryType'],
      pricePerPlateMin:
        payload.pricePerPlateMin !== undefined
          ? clampNum(payload.pricePerPlateMin, existing.pricePerPlateMin, 0, 500000)
          : existing.pricePerPlateMin,
      pricePerPlateMax:
        payload.pricePerPlateMax !== undefined
          ? clampNum(payload.pricePerPlateMax, existing.pricePerPlateMax, 0, 500000)
          : existing.pricePerPlateMax,
      minGuests:
        payload.minGuests !== undefined
          ? clampNum(payload.minGuests, existing.minGuests, 0, 20000)
          : existing.minGuests,
      maxGuests:
        payload.maxGuests !== undefined
          ? clampNum(payload.maxGuests, existing.maxGuests, 0, 50000)
          : existing.maxGuests,
      experienceYears:
        payload.experienceYears !== undefined
          ? clampNum(payload.experienceYears, existing.experienceYears, 0, 100)
          : existing.experienceYears,
      fssaiLicense:
        payload.fssaiLicense !== undefined ? clip(payload.fssaiLicense, 40) : existing.fssaiLicense,
      rating:
        payload.rating !== undefined
          ? clampNum(payload.rating, existing.rating, 0, 5)
          : existing.rating,
      isVerified: payload.isVerified !== undefined ? Boolean(payload.isVerified) : existing.isVerified,
      status: (payload.status ?? existing.status) as CateringVendor['status'],
      featured: payload.featured !== undefined ? Boolean(payload.featured) : existing.featured,
      image: payload.image !== undefined ? normalizeImageUrl(payload.image) : existing.image,
      notes: payload.notes !== undefined ? clip(payload.notes, 800) : existing.notes,
      updatedAt: new Date().toISOString(),
    });
    await setDoc(ref, updated);
    return { vendor: updated };
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `cateringVendors/${id}`);
  }
}

export async function patchAdminVendor(
  _token: string,
  id: string,
  payload: Partial<Pick<CateringVendor, 'isVerified' | 'status' | 'featured'>>
): Promise<{ vendor: CateringVendor }> {
  return updateAdminVendor('', id, payload);
}

export async function deleteAdminVendor(_token: string, id: string): Promise<{ ok: boolean }> {
  try {
    await deleteDoc(doc(db, 'cateringVendors', id));
    return { ok: true };
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, `cateringVendors/${id}`);
  }
}

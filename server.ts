import 'dotenv/config';
import express, { type Request, type Response, type NextFunction } from 'express';
import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import fsSync from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { VENUES } from './src/data/venues.ts';
import { EVENT_SERVICES } from './src/data/services.ts';
import {
  DEFAULT_CATERING_VENDORS,
  DEFAULT_EVENTS,
  DEFAULT_GALLERY,
  DEFAULT_HEADER_MENU,
  DEFAULT_SITE_SETTINGS,
  DEFAULT_USERS,
} from './src/data/defaults.ts';
import type {
  Booking,
  CateringVendor,
  DietaryType,
  EventCategory,
  EventService,
  EventStatus,
  GalleryCategory,
  GalleryItem,
  HeaderMenuIcon,
  HeaderMenuItem,
  IdProofType,
  ManagedEvent,
  RegisteredUser,
  SiteSettings,
  UserAccountStatus,
  VendorStatus,
  Venue,
  VerificationStatus,
} from './src/types/index.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const IS_NETLIFY = process.env.NETLIFY === 'true' || Boolean(process.env.AWS_LAMBDA_FUNCTION_NAME);
const PROJECT_ROOT = IS_NETLIFY
  ? process.env.LAMBDA_TASK_ROOT || process.cwd()
  : path.basename(__dirname) === 'dist-server'
    ? path.resolve(__dirname, '..')
    : __dirname;

const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';

const BUNDLED_DATA_DIR = path.resolve(PROJECT_ROOT, 'data');
const BUNDLED_STORE_PATH = path.resolve(BUNDLED_DATA_DIR, 'store.json');
const BUNDLED_LOGO_PATH = path.resolve(
  PROJECT_ROOT,
  'public',
  'branding',
  'surjiraj_logo_transparent.png'
);

let DATA_DIR = process.env.DATA_DIR
  ? path.resolve(process.env.DATA_DIR)
  : IS_NETLIFY
    ? '/tmp/surziraj-data'
    : BUNDLED_DATA_DIR;
let STORE_PATH = path.resolve(DATA_DIR, 'store.json');
let UPLOADS_DIR = process.env.UPLOADS_DIR
  ? path.resolve(process.env.UPLOADS_DIR)
  : IS_NETLIFY
    ? '/tmp/surziraj-uploads'
    : path.resolve(PROJECT_ROOT, 'uploads');

const ALLOWED_EVENT_STATUSES: EventStatus[] = ['Published', 'Draft', 'Completed', 'Archived'];
const ALLOWED_EVENT_CATEGORIES: EventCategory[] = [
  'Wedding',
  'Reception',
  'Engagement',
  'Sangeet & Mehendi',
  'Corporate Event',
  'Birthday & Gala',
  'Festival Special',
];
const ALLOWED_GALLERY_CATEGORIES: GalleryCategory[] = [
  'Weddings',
  'Decor & Mandap',
  'Catering & Dining',
  'Night Lighting',
  'Corporate',
  'Venues',
];
const ALLOWED_BOOKING_STATUSES = [
  'Draft',
  'Pending',
  'Payment Pending',
  'Confirmed',
  'Upcoming',
  'Completed',
  'Cancelled',
  'Refund Initiated',
  'Refunded',
] as const;
const ALLOWED_PAYMENT_STATUSES = [
  'Paid Successfully',
  'Advance Paid',
  'Payment Pending',
  'Payment Failed',
  'Refund Initiated',
  'Refunded',
] as const;

const MAX_UPLOAD_BYTES = 8 * 1024 * 1024; // 8MB
const TOKEN_TTL_MS = 1000 * 60 * 60 * 12; // 12 hours
const SESSION_SECRET = process.env.SESSION_SECRET || crypto.randomBytes(32).toString('hex');

const ALLOWED_VERIFICATION_STATUSES: VerificationStatus[] = ['Verified', 'Pending', 'Rejected'];
const ALLOWED_USER_ACCOUNT_STATUSES: UserAccountStatus[] = ['Active', 'Suspended'];
const ALLOWED_ID_PROOF_TYPES: IdProofType[] = ['Aadhaar', 'PAN', 'Passport', 'Driving License', 'Other'];
const ALLOWED_DIETARY_TYPES: DietaryType[] = ['Pure Veg', 'Non-Veg', 'Both Veg & Non-Veg'];
const ALLOWED_VENDOR_STATUSES: VendorStatus[] = ['Active', 'Pending', 'Inactive'];
const ALLOWED_HEADER_ICONS: HeaderMenuIcon[] = [
  'home',
  'venues',
  'catering',
  'event-management',
  'gallery',
  'about',
  'contact',
  'booking',
  'star',
  'calendar',
];

type StoredUser = RegisteredUser & {
  passwordHash?: string;
};

interface StoreData {
  adminUsername: string | null;
  adminCredentialHash: string | null;
  events: ManagedEvent[];
  gallery: GalleryItem[];
  venues: Venue[];
  services: EventService[];
  siteSettings: SiteSettings;
  bookings: Booking[];
  users: StoredUser[];
  cateringVendors: CateringVendor[];
}

interface SessionEntry {
  createdAt: number;
  expiresAt: number;
}

interface UserSessionEntry {
  userId: string;
  createdAt: number;
  expiresAt: number;
}

const activeSessions = new Map<string, SessionEntry>();
const activeUserSessions = new Map<string, UserSessionEntry>();
const loginAttempts = new Map<string, { count: number; resetAt: number }>();

function sanitizePublicUser(user: StoredUser): RegisteredUser {
  const { passwordHash: _passwordHash, ...safe } = user;
  return safe;
}

const INITIAL_STORE_BOOKINGS: Booking[] = [
  {
    id: 'b-1',
    bookingNumber: 'SR20261225-001',
    userId: 'usr-santosh',
    venueId: 'venue-1',
    venueName: 'Royal Grand Hall',
    venueImage:
      'https://images.unsplash.com/photo-1519167758481-83f550bb49b3?auto=format&fit=crop&w=800&q=80',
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
    venueImage:
      'https://images.unsplash.com/photo-1511285560929-80b456fea0bc?auto=format&fit=crop&w=800&q=80',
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
];

function createSeedStore(): StoreData {
  return {
    adminUsername: null,
    adminCredentialHash: null,
    events: structuredClone(DEFAULT_EVENTS),
    gallery: structuredClone(DEFAULT_GALLERY),
    venues: structuredClone(VENUES),
    services: structuredClone(EVENT_SERVICES),
    siteSettings: structuredClone(DEFAULT_SITE_SETTINGS),
    bookings: structuredClone(INITIAL_STORE_BOOKINGS),
    users: structuredClone(DEFAULT_USERS),
    cateringVendors: structuredClone(DEFAULT_CATERING_VENDORS),
  };
}

let storeCache: StoreData = createSeedStore();
let writeQueue: Promise<void> = Promise.resolve();

async function ensureDirectories(): Promise<void> {
  try {
    await fs.mkdir(DATA_DIR, { recursive: true });
    await fs.mkdir(UPLOADS_DIR, { recursive: true });
  } catch {
    DATA_DIR = '/tmp/surziraj-data';
    STORE_PATH = path.resolve(DATA_DIR, 'store.json');
    UPLOADS_DIR = '/tmp/surziraj-uploads';
    await fs.mkdir(DATA_DIR, { recursive: true });
    await fs.mkdir(UPLOADS_DIR, { recursive: true });
  }
}

async function seedBundledAssetsIfMissing(): Promise<void> {
  const targetLogo = path.resolve(UPLOADS_DIR, 'surjiraj_logo_transparent.png');
  if (!fsSync.existsSync(targetLogo) && fsSync.existsSync(BUNDLED_LOGO_PATH)) {
    try {
      await fs.copyFile(BUNDLED_LOGO_PATH, targetLogo);
    } catch {
      // Non-fatal if source is unavailable
    }
  }
}

async function loadStore(): Promise<void> {
  await ensureDirectories();
  await seedBundledAssetsIfMissing();
  let sourcePath = STORE_PATH;
  if (!fsSync.existsSync(STORE_PATH) && STORE_PATH !== BUNDLED_STORE_PATH && fsSync.existsSync(BUNDLED_STORE_PATH)) {
    sourcePath = BUNDLED_STORE_PATH;
  }
  try {
    const raw = await fs.readFile(sourcePath, 'utf8');
    const parsed = JSON.parse(raw) as Partial<StoreData>;
    const needsSeedBackfill = !Array.isArray(parsed.users) || !Array.isArray(parsed.cateringVendors);
    storeCache = {
      adminUsername:
        typeof parsed.adminUsername === 'string' && parsed.adminUsername.trim().length > 0
          ? parsed.adminUsername.trim()
          : null,
      adminCredentialHash:
        typeof parsed.adminCredentialHash === 'string' && parsed.adminCredentialHash.includes(':')
          ? parsed.adminCredentialHash
          : null,
      events: Array.isArray(parsed.events) ? parsed.events : structuredClone(DEFAULT_EVENTS),
      gallery: Array.isArray(parsed.gallery) ? parsed.gallery : structuredClone(DEFAULT_GALLERY),
      venues: Array.isArray(parsed.venues) ? parsed.venues : structuredClone(VENUES),
      services: Array.isArray(parsed.services) ? parsed.services : structuredClone(EVENT_SERVICES),
      siteSettings:
        parsed.siteSettings && typeof parsed.siteSettings === 'object'
          ? {
              ...DEFAULT_SITE_SETTINGS,
              ...parsed.siteSettings,
              logoUrl:
                typeof parsed.siteSettings.logoUrl === 'string'
                  ? parsed.siteSettings.logoUrl
                  : DEFAULT_SITE_SETTINGS.logoUrl || '',
              headerSubBrand:
                typeof parsed.siteSettings.headerSubBrand === 'string'
                  ? parsed.siteSettings.headerSubBrand
                  : DEFAULT_SITE_SETTINGS.headerSubBrand,
              showBrandNameInHeader:
                typeof parsed.siteSettings.showBrandNameInHeader === 'boolean'
                  ? parsed.siteSettings.showBrandNameInHeader
                  : false,
              showSubBrandInHeader:
                typeof parsed.siteSettings.showSubBrandInHeader === 'boolean'
                  ? parsed.siteSettings.showSubBrandInHeader
                  : false,
              showHeaderTagline:
                typeof parsed.siteSettings.showHeaderTagline === 'boolean'
                  ? parsed.siteSettings.showHeaderTagline
                  : false,
              headerMenu:
                Array.isArray(parsed.siteSettings.headerMenu) &&
                parsed.siteSettings.headerMenu.length > 0
                  ? parsed.siteSettings.headerMenu
                  : structuredClone(DEFAULT_HEADER_MENU),
            }
          : structuredClone(DEFAULT_SITE_SETTINGS),
      bookings: Array.isArray(parsed.bookings)
        ? parsed.bookings
        : structuredClone(INITIAL_STORE_BOOKINGS),
      users: Array.isArray(parsed.users) ? parsed.users : structuredClone(DEFAULT_USERS),
      cateringVendors: Array.isArray(parsed.cateringVendors)
        ? parsed.cateringVendors
        : structuredClone(DEFAULT_CATERING_VENDORS),
    };
    if (needsSeedBackfill || sourcePath !== STORE_PATH) {
      await persistStore();
    }
  } catch {
    storeCache = createSeedStore();
    await persistStore();
  }
}

function persistStore(): Promise<void> {
  const snapshot = JSON.stringify(storeCache, null, 2);
  writeQueue = writeQueue.then(async () => {
    await ensureDirectories();
    const tmpPath = `${STORE_PATH}.${crypto.randomUUID()}.tmp`;
    await fs.writeFile(tmpPath, snapshot, 'utf8');
    await fs.rename(tmpPath, STORE_PATH);
  });
  return writeQueue;
}

// --- Security & Validation Helpers ---

function cleanString(value: unknown, maxLen = 500): string {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLen);
}

function cleanNumber(value: unknown, fallback = 0, min = 0, max = 100_000_000): number {
  const n = Number(value);
  if (!Number.isFinite(n)) return fallback;
  return Math.min(max, Math.max(min, n));
}

function isSafeImageUrl(value: string): boolean {
  if (!value) return false;
  if (value.startsWith('/uploads/')) {
    const file = value.slice('/uploads/'.length);
    return /^[a-zA-Z0-9_-]+\.(jpg|jpeg|png|webp|gif)$/.test(file);
  }
  try {
    const parsed = new URL(value);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

function validateAndNormalizeImageUrl(value: unknown): string | null {
  const cleaned = cleanString(value, 2000);
  if (!cleaned) return null;
  if (!isSafeImageUrl(cleaned)) return null;
  return cleaned;
}

function resolveSafeUploadPath(filename: string): string | null {
  if (!/^[a-zA-Z0-9_-]+\.(jpg|jpeg|png|webp|gif)$/.test(filename)) return null;
  const resolved = path.resolve(UPLOADS_DIR, filename);
  if (!resolved.startsWith(UPLOADS_DIR + path.sep)) return null;
  return resolved;
}

function detectImageExtension(buffer: Buffer, claimedMime: string): string | null {
  if (buffer.length < 12) return null;
  // JPEG: FF D8 FF
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return claimedMime === 'image/jpeg' || claimedMime === 'image/jpg' || !claimedMime ? 'jpg' : null;
  }
  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47 &&
    buffer[4] === 0x0d &&
    buffer[5] === 0x0a &&
    buffer[6] === 0x1a &&
    buffer[7] === 0x0a
  ) {
    return claimedMime === 'image/png' || !claimedMime ? 'png' : null;
  }
  // GIF: GIF87a or GIF89a
  if (
    buffer[0] === 0x47 &&
    buffer[1] === 0x49 &&
    buffer[2] === 0x46 &&
    buffer[3] === 0x38 &&
    (buffer[4] === 0x37 || buffer[4] === 0x39) &&
    buffer[5] === 0x61
  ) {
    return claimedMime === 'image/gif' || !claimedMime ? 'gif' : null;
  }
  // WebP: RIFF....WEBP
  if (
    buffer.subarray(0, 4).toString('ascii') === 'RIFF' &&
    buffer.subarray(8, 12).toString('ascii') === 'WEBP'
  ) {
    return claimedMime === 'image/webp' || !claimedMime ? 'webp' : null;
  }
  return null;
}

async function cleanupUnreferencedUpload(imageUrl: string): Promise<void> {
  if (!imageUrl.startsWith('/uploads/')) return;
  const stillReferenced =
    storeCache.gallery.some((g) => g.imageUrl === imageUrl) ||
    storeCache.events.some((e) => e.image === imageUrl) ||
    storeCache.venues.some((v) => v.images.includes(imageUrl)) ||
    storeCache.services.some((s) => s.image === imageUrl) ||
    storeCache.cateringVendors.some((v) => v.image === imageUrl) ||
    storeCache.siteSettings.heroImage === imageUrl ||
    storeCache.siteSettings.logoUrl === imageUrl;
  if (stillReferenced) return;

  const filename = imageUrl.slice('/uploads/'.length);
  const safePath = resolveSafeUploadPath(filename);
  if (!safePath) return;
  try {
    await fs.unlink(safePath);
  } catch {
    // File may already be deleted
  }
}

// --- Password & Token Auth ---

function getEnvAdminUsername(): string {
  return (process.env.ADMIN_USERNAME || '').trim();
}

function getEnvAdminPasscode(): string {
  return (process.env.ADMIN_PASSCODE || '').trim();
}

function getAuthMode(): 'env' | 'local' | 'unconfigured' {
  if (storeCache.adminCredentialHash) return 'local';
  if (getEnvAdminPasscode().length > 0) return 'env';
  return 'unconfigured';
}

function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

function verifyPasswordHash(password: string, stored: string): boolean {
  const parts = stored.split(':');
  if (parts.length !== 2) return false;
  const [salt, keyHex] = parts;
  if (!salt || !keyHex) return false;
  const expectedBuf = Buffer.from(keyHex, 'hex');
  const derivedBuf = crypto.scryptSync(password, salt, expectedBuf.length);
  if (expectedBuf.length !== derivedBuf.length) return false;
  return crypto.timingSafeEqual(expectedBuf, derivedBuf);
}

function verifyEnvPasscode(password: string, envPasscode: string): boolean {
  const a = crypto.createHash('sha256').update(password).digest();
  const b = crypto.createHash('sha256').update(envPasscode).digest();
  return crypto.timingSafeEqual(a, b);
}

function createSessionToken(): string {
  const id = crypto.randomBytes(32).toString('hex');
  const sig = crypto.createHmac('sha256', SESSION_SECRET).update(id).digest('hex');
  const token = `${id}.${sig}`;
  const now = Date.now();
  activeSessions.set(id, { createdAt: now, expiresAt: now + TOKEN_TTL_MS });
  return token;
}

function extractBearerToken(req: Request): string | null {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) return null;
  return header.slice('Bearer '.length).trim();
}

function verifySessionToken(token: string | null): string | null {
  if (!token) return null;
  const dotIdx = token.indexOf('.');
  if (dotIdx <= 0) return null;
  const id = token.slice(0, dotIdx);
  const sig = token.slice(dotIdx + 1);
  if (!id || !sig || sig.length !== 64) return null;

  const expectedSig = crypto.createHmac('sha256', SESSION_SECRET).update(id).digest('hex');
  const sigBuf = Buffer.from(sig, 'hex');
  const expectedBuf = Buffer.from(expectedSig, 'hex');
  if (sigBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(sigBuf, expectedBuf)) {
    return null;
  }

  const session = activeSessions.get(id);
  if (!session) return null;
  if (Date.now() > session.expiresAt) {
    activeSessions.delete(id);
    return null;
  }
  return id;
}

function createUserSessionToken(userId: string): string {
  const id = crypto.randomBytes(32).toString('hex');
  const sig = crypto.createHmac('sha256', SESSION_SECRET).update(`user:${id}`).digest('hex');
  const token = `${id}.${sig}`;
  const now = Date.now();
  activeUserSessions.set(id, { userId, createdAt: now, expiresAt: now + TOKEN_TTL_MS });
  return token;
}

function verifyUserSessionToken(token: string | null): { sessionId: string; userId: string } | null {
  if (!token) return null;
  const dotIdx = token.indexOf('.');
  if (dotIdx <= 0) return null;
  const id = token.slice(0, dotIdx);
  const sig = token.slice(dotIdx + 1);
  if (!id || !sig || sig.length !== 64) return null;

  const expectedSig = crypto.createHmac('sha256', SESSION_SECRET).update(`user:${id}`).digest('hex');
  const sigBuf = Buffer.from(sig, 'hex');
  const expectedBuf = Buffer.from(expectedSig, 'hex');
  if (sigBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(sigBuf, expectedBuf)) {
    return null;
  }

  const session = activeUserSessions.get(id);
  if (!session) return null;
  if (Date.now() > session.expiresAt) {
    activeUserSessions.delete(id);
    return null;
  }
  return { sessionId: id, userId: session.userId };
}

function requireAdmin(req: Request, res: Response, next: NextFunction): void {
  const token = extractBearerToken(req);
  const sessionId = verifySessionToken(token);
  if (!sessionId) {
    res.status(401).json({ error: 'Authentication required. Please sign in to the Admin Dashboard.' });
    return;
  }
  next();
}

function requireUser(req: Request, res: Response, next: NextFunction): void {
  const token = extractBearerToken(req);
  const session = verifyUserSessionToken(token);
  if (!session) {
    res.status(401).json({ error: 'Please sign in to your account to continue.' });
    return;
  }
  const user = storeCache.users.find((u) => u.id === session.userId);
  if (!user) {
    activeUserSessions.delete(session.sessionId);
    res.status(401).json({ error: 'Account session is no longer valid. Please sign in again.' });
    return;
  }
  if (user.accountStatus === 'Suspended') {
    activeUserSessions.delete(session.sessionId);
    res.status(403).json({ error: 'Your account has been suspended. Please contact support.' });
    return;
  }
  (req as Request & { authUser?: StoredUser; userSessionId?: string }).authUser = user;
  (req as Request & { authUser?: StoredUser; userSessionId?: string }).userSessionId = session.sessionId;
  next();
}

function checkRateLimit(req: Request): boolean {
  const key = req.ip || 'unknown';
  const now = Date.now();
  const entry = loginAttempts.get(key);
  if (!entry || now > entry.resetAt) {
    loginAttempts.set(key, { count: 1, resetAt: now + 5 * 60 * 1000 });
    return true;
  }
  if (entry.count >= 15) return false;
  entry.count += 1;
  return true;
}

// --- Server Setup ---

export interface CreateAppOptions {
  enableVite?: boolean;
  serveStatic?: boolean;
}

export async function createApp(options: CreateAppOptions = {}): Promise<express.Express> {
  const enableVite = options.enableVite ?? (!IS_PROD && !IS_NETLIFY);
  const serveStatic = options.serveStatic ?? (IS_PROD && !IS_NETLIFY);

  await loadStore();

  const app = express();
  app.disable('x-powered-by');
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '15mb' }));

  // Basic security headers
  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'no-referrer');
    next();
  });

  // Cloud / container health check
  app.get('/api/health', (_req, res) => {
    res.json({
      ok: true,
      runtime: IS_NETLIFY ? 'netlify-function' : 'node-server',
      persistentStorage: !IS_NETLIFY,
      timestamp: new Date().toISOString(),
    });
  });

  // Serve uploaded images safely
  app.use(
    '/uploads',
    express.static(UPLOADS_DIR, {
      dotfiles: 'deny',
      index: false,
      maxAge: '7d',
      setHeaders: (res) => {
        res.setHeader('X-Content-Type-Options', 'nosniff');
      },
    })
  );

  // =============================================
  // PUBLIC STOREFRONT READ ENDPOINTS
  // =============================================

  app.get('/api/content', (_req, res) => {
    const publishedEvents = storeCache.events
      .filter((e) => e.status === 'Published')
      .sort((a, b) => Number(b.featured) - Number(a.featured) || a.date.localeCompare(b.date));
    const sortedGallery = [...storeCache.gallery].sort(
      (a, b) => a.sortOrder - b.sortOrder || b.createdAt.localeCompare(a.createdAt)
    );
    const activeVendors = storeCache.cateringVendors
      .filter((v) => v.status === 'Active')
      .sort((a, b) => Number(b.featured) - Number(a.featured) || b.rating - a.rating);
    res.json({
      events: publishedEvents,
      gallery: sortedGallery,
      venues: storeCache.venues,
      services: storeCache.services,
      cateringVendors: activeVendors,
      siteSettings: storeCache.siteSettings,
    });
  });

  app.get('/api/events', (_req, res) => {
    const publishedEvents = storeCache.events
      .filter((e) => e.status === 'Published')
      .sort((a, b) => Number(b.featured) - Number(a.featured) || a.date.localeCompare(b.date));
    res.json({ events: publishedEvents });
  });

  app.get('/api/gallery', (req, res) => {
    const category = cleanString(req.query.category, 60);
    let items = [...storeCache.gallery].sort(
      (a, b) => a.sortOrder - b.sortOrder || b.createdAt.localeCompare(a.createdAt)
    );
    if (category && category !== 'All') {
      items = items.filter((item) => item.category === category);
    }
    res.json({ gallery: items });
  });

  app.get('/api/venues', (_req, res) => {
    res.json({ venues: storeCache.venues });
  });

  app.get('/api/services', (_req, res) => {
    res.json({ services: storeCache.services });
  });

  app.get('/api/catering-vendors', (_req, res) => {
    const activeVendors = storeCache.cateringVendors
      .filter((v) => v.status === 'Active')
      .sort((a, b) => Number(b.featured) - Number(a.featured) || b.rating - a.rating);
    res.json({ cateringVendors: activeVendors });
  });

  app.get('/api/site-settings', (_req, res) => {
    res.json({ siteSettings: storeCache.siteSettings });
  });

  // Public booking submission sync (from storefront booking wizard)
  app.post('/api/bookings', async (req, res) => {
    try {
      const b = req.body as Partial<Booking>;
      const venueId = cleanString(b.venueId, 60);
      const venue = storeCache.venues.find((v) => v.id === venueId);
      if (!venue) {
        res.status(400).json({ error: 'Selected venue does not exist.' });
        return;
      }

      const eventName = cleanString(b.eventName, 120) || 'Event Booking';
      const eventDate = cleanString(b.eventDate, 30);
      if (!/^\d{4}-\d{2}-\d{2}$/.test(eventDate)) {
        res.status(400).json({ error: 'Valid event date (YYYY-MM-DD) is required.' });
        return;
      }

      const newBooking: Booking = {
        id: cleanString(b.id, 60) || `b-${crypto.randomUUID().slice(0, 8)}`,
        bookingNumber: cleanString(b.bookingNumber, 40) || `SR${eventDate.replace(/-/g, '')}-${Math.floor(100 + Math.random() * 900)}`,
        userId: cleanString(b.userId, 60) || 'guest',
        venueId: venue.id,
        venueName: venue.name,
        venueImage: venue.images[0] || '',
        venueType: venue.venueType,
        eventType: cleanString(b.eventType, 60) || 'Wedding',
        eventName,
        eventDate,
        startTime: cleanString(b.startTime, 25) || '09:00 AM',
        endTime: cleanString(b.endTime, 25) || '11:00 PM',
        guestCount: cleanNumber(b.guestCount, 100, 10, 5000),
        seatingArrangement: cleanString(b.seatingArrangement, 60) || 'Theatre Style',
        occasionType: cleanString(b.occasionType, 60) || 'Traditional',
        specialRequests: cleanString(b.specialRequests, 1000),
        cateringPackageId: cleanString(b.cateringPackageId, 60),
        cateringPackageName: cleanString(b.cateringPackageName, 120),
        cateringPricePerGuest: cleanNumber(b.cateringPricePerGuest, 0, 0, 50000),
        services: Array.isArray(b.services)
          ? b.services.slice(0, 20).map((s) => ({
              serviceId: cleanString(s.serviceId, 60),
              serviceName: cleanString(s.serviceName, 120),
              price: cleanNumber(s.price, 0, 0, 5_000_000),
            }))
          : [],
        venueCharges: cleanNumber(b.venueCharges, venue.startingPrice, 0, 10_000_000),
        cateringCharges: cleanNumber(b.cateringCharges, 0, 0, 20_000_000),
        servicesCharges: cleanNumber(b.servicesCharges, 0, 0, 10_000_000),
        subtotal: cleanNumber(b.subtotal, 0, 0, 40_000_000),
        discount: cleanNumber(b.discount, 0, 0, 10_000_000),
        taxAmount: cleanNumber(b.taxAmount, 0, 0, 10_000_000),
        totalAmount: cleanNumber(b.totalAmount, 0, 0, 50_000_000),
        amountPaid: cleanNumber(b.amountPaid, 0, 0, 50_000_000),
        amountDue: cleanNumber(b.amountDue, 0, 0, 50_000_000),
        paymentOption: b.paymentOption === 'full' ? 'full' : 'advance_30',
        status: 'Upcoming',
        paymentStatus: b.paymentOption === 'full' ? 'Paid Successfully' : 'Advance Paid',
        paymentMethod: b.paymentMethod || 'UPI',
        paymentReference: cleanString(b.paymentReference, 80),
        createdAt: new Date().toISOString().replace('T', ' ').slice(0, 16),
        bookedOnDate: new Date().toLocaleDateString('en-GB', {
          day: '2-digit',
          month: 'short',
          year: 'numeric',
        }),
        customerName: cleanString(b.customerName, 100) || 'Guest',
        customerEmail: cleanString(b.customerEmail, 120),
        customerPhone: cleanString(b.customerPhone, 30),
        customerAddress: cleanString(b.customerAddress, 300),
      };

      storeCache.bookings.unshift(newBooking);

      // Sync customer into registered users list if not already present
      const normalizedEmail = newBooking.customerEmail.toLowerCase();
      if (normalizedEmail) {
        const exists = storeCache.users.some((u) => u.email.toLowerCase() === normalizedEmail);
        if (!exists) {
          storeCache.users.unshift({
            id: newBooking.userId || `usr-${crypto.randomUUID().slice(0, 8)}`,
            name: newBooking.customerName,
            email: newBooking.customerEmail,
            phone: newBooking.customerPhone,
            city: '',
            address: newBooking.customerAddress || '',
            isVerified: false,
            verificationStatus: 'Pending',
            accountStatus: 'Active',
            registeredAt: new Date().toISOString(),
            notes: `Auto-added from booking ${newBooking.bookingNumber}.`,
          });
        }
      }

      await persistStore();
      res.status(201).json({ booking: newBooking });
    } catch {
      res.status(500).json({ error: 'Failed to save booking.' });
    }
  });

  // =============================================
  // STOREFRONT CUSTOMER AUTH ENDPOINTS
  // (Strictly isolated from admin sessions)
  // =============================================

  app.post('/api/auth/register', async (req, res) => {
    if (!checkRateLimit(req)) {
      res.status(429).json({ error: 'Too many attempts. Please wait a few minutes and try again.' });
      return;
    }
    const body = req.body ?? {};
    const name = cleanString(body.name, 120);
    const email = cleanString(body.email, 140).toLowerCase();
    const phone = cleanString(body.phone, 32);
    const city = cleanString(body.city, 80);
    const address = cleanString(body.address, 300);
    const password = typeof body.password === 'string' ? body.password : '';

    if (name.length < 2) {
      res.status(400).json({ error: 'Please enter your full name.' });
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      res.status(400).json({ error: 'Please enter a valid email address.' });
      return;
    }
    if (phone.length < 7) {
      res.status(400).json({ error: 'Please enter a valid phone number.' });
      return;
    }
    if (password.length < 6 || password.length > 128) {
      res.status(400).json({ error: 'Password must be between 6 and 128 characters.' });
      return;
    }
    if (storeCache.users.some((u) => u.email.toLowerCase() === email)) {
      res.status(409).json({ error: 'An account with this email already exists. Please sign in instead.' });
      return;
    }

    const now = new Date().toISOString();
    const newUser: StoredUser = {
      id: `usr-${crypto.randomUUID().slice(0, 8)}`,
      name,
      email,
      phone,
      city,
      address,
      isVerified: false,
      verificationStatus: 'Pending',
      accountStatus: 'Active',
      registeredAt: now,
      notes: 'Self-registered via storefront.',
      passwordHash: hashPassword(password),
    };

    storeCache.users.unshift(newUser);
    await persistStore();

    res.status(201).json({
      user: { ...sanitizePublicUser(newUser), totalBookings: 0 },
    });
  });

  app.post('/api/auth/login', (req, res) => {
    if (!checkRateLimit(req)) {
      res.status(429).json({ error: 'Too many attempts. Please wait a few minutes and try again.' });
      return;
    }
    const email = cleanString(req.body?.email, 140).toLowerCase();
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    if (!email || !password) {
      res.status(400).json({ error: 'Email and password are required.' });
      return;
    }

    const user = storeCache.users.find((u) => u.email.toLowerCase() === email);
    if (!user) {
      res.status(401).json({ error: 'Invalid email or password.' });
      return;
    }
    if (!user.passwordHash) {
      res.status(401).json({
        error: 'This account does not have a storefront password yet. Please create a new account or contact support.',
      });
      return;
    }
    if (!verifyPasswordHash(password, user.passwordHash)) {
      res.status(401).json({ error: 'Invalid email or password.' });
      return;
    }
    if (user.accountStatus === 'Suspended') {
      res.status(403).json({ error: 'Your account has been suspended. Please contact support.' });
      return;
    }

    const token = createUserSessionToken(user.id);
    const emailLower = user.email.toLowerCase();
    const totalBookings = storeCache.bookings.filter(
      (b) => b.userId === user.id || (emailLower && b.customerEmail.toLowerCase() === emailLower)
    ).length;

    res.json({
      token,
      user: { ...sanitizePublicUser(user), totalBookings },
    });
  });

  app.get('/api/auth/me', requireUser, (req, res) => {
    const authUser = (req as Request & { authUser?: StoredUser }).authUser!;
    const emailLower = authUser.email.toLowerCase();
    const totalBookings = storeCache.bookings.filter(
      (b) => b.userId === authUser.id || (emailLower && b.customerEmail.toLowerCase() === emailLower)
    ).length;
    res.json({ user: { ...sanitizePublicUser(authUser), totalBookings } });
  });

  app.post('/api/auth/logout', (req, res) => {
    const token = extractBearerToken(req);
    const session = verifyUserSessionToken(token);
    if (session) {
      activeUserSessions.delete(session.sessionId);
    }
    res.json({ ok: true });
  });

  app.post('/api/auth/change-password', requireUser, async (req, res) => {
    const authUser = (req as Request & { authUser?: StoredUser }).authUser!;
    const currentPassword = typeof req.body?.currentPassword === 'string' ? req.body.currentPassword : '';
    const newPassword = typeof req.body?.newPassword === 'string' ? req.body.newPassword : '';
    if (!currentPassword || !authUser.passwordHash || !verifyPasswordHash(currentPassword, authUser.passwordHash)) {
      res.status(401).json({ error: 'Current password is incorrect.' });
      return;
    }
    if (newPassword.length < 6 || newPassword.length > 128) {
      res.status(400).json({ error: 'New password must be between 6 and 128 characters.' });
      return;
    }
    authUser.passwordHash = hashPassword(newPassword);
    authUser.passwordResetRequestedAt = undefined;
    await persistStore();
    res.json({ ok: true });
  });

  app.post('/api/auth/forgot-password', async (req, res) => {
    if (!checkRateLimit(req)) {
      res.status(429).json({ error: 'Too many attempts. Please wait a few minutes and try again.' });
      return;
    }
    const email = cleanString(req.body?.email, 140).toLowerCase();
    const phone = cleanString(req.body?.phone, 32);
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      res.status(400).json({ error: 'Please enter a valid registered email address.' });
      return;
    }

    const user = storeCache.users.find((u) => u.email.toLowerCase() === email);
    if (user && user.accountStatus !== 'Suspended') {
      const requestedAt = new Date().toISOString();
      user.passwordResetRequestedAt = requestedAt;
      const phoneNote = phone ? ` (Contact: ${phone})` : '';
      const baseNote = (user.notes || '').trim();
      const requestLine = `Password reset requested on ${requestedAt.slice(0, 10)}${phoneNote}.`;
      user.notes = baseNote.includes(requestLine)
        ? baseNote
        : `${baseNote ? `${baseNote} | ` : ''}${requestLine}`.slice(0, 600);
      await persistStore();
    }

    // Generic response to avoid disclosing whether an email is registered
    res.json({
      ok: true,
      message:
        'If an account matches that email, our team has received your password reset request and will contact you shortly after verifying your details.',
    });
  });

  // =============================================
  // ADMIN AUTH ENDPOINTS
  // =============================================

  app.get('/api/admin/auth/status', (req, res) => {
    const mode = getAuthMode();
    const sessionId = verifySessionToken(extractBearerToken(req));
    res.json({
      configured: mode !== 'unconfigured',
      mode,
      authenticated: Boolean(sessionId),
    });
  });

  app.post('/api/admin/auth/setup', async (req, res) => {
    if (!checkRateLimit(req)) {
      res.status(429).json({ error: 'Too many attempts. Please wait a few minutes and try again.' });
      return;
    }
    if (getAuthMode() !== 'unconfigured') {
      res.status(409).json({ error: 'Admin account is already configured. Please sign in.' });
      return;
    }
    const username = cleanString(req.body?.username, 64);
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    if (username.length < 3) {
      res.status(400).json({ error: 'Admin ID must be at least 3 characters.' });
      return;
    }
    if (password.length < 4 || password.length > 128) {
      res.status(400).json({ error: 'Admin password must be between 4 and 128 characters.' });
      return;
    }

    storeCache.adminUsername = username;
    storeCache.adminCredentialHash = hashPassword(password);
    await persistStore();

    const token = createSessionToken();
    res.status(201).json({ token, mode: 'local', username });
  });

  app.post('/api/admin/auth/login', (req, res) => {
    if (!checkRateLimit(req)) {
      res.status(429).json({ error: 'Too many attempts. Please wait a few minutes and try again.' });
      return;
    }
    const username = cleanString(req.body?.username, 64);
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    if (!username || !password) {
      res.status(400).json({ error: 'Admin ID and password are required.' });
      return;
    }

    const envUsername = getEnvAdminUsername();
    const envPasscode = getEnvAdminPasscode();
    let valid = false;
    let resolvedUsername = username;

    if (storeCache.adminCredentialHash) {
      const storedUser = storeCache.adminUsername || '';
      const userOk = storedUser.length === 0 || verifyEnvPasscode(username, storedUser);
      const passOk = verifyPasswordHash(password, storeCache.adminCredentialHash);
      valid = userOk && passOk;
      resolvedUsername = storedUser || username;
    } else if (envPasscode.length > 0) {
      const userOk = envUsername.length === 0 || verifyEnvPasscode(username, envUsername);
      const passOk = verifyEnvPasscode(password, envPasscode);
      valid = userOk && passOk;
      resolvedUsername = envUsername || username;
    } else {
      res.status(409).json({ error: 'Admin account has not been set up yet.' });
      return;
    }

    if (!valid) {
      res.status(401).json({ error: 'Incorrect Admin ID or password.' });
      return;
    }

    const token = createSessionToken();
    res.json({ token, mode: getAuthMode(), username: resolvedUsername });
  });

  app.post('/api/admin/auth/logout', (req, res) => {
    const token = extractBearerToken(req);
    const sessionId = verifySessionToken(token);
    if (sessionId) {
      activeSessions.delete(sessionId);
    }
    res.json({ ok: true });
  });

  app.post('/api/admin/auth/change-password', requireAdmin, async (req, res) => {
    if (!storeCache.adminCredentialHash && getEnvAdminPasscode().length > 0) {
      res.status(400).json({
        error: 'Admin credentials are managed via the ADMIN_PASSCODE environment secret.',
      });
      return;
    }
    const currentPassword = typeof req.body?.currentPassword === 'string' ? req.body.currentPassword : '';
    const newPassword = typeof req.body?.newPassword === 'string' ? req.body.newPassword : '';
    const newUsername = cleanString(req.body?.newUsername, 64);
    if (!storeCache.adminCredentialHash || !verifyPasswordHash(currentPassword, storeCache.adminCredentialHash)) {
      res.status(401).json({ error: 'Current password is incorrect.' });
      return;
    }
    if (newPassword.length < 4 || newPassword.length > 128) {
      res.status(400).json({ error: 'New password must be between 4 and 128 characters.' });
      return;
    }
    if (newUsername && newUsername.length >= 3) {
      storeCache.adminUsername = newUsername;
    }
    storeCache.adminCredentialHash = hashPassword(newPassword);
    await persistStore();
    res.json({ ok: true, username: storeCache.adminUsername || 'admin' });
  });

  // =============================================
  // ADMIN PROTECTED ROUTES
  // =============================================

  function enrichUsersWithBookings(): RegisteredUser[] {
    return storeCache.users.map((u) => {
      const emailLower = u.email.toLowerCase();
      const count = storeCache.bookings.filter(
        (b) => b.userId === u.id || (emailLower && b.customerEmail.toLowerCase() === emailLower)
      ).length;
      return { ...sanitizePublicUser(u), totalBookings: count };
    });
  }

  app.get('/api/admin/overview', requireAdmin, (_req, res) => {
    const publishedEvents = storeCache.events.filter((e) => e.status === 'Published').length;
    const draftEvents = storeCache.events.filter((e) => e.status === 'Draft').length;
    const uploadedImages = storeCache.gallery.filter((g) => g.isUploadedFile).length;
    const totalRevenue = storeCache.bookings
      .filter((b) => b.status !== 'Cancelled' && b.status !== 'Refunded')
      .reduce((sum, b) => sum + (b.amountPaid || 0), 0);

    const enrichedUsers = enrichUsersWithBookings();
    const verifiedUsers = enrichedUsers.filter((u) => u.isVerified && u.verificationStatus === 'Verified').length;
    const pendingUsers = enrichedUsers.filter((u) => u.verificationStatus === 'Pending').length;
    const activeVendors = storeCache.cateringVendors.filter((v) => v.status === 'Active').length;
    const verifiedVendors = storeCache.cateringVendors.filter((v) => v.isVerified).length;

    res.json({
      stats: {
        totalEvents: storeCache.events.length,
        publishedEvents,
        draftEvents,
        totalGalleryImages: storeCache.gallery.length,
        uploadedImages,
        totalVenues: storeCache.venues.length,
        totalServices: storeCache.services.length,
        totalBookings: storeCache.bookings.length,
        totalRevenue,
        totalUsers: enrichedUsers.length,
        verifiedUsers,
        pendingUsers,
        totalVendors: storeCache.cateringVendors.length,
        activeVendors,
        verifiedVendors,
      },
      events: storeCache.events,
      gallery: [...storeCache.gallery].sort(
        (a, b) => a.sortOrder - b.sortOrder || b.createdAt.localeCompare(a.createdAt)
      ),
      venues: storeCache.venues,
      services: storeCache.services,
      bookings: storeCache.bookings,
      users: enrichedUsers,
      cateringVendors: [...storeCache.cateringVendors].sort((a, b) =>
        b.updatedAt.localeCompare(a.updatedAt)
      ),
      siteSettings: storeCache.siteSettings,
    });
  });

  // --- EVENTS CRUD ---

  app.get('/api/admin/events', requireAdmin, (_req, res) => {
    const sorted = [...storeCache.events].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
    res.json({ events: sorted });
  });

  app.post('/api/admin/events', requireAdmin, async (req, res) => {
    const body = req.body ?? {};
    const title = cleanString(body.title, 140);
    if (!title) {
      res.status(400).json({ error: 'Event title is required.' });
      return;
    }

    const category = ALLOWED_EVENT_CATEGORIES.includes(body.category)
      ? (body.category as EventCategory)
      : 'Wedding';
    const status = ALLOWED_EVENT_STATUSES.includes(body.status)
      ? (body.status as EventStatus)
      : 'Published';

    const venueId = cleanString(body.venueId, 60) || storeCache.venues[0]?.id || 'venue-1';
    const venue = storeCache.venues.find((v) => v.id === venueId);
    const venueName = venue ? venue.name : cleanString(body.venueName, 120) || 'Royal Grand Hall';

    const date = cleanString(body.date, 20) || new Date().toISOString().slice(0, 10);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      res.status(400).json({ error: 'Date must be formatted as YYYY-MM-DD.' });
      return;
    }

    const image =
      validateAndNormalizeImageUrl(body.image) ||
      venue?.images[0] ||
      DEFAULT_EVENTS[0].image;

    const highlights = Array.isArray(body.highlights)
      ? body.highlights
          .map((h: unknown) => cleanString(h, 160))
          .filter(Boolean)
          .slice(0, 12)
      : [];

    const now = new Date().toISOString();
    const newEvent: ManagedEvent = {
      id: `evt-${crypto.randomUUID().slice(0, 8)}`,
      title,
      category,
      status,
      venueId,
      venueName,
      date,
      startTime: cleanString(body.startTime, 25) || '09:00 AM',
      endTime: cleanString(body.endTime, 25) || '11:00 PM',
      expectedGuests: cleanNumber(body.expectedGuests, 200, 10, 5000),
      priceStarting: cleanNumber(body.priceStarting, 75000, 0, 20_000_000),
      image,
      summary: cleanString(body.summary, 320),
      description: cleanString(body.description, 2500),
      highlights,
      featured: Boolean(body.featured),
      createdAt: now,
      updatedAt: now,
    };

    storeCache.events.unshift(newEvent);
    await persistStore();
    res.status(201).json({ event: newEvent });
  });

  app.put('/api/admin/events/:id', requireAdmin, async (req, res) => {
    const id = cleanString(req.params.id, 60);
    const idx = storeCache.events.findIndex((e) => e.id === id);
    if (idx === -1) {
      res.status(404).json({ error: 'Event not found.' });
      return;
    }

    const existing = storeCache.events[idx];
    const body = req.body ?? {};
    const title = body.title !== undefined ? cleanString(body.title, 140) : existing.title;
    if (!title) {
      res.status(400).json({ error: 'Event title cannot be empty.' });
      return;
    }

    const venueId = body.venueId !== undefined ? cleanString(body.venueId, 60) : existing.venueId;
    const venue = storeCache.venues.find((v) => v.id === venueId);

    const date = body.date !== undefined ? cleanString(body.date, 20) : existing.date;
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      res.status(400).json({ error: 'Date must be formatted as YYYY-MM-DD.' });
      return;
    }

    let image = existing.image;
    if (body.image !== undefined) {
      const validated = validateAndNormalizeImageUrl(body.image);
      if (!validated) {
        res.status(400).json({ error: 'Invalid image URL. Use an https:// URL or an uploaded file.' });
        return;
      }
      image = validated;
    }

    const highlights =
      body.highlights !== undefined && Array.isArray(body.highlights)
        ? body.highlights
            .map((h: unknown) => cleanString(h, 160))
            .filter(Boolean)
            .slice(0, 12)
        : existing.highlights;

    const updated: ManagedEvent = {
      ...existing,
      title,
      category:
        body.category !== undefined && ALLOWED_EVENT_CATEGORIES.includes(body.category)
          ? (body.category as EventCategory)
          : existing.category,
      status:
        body.status !== undefined && ALLOWED_EVENT_STATUSES.includes(body.status)
          ? (body.status as EventStatus)
          : existing.status,
      venueId,
      venueName: venue ? venue.name : existing.venueName,
      date,
      startTime: body.startTime !== undefined ? cleanString(body.startTime, 25) : existing.startTime,
      endTime: body.endTime !== undefined ? cleanString(body.endTime, 25) : existing.endTime,
      expectedGuests:
        body.expectedGuests !== undefined
          ? cleanNumber(body.expectedGuests, existing.expectedGuests, 10, 5000)
          : existing.expectedGuests,
      priceStarting:
        body.priceStarting !== undefined
          ? cleanNumber(body.priceStarting, existing.priceStarting, 0, 20_000_000)
          : existing.priceStarting,
      image,
      summary: body.summary !== undefined ? cleanString(body.summary, 320) : existing.summary,
      description:
        body.description !== undefined ? cleanString(body.description, 2500) : existing.description,
      highlights,
      featured: body.featured !== undefined ? Boolean(body.featured) : existing.featured,
      updatedAt: new Date().toISOString(),
    };

    const previousImage = existing.image;
    storeCache.events[idx] = updated;
    await persistStore();
    if (previousImage !== updated.image) {
      await cleanupUnreferencedUpload(previousImage);
    }

    res.json({ event: updated });
  });

  app.delete('/api/admin/events/:id', requireAdmin, async (req, res) => {
    const id = cleanString(req.params.id, 60);
    const idx = storeCache.events.findIndex((e) => e.id === id);
    if (idx === -1) {
      res.status(404).json({ error: 'Event not found.' });
      return;
    }
    const [removed] = storeCache.events.splice(idx, 1);
    await persistStore();
    await cleanupUnreferencedUpload(removed.image);
    res.json({ ok: true, id: removed.id });
  });

  // --- IMAGE UPLOAD ---

  app.post('/api/admin/upload', requireAdmin, async (req, res) => {
    try {
      const dataUrl = typeof req.body?.dataUrl === 'string' ? req.body.dataUrl : '';
      const originalName = cleanString(req.body?.fileName, 120);

      const match = /^data:(image\/(?:jpeg|jpg|png|webp|gif));base64,([A-Za-z0-9+/=\s]+)$/.exec(
        dataUrl
      );
      if (!match) {
        res.status(400).json({
          error: 'Only valid JPEG, PNG, WebP, or GIF image files are allowed.',
        });
        return;
      }

      const claimedMime = match[1].toLowerCase();
      const base64Body = match[2].replace(/\s+/g, '');
      const buffer = Buffer.from(base64Body, 'base64');

      if (buffer.length === 0 || buffer.length > MAX_UPLOAD_BYTES) {
        res.status(413).json({ error: 'Image file must be under 8 MB.' });
        return;
      }

      const ext = detectImageExtension(buffer, claimedMime);
      if (!ext) {
        res.status(400).json({ error: 'Uploaded file content does not match a supported image format.' });
        return;
      }

      await ensureDirectories();
      const fileName = `${Date.now()}-${crypto.randomUUID().slice(0, 12)}.${ext}`;
      const safePath = resolveSafeUploadPath(fileName);
      if (!safePath) {
        res.status(400).json({ error: 'Invalid generated filename.' });
        return;
      }

      await fs.writeFile(safePath, buffer);
      res.status(201).json({
        url: `/uploads/${fileName}`,
        fileName: originalName || fileName,
        size: buffer.length,
        mimeType: claimedMime,
      });
    } catch {
      res.status(500).json({ error: 'Failed to store uploaded image.' });
    }
  });

  // --- GALLERY CRUD & MODIFY ---

  app.get('/api/admin/gallery', requireAdmin, (_req, res) => {
    const sorted = [...storeCache.gallery].sort(
      (a, b) => a.sortOrder - b.sortOrder || b.createdAt.localeCompare(a.createdAt)
    );
    res.json({ gallery: sorted });
  });

  app.post('/api/admin/gallery', requireAdmin, async (req, res) => {
    const body = req.body ?? {};
    const title = cleanString(body.title, 140);
    if (!title) {
      res.status(400).json({ error: 'Image title is required.' });
      return;
    }

    const imageUrl = validateAndNormalizeImageUrl(body.imageUrl);
    if (!imageUrl) {
      res.status(400).json({
        error: 'A valid image upload or https:// image URL is required.',
      });
      return;
    }

    const category = ALLOWED_GALLERY_CATEGORIES.includes(body.category)
      ? (body.category as GalleryCategory)
      : 'Weddings';

    const maxOrder = storeCache.gallery.reduce((max, item) => Math.max(max, item.sortOrder), 0);
    const now = new Date().toISOString();
    const newItem: GalleryItem = {
      id: `gal-${crypto.randomUUID().slice(0, 8)}`,
      title,
      category,
      imageUrl,
      description: cleanString(body.description, 600),
      venueName: cleanString(body.venueName, 120),
      eventDate: cleanString(body.eventDate, 30),
      altText: cleanString(body.altText, 180) || title,
      featured: Boolean(body.featured),
      sortOrder: cleanNumber(body.sortOrder, maxOrder + 1, 0, 10000),
      isUploadedFile: imageUrl.startsWith('/uploads/'),
      createdAt: now,
      updatedAt: now,
    };

    storeCache.gallery.unshift(newItem);
    await persistStore();
    res.status(201).json({ item: newItem });
  });

  app.put('/api/admin/gallery/:id', requireAdmin, async (req, res) => {
    const id = cleanString(req.params.id, 60);
    const idx = storeCache.gallery.findIndex((g) => g.id === id);
    if (idx === -1) {
      res.status(404).json({ error: 'Gallery item not found.' });
      return;
    }

    const existing = storeCache.gallery[idx];
    const body = req.body ?? {};
    const title = body.title !== undefined ? cleanString(body.title, 140) : existing.title;
    if (!title) {
      res.status(400).json({ error: 'Image title cannot be empty.' });
      return;
    }

    let imageUrl = existing.imageUrl;
    if (body.imageUrl !== undefined) {
      const validated = validateAndNormalizeImageUrl(body.imageUrl);
      if (!validated) {
        res.status(400).json({ error: 'Invalid image URL. Use an uploaded file or https:// URL.' });
        return;
      }
      imageUrl = validated;
    }

    const updated: GalleryItem = {
      ...existing,
      title,
      category:
        body.category !== undefined && ALLOWED_GALLERY_CATEGORIES.includes(body.category)
          ? (body.category as GalleryCategory)
          : existing.category,
      imageUrl,
      description:
        body.description !== undefined ? cleanString(body.description, 600) : existing.description,
      venueName:
        body.venueName !== undefined ? cleanString(body.venueName, 120) : existing.venueName,
      eventDate:
        body.eventDate !== undefined ? cleanString(body.eventDate, 30) : existing.eventDate,
      altText:
        body.altText !== undefined ? cleanString(body.altText, 180) || title : existing.altText,
      featured: body.featured !== undefined ? Boolean(body.featured) : existing.featured,
      sortOrder:
        body.sortOrder !== undefined
          ? cleanNumber(body.sortOrder, existing.sortOrder, 0, 10000)
          : existing.sortOrder,
      isUploadedFile: imageUrl.startsWith('/uploads/'),
      updatedAt: new Date().toISOString(),
    };

    const previousUrl = existing.imageUrl;
    storeCache.gallery[idx] = updated;
    await persistStore();
    if (previousUrl !== updated.imageUrl) {
      await cleanupUnreferencedUpload(previousUrl);
    }

    res.json({ item: updated });
  });

  app.delete('/api/admin/gallery/:id', requireAdmin, async (req, res) => {
    const id = cleanString(req.params.id, 60);
    const idx = storeCache.gallery.findIndex((g) => g.id === id);
    if (idx === -1) {
      res.status(404).json({ error: 'Gallery item not found.' });
      return;
    }
    const [removed] = storeCache.gallery.splice(idx, 1);
    await persistStore();
    await cleanupUnreferencedUpload(removed.imageUrl);
    res.json({ ok: true, id: removed.id });
  });

  // --- VENUES UPDATE (Frontend management) ---

  app.put('/api/admin/venues/:id', requireAdmin, async (req, res) => {
    const id = cleanString(req.params.id, 60);
    const idx = storeCache.venues.findIndex((v) => v.id === id);
    if (idx === -1) {
      res.status(404).json({ error: 'Venue not found.' });
      return;
    }
    const existing = storeCache.venues[idx];
    const body = req.body ?? {};
    let images = existing.images;
    if (body.coverImage !== undefined) {
      const validated = validateAndNormalizeImageUrl(body.coverImage);
      if (!validated) {
        res.status(400).json({ error: 'Invalid cover image URL.' });
        return;
      }
      images = [validated, ...existing.images.filter((url) => url !== validated)];
    }

    const updated: Venue = {
      ...existing,
      name: body.name !== undefined ? cleanString(body.name, 100) || existing.name : existing.name,
      tagline: body.tagline !== undefined ? cleanString(body.tagline, 200) : existing.tagline,
      startingPrice:
        body.startingPrice !== undefined
          ? cleanNumber(body.startingPrice, existing.startingPrice, 1000, 10_000_000)
          : existing.startingPrice,
      capacityMin:
        body.capacityMin !== undefined
          ? cleanNumber(body.capacityMin, existing.capacityMin, 10, 5000)
          : existing.capacityMin,
      capacityMax:
        body.capacityMax !== undefined
          ? cleanNumber(body.capacityMax, existing.capacityMax, 10, 10000)
          : existing.capacityMax,
      featured: body.featured !== undefined ? Boolean(body.featured) : existing.featured,
      bestValue: body.bestValue !== undefined ? Boolean(body.bestValue) : existing.bestValue,
      images,
    };

    storeCache.venues[idx] = updated;
    await persistStore();
    res.json({ venue: updated });
  });

  // --- SERVICES CRUD ---

  app.post('/api/admin/services', requireAdmin, async (req, res) => {
    const body = req.body ?? {};
    const name = cleanString(body.name, 120);
    if (!name) {
      res.status(400).json({ error: 'Service name is required.' });
      return;
    }
    const image =
      validateAndNormalizeImageUrl(body.image) ||
      'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=600&q=80';

    const newService: EventService = {
      id: `srv-${crypto.randomUUID().slice(0, 8)}`,
      name,
      category: cleanString(body.category, 60) || 'Decoration',
      pricingType:
        body.pricingType === 'per_guest' || body.pricingType === 'quantity'
          ? body.pricingType
          : 'fixed',
      price: cleanNumber(body.price, 10000, 0, 5_000_000),
      image,
      description: cleanString(body.description, 500),
    };
    storeCache.services.push(newService);
    await persistStore();
    res.status(201).json({ service: newService });
  });

  app.put('/api/admin/services/:id', requireAdmin, async (req, res) => {
    const id = cleanString(req.params.id, 60);
    const idx = storeCache.services.findIndex((s) => s.id === id);
    if (idx === -1) {
      res.status(404).json({ error: 'Service not found.' });
      return;
    }
    const existing = storeCache.services[idx];
    const body = req.body ?? {};
    let image = existing.image;
    if (body.image !== undefined) {
      const validated = validateAndNormalizeImageUrl(body.image);
      if (!validated) {
        res.status(400).json({ error: 'Invalid service image URL.' });
        return;
      }
      image = validated;
    }
    const updated: EventService = {
      ...existing,
      name: body.name !== undefined ? cleanString(body.name, 120) || existing.name : existing.name,
      category: body.category !== undefined ? cleanString(body.category, 60) : existing.category,
      price:
        body.price !== undefined
          ? cleanNumber(body.price, existing.price, 0, 5_000_000)
          : existing.price,
      image,
      description:
        body.description !== undefined ? cleanString(body.description, 500) : existing.description,
    };
    storeCache.services[idx] = updated;
    await persistStore();
    res.json({ service: updated });
  });

  app.delete('/api/admin/services/:id', requireAdmin, async (req, res) => {
    const id = cleanString(req.params.id, 60);
    const idx = storeCache.services.findIndex((s) => s.id === id);
    if (idx === -1) {
      res.status(404).json({ error: 'Service not found.' });
      return;
    }
    const [removed] = storeCache.services.splice(idx, 1);
    await persistStore();
    await cleanupUnreferencedUpload(removed.image);
    res.json({ ok: true, id: removed.id });
  });

  // --- HEADER MENU & LOGO MANAGEMENT ---

  function sanitizeTargetTab(raw: unknown): string | null {
    const cleaned = cleanString(raw, 500);
    if (!cleaned) return null;
    if (/^[a-z0-9-]+$/.test(cleaned)) return cleaned;
    try {
      const parsed = new URL(cleaned);
      if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
        return cleaned;
      }
    } catch {
      return null;
    }
    return null;
  }

  function sanitizeHeaderMenu(input: unknown): HeaderMenuItem[] | null {
    if (!Array.isArray(input)) return null;
    const sanitized: HeaderMenuItem[] = [];
    for (let i = 0; i < Math.min(input.length, 15); i += 1) {
      const raw = input[i] as Partial<HeaderMenuItem>;
      const label = cleanString(raw?.label, 40);
      const targetTab = sanitizeTargetTab(raw?.targetTab);
      if (!label || !targetTab) continue;
      const icon: HeaderMenuIcon =
        raw?.icon && ALLOWED_HEADER_ICONS.includes(raw.icon) ? raw.icon : 'star';
      sanitized.push({
        id: cleanString(raw?.id, 60) || `nav-${crypto.randomUUID().slice(0, 8)}`,
        label,
        targetTab,
        subtitle: cleanString(raw?.subtitle, 60),
        badge: cleanString(raw?.badge, 24),
        icon,
        visible: raw?.visible !== false,
        sortOrder: i + 1,
      });
    }
    return sanitized;
  }

  app.put('/api/admin/header', requireAdmin, async (req, res) => {
    const body = req.body ?? {};
    const existing = storeCache.siteSettings;

    let logoUrl = existing.logoUrl || '';
    if (body.logoUrl !== undefined) {
      if (body.logoUrl === '' || body.logoUrl === null) {
        logoUrl = '';
      } else {
        const validated = validateAndNormalizeImageUrl(body.logoUrl);
        if (!validated) {
          res.status(400).json({ error: 'Invalid logo image URL. Use an uploaded image or HTTPS link.' });
          return;
        }
        logoUrl = validated;
      }
    }

    let headerMenu = existing.headerMenu || structuredClone(DEFAULT_HEADER_MENU);
    if (body.headerMenu !== undefined) {
      const sanitized = sanitizeHeaderMenu(body.headerMenu);
      if (!sanitized || sanitized.length === 0) {
        res.status(400).json({ error: 'Header menu must contain at least one valid link.' });
        return;
      }
      headerMenu = sanitized;
    }

    const updated: SiteSettings = {
      ...existing,
      brandName:
        body.brandName !== undefined ? cleanString(body.brandName, 80) : existing.brandName,
      headerSubBrand:
        body.headerSubBrand !== undefined
          ? cleanString(body.headerSubBrand, 60)
          : existing.headerSubBrand,
      tagline: body.tagline !== undefined ? cleanString(body.tagline, 140) : existing.tagline,
      showBrandNameInHeader:
        body.showBrandNameInHeader !== undefined
          ? Boolean(body.showBrandNameInHeader)
          : existing.showBrandNameInHeader,
      showSubBrandInHeader:
        body.showSubBrandInHeader !== undefined
          ? Boolean(body.showSubBrandInHeader)
          : existing.showSubBrandInHeader,
      showHeaderTagline:
        body.showHeaderTagline !== undefined
          ? Boolean(body.showHeaderTagline)
          : existing.showHeaderTagline,
      logoUrl,
      headerMenu,
      updatedAt: new Date().toISOString(),
    };

    const prevLogo = existing.logoUrl || '';
    storeCache.siteSettings = updated;
    await persistStore();
    if (prevLogo && prevLogo !== updated.logoUrl) {
      await cleanupUnreferencedUpload(prevLogo);
    }

    res.json({ siteSettings: updated });
  });

  app.post('/api/admin/header/reset-menu', requireAdmin, async (_req, res) => {
    const updated: SiteSettings = {
      ...storeCache.siteSettings,
      headerMenu: structuredClone(DEFAULT_HEADER_MENU),
      updatedAt: new Date().toISOString(),
    };
    storeCache.siteSettings = updated;
    await persistStore();
    res.json({ siteSettings: updated });
  });

  // --- SITE SETTINGS ---

  app.put('/api/admin/site-settings', requireAdmin, async (req, res) => {
    const body = req.body ?? {};
    const existing = storeCache.siteSettings;

    let heroImage = existing.heroImage;
    if (body.heroImage !== undefined) {
      const validated = validateAndNormalizeImageUrl(body.heroImage);
      if (!validated) {
        res.status(400).json({ error: 'Invalid hero image URL.' });
        return;
      }
      heroImage = validated;
    }

    let logoUrl = existing.logoUrl || '';
    if (body.logoUrl !== undefined) {
      if (body.logoUrl === '' || body.logoUrl === null) {
        logoUrl = '';
      } else {
        const validated = validateAndNormalizeImageUrl(body.logoUrl);
        if (!validated) {
          res.status(400).json({ error: 'Invalid logo image URL.' });
          return;
        }
        logoUrl = validated;
      }
    }

    const updated: SiteSettings = {
      ...existing,
      brandName:
        body.brandName !== undefined ? cleanString(body.brandName, 80) : existing.brandName,
      tagline: body.tagline !== undefined ? cleanString(body.tagline, 140) : existing.tagline,
      announcementText:
        body.announcementText !== undefined
          ? cleanString(body.announcementText, 180)
          : existing.announcementText,
      heroTitle:
        body.heroTitle !== undefined
          ? cleanString(body.heroTitle, 100) || existing.heroTitle
          : existing.heroTitle,
      heroHighlight:
        body.heroHighlight !== undefined
          ? cleanString(body.heroHighlight, 100)
          : existing.heroHighlight,
      heroSubtitle:
        body.heroSubtitle !== undefined
          ? cleanString(body.heroSubtitle, 300)
          : existing.heroSubtitle,
      heroImage,
      logoUrl,
      headerSubBrand:
        body.headerSubBrand !== undefined
          ? cleanString(body.headerSubBrand, 60)
          : existing.headerSubBrand,
      hotlinePhone:
        body.hotlinePhone !== undefined ? cleanString(body.hotlinePhone, 40) : existing.hotlinePhone,
      contactEmail:
        body.contactEmail !== undefined ? cleanString(body.contactEmail, 120) : existing.contactEmail,
      address: body.address !== undefined ? cleanString(body.address, 240) : existing.address,
      businessHours:
        body.businessHours !== undefined
          ? cleanString(body.businessHours, 100)
          : existing.businessHours,
      updatedAt: new Date().toISOString(),
    };

    const prevHero = existing.heroImage;
    const prevLogo = existing.logoUrl || '';
    storeCache.siteSettings = updated;
    await persistStore();
    if (prevHero !== updated.heroImage) {
      await cleanupUnreferencedUpload(prevHero);
    }
    if (prevLogo && prevLogo !== updated.logoUrl) {
      await cleanupUnreferencedUpload(prevLogo);
    }

    res.json({ siteSettings: updated });
  });

  // --- BOOKINGS MANAGEMENT ---

  app.get('/api/admin/bookings', requireAdmin, (_req, res) => {
    res.json({ bookings: storeCache.bookings });
  });

  app.patch('/api/admin/bookings/:id', requireAdmin, async (req, res) => {
    const id = cleanString(req.params.id, 60);
    const idx = storeCache.bookings.findIndex((b) => b.id === id);
    if (idx === -1) {
      res.status(404).json({ error: 'Booking not found.' });
      return;
    }
    const existing = storeCache.bookings[idx];
    const body = req.body ?? {};
    const status = ALLOWED_BOOKING_STATUSES.includes(body.status)
      ? body.status
      : existing.status;
    const paymentStatus = ALLOWED_PAYMENT_STATUSES.includes(body.paymentStatus)
      ? body.paymentStatus
      : existing.paymentStatus;

    const updated: Booking = {
      ...existing,
      status,
      paymentStatus,
      amountPaid:
        body.amountPaid !== undefined
          ? cleanNumber(body.amountPaid, existing.amountPaid, 0, existing.totalAmount)
          : existing.amountPaid,
      amountDue:
        body.amountPaid !== undefined
          ? Math.max(0, existing.totalAmount - cleanNumber(body.amountPaid, existing.amountPaid, 0, existing.totalAmount))
          : existing.amountDue,
    };

    storeCache.bookings[idx] = updated;
    await persistStore();
    res.json({ booking: updated });
  });

  app.delete('/api/admin/bookings/:id', requireAdmin, async (req, res) => {
    const id = cleanString(req.params.id, 60);
    const idx = storeCache.bookings.findIndex((b) => b.id === id);
    if (idx === -1) {
      res.status(404).json({ error: 'Booking not found.' });
      return;
    }
    storeCache.bookings.splice(idx, 1);
    await persistStore();
    res.json({ ok: true, id });
  });

  // --- REGISTERED USERS MANAGEMENT & VERIFICATION ---

  app.get('/api/admin/users', requireAdmin, (_req, res) => {
    res.json({ users: enrichUsersWithBookings() });
  });

  app.post('/api/admin/users', requireAdmin, async (req, res) => {
    const body = req.body ?? {};
    const name = cleanString(body.name, 120);
    const email = cleanString(body.email, 140).toLowerCase();
    const phone = cleanString(body.phone, 32);
    if (!name || !email) {
      res.status(400).json({ error: 'User name and email are required.' });
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      res.status(400).json({ error: 'Please provide a valid email address.' });
      return;
    }
    if (storeCache.users.some((u) => u.email.toLowerCase() === email)) {
      res.status(409).json({ error: 'A user with this email is already registered.' });
      return;
    }

    const verificationStatus: VerificationStatus = ALLOWED_VERIFICATION_STATUSES.includes(
      body.verificationStatus
    )
      ? body.verificationStatus
      : body.isVerified
        ? 'Verified'
        : 'Pending';
    const isVerified = verificationStatus === 'Verified';
    const accountStatus: UserAccountStatus = ALLOWED_USER_ACCOUNT_STATUSES.includes(
      body.accountStatus
    )
      ? body.accountStatus
      : 'Active';
    const idProofType: IdProofType | undefined = ALLOWED_ID_PROOF_TYPES.includes(body.idProofType)
      ? body.idProofType
      : undefined;

    const now = new Date().toISOString();
    const newUser: RegisteredUser = {
      id: `usr-${crypto.randomUUID().slice(0, 8)}`,
      name,
      email,
      phone,
      city: cleanString(body.city, 80),
      address: cleanString(body.address, 300),
      isVerified,
      verificationStatus,
      accountStatus,
      idProofType,
      idProofNumber: cleanString(body.idProofNumber, 60),
      registeredAt: now,
      verifiedAt: isVerified ? now : undefined,
      notes: cleanString(body.notes, 600),
    };

    storeCache.users.unshift(newUser);
    await persistStore();
    res.status(201).json({ user: { ...newUser, totalBookings: 0 } });
  });

  app.put('/api/admin/users/:id', requireAdmin, async (req, res) => {
    const id = cleanString(req.params.id, 60);
    const idx = storeCache.users.findIndex((u) => u.id === id);
    if (idx === -1) {
      res.status(404).json({ error: 'Registered user not found.' });
      return;
    }
    const existing = storeCache.users[idx];
    const body = req.body ?? {};
    const name = body.name !== undefined ? cleanString(body.name, 120) : existing.name;
    const email =
      body.email !== undefined ? cleanString(body.email, 140).toLowerCase() : existing.email;
    if (!name || !email) {
      res.status(400).json({ error: 'User name and email cannot be empty.' });
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      res.status(400).json({ error: 'Please provide a valid email address.' });
      return;
    }
    if (
      email !== existing.email.toLowerCase() &&
      storeCache.users.some((u, i) => i !== idx && u.email.toLowerCase() === email)
    ) {
      res.status(409).json({ error: 'Another registered user already uses this email.' });
      return;
    }

    const verificationStatus: VerificationStatus = ALLOWED_VERIFICATION_STATUSES.includes(
      body.verificationStatus
    )
      ? body.verificationStatus
      : existing.verificationStatus;
    const isVerified = verificationStatus === 'Verified';
    const accountStatus: UserAccountStatus = ALLOWED_USER_ACCOUNT_STATUSES.includes(
      body.accountStatus
    )
      ? body.accountStatus
      : existing.accountStatus;
    const idProofType: IdProofType | undefined =
      body.idProofType !== undefined
        ? ALLOWED_ID_PROOF_TYPES.includes(body.idProofType)
          ? body.idProofType
          : undefined
        : existing.idProofType;

    const updated: StoredUser = {
      ...existing,
      name,
      email,
      phone: body.phone !== undefined ? cleanString(body.phone, 32) : existing.phone,
      city: body.city !== undefined ? cleanString(body.city, 80) : existing.city,
      address: body.address !== undefined ? cleanString(body.address, 300) : existing.address,
      isVerified,
      verificationStatus,
      accountStatus,
      idProofType,
      idProofNumber:
        body.idProofNumber !== undefined
          ? cleanString(body.idProofNumber, 60)
          : existing.idProofNumber,
      verifiedAt: isVerified ? existing.verifiedAt || new Date().toISOString() : undefined,
      notes: body.notes !== undefined ? cleanString(body.notes, 600) : existing.notes,
      passwordHash: existing.passwordHash,
    };

    storeCache.users[idx] = updated;
    await persistStore();
    const totalBookings = storeCache.bookings.filter(
      (b) => b.userId === updated.id || b.customerEmail.toLowerCase() === updated.email.toLowerCase()
    ).length;
    res.json({ user: { ...sanitizePublicUser(updated), totalBookings } });
  });

  app.patch('/api/admin/users/:id/verify', requireAdmin, async (req, res) => {
    const id = cleanString(req.params.id, 60);
    const idx = storeCache.users.findIndex((u) => u.id === id);
    if (idx === -1) {
      res.status(404).json({ error: 'Registered user not found.' });
      return;
    }
    const existing = storeCache.users[idx];
    const body = req.body ?? {};
    const verificationStatus: VerificationStatus = ALLOWED_VERIFICATION_STATUSES.includes(
      body.verificationStatus
    )
      ? body.verificationStatus
      : existing.verificationStatus;
    const accountStatus: UserAccountStatus = ALLOWED_USER_ACCOUNT_STATUSES.includes(
      body.accountStatus
    )
      ? body.accountStatus
      : existing.accountStatus;
    const isVerified = verificationStatus === 'Verified';

    const updated: StoredUser = {
      ...existing,
      verificationStatus,
      isVerified,
      accountStatus,
      verifiedAt: isVerified ? existing.verifiedAt || new Date().toISOString() : undefined,
      notes: body.notes !== undefined ? cleanString(body.notes, 600) : existing.notes,
      passwordHash: existing.passwordHash,
    };

    storeCache.users[idx] = updated;
    await persistStore();
    const totalBookings = storeCache.bookings.filter(
      (b) => b.userId === updated.id || b.customerEmail.toLowerCase() === updated.email.toLowerCase()
    ).length;
    res.json({ user: { ...sanitizePublicUser(updated), totalBookings } });
  });

  app.post('/api/admin/users/:id/reset-password', requireAdmin, async (req, res) => {
    const id = cleanString(req.params.id, 60);
    const idx = storeCache.users.findIndex((u) => u.id === id);
    if (idx === -1) {
      res.status(404).json({ error: 'Registered user not found.' });
      return;
    }
    const newPassword = typeof req.body?.newPassword === 'string' ? req.body.newPassword : '';
    if (newPassword.length < 6 || newPassword.length > 128) {
      res.status(400).json({ error: 'Temporary password must be between 6 and 128 characters.' });
      return;
    }
    const existing = storeCache.users[idx];
    const updated: StoredUser = {
      ...existing,
      passwordHash: hashPassword(newPassword),
      passwordResetRequestedAt: undefined,
    };
    storeCache.users[idx] = updated;

    // Revoke any active storefront sessions for this user after a password reset
    for (const [sessionId, session] of activeUserSessions.entries()) {
      if (session.userId === existing.id) {
        activeUserSessions.delete(sessionId);
      }
    }

    await persistStore();
    const totalBookings = storeCache.bookings.filter(
      (b) => b.userId === updated.id || b.customerEmail.toLowerCase() === updated.email.toLowerCase()
    ).length;
    res.json({ user: { ...sanitizePublicUser(updated), totalBookings } });
  });

  app.delete('/api/admin/users/:id', requireAdmin, async (req, res) => {
    const id = cleanString(req.params.id, 60);
    const idx = storeCache.users.findIndex((u) => u.id === id);
    if (idx === -1) {
      res.status(404).json({ error: 'Registered user not found.' });
      return;
    }
    storeCache.users.splice(idx, 1);
    await persistStore();
    res.json({ ok: true, id });
  });

  // --- CATERING VENDORS CRUD ---

  app.get('/api/admin/catering-vendors', requireAdmin, (_req, res) => {
    const sorted = [...storeCache.cateringVendors].sort((a, b) =>
      b.updatedAt.localeCompare(a.updatedAt)
    );
    res.json({ cateringVendors: sorted });
  });

  app.post('/api/admin/catering-vendors', requireAdmin, async (req, res) => {
    const body = req.body ?? {};
    const businessName = cleanString(body.businessName, 140);
    const ownerName = cleanString(body.ownerName, 120);
    const phone = cleanString(body.phone, 32);
    if (!businessName || !ownerName || !phone) {
      res.status(400).json({ error: 'Business name, owner name, and phone number are required.' });
      return;
    }

    const email = cleanString(body.email, 140);
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      res.status(400).json({ error: 'Please provide a valid email address.' });
      return;
    }

    const specialties = Array.isArray(body.specialties)
      ? body.specialties
          .map((s: unknown) => cleanString(s, 60))
          .filter(Boolean)
          .slice(0, 15)
      : typeof body.specialties === 'string'
        ? body.specialties
            .split(',')
            .map((s: string) => s.trim().slice(0, 60))
            .filter(Boolean)
            .slice(0, 15)
        : [];

    const dietaryType: DietaryType = ALLOWED_DIETARY_TYPES.includes(body.dietaryType)
      ? body.dietaryType
      : 'Pure Veg';
    const status: VendorStatus = ALLOWED_VENDOR_STATUSES.includes(body.status)
      ? body.status
      : 'Pending';

    const priceMin = cleanNumber(body.pricePerPlateMin, 500, 50, 50000);
    const priceMax = Math.max(priceMin, cleanNumber(body.pricePerPlateMax, priceMin, 50, 100000));
    const minGuests = cleanNumber(body.minGuests, 50, 10, 5000);
    const maxGuests = Math.max(minGuests, cleanNumber(body.maxGuests, minGuests, 10, 20000));

    let image = '';
    if (body.image) {
      const validated = validateAndNormalizeImageUrl(body.image);
      if (!validated) {
        res.status(400).json({ error: 'Invalid vendor image URL.' });
        return;
      }
      image = validated;
    } else {
      image =
        'https://images.unsplash.com/photo-1555244162-803834f70033?auto=format&fit=crop&w=1000&q=80';
    }

    const now = new Date().toISOString();
    const newVendor: CateringVendor = {
      id: `catv-${crypto.randomUUID().slice(0, 8)}`,
      businessName,
      ownerName,
      phone,
      alternatePhone: cleanString(body.alternatePhone, 32),
      email,
      city: cleanString(body.city, 80),
      address: cleanString(body.address, 300),
      specialties,
      dietaryType,
      pricePerPlateMin: priceMin,
      pricePerPlateMax: priceMax,
      minGuests,
      maxGuests,
      experienceYears: cleanNumber(body.experienceYears, 1, 0, 100),
      fssaiLicense: cleanString(body.fssaiLicense, 40),
      rating: cleanNumber(body.rating, 4.5, 1, 5),
      isVerified: Boolean(body.isVerified),
      status,
      featured: Boolean(body.featured),
      image,
      notes: cleanString(body.notes, 800),
      createdAt: now,
      updatedAt: now,
    };

    storeCache.cateringVendors.unshift(newVendor);
    await persistStore();
    res.status(201).json({ vendor: newVendor });
  });

  app.put('/api/admin/catering-vendors/:id', requireAdmin, async (req, res) => {
    const id = cleanString(req.params.id, 60);
    const idx = storeCache.cateringVendors.findIndex((v) => v.id === id);
    if (idx === -1) {
      res.status(404).json({ error: 'Catering vendor not found.' });
      return;
    }
    const existing = storeCache.cateringVendors[idx];
    const body = req.body ?? {};

    const businessName =
      body.businessName !== undefined
        ? cleanString(body.businessName, 140)
        : existing.businessName;
    const ownerName =
      body.ownerName !== undefined ? cleanString(body.ownerName, 120) : existing.ownerName;
    const phone = body.phone !== undefined ? cleanString(body.phone, 32) : existing.phone;
    if (!businessName || !ownerName || !phone) {
      res.status(400).json({ error: 'Business name, owner name, and phone cannot be empty.' });
      return;
    }

    const email = body.email !== undefined ? cleanString(body.email, 140) : existing.email;
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      res.status(400).json({ error: 'Please provide a valid email address.' });
      return;
    }

    let image = existing.image;
    if (body.image !== undefined) {
      if (!body.image) {
        image = '';
      } else {
        const validated = validateAndNormalizeImageUrl(body.image);
        if (!validated) {
          res.status(400).json({ error: 'Invalid vendor image URL.' });
          return;
        }
        image = validated;
      }
    }

    const specialties =
      body.specialties !== undefined
        ? Array.isArray(body.specialties)
          ? body.specialties
              .map((s: unknown) => cleanString(s, 60))
              .filter(Boolean)
              .slice(0, 15)
          : typeof body.specialties === 'string'
            ? body.specialties
                .split(',')
                .map((s: string) => s.trim().slice(0, 60))
                .filter(Boolean)
                .slice(0, 15)
            : existing.specialties
        : existing.specialties;

    const priceMin =
      body.pricePerPlateMin !== undefined
        ? cleanNumber(body.pricePerPlateMin, existing.pricePerPlateMin, 50, 50000)
        : existing.pricePerPlateMin;
    const priceMax = Math.max(
      priceMin,
      body.pricePerPlateMax !== undefined
        ? cleanNumber(body.pricePerPlateMax, existing.pricePerPlateMax, 50, 100000)
        : existing.pricePerPlateMax
    );
    const minGuests =
      body.minGuests !== undefined
        ? cleanNumber(body.minGuests, existing.minGuests, 10, 5000)
        : existing.minGuests;
    const maxGuests = Math.max(
      minGuests,
      body.maxGuests !== undefined
        ? cleanNumber(body.maxGuests, existing.maxGuests, 10, 20000)
        : existing.maxGuests
    );

    const updated: CateringVendor = {
      ...existing,
      businessName,
      ownerName,
      phone,
      alternatePhone:
        body.alternatePhone !== undefined
          ? cleanString(body.alternatePhone, 32)
          : existing.alternatePhone,
      email,
      city: body.city !== undefined ? cleanString(body.city, 80) : existing.city,
      address: body.address !== undefined ? cleanString(body.address, 300) : existing.address,
      specialties,
      dietaryType:
        body.dietaryType !== undefined && ALLOWED_DIETARY_TYPES.includes(body.dietaryType)
          ? body.dietaryType
          : existing.dietaryType,
      pricePerPlateMin: priceMin,
      pricePerPlateMax: priceMax,
      minGuests,
      maxGuests,
      experienceYears:
        body.experienceYears !== undefined
          ? cleanNumber(body.experienceYears, existing.experienceYears, 0, 100)
          : existing.experienceYears,
      fssaiLicense:
        body.fssaiLicense !== undefined
          ? cleanString(body.fssaiLicense, 40)
          : existing.fssaiLicense,
      rating:
        body.rating !== undefined
          ? cleanNumber(body.rating, existing.rating, 1, 5)
          : existing.rating,
      isVerified: body.isVerified !== undefined ? Boolean(body.isVerified) : existing.isVerified,
      status:
        body.status !== undefined && ALLOWED_VENDOR_STATUSES.includes(body.status)
          ? body.status
          : existing.status,
      featured: body.featured !== undefined ? Boolean(body.featured) : existing.featured,
      image,
      notes: body.notes !== undefined ? cleanString(body.notes, 800) : existing.notes,
      updatedAt: new Date().toISOString(),
    };

    const prevImage = existing.image || '';
    storeCache.cateringVendors[idx] = updated;
    await persistStore();
    if (prevImage && prevImage !== updated.image) {
      await cleanupUnreferencedUpload(prevImage);
    }
    res.json({ vendor: updated });
  });

  app.patch('/api/admin/catering-vendors/:id', requireAdmin, async (req, res) => {
    const id = cleanString(req.params.id, 60);
    const idx = storeCache.cateringVendors.findIndex((v) => v.id === id);
    if (idx === -1) {
      res.status(404).json({ error: 'Catering vendor not found.' });
      return;
    }
    const existing = storeCache.cateringVendors[idx];
    const body = req.body ?? {};
    const updated: CateringVendor = {
      ...existing,
      isVerified: body.isVerified !== undefined ? Boolean(body.isVerified) : existing.isVerified,
      status:
        body.status !== undefined && ALLOWED_VENDOR_STATUSES.includes(body.status)
          ? body.status
          : existing.status,
      featured: body.featured !== undefined ? Boolean(body.featured) : existing.featured,
      updatedAt: new Date().toISOString(),
    };
    storeCache.cateringVendors[idx] = updated;
    await persistStore();
    res.json({ vendor: updated });
  });

  app.delete('/api/admin/catering-vendors/:id', requireAdmin, async (req, res) => {
    const id = cleanString(req.params.id, 60);
    const idx = storeCache.cateringVendors.findIndex((v) => v.id === id);
    if (idx === -1) {
      res.status(404).json({ error: 'Catering vendor not found.' });
      return;
    }
    const [removed] = storeCache.cateringVendors.splice(idx, 1);
    await persistStore();
    if (removed.image) {
      await cleanupUnreferencedUpload(removed.image);
    }
    res.json({ ok: true, id: removed.id });
  });

  // Unknown API route handler
  app.use('/api', (_req, res) => {
    res.status(404).json({ error: 'API endpoint not found.' });
  });

  // =============================================
  // VITE MIDDLEWARE (DEV) / STATIC (PROD)
  // =============================================

  if (enableVite) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else if (serveStatic) {
    const distPath = path.resolve(PROJECT_ROOT, 'dist');
    if (fsSync.existsSync(distPath)) {
      app.use(express.static(distPath));
      app.get('*', (_req, res) => {
        res.sendFile(path.resolve(distPath, 'index.html'));
      });
    }
  }

  return app;
}

async function startServer(): Promise<void> {
  const hasBuiltDist = fsSync.existsSync(path.resolve(PROJECT_ROOT, 'dist', 'index.html'));
  const isDevLifecycle = process.env.npm_lifecycle_event === 'dev';
  const useStaticProd = IS_PROD || (hasBuiltDist && !isDevLifecycle);
  const app = await createApp({
    enableVite: !useStaticProd && !IS_NETLIFY,
    serveStatic: useStaticProd && !IS_NETLIFY,
  });
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`SurziRaj server running on http://localhost:${PORT} (mode=${useStaticProd ? 'prod' : 'dev'})`);
  });
}

const isDirectEntry =
  !IS_NETLIFY &&
  Boolean(process.argv[1]) &&
  path.resolve(process.argv[1]) === path.resolve(__filename);

if (isDirectEntry) {
  startServer().catch((err) => {
    console.error('Failed to start server:', err);
    process.exit(1);
  });
}

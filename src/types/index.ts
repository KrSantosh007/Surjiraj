export type VenueType = 'Indoor Hall' | 'Banquet Hall' | 'Outdoor Lawn' | 'Rooftop' | 'Conference Hall';

export interface VenueAmenity {
  id: string;
  name: string;
  icon: string;
}

export interface SeatingCapacity {
  theatre: number;
  cluster: number;
  uShape: number;
  classroom: number;
  floating: number;
}

export interface Review {
  id: string;
  userName: string;
  userRole?: string;
  rating: number;
  date: string;
  comment: string;
  eventType: string;
}

export interface Venue {
  id: string;
  slug: string;
  name: string;
  tagline: string;
  venueType: VenueType;
  location: string;
  address: string;
  capacityMin: number;
  capacityMax: number;
  startingPrice: number;
  rating: number;
  reviewCount: number;
  featured?: boolean;
  bestValue?: boolean;
  images: string[];
  description: string;
  keyHighlights: string[];
  amenities: string[];
  seatingCapacity: SeatingCapacity;
  floorPlanImage?: string;
  faqs: { question: string; answer: string }[];
  reviews: Review[];
}

export interface CateringPackage {
  id: string;
  name: string;
  tagline: string;
  pricePerGuest: number;
  isPopular?: boolean;
  welcomeDrinksCount: number;
  startersCount: number;
  mainCourseCount: number;
  dessertsCount: number;
  liveCountersCount: number;
  features: string[];
  description: string;
}

export interface MenuItem {
  id: string;
  name: string;
  category: 'Starters' | 'Main Course' | 'Breads' | 'Desserts' | 'Beverages';
  isVeg: boolean;
  pricePerPerson: number;
  image: string;
  description?: string;
}

export interface EventService {
  id: string;
  name: string;
  category: string;
  pricingType: 'fixed' | 'per_guest' | 'quantity';
  price: number;
  image: string;
  description: string;
  includedItems?: string[];
}

export type BookingStatus =
  | 'Draft'
  | 'Pending'
  | 'Payment Pending'
  | 'Confirmed'
  | 'Upcoming'
  | 'Completed'
  | 'Cancelled'
  | 'Refund Initiated'
  | 'Refunded';

export type PaymentStatus =
  | 'Paid Successfully'
  | 'Advance Paid'
  | 'Payment Pending'
  | 'Payment Failed'
  | 'Refund Initiated'
  | 'Refunded';

export type PaymentMethod = 'UPI' | 'Credit/Debit Card' | 'Net Banking' | 'Wallets';

export interface Booking {
  id: string;
  bookingNumber: string;
  userId: string;
  venueId: string;
  venueName: string;
  venueImage: string;
  venueType: string;
  eventType: string;
  eventName: string;
  eventDate: string;
  startTime: string;
  endTime: string;
  guestCount: number;
  seatingArrangement: string;
  occasionType: string;
  specialRequests?: string;
  
  cateringPackageId?: string;
  cateringPackageName?: string;
  cateringPricePerGuest: number;
  selectedMenuItems?: string[];
  
  services: {
    serviceId: string;
    serviceName: string;
    price: number;
  }[];
  
  venueCharges: number;
  cateringCharges: number;
  servicesCharges: number;
  subtotal: number;
  discount: number;
  taxAmount: number; // 18% GST
  totalAmount: number;
  amountPaid: number;
  amountDue: number;
  paymentOption: 'advance_30' | 'full';
  
  status: BookingStatus;
  paymentStatus: PaymentStatus;
  paymentMethod?: PaymentMethod;
  paymentReference?: string;
  createdAt: string;
  bookedOnDate?: string;
  
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  customerAddress?: string;
}

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  phone: string;
  address: string;
  dateOfBirth?: string;
  gender?: string;
  profileImage: string;
  memberSince: string;
  isVerified: boolean;
}

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  timestamp: string;
  read: boolean;
  type: 'booking' | 'payment' | 'offer' | 'support';
}

export type EventStatus = 'Published' | 'Draft' | 'Completed' | 'Archived';

export type EventCategory =
  | 'Wedding'
  | 'Reception'
  | 'Engagement'
  | 'Sangeet & Mehendi'
  | 'Corporate Event'
  | 'Birthday & Gala'
  | 'Festival Special';

export interface ManagedEvent {
  id: string;
  title: string;
  category: EventCategory;
  status: EventStatus;
  venueId: string;
  venueName: string;
  date: string;
  startTime: string;
  endTime: string;
  expectedGuests: number;
  priceStarting: number;
  image: string;
  summary: string;
  description: string;
  highlights: string[];
  featured: boolean;
  createdAt: string;
  updatedAt: string;
}

export type GalleryCategory =
  | 'Weddings'
  | 'Decor & Mandap'
  | 'Catering & Dining'
  | 'Night Lighting'
  | 'Corporate'
  | 'Venues';

export interface GalleryItem {
  id: string;
  title: string;
  category: GalleryCategory;
  imageUrl: string;
  description: string;
  venueName?: string;
  eventDate?: string;
  altText: string;
  featured: boolean;
  sortOrder: number;
  isUploadedFile?: boolean;
  createdAt: string;
  updatedAt: string;
}

export type HeaderMenuIcon =
  | 'home'
  | 'venues'
  | 'catering'
  | 'event-management'
  | 'gallery'
  | 'about'
  | 'contact'
  | 'booking'
  | 'star'
  | 'calendar';

export interface HeaderMenuItem {
  id: string;
  label: string;
  targetTab: string;
  subtitle?: string;
  badge?: string;
  icon?: HeaderMenuIcon;
  visible: boolean;
  sortOrder: number;
}

export interface SiteSettings {
  brandName: string;
  tagline: string;
  announcementText: string;
  heroTitle: string;
  heroHighlight: string;
  heroSubtitle: string;
  heroImage: string;
  hotlinePhone: string;
  contactEmail: string;
  address: string;
  businessHours: string;
  logoUrl?: string;
  headerSubBrand?: string;
  showBrandNameInHeader?: boolean;
  showSubBrandInHeader?: boolean;
  showHeaderTagline?: boolean;
  headerMenu?: HeaderMenuItem[];
  updatedAt: string;
}

export interface AdminAuthStatus {
  configured: boolean;
  mode: 'env' | 'local' | 'unconfigured';
  authenticated: boolean;
}

export type VerificationStatus = 'Verified' | 'Pending' | 'Rejected';
export type UserAccountStatus = 'Active' | 'Suspended';
export type IdProofType = 'Aadhaar' | 'PAN' | 'Passport' | 'Driving License' | 'Other';

export interface RegisteredUser {
  id: string;
  name: string;
  email: string;
  phone: string;
  city: string;
  address: string;
  isVerified: boolean;
  verificationStatus: VerificationStatus;
  accountStatus: UserAccountStatus;
  idProofType?: IdProofType;
  idProofNumber?: string;
  registeredAt: string;
  verifiedAt?: string;
  totalBookings?: number;
  passwordResetRequestedAt?: string;
  notes?: string;
}

export type DietaryType = 'Pure Veg' | 'Non-Veg' | 'Both Veg & Non-Veg';
export type VendorStatus = 'Active' | 'Pending' | 'Inactive';

export interface CateringVendor {
  id: string;
  businessName: string;
  ownerName: string;
  phone: string;
  alternatePhone?: string;
  email: string;
  city: string;
  address: string;
  specialties: string[];
  dietaryType: DietaryType;
  pricePerPlateMin: number;
  pricePerPlateMax: number;
  minGuests: number;
  maxGuests: number;
  experienceYears: number;
  fssaiLicense?: string;
  rating: number;
  isVerified: boolean;
  status: VendorStatus;
  featured: boolean;
  image?: string;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

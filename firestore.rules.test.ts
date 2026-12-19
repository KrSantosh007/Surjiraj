/**
 * Phase 0 Security TDD Test Matrix for SurziRaj Firestore Rules
 *
 * Run against Firebase Emulator Suite when installed:
 *   npm i -D @firebase/rules-unit-testing vitest
 *   firebase emulators:exec --only firestore "npx vitest run firestore.rules.test.ts"
 */

export interface SecurityTestCase {
  id: number;
  name: string;
  operation: 'get' | 'list' | 'create' | 'update' | 'delete';
  path: string;
  auth: { uid: string; email?: string; email_verified?: boolean } | null;
  payload?: Record<string, unknown>;
  expected: 'PERMISSION_DENIED' | 'ALLOWED';
}

export const DIRTY_DOZEN_TESTS: SecurityTestCase[] = [
  {
    id: 1,
    name: 'Self-admin escalation denied',
    operation: 'create',
    path: 'admins/userA',
    auth: { uid: 'userA', email: 'a@example.com', email_verified: true },
    payload: { enabled: true },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 2,
    name: 'Shadow field injection on user create denied',
    operation: 'create',
    path: 'users/userA',
    auth: { uid: 'userA', email: 'a@example.com', email_verified: false },
    payload: {
      id: 'userA',
      name: 'Alice',
      email: 'a@example.com',
      isVerified: false,
      verificationStatus: 'Pending',
      accountStatus: 'Active',
      registeredAt: '2026-12-19T00:00:00.000Z',
      isAdmin: true,
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 3,
    name: 'Self-verification bypass on user create denied',
    operation: 'create',
    path: 'users/userA',
    auth: { uid: 'userA', email: 'a@example.com', email_verified: true },
    payload: {
      id: 'userA',
      name: 'Alice',
      email: 'a@example.com',
      isVerified: true,
      verificationStatus: 'Verified',
      accountStatus: 'Active',
      registeredAt: '2026-12-19T00:00:00.000Z',
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 4,
    name: 'Verification tampering on user update denied',
    operation: 'update',
    path: 'users/userA',
    auth: { uid: 'userA', email: 'a@example.com', email_verified: true },
    payload: {
      isVerified: true,
      verificationStatus: 'Verified',
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 5,
    name: 'Unverified admin email spoof denied',
    operation: 'delete',
    path: 'events/evt-1',
    auth: { uid: 'spoof', email: 'coffeetree.in@gmail.com', email_verified: false },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 6,
    name: 'Cross-user PII get denied',
    operation: 'get',
    path: 'users/userB',
    auth: { uid: 'userA', email: 'a@example.com', email_verified: true },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 7,
    name: 'Unscoped user list scraping denied',
    operation: 'list',
    path: 'users',
    auth: { uid: 'userA', email: 'a@example.com', email_verified: true },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 8,
    name: 'Cross-user booking ownership spoof denied',
    operation: 'create',
    path: 'bookings/b-spoof',
    auth: { uid: 'userA', email: 'a@example.com', email_verified: true },
    payload: {
      id: 'b-spoof',
      bookingNumber: 'SR20261225-999',
      userId: 'userB',
      venueId: 'venue-1',
      eventDate: '2026-12-25',
      status: 'Upcoming',
      paymentStatus: 'Payment Pending',
      totalAmount: 100000,
      createdAt: '2026-12-19T00:00:00.000Z',
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 9,
    name: 'Terminal booking mutation by owner denied',
    operation: 'update',
    path: 'bookings/b-cancelled',
    auth: { uid: 'userA', email: 'a@example.com', email_verified: true },
    payload: { status: 'Confirmed' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 10,
    name: 'ID poisoning attack denied',
    operation: 'create',
    path: `bookings/${'a'.repeat(200)}`,
    auth: { uid: 'userA', email: 'a@example.com', email_verified: true },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 11,
    name: 'Size overflow on passwordResetRequests denied',
    operation: 'create',
    path: 'passwordResetRequests/req-1',
    auth: null,
    payload: {
      email: `${'x'.repeat(500)}@example.com`,
      requestedAt: '2026-12-19T00:00:00.000Z',
      status: 'Open',
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 12,
    name: 'Draft event public read denied',
    operation: 'get',
    path: 'events/evt-draft',
    auth: null,
    expected: 'PERMISSION_DENIED',
  },
];

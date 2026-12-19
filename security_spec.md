# SurziRaj Firestore Security Specification (Phase 0 TDD)

## 1. Data Invariants
1. **Master Default-Deny**: Every unspecified path in Firestore denies all reads and writes (`allow read, write: if false`).
2. **Admin Authorization**: Admin access is strictly limited to `request.auth.token.email_verified == true && request.auth.token.email == 'coffeetree.in@gmail.com'` OR an existing document at `/admins/{request.auth.uid}`. Client writes to `/admins/{uid}` are always forbidden.
3. **PII Isolation**: `/users/{userId}` and `/bookings/{bookingId}` contain private customer data (email, phone, address, ID proof). Blanket reads or lists by other authenticated users are denied; only the document owner (`userId == request.auth.uid`) or `isAdmin()` may read/list them.
4. **No Self-Verification / Privilege Escalation**: On `/users/{userId}` creation, customers MUST set `isVerified: false`, `verificationStatus: 'Pending'`, and `accountStatus: 'Active'`, and MUST NOT include unexpected shadow fields (`role`, `isAdmin`, etc.). On update, customers can only modify `name`, `phone`, `city`, `address`, `passwordResetRequestedAt`—never verification or account status.
5. **Immutable Ownership & Timestamps**: On `/bookings/{bookingId}`, `userId` and `createdAt` cannot be modified after creation. Bookings in terminal states (`Completed`, `Cancelled`, `Refunded`) cannot be modified by non-admins.
6. **Public Catalog vs Draft/Private**: Unauthenticated visitors can only read/list `Published` events (`resource.data.status == 'Published'`), `Active` catering vendors (`resource.data.status == 'Active'`), `gallery`, `venues`, `services`, and `siteSettings/main`. All mutations require `isAdmin()`.
7. **Strict Validation & Size Bounds**: Every `create` and `update` runs an `isValid[Entity]()` helper enforcing allowed keys (`hasOnly`), required keys (`hasAll`), types, regex ID checks (`isValidId`), numeric bounds, and string/array `.size()` limits to prevent Denial of Wallet attacks.

## 2. The "Dirty Dozen" Adversarial Payloads
1. **Self-Admin Escalation**: Authenticated customer writes `/admins/{uid}` with `{ enabled: true }`. -> **DENIED**
2. **Shadow Field Injection on User Create**: Customer creates `/users/{uid}` including extra field `{ isAdmin: true }`. -> **DENIED**
3. **Self-Verification Bypass on User Create**: Customer creates `/users/{uid}` with `{ isVerified: true, verificationStatus: 'Verified' }`. -> **DENIED**
4. **Verification Tampering on User Update**: Customer updates `/users/{uid}` setting `{ verificationStatus: 'Verified', isVerified: true }`. -> **DENIED**
5. **Spoofed Admin Email**: Unverified token (`email: 'coffeetree.in@gmail.com', email_verified: false`) attempts to delete `/events/evt-1`. -> **DENIED**
6. **Cross-User PII Snooping (`get`)**: User A reads `/users/userB`. -> **DENIED**
7. **Unscoped User List Scraping**: Non-admin executes `list` on `/users`. -> **DENIED**
8. **Cross-User Booking Ownership Spoof**: User A creates `/bookings/b-spoof` with `userId: 'userB'`. -> **DENIED**
9. **Terminal Booking Mutation**: Non-admin modifies `/bookings/b-done` whose status is `'Cancelled'` or `'Refunded'`. -> **DENIED**
10. **ID Poisoning Attack**: Attacker creates `/bookings/<1500-char-id>` or `/users/bad$id!`. -> **DENIED**
11. **Value Poisoning / Size Overflow**: Attacker creates `/passwordResetRequests/r1` with a 500KB `email` string or invalid `status: 'Hacked'`. -> **DENIED**
12. **Draft Event Leak**: Unauthenticated visitor reads `/events/evt-draft` where `status == 'Draft'`. -> **DENIED**

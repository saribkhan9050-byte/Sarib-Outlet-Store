# KAZAR Storefront Security Specification (Phase 0)

## 1. Data Invariants
1. **Default-Deny Catch-All**: Unmatched Firestore paths deny all reads and writes.
2. **Admin-Only Catalog & Store Configuration**: Only verified administrators (`isAdmin()`) can create, update, or delete `categories`, `products`, `coupons`, `storeSettings`, and `admins`.
3. **PII Isolation**:
   - Customer PII (`email`, `phone`, `savedAddresses`) is isolated in `/users/{userId}/private/profile`, readable/writable only by the owning user or an admin.
   - Full order PII (`customerName`, `phone`, `email`, `address`) in `/orders/{orderId}` is readable only by the owning authenticated user (`resource.data.userId == request.auth.uid`) or an admin.
   - Public order tracking reads `/orderTracking/{orderNumber}` via exact `get` only (no `list`), containing strictly non-PII status fields.
   - `newsletter` and `inquiries` allow write-only public submissions (with schema validation) and restrict reads strictly to admins.
4. **Atomic Order Creation**: Creating `/orders/{orderId}` requires `existsAfter` of `/orderTracking/{orderNumber}` in the same write batch, with initial `status == 'Pending'` and server timestamps (`request.time`).
5. **No Self-Assigned Privileges**: Users cannot inject `role`, `isAdmin`, or unknown keys into `/users/{userId}` or `/admins/{adminUid}`.
6. **Verified Email for Authenticated Mutations**: Authenticated user writes and admin checks enforce `request.auth.token.email_verified == true`.

## 2. Dirty Dozen Attack Payloads (All Must Return PERMISSION_DENIED)
1. **Shadow Update on User Profile**: Authenticated user sends `{ uid, displayName, wishlist, isAdmin: true, createdAt, updatedAt }` to `/users/{uid}`.
2. **Admin Email Spoof (Unverified)**: Caller with `email: 'saribkhan9050@gmail.com'` and `email_verified: false` tries to create a product in `/products/p1`.
3. **Cross-User Order Read**: User B attempts `get` on User A's `/orders/ord1`.
4. **Blanket Order List Scraping**: Authenticated User A runs `list` on `/orders` without filtering by `userId == request.auth.uid`.
5. **Cross-User Private Profile Read**: User B attempts `get` on `/users/userA/private/profile`.
6. **Non-Admin Order Status Escalation**: Customer tries to update `/orders/ord1` changing `status` from `'Pending'` to `'Delivered'`.
7. **Orphan Order Without Tracking Doc**: Client tries to create `/orders/ord2` without atomically creating `/orderTracking/{orderNumber}` in the same batch.
8. **Order Status Bypass on Create**: Client creates `/orders/ord3` with initial `status: 'Delivered'`.
9. **Resource Poisoning / Oversized ID**: Client attempts to create `/products/<200-char-string>` or `/orders/<invalid$id>`.
10. **Review for Non-Existent Product**: Authenticated user creates `/reviews/rev1` referencing `productId: 'missing-prod'`.
11. **Newsletter Email Harvesting**: Non-admin user attempts `list` or `get` on `/newsletter`.
12. **Timestamp Forgery**: Client creates `/orders/ord4` with a backdated `createdAt` instead of `serverTimestamp()`.

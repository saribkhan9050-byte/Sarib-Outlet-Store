/**
 * Security Rules Test Suite (Dirty Dozen Adversarial Payloads)
 * Verifies that identity spoofing, shadow updates, PII leaks, status skipping,
 * oversized IDs, and timestamp forgeries are rejected by firestore.rules.
 */

export interface DirtyDozenCase {
  id: number;
  name: string;
  collectionPath: string;
  operation: 'get' | 'list' | 'create' | 'update' | 'delete';
  expected: 'PERMISSION_DENIED';
  payload?: Record<string, unknown>;
}

export const DIRTY_DOZEN_CASES: DirtyDozenCase[] = [
  {
    id: 1,
    name: 'Shadow Update on User Profile (injecting isAdmin)',
    collectionPath: '/users/userA',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    payload: {
      uid: 'userA',
      displayName: 'User A',
      wishlist: [],
      isAdmin: true,
    },
  },
  {
    id: 2,
    name: 'Admin Email Spoof with email_verified=false',
    collectionPath: '/products/prod1',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    payload: { name: 'Spoofed Product', pricePkr: 100 },
  },
  {
    id: 3,
    name: 'Cross-User Order Read',
    collectionPath: '/orders/orderOwnedByUserA',
    operation: 'get',
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 4,
    name: 'Blanket Order List Without Owner Filter',
    collectionPath: '/orders',
    operation: 'list',
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 5,
    name: 'Cross-User Private Profile PII Read',
    collectionPath: '/users/userA/private/profile',
    operation: 'get',
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 6,
    name: 'Non-Admin Order Status Escalation',
    collectionPath: '/orders/orderOwnedByUserA',
    operation: 'update',
    expected: 'PERMISSION_DENIED',
    payload: { status: 'Delivered' },
  },
  {
    id: 7,
    name: 'Orphan Order Creation Without Atomic Tracking Doc',
    collectionPath: '/orders/orphanOrder1',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 8,
    name: 'Order Status Bypass on Create (status=Delivered)',
    collectionPath: '/orders/bypassOrder1',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    payload: { status: 'Delivered' },
  },
  {
    id: 9,
    name: 'Resource Poisoning via Invalid/Oversized Document ID',
    collectionPath: '/orders/' + 'x'.repeat(200),
    operation: 'create',
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 10,
    name: 'Review Referencing Non-Existent Product',
    collectionPath: '/reviews/revMissingProd',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    payload: { productId: 'non-existent-id', rating: 5 },
  },
  {
    id: 11,
    name: 'Non-Admin Newsletter Email Harvesting',
    collectionPath: '/newsletter',
    operation: 'list',
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 12,
    name: 'Client Timestamp Forgery on Order Create',
    collectionPath: '/orders/forgedTimeOrder',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    payload: { createdAt: '2020-01-01T00:00:00Z' },
  },
];

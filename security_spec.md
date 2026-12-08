# Firestore Security Specification (`물음표노트`)

## 1. Data Invariants
1. **Identity Ownership**: A `UserProfile` document at `/users/{userId}` can only be read, created, updated, or deleted when `request.auth != null && request.auth.uid == userId`, and `incoming().uid == request.auth.uid`.
2. **PII Isolation**: `/users/{userId}` holds email addresses and study goals; `allow list` on `/users` is denied (`false`) so users cannot enumerate other accounts.
3. **Master Gate**: Every `ChatMessage` at `/users/{userId}/messages/{messageId}` requires the parent `/users/$(userId)` document to exist (`exists(...)`) on create and enforces `request.auth.uid == userId` and `incoming().uid == request.auth.uid`.
4. **Immutable Fields & Temporal Integrity**: `uid`, `joinedAt`, `provider`, and `createdAt` cannot change after creation; `createdAt` and `updatedAt` must equal `request.time`.
5. **Strict Key & Size Bounds**: Every write validates `keys().hasAll(...)` + `keys().hasOnly(...)` and enforces string `.size()` limits matching `firebase-blueprint.json`.

## 2. Adversarial Test Payloads ("Dirty Dozen")
1. Unauthenticated read of `/users/userA`: expect `PERMISSION_DENIED`.
2. Cross-user read of `/users/userB` signed in as `userA`: expect `PERMISSION_DENIED`.
3. Collection `list` query on `/users` signed in as `userA`: expect `PERMISSION_DENIED`.
4. Create `/users/userA` with `uid: "userB"` (identity spoofing): expect `PERMISSION_DENIED`.
5. Create `/users/userA` with extra ghost field `isAdmin: true`: expect `PERMISSION_DENIED`.
6. Create `/users/userA` with client-forged `createdAt` != `request.time`: expect `PERMISSION_DENIED`.
7. Create `/users/userA` with `name` > 50 chars: expect `PERMISSION_DENIED`.
8. Update `/users/userA` changing immutable `joinedAt` or `provider`: expect `PERMISSION_DENIED`.
9. Update `/users/userA` without updating `updatedAt == request.time`: expect `PERMISSION_DENIED`.
10. Create `/users/userA/messages/msg1` when parent `/users/userA` does not exist (orphaned write): expect `PERMISSION_DENIED`.
11. Create `/users/userA/messages/msg1` with `role: "system"` (invalid enum): expect `PERMISSION_DENIED`.
12. Create `/users/userA/messages/bad$id` (path variable ID poisoning): expect `PERMISSION_DENIED`.

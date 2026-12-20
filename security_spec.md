# Vexa AI — Security Specification (Phase 0)

## 1. Data Invariants
1. **Default-Deny Catch-All**: Any path not explicitly matched under `/databases/{database}/documents` must evaluate to `false` for both read and write.
2. **Owner & Verified-Identity Gate**: Every read and write operation requires `request.auth != null`. Every write operation additionally requires `request.auth.token.email_verified == true`.
3. **PII Isolation (`users` & `kullanicilar`)**: User profile documents (`/users/{userId}` and `/kullanicilar/{uid}`) store `email`, `displayName`, and avatar URL (`photoURL` / `photoUrl`). Only `request.auth.uid == uid` may `get`, `create`, `update`, or `delete` their profile; collection-wide `list` is forbidden (`allow list: if false`).
4. **Strict Payment Data Exclusion**: Payment card fields (`cardNumber`, `cvc`, `cvv`, `expiry`) are strictly forbidden in `users` and `kullanicilar`. Plan upgrade updates are restricted exclusively to `affectedKeys().hasOnly(['planTier', 'updatedAt'])`.
5. **Owner-Scoped Top-Level Collections (`mesajlar`, `system_logs`, `hata_bildirimleri`, `dosyalar`)**:
   - Every `get`, `list`, `create`, and `delete` rule enforces `uid == request.auth.uid` on both the incoming/existing document and query (`existing().uid == request.auth.uid`).
   - `dosyalar` enforces strict extension allowlist (`png, jpg, jpeg, webp, gif, pdf, txt, md, csv, tsv, json, xml, html, htm, php, sql, lua, ts, js, py, doc, docx, xls, xlsx, ppt, pptx`), `sizeBytes <= 15728640` (15 MB), and bounded `contentPreview <= 120000` chars.
6. **Master Gate & Relational Sync**:
   - Subcollections under `/users/{userId}` (`preferences`, `conversations`, `projects`) enforce `ownerId == userId && ownerId == request.auth.uid` and verify parent user existence.
   - Messages under `/users/{userId}/conversations/{conversationId}/messages/{messageId}` verify parent conversation ownership.
7. **Immutable Fields & Temporal Integrity**:
   - `uid`, `id`, `ownerId`, `conversationId`, and `createdAt` cannot be modified after creation. `createdAt` and `updatedAt` must equal `request.time`.

## 2. The "Dirty Dozen" Adversarial Payloads
1. **Unauthenticated Read/Write**: Read `/mesajlar/m1` or `/users/alice/conversations/c1` with `auth = null` -> `PERMISSION_DENIED`.
2. **Cross-User Profile Read/Write (PII Leak)**: Authenticated as `bob` accessing `/kullanicilar/alice` -> `PERMISSION_DENIED`.
3. **Users / Kullanicilar Collection Scraping (`list`)**: Authenticated user listing `/users` or `/kullanicilar` -> `PERMISSION_DENIED`.
4. **Unverified Email Write**: Authenticated with `email_verified: false` attempting `create` on `/kullanicilar/bob` -> `PERMISSION_DENIED`.
5. **Identity Spoofing on Create**: `bob` creating `/mesajlar/m1` or `/hata_bildirimleri/r1` with `{ "uid": "alice", ... }` -> `PERMISSION_DENIED`.
6. **Shadow / Card Field Injection on Plan Upgrade**: Updating `/kullanicilar/alice` with `{ "planTier": "pro", "cardNumber": "4242...", "cvc": "123" }` -> `PERMISSION_DENIED`.
7. **ID Poisoning**: Creating `/dosyalar/bad$id/../etc` -> `PERMISSION_DENIED`.
8. **Orphan Message Write**: Creating `/users/alice/conversations/nonexistent/messages/m1` where parent conversation does not exist -> `PERMISSION_DENIED`.
9. **Timestamp Forgery**: Creating `/system_logs/l1` with forged `createdAt: "2020-01-01T00:00:00Z"` instead of `request.time` -> `PERMISSION_DENIED`.
10. **Disallowed File Extension / Oversized File**: Creating `/dosyalar/d1` with `extension: "exe"` or `sizeBytes: 99999999` -> `PERMISSION_DENIED`.
11. **Value / Resource Poisoning**: Updating conversation `title` > 200 chars or `system_logs.message` > 1000 chars -> `PERMISSION_DENIED`.
12. **Unscoped List Query**: Listing `/dosyalar` or `/mesajlar` without `uid == request.auth.uid` filter -> `PERMISSION_DENIED`.

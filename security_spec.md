# Security Specification — Glossa Firestore Rules

## 1. Data Invariants
1. Every document under `/users/{userId}`, `/users/{userId}/languages/{languageId}`, and `/users/{userId}/activity/{dateKey}` belongs strictly to the authenticated, email-verified user whose `request.auth.uid == userId` and `data.ownerId == userId`.
2. No PII (email, phone, physical address) is stored in Firestore documents; only study preferences, XP, streaks, badge IDs, CEFR levels, and daily aggregates are persisted.
3. All document IDs (`userId`, `languageId`, `dateKey`) are strictly validated against safe character regexes and bounded lengths (`<= 128`).
4. `ownerId` and `createdAt` are immutable after creation; `createdAt` and `updatedAt` must strictly equal `request.time`.
5. Numeric counters (`xp`, `streakDays`, `bestStreak`, `totalExercises`, etc.) must be non-negative integers within strict upper bounds to prevent integer poisoning.
6. All arrays (`unlockedBadgeIds`, `masteredCardIds`, `languagesStudied`) are strictly size-bounded and type-checked on their first element when non-empty.
7. Language IDs must belong to the fixed allowlist `['ru', 'el', 'ast', 'fr', 'ca', 'es', 'it', 'de']`, CEFR levels to `['A1', 'A2', 'B1', 'B2']`, and daily goals to `[15, 30, 60]`.

## 2. The "Dirty Dozen" Attack Payloads (All Must Fail with `PERMISSION_DENIED`)
1. **Unauthenticated read** of `/users/alice`.
2. **Cross-user read** by `bob` attempting `get` on `/users/alice`.
3. **Unverified email write** where `request.auth.token.email_verified == false`.
4. **Identity spoofing on create** where `bob` creates `/users/bob` with `ownerId: "alice"`.
5. **Shadow field injection** adding `isAdmin: true` to `/users/bob`.
6. **Client timestamp forgery** creating `/users/bob` with `createdAt: "2020-01-01T00:00:00Z"` instead of `request.time`.
7. **ID poisoning** creating `/users/bob/languages/../../../admin` or a 200-char ID.
8. **Invalid language enum** creating `/users/bob/languages/xx` with `languageId: "xx"`.
9. **Value poisoning on update** setting `xp: "999999"` (string) or `xp: -50` (negative).
10. **Unbounded array bomb** setting `unlockedBadgeIds` with 200 elements.
11. **Immutable field tampering** updating `ownerId` or `createdAt` on `/users/bob`.
12. **Blanket list scraping** attempting `list` on `/users` or querying `/users/alice/activity` as `bob`.

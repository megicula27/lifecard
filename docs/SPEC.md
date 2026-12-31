# LifeCard: Specification (v1)

Emergency medical ID web app. A user stores critical medical info once and gets a QR code that first responders can scan without login. All data is encrypted in the browser; the server only stores ciphertext.

## 1. Scope

**In v1**

- Passkey sign-up and sign-in
- Profile wizard: basics, allergies and conditions, medications, emergency contacts, responder language
- Client-side encryption, QR code, responder view (EN/DE)
- Revoke and regenerate code, scan log
- Recovery key, optional PIN for extended notes
- Offline-capable PWA
- Multiple profiles (data model from day one, UI in the last phase)

**Later:** Wallet pass, "notify my contacts" mode, dark mode, native apps (projects 2 and 3).

## 2. Architecture

- **Frontend and API:** Next.js (App Router), TypeScript, Tailwind v4
- **Database:** Postgres (Drizzle ORM), EU region
- **Auth:** WebAuthn passkeys (SimpleWebAuthn)
- **Crypto:** Web Crypto API only, no custom primitives
- **i18n:** next-intl (EN, DE)
- **Tests:** Vitest (unit, integration), Playwright (E2E), axe (accessibility)

The server never sees plaintext, keys, PIN or recovery key.

## 3. Encryption design

### Keys

| Key                              | Created                   | Stored                                                                                    | Purpose                             |
| -------------------------------- | ------------------------- | ----------------------------------------------------------------------------------------- | ----------------------------------- |
| `K_card` (AES-256)               | per card, in the browser  | in the QR URL fragment; wrapped by `K_master` on the server                               | encrypts the emergency summary      |
| `K_full`                         | derived when needed       | nowhere                                                                                   | encrypts extended notes (PIN level) |
| `K_master` (AES-256)             | at signup, in the browser | non-extractable key in IndexedDB on the device; wrapped by the recovery key on the server | wraps all `K_card` keys             |
| Recovery key (120 bit, 24 chars) | at signup                 | shown once, user keeps it                                                                 | restores `K_master` on a new device |

### Algorithms

- AES-256-GCM, random 96-bit IV per encryption
- AAD = `cardId || formatVersion`, so ciphertext cannot be swapped between cards
- `K_full = HKDF-SHA256(K_card || PBKDF2-SHA256(PIN, salt, 600k iterations), info="lifecard/full/v1")`
- Recovery wrapping key = `HKDF-SHA256(recoveryKeyBytes, salt, info="lifecard/recovery/v1")`
- Recovery key encoded as Crockford base32 in groups of 4 characters

### QR payload

`https://<domain>/e/<cardId>#<base64url(K_card)>`

The fragment (`#...`) is never sent to the server, so the server cannot decrypt.

### Flows

1. **Create:** the browser generates `K_card`, encrypts the profile JSON, uploads `ciphertext + IV + wrapped K_card`, and builds the QR URL.
2. **Scan:** the responder page fetches the ciphertext by `cardId`, reads `K_card` from the fragment, decrypts in the browser. The server logs a scan event.
3. **Edit:** unwrap `K_card` with `K_master`, decrypt, change, re-encrypt, upload.
4. **Revoke:** new `cardId` and new `K_card`, re-encrypt, delete the old ciphertext. The old URL answers "no longer active".
5. **New device:** sign in with passkey, enter the recovery key, unwrap `K_master`, store it as a non-extractable key.
6. **PIN level:** extended notes are encrypted with `K_full`. The responder needs the QR key **and** the PIN.

### What the server stores

Ciphertext, IVs, salts, wrapped keys, passkey public keys, timestamps, coarse scan metadata.
It never stores: plaintext, `K_card`, `K_master`, PIN, recovery key, IP addresses.

## 4. Data model

**Encrypted JSON (inside the blob)**
`{ v, name, dob, bloodType, allergies[{name,severity}], conditions[{name,severity}], medications[{name,dose,frequency}], contacts[{name,relation,phone}], language, extendedNotes? }`

**Tables**

| Table          | Columns                                                                                                                                           |
| -------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| `users`        | id, created_at                                                                                                                                    |
| `passkeys`     | id, user_id, credential_id, public_key, counter, transports                                                                                       |
| `key_material` | user_id, recovery_wrapped_master, recovery_salt, iv, version                                                                                      |
| `profiles`     | id, user_id, label_ct, wrapped_card_key, created_at                                                                                               |
| `cards`        | id (128-bit random, public), profile_id, summary_ct, summary_iv, full_ct, full_iv, full_salt, status (`active`/`revoked`), created_at, revoked_at |
| `scan_events`  | id, card_id, occurred_at, city, country, device_class                                                                                             |

## 5. Routes and API

**Pages:** `/` landing, `/signin`, `/setup`, `/card`, `/scans`, `/settings`, `/e/[cardId]` responder.

**API**

- `POST /api/auth/register|login` (options and verify, WebAuthn)
- `POST|PUT|DELETE /api/profiles`
- `POST /api/profiles/:id/rotate-card`
- `GET /api/e/:cardId`: returns ciphertext, or the same 404 for unknown and revoked, logs a scan, rate-limited
- `GET /api/scans`
- `DELETE /api/account`

**Responder page hardening:** strict CSP, `Referrer-Policy: no-referrer`, no third-party scripts or analytics, render text only (no HTML injection).

## 6. Threat model (STRIDE-style summary)

| Threat                                               | Mitigation                                                                  | Residual risk                                                |
| ---------------------------------------------------- | --------------------------------------------------------------------------- | ------------------------------------------------------------ |
| Database breach                                      | Only ciphertext stored                                                      | Metadata (card exists, scan times)                           |
| Malicious or compromised server ships bad JavaScript | Strict CSP, minimal JS on responder page, open source                       | Cannot be fully removed in any web E2EE app; documented      |
| QR photographed or phone found                       | Revoke and regenerate, scan log, PIN level for extended notes               | Summary is readable by anyone with the QR (by design)        |
| PIN brute force by someone holding the QR            | PBKDF2 600k, PIN length configurable (default 4), rate-limit blob fetch     | A 4-digit PIN is weak against a determined attacker          |
| Enumeration of card IDs                              | 128-bit random IDs, rate limits, identical response for unknown and revoked | None practical                                               |
| XSS                                                  | CSP, no `dangerouslySetInnerHTML`, text-only rendering                      | Dependency supply chain, mitigated by scanning               |
| Fragment leaks                                       | Fragment never sent, no-referrer, no analytics                              | Browser extensions                                           |
| Account takeover                                     | Phishing-resistant passkeys                                                 | Takeover still cannot decrypt without device or recovery key |
| Ciphertext tampering or swap                         | GCM authentication plus AAD                                                 | None                                                         |
| Lost device and lost recovery key                    | Clear warning at signup                                                     | Data unrecoverable (by design)                               |

## 7. GDPR notes (not legal advice)

- Health data is a special category (Art. 9). Basis: explicit consent at signup.
- Document the data flow and what the server can and cannot see.
- Scan metadata is personal data: keep city and country only, retain 12 months, user can delete.
- Full account deletion, plus export of the encrypted backup.
- Host in the EU, no third-party analytics, privacy policy page.

## 8. Quality bar (every pull request)

- CI green (lint, build, typecheck, tests)
- Crypto tests: round-trip, wrong key fails, tampering detected, unique IVs
- E2E: create card, open URL in a fresh browser context and see the data, revoke and see the inactive page
- Accessibility check on every screen, especially the responder view (WCAG AA)
- Squash merge, small branches, clear commit messages

## 9. Build plan

Done: repo, CI and branch protection, Stitch designs, design tokens.

| #   | Milestone (branch)                                                                                      | Done when                          | Week |
| --- | ------------------------------------------------------------------------------------------------------- | ---------------------------------- | ---- |
| M1  | UI components (`feat/ui-components`): Button, Card, Chip, Input, Toggle, layout and nav from the design | Components render on a demo page   | 1    |
| M2  | Crypto library (`feat/crypto-lib`): encrypt/decrypt, HKDF, PIN derivation, recovery key                 | Unit tests pass                    | 1-2  |
| M3  | Profile wizard (`feat/profile-wizard`) with zod validation, review screen                               | All 4 steps work with local state  | 2    |
| M4  | Database and API (`feat/api-storage`): Postgres, Drizzle, docker compose, store and fetch ciphertext    | Integration tests pass             | 3    |
| M5  | Passkey auth (`feat/passkey-auth`), recovery key screen                                                 | Sign up and sign in on two devices | 3-4  |
| M6  | QR and responder view (`feat/responder-view`), revoke and regenerate                                    | E2E: create, scan, revoke          | 4-5  |
| M7  | Scan log and rate limiting (`feat/scan-log`)                                                            | Scans appear, limits enforced      | 5    |
| M8  | PIN level, EN/DE, multiple profiles (`feat/pin-i18n-profiles`)                                          | Both languages, PIN unlock         | 6    |
| M9  | Offline PWA, accessibility pass, E2E suite, README with threat model, deploy                            | Live URL, README screenshots       | 7-8  |

## 10. Decisions

1. **Hosting:** Vercel for the app, Neon Postgres (Frankfurt region) for the database.
2. **PIN length:** 4 digits by default (easy to remember and type). Length is a single constant, so 6 digits can be enabled later.
3. **ORM:** Drizzle.
4. **Scan notifications:** open. Email first, web push later?

# Specification — Final Fantasy XII: Revenant Wings (`FFXII-RW-Guide`)

## 1. Visual Design Direction
- **Theme Identity:** *Galbana Sky-Chart & Golden Auracite Brass* — inspired by Lemurés skyship navigation charts, floating sky-islands, and Ivalice engraved auracite brass.
- **Palettes (WCAG AA >= 5.0:1 across both themes):**
  - **Dark (`Sky-Night Lemurés`):** Cerulean-obsidian night canvas (`#09111d`), elevated deck cards (`#111c2d`), warm antique airship gold (`#e6b34d`), luminous cyan Auracite (`#38bdf8`), sky-island emerald (`#34d399`), and crimson missable beacons (`#f87171`).
  - **Light (`Sunlit Lemurés Parchment`):** Warm sky-island parchment (`#f7f4ec`), crisp sunlit ink (`#111c2d`), deep antique brass (`#9a6700`), sapphire Auracite (`#0369a1`), and emerald sage (`#047857`).
- **Typography:** Self-hosted `@fontsource/cinzel` (display), `@fontsource/inter` (body), `@fontsource/jetbrains-mono` (mission codes, Affinity, ATK/M.ATK telemetry). Zero Google Fonts CDN calls.

## 2. Edition & Playstyle Lenses
- **Edition Lens:** `na-eu` (NA Nov 2007 / EU Feb 2008 — Rebalanced Difficulty + 10-Floor Midlight's Deep & Yiazmat) vs `jp-2007` (JP Apr 2007 Original — Original Balance, No Midlight's Deep).
- **Playstyle Mode:** `completionist` (100% 81/81 Missions, 51 Espers, 15 Recipe Books, 14 Mementos & Midlight's Deep) vs `story` (Story Path + Mandatory Ch. 6-5 Missable Guard).

## 3. Navigation & Bespoke Inline SVGs
- **9 Views:** `Galbana Bridge` (Hub), `Ch. 1–10 Walkthrough`, `81 Missions & Midlight's Deep`, `Ring of Pacts (51)`, `9 Sky Pirate Leaders`, `Cu Sith Synthesis`, `Bestiary & Tomaj`, `100% & RA Set`, `Airship Log`.
- **3 Verified Custom Inline SVGs:**
  1. `LemuresCampaignRoadmapSchematic` — Interactive Prologue–Ch. 10 & Midlight's Deep sky-chart highlighting the Ch. 6-5 hard cutoff for Missions 53, 55, and 59.
  2. `CombatTriangleAndAffinitySchematic` — Verified `Melee > Ranged > Flying > Melee` triangle + Fire↔Water / Lightning↔Earth pairings + Gate (+10 Affinity) & Rank III summon rules.
  3. `CuSithQualityFormulaSchematic` — Exact 3–9 Quality Point table (`+0..+20 ATK/M.ATK`, `×1.0..×6.0` stat multiplier) + Anastasia Midlight's Deep `+10` infinite scaling loop.

## 4. Security, Performance & Cloud Sync
- Strict CSP (`style-src 'self'`, `font-src 'self'`, `img-src 'self' data:`, pinned `VITE_FIREBASE_AUTH_DOMAIN`, fail-fast validation, zero `'unsafe-inline'`).
- 5 lazy chunks strictly excluded from initial cold paint (`espers-data`, `synthesis-data`, `achievements-data`, `encyclopedia-reference`, `firebase`).
- Hardened `firestore.rules` scoped strictly to `/users/{userId}/guides/ff12-rw`, `notes.toUtf8().size() <= 16384`, race-safe `useGuideProgress` (`syncBlockedRef` initial fetch guard + `authSeqRef` on conflict resolution), strict schema-validated JSON backup import/export, and password-manager-safe `AuthSyncModal`.

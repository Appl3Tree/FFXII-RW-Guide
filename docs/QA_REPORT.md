# QA & Verification Report — Final Fantasy XII: Revenant Wings (`FFXII-RW-Guide`)

## 1. Automated Checks (All Green After Final Edit)
- `npm run typecheck` (`tsc -b`): **PASS** (0 diagnostics)
- `npm run lint` (`eslint .`): **PASS** (0 errors, 0 warnings)
- `npm test` (`vitest run`): **PASS** (4 test files, 11 tests passed — `storage`, `syncEngine`, `spoilerText`, `progressAndGate`)
- `npm run build` (`tsc -b && vite build && node scripts/postbuild.mjs`): **PASS**
  - Core bundle `dist/assets/index-*.js`: **52.06 kB gzip**
  - Strict CSP verified in `dist/index.html` and `dist/404.html` (`default-src 'self'`, `style-src 'self'`, `font-src 'self'`, `img-src 'self' data:`, `object-src 'none'`, `base-uri 'self'`, `form-action 'self'`, zero `'unsafe-inline'`, zero wildcard `*.firebaseapp.com`)
  - All 5 lazy chunks isolated from `dist/index.html`: `espers-data` (5.66 kB gz), `synthesis-data` (3.96 kB gz), `achievements-data`, `encyclopedia-reference` (7.74 kB gz), `firebase` (239.45 kB gz)
- `npm run audit:data -- --dist`: **PASS** (112 canonical UI-verified trackables, 14 stops, 36 Noticeboard missions, 10 Midlight's Deep floors, 9 Leaders, 51 Espers [19 R3], 15 Recipe Books, 14 Mementos, 34 Bestiary entries, 0 inline styles, 0 dropped Tailwind tints)
- `npm run audit:missables`: **PASS** (monotonic stops & Ch. 6-5 hard cutoff for `m53`/`m55`/`m59`)
- `npm run audit:search`: **PASS** (218 deduplicated search docs, 14/14 veteran queries verified, 0 spoiler leaks across all 5 secret terms)
- `npm audit --omit=dev`: **PASS** (0 production vulnerabilities)

## 2. Real Headless Chromium QA (`vite preview`)
Verified via Google Chrome at Desktop (`1440x900` Dark & Light), Tablet (`768x1024`), and Mobile (`390x844`):
- **Cold-load isolation:** `initialLazyLoads: []` (0 B lazy chunks on initial render); self-hosted `Cinzel`, `Inter`, and `JetBrains Mono` confirmed loaded.
- **Spoiler safety:** `hubHasYiazmatLeak: false`, `synthSpoilerCheck: { rawToken: false, yiazmatLeak: false }`, `velisLeakInEspers: false`, `spoilerLeakedInSearch: false`.
- **Persistence & Gate Wiring:** Checking canonical `#m53` persisted across `page.reload()` and updated Hub Missable Cutoffs (`1/4`) & Ending Gates (`1/4`).
- **Visual & Responsive Verification:** All 3 custom inline SVGs (`LemuresCampaignRoadmapSchematic`, `CombatTriangleAndAffinitySchematic`, `CuSithQualityFormulaSchematic`) visually inspected with zero clipping or text overlap. Horizontal overflow `false` on Desktop, Tablet, and Mobile.
- **Runtime Errors:** `consoleErrors: []`, `failedRequests: []`.

---

## 3. T2-07 GameFAQs Loop Verification & 4-Viewport Chromium QA (All Green After Final Edit)

### Automated Gates
- `npm run typecheck` (`tsc -b`): **PASS** (`0` errors)
- `npm run lint` (`eslint .`): **PASS** (`0` errors, `0` warnings)
- `npm test` (`vitest run`): **PASS** (`6` files, `21/21` tests passed — added `tests/bestiary.test.ts` `4/4` and `tests/missions.test.ts` `6/6`)
- `npm run audit:data` & `node scripts/audit-data.mjs --dist`: **PASS** (`112` canonical UI-verified trackables, `14` stops, `46` Story Missions, `36` Noticeboard Missions, `10` Midlight's Deep floors, `9` Leaders, `51` Espers, `15` Recipe Books, `14` Mementos, `122` Bestiary entries, `0` `Adamant Ore` leftovers, `0` inline styles, `0` dropped Tailwind tints, all 5 lazy chunks isolated from `dist/index.html`)
- `npm run audit:missables`: **PASS** (`m53`/`m55`/`m59` Ch. 6-5 cutoff verified)
- `npm run audit:search`: **PASS** (`352` deduplicated search docs, `14/14` veteran queries green, `0` spoiler leaks across all `6` secret terms including `Feolthanos (True Form)`)
- `npm run build`: **PASS** (`2.28s`, `dist/404.html` + strict CSP verified; `encyclopedia-reference` lazy chunk `20.69 kB` gzip)
- `node ff-guides-orchestration/scripts/audit-player-voice.mjs FFXII-RW-Guide --check`: **0 copy candidates**

### Real Headless Chromium 4-Viewport QA (`vite preview`)
- **Viewports Verified (Zero Horizontal Overflow):** `1440×900` (`1425/1440`), `1024×768` (`1009/1024`), `768×1024` (`753/768`), `390×844` (`390/390`, dark & light mode).
- **Cold-Load Isolation & Runtime Errors:** `initialEncycLoaded: false`, `consoleErrors: []`, `pageErrors: []`, `failedRequests: []`.
- **Bestiary (`CodexView`):** Verified `40`-card pagination (`Showing 40 of 122 matching entries`), category filters (`Wild Monster`: `21`, `Enemy Yarhi`: `32`, `Sky Pirate & Aegyl Leader`: `24`), `Show all 122` expansion, smart-apostrophe search (`Ba’Gamnan`), `0` spoiler leaks (`Yiazmat`, `Mydia`), and `JP 2007` edition mode hiding the `Midlight Superboss` pill cleanly.
- **81 Missions (`MissionsView`):** Verified Noticeboard `"Mission 53"` structured `Chests & Nodes:` + `Goblin Pouch:` rows (zero duplicate parenthetical text), empty states on both sub-tabs, Story Missions (`46` battles, `14` chest maps, `"M30 Blood Sword"` with `Blood Sword`/`Silver Liquid`/`Adamantite`, `"M31 Connoisseur’s Guide"`, `"Final Battle"`), and `#chk-m53` persistence across full `Page.reload()`.
- **Walkthrough & Command Palette:** Verified lazy inline enemy expansion (`Red Flan` on Stop 0) and Command Palette `"Blood Sword"` → `Mission 30` with `0` `Yiazmat` spoiler leaks under `Spoiler-Safe: ON`. Visual screenshots verified across Desktop Dark, Desktop Light, and Mobile `390×844`.

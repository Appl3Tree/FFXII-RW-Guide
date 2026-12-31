import type { ChapterId, EditionMode, NavTabId } from '../types/guide';

export const GUIDE_SLUG = 'ff12-rw';
export const GUIDE_TITLE = 'Final Fantasy XII: Revenant Wings';
export const GUIDE_SUBTITLE = 'Galbana 100% Sky-Chart — 81 Missions, 51 Espers & Midlight’s Deep';

export const STORAGE_KEY = 'ff12rwGuide.state.v2';
export const THEME_STORAGE_KEY = 'ff12rwGuide.theme';
export const COMPANION_STORAGE_KEY = 'ff-guides:companion:ff12-rw';

export const CHAPTER_META: {
  id: ChapterId;
  order: number;
  label: string;
  shortLabel: string;
  location: string;
  storyMissions: string;
  highlight?: string;
  editionOnly?: 'na-eu';
}[] = [
  { id: 'prologue', order: 0, label: 'Prologue: In Search of the Eternal', shortLabel: 'Prologue', location: 'Glabados Ruins', storyMissions: 'M01–02' },
  { id: 'ch1', order: 1, label: 'Ch. 1: The Derelict', shortLabel: 'Ch. 1', location: 'Rabanastre & Galbana', storyMissions: 'M03–06' },
  { id: 'ch2', order: 2, label: 'Ch. 2: Distant Skies', shortLabel: 'Ch. 2', location: 'Zephyr (Ring of Pacts)', storyMissions: 'M07–10' },
  { id: 'ch3', order: 3, label: 'Ch. 3: What Goes Up…', shortLabel: 'Ch. 3', location: 'Auralith & Noticeboard', storyMissions: 'M11–15 (+M46–49)' },
  { id: 'ch4', order: 4, label: 'Ch. 4: A Grand Hunt', shortLabel: 'Ch. 4', location: 'Yapih & Sky Saloon', storyMissions: 'M16–20 (+M50–53)', highlight: 'M53 MISSABLE!' },
  { id: 'ch5', order: 5, label: 'Ch. 5: Stranded', shortLabel: 'Ch. 5', location: 'Tswarra (No Airship)', storyMissions: 'M21–24' },
  { id: 'ch6', order: 6, label: 'Ch. 6: Shadows of the Past', shortLabel: 'Ch. 6', location: 'Muruc Cahuac & Cutoff', storyMissions: 'M25–29 (+M54–59)', highlight: 'HARD CUTOFF: M53/55/59!' },
  { id: 'ch7', order: 7, label: 'Ch. 7: World of Illusion', shortLabel: 'Ch. 7', location: 'Lesrekta (Anastasia)', storyMissions: 'M30–33', highlight: 'ANASTASIA SWORD' },
  { id: 'ch8', order: 8, label: 'Ch. 8: Wings of Truth', shortLabel: 'Ch. 8', location: 'Feol Warren & Hunts', storyMissions: 'M34–39 (+M60–68)' },
  { id: 'ch9', order: 9, label: 'Ch. 9: Keep of Forgotten Time', shortLabel: 'Ch. 9', location: 'Ivalice & Endgame Hunts', storyMissions: 'M40–43 (+M69–77)' },
  { id: 'ch10', order: 10, label: 'Ch. 10: Revenant Wings', shortLabel: 'Ch. 10', location: 'Womb & Lv.99 Finale', storyMissions: 'M44–45 + Final (+M78–81)', highlight: '81/81 SECRET ENDING' },
  { id: 'midlight', order: 11, label: 'Midlight’s Deep (10 Floors)', shortLabel: 'Midlight’s Deep', location: 'Well of Whispered Oaths', storyMissions: 'F1–F10 (NA/EU)', highlight: '[[SPOILER:F10 SUPERBOSS|YIAZMAT]] & +10 ANASTASIA', editionOnly: 'na-eu' },
];

export const EDITION_META: Record<
  EditionMode,
  {
    label: string;
    shortLabel: string;
    platforms: string;
    extraContent: string;
    balanceSummary: string;
    secretEndingRule: string;
  }
> = {
  'na-eu': {
    label: 'NA / EU Definitive (Nov 2007 / Feb 2008)',
    shortLabel: 'NA / EU',
    platforms: 'Nintendo DS (North America & Europe/PAL)',
    extraContent: '10-Floor Midlight’s Deep Bonus Dungeon + [[SPOILER:Floor 10 Superboss|Yiazmat]] + Repeatable Anastasia Upgrades',
    balanceSummary: 'Rebalanced harder for Western RTS players: added enemy placements & enemy Gambits',
    secretEndingRule: '81/81 Missions triggers Lv. 99 Final Boss + post-credits scene (Midlight’s Deep optional)',
  },
  'jp-2007': {
    label: 'JP Original (Apr 26, 2007)',
    shortLabel: 'JP 2007',
    platforms: 'Nintendo DS (Japan Original Release)',
    extraContent: 'No Midlight’s Deep bonus dungeon; complete 81-mission counter + 51 Espers + 15 Recipe Books',
    balanceSummary: 'Original gentler RTS difficulty curve without Western enemy Gambit additions',
    secretEndingRule: '81/81 Missions triggers Lv. 99 Final Boss + post-credits scene',
  },
};

export const NAV_TABS: {
  id: NavTabId;
  label: string;
  shortLabel: string;
  description: string;
}[] = [
  { id: 'hub', label: 'Galbana Bridge', shortLabel: 'Bridge', description: '100% progress, Ch. 6-5 Cutoff Gates & Lemurés Sky-Chart' },
  { id: 'walkthrough', label: 'Ch. 1–10 Walkthrough', shortLabel: 'Walkthrough', description: 'Prologue–Ch. 10 & Midlight’s Deep with inline Boss/Shop dossiers' },
  { id: 'missions', label: '81 Missions & Deep', shortLabel: 'Missions', description: 'All 36 Noticeboard Side Missions (M46–81), Midlight’s Deep & 32 Melees' },
  { id: 'espers', label: 'Ring of Pacts (51)', shortLabel: '51 Espers', description: 'Combat Triangle, all 19 Rank III Espers & 32 Rank I/II roster' },
  { id: 'leaders', label: '9 Sky Pirate Leaders', shortLabel: '9 Leaders', description: 'Abilities, Quickenings, Gambits & BiS gear for all 9 permanent leaders' },
  { id: 'synthesis', label: 'Cu Sith Synthesis', shortLabel: 'Synthesis', description: '15 Recipe Books, 3–9 Quality Formula, Top Forges & Anastasia scaling' },
  { id: 'codex', label: 'Bestiary & Tomaj', shortLabel: 'Codex', description: 'Story/Superboss weak points, tactics & Tomaj Sky Saloon inventory' },
  { id: 'achievements', label: '100% & RA Set', shortLabel: 'Mementos', description: '14 Filo Sky Saloon Mementos & DS RetroAchievements #16572 (74 / 724 pts)' },
  { id: 'notes', label: 'Airship Log', shortLabel: 'Log', description: 'Personal notes, JSON backup & Firebase Cloud Sync' },
];

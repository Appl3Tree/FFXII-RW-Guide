export type ThemeMode = 'dark' | 'light';
export type EditionMode = 'na-eu' | 'jp-2007';
export type GuideMode = 'completionist' | 'story';

export type ChapterId =
  | 'prologue'
  | 'ch1'
  | 'ch2'
  | 'ch3'
  | 'ch4'
  | 'ch5'
  | 'ch6'
  | 'ch7'
  | 'ch8'
  | 'ch9'
  | 'ch10'
  | 'midlight';

export type NavTabId =
  | 'hub'
  | 'walkthrough'
  | 'missions'
  | 'espers'
  | 'leaders'
  | 'synthesis'
  | 'codex'
  | 'achievements'
  | 'notes';

export type UnitType = 'Melee' | 'Ranged' | 'Flying' | 'Healing';
export type EsperElement = 'Non-Elemental' | 'Fire' | 'Water' | 'Lightning' | 'Earth' | 'Healing';

export interface GuidePreferences {
  theme: ThemeMode;
  editionMode: EditionMode;
  guideMode: GuideMode;
  spoilerSafe: boolean;
}

export interface GuideStateV2 {
  schemaVersion: 2;
  checked: Record<string, boolean>;
  preferences: GuidePreferences;
  notes: string;
  lastVisitedStopId?: string;
  updatedAt: number;
}

export interface CompanionState {
  activeTab: NavTabId;
  activeChapterFilter: ChapterId | 'all';
  showOnlyMissables: boolean;
}

export interface SyncConflict {
  localState: GuideStateV2;
  cloudState: GuideStateV2;
  onlyLocalIds: string[];
  onlyCloudIds: string[];
}

export type SyncStatus = 'idle' | 'syncing' | 'synced' | 'conflict' | 'error' | 'local-only';

export interface StopPickup {
  id: string;
  name: string;
  location: string;
  missable?: boolean;
  category: 'mission' | 'recipe-book' | 'esper' | 'weapon' | 'midlight' | 'free-battle';
  editionOnly?: 'na-eu';
}

export interface InlineShopEntry {
  shopName: string;
  note: string;
  items: { name: string; price: string; effect: string }[];
}

export interface BossGuide {
  name: string;
  spoilerAlias?: string;
  unitType: string;
  keyAttacks: string;
  recommendedParty: string;
  strategy: string[];
  rewards: string;
}

export interface WalkthroughStop {
  id: string;
  order: number;
  chapterId: ChapterId;
  chapterLabel: string;
  title: string;
  spoilerTitle?: string;
  area: string;
  missionRange: string;
  cutoffWarning?: string;
  editionDelta?: { naEu: string; jp2007: string };
  summary: string;
  steps: string[];
  pickups: StopPickup[];
  inlineEnemies: string[];
  inlineShop?: InlineShopEntry;
  boss?: BossGuide;
  storyModeEssential: boolean;
  editionOnly?: 'na-eu';
}

export interface SideMissionEntry {
  id: string;
  number: number;
  name: string;
  chapterId: ChapterId;
  unlockChapter: string;
  location: string;
  prerequisite: string;
  rewards: string;
  fieldLoot?: string;
  goblinPouch?: string;
  missable?: boolean;
  cutoffNote?: string;
  tip: string;
}

export interface StoryMissionRef {
  id: string;
  number: number | 'Final';
  code: string;
  chapterId: ChapterId;
  chapterLabel: string;
  name: string;
  location: string;
  fieldChests: string;
  materialNodes?: string;
  clearRewards: string;
  goblinPouch?: string;
  keyEnemies: string;
  hasMissableChests: boolean;
}

export interface MidlightFloorEntry {
  id: string;
  floor: number;
  objective: string;
  enemySummary: string;
  gates: string;
  strategy: string;
  rewards: string;
}

export interface EsperEntry {
  id: string;
  name: string;
  rank: 1 | 2 | 3;
  element: EsperElement;
  unitType: UnitType;
  auraciteCost: 1 | 2 | 3;
  affinity: number;
  abilities: string;
  unlockNote: string;
  tacticalNote: string;
}

export interface LeaderEntry {
  id: string;
  name: string;
  unitType: UnitType;
  weaponType: string;
  joinChapter: string;
  quickening: string;
  quickeningUnlock: string;
  quickeningEffect: string;
  learnedAbilities: string;
  recommendedGambit: string;
  bestWeapon: string;
  bestArmor: string;
  bestAccessory: string;
}

export interface RecipeBookEntry {
  id: string;
  name: string;
  recipeCount: number;
  acquisition: string;
  notableForges: string;
}

export interface TopForgeRecipe {
  id: string;
  leader: string;
  weapon: string;
  book: string;
  highIngredients: string;
  statsNote: string;
}

export interface MaterialFarmRoute {
  id: string;
  materials: string;
  bestSource: string;
  tip: string;
  editionOnly?: 'na-eu';
}

export type BestiaryCategory =
  | 'Story Boss'
  | 'Optional Esper Boss'
  | 'Midlight Superboss'
  | 'Key Foe'
  | 'Wild Monster'
  | 'Enemy Yarhi'
  | 'Sky Pirate & Aegyl Leader';

export interface BestiaryEntry {
  id: string;
  name: string;
  spoilerAlias?: string;
  category: BestiaryCategory;
  chapters: string;
  unitAndElement: string;
  weakness: string;
  keyAttacks: string;
  tactics: string;
  editionOnly?: 'na-eu';
}

export interface TomajShopSection {
  id: string;
  title: string;
  note: string;
  items: { name: string; price: string; detail: string }[];
}

export interface MementoEntry {
  id: string;
  category: 'Flowers' | 'Fountains' | 'Statues' | 'Crests';
  title: string;
  mementoName: string;
  requirement: string;
  missable?: boolean;
  tip: string;
}

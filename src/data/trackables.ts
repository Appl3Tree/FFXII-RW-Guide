import type { ChapterId } from '../types/guide';
import { WALKTHROUGH_STOPS } from './walkthroughData';
import { FREE_BATTLE_SUMMARY, MIDLIGHT_FLOORS, SIDE_MISSIONS } from './missionsData';

export type TrackableCategory =
  | 'walkthrough'
  | 'side-mission'
  | 'midlight'
  | 'esper'
  | 'recipe-book'
  | 'memento';

export interface TrackableItem {
  id: string;
  label: string;
  category: TrackableCategory;
  chapterId?: ChapterId;
  missable?: boolean;
  editionOnly?: 'na-eu';
}

// Inline lightweight registries mirror the 4 lazy chunks without static imports
// so espers-data, synthesis-data, achievements-data, and encyclopedia-reference stay split.

const RANK3_ESPER_TRACKABLES: TrackableItem[] = [
  { id: 'esp-odin', label: 'Esper (Rank III): Odin — Non-Elemental / Melee (20 Affinity)', category: 'esper', chapterId: 'ch5' },
  { id: 'esp-gilgamesh', label: 'Esper (Rank III): Gilgamesh — Non-Elemental / Melee (22 Affinity)', category: 'esper', chapterId: 'ch10' },
  { id: 'esp-zalera', label: 'Esper (Rank III): Zalera — Non-Elemental / Ranged (25 Affinity)', category: 'esper', chapterId: 'ch9' },
  { id: 'esp-zodiark', label: 'Esper (Rank III): Zodiark — Non-Elemental / Ranged (30 Affinity)', category: 'esper', chapterId: 'ch10' },
  { id: 'esp-bahamut', label: 'Esper (Rank III): Bahamut — Non-Elemental / Flying (25 Affinity)', category: 'esper', chapterId: 'ch10' },
  { id: 'esp-ifrit', label: 'Esper (Rank III): Ifrit — Fire / Melee (20 Affinity)', category: 'esper', chapterId: 'ch3' },
  { id: 'esp-belias', label: 'Esper (Rank III): Belias — Fire / Ranged (20 Affinity)', category: 'esper', chapterId: 'ch4' },
  { id: 'esp-chaos', label: 'Esper (Rank III): Chaos — Fire / Flying (20 Affinity)', category: 'esper', chapterId: 'ch8' },
  { id: 'esp-leviathan', label: 'Esper (Rank III): Leviathan — Water / Melee (20 Affinity)', category: 'esper', chapterId: 'ch6' },
  { id: 'esp-shiva', label: 'Esper (Rank III): Shiva — Water / Ranged (20 Affinity)', category: 'esper', chapterId: 'ch3' },
  { id: 'esp-famfrit', label: 'Esper (Rank III): Famfrit — Water / Ranged (22 Affinity)', category: 'esper', chapterId: 'ch9' },
  { id: 'esp-mateus', label: 'Esper (Rank III): Mateus — Water / Flying (20 Affinity)', category: 'esper', chapterId: 'ch6' },
  { id: 'esp-shemhazai', label: 'Esper (Rank III): Shemhazai — Lightning / Melee (20 Affinity)', category: 'esper', chapterId: 'ch8' },
  { id: 'esp-tiamat', label: 'Esper (Rank III): Tiamat — Lightning / Ranged (20 Affinity)', category: 'esper', chapterId: 'ch6' },
  { id: 'esp-ramuh', label: 'Esper (Rank III): Ramuh — Lightning / Flying (20 Affinity)', category: 'esper', chapterId: 'ch6' },
  { id: 'esp-titan', label: 'Esper (Rank III): Titan — Earth / Melee (20 Affinity)', category: 'esper', chapterId: 'ch6' },
  { id: 'esp-hashmal', label: 'Esper (Rank III): Hashmal — Earth / Ranged (20 Affinity)', category: 'esper', chapterId: 'ch6' },
  { id: 'esp-exodus', label: 'Esper (Rank III): Exodus — Earth / Flying (20 Affinity)', category: 'esper', chapterId: 'ch8' },
  { id: 'esp-ultima', label: 'Esper (Rank III): Ultima — Healing / Ranged (20 Affinity)', category: 'esper', chapterId: 'ch6' },
];

const RECIPE_BOOK_TRACKABLES: TrackableItem[] = [
  { id: 'rb-01', label: 'Recipe Book #01: Starter Manual (M07)', category: 'recipe-book', chapterId: 'ch2' },
  { id: 'rb-02', label: "Recipe Book #02: Artificer's Handbook (M11)", category: 'recipe-book', chapterId: 'ch3' },
  { id: 'rb-03', label: 'Recipe Book #03: Primary Principles (M15)', category: 'recipe-book', chapterId: 'ch3' },
  { id: 'rb-04', label: 'Recipe Book #04: Secondary Principles (M16)', category: 'recipe-book', chapterId: 'ch4' },
  { id: 'rb-05', label: 'Recipe Book #05: Arms Encyclopedia (M20)', category: 'recipe-book', chapterId: 'ch4' },
  { id: 'rb-06', label: 'Recipe Book #06: Armament Almanac (M25)', category: 'recipe-book', chapterId: 'ch6' },
  { id: 'rb-07', label: "Recipe Book #07: Connoisseur's Guide (M31)", category: 'recipe-book', chapterId: 'ch7' },
  { id: 'rb-08', label: "Recipe Book #08: Dragon's Devices (M34)", category: 'recipe-book', chapterId: 'ch8' },
  { id: 'rb-09', label: "Recipe Book #09: Tiger's Tactics (M34)", category: 'recipe-book', chapterId: 'ch8' },
  { id: 'rb-10', label: 'Recipe Book #10: Forged by Fire (M75)', category: 'recipe-book', chapterId: 'ch9' },
  { id: 'rb-11', label: 'Recipe Book #11: Tempered in Ice (M76)', category: 'recipe-book', chapterId: 'ch9' },
  { id: 'rb-12', label: 'Recipe Book #12: Hammer of Lightning (M73)', category: 'recipe-book', chapterId: 'ch9' },
  { id: 'rb-13', label: 'Recipe Book #13: Anvil of Earth (M71)', category: 'recipe-book', chapterId: 'ch9' },
  { id: 'rb-14', label: 'Recipe Book #14: Forbidden Grimoire (M72)', category: 'recipe-book', chapterId: 'ch9' },
  { id: 'rb-15', label: 'Recipe Book #15: Everburn Essentials (M56)', category: 'recipe-book', chapterId: 'ch6' },
];

const MEMENTO_TRACKABLES: TrackableItem[] = [
  { id: 'mem-01', label: 'Memento (Flowers): Colorful Flowerbed — Skirmisher (5 Melees)', category: 'memento', chapterId: 'ch4' },
  { id: 'mem-02', label: 'Memento (Flowers): Ephemeral Flowerbed — Combatant (20 Melees)', category: 'memento', chapterId: 'ch8' },
  { id: 'mem-03', label: 'Memento (Flowers): Verdant Flowerbed — Warlord (100 Melees)', category: 'memento', chapterId: 'ch10' },
  { id: 'mem-04', label: 'Memento (Fountains): Marble Fountain — Fortune Hunter (100k Gil)', category: 'memento', chapterId: 'ch6' },
  { id: 'mem-05', label: 'Memento (Fountains): Gleaming Fountain — Robber Baron (500k Gil)', category: 'memento', chapterId: 'ch9' },
  { id: 'mem-06', label: 'Memento (Fountains): Ardent Fountain — Merchant Prince (1M Gil)', category: 'memento', chapterId: 'ch10' },
  { id: 'mem-07', label: 'Memento (Statues): Wings of the Warbird — Beastmaster (12 Espers)', category: 'memento', chapterId: 'ch4' },
  { id: 'mem-08', label: 'Memento (Statues): Viera Idol — Grand Illusionist (25 Espers)', category: 'memento', chapterId: 'ch6' },
  { id: 'mem-09', label: 'Memento (Statues): Tomato Trophy — Master Summoner (All 51 Espers)', category: 'memento', chapterId: 'ch10' },
  { id: 'mem-10', label: 'Memento (Crests): Bronze Crest — Clan Leader (Start)', category: 'memento', chapterId: 'ch4' },
  { id: 'mem-11', label: 'Memento (Crests): Silver Crest — Trained Tactician (25% Missions)', category: 'memento', chapterId: 'ch4' },
  { id: 'mem-12', label: 'Memento (Crests): Gold Crest — Expert Strategist (45% Missions)', category: 'memento', chapterId: 'ch6' },
  { id: 'mem-13', label: 'Memento (Crests): Seraphic Crest — Brilliant Visionary (70% Missions)', category: 'memento', chapterId: 'ch9' },
  { id: 'mem-14', label: 'Memento (Crests): Empyreal Crest — Revenant Slayer (100% / 81 Missions)', category: 'memento', chapterId: 'ch10', missable: true },
];

function buildTrackables(): TrackableItem[] {
  const items: TrackableItem[] = [];
  const seen = new Set<string>();

  const pushUnique = (item: TrackableItem) => {
    if (seen.has(item.id)) return;
    seen.add(item.id);
    items.push(item);
  };

  // 14 Walkthrough stops + weapon/free-battle pickups (canonical IDs only)
  for (const stop of WALKTHROUGH_STOPS) {
    const labelTitle =
      stop.spoilerTitle && stop.spoilerTitle !== stop.title
        ? `[[SPOILER:${stop.spoilerTitle}|${stop.title}]]`
        : stop.title;

    pushUnique({
      id: stop.id,
      label: `${stop.chapterLabel}: ${labelTitle}`,
      category: 'walkthrough',
      chapterId: stop.chapterId,
      editionOnly: stop.editionOnly,
    });

    for (const pickup of stop.pickups) {
      if (pickup.category === 'weapon' || pickup.category === 'free-battle') {
        pushUnique({
          id: pickup.id,
          label: pickup.name,
          category: 'walkthrough',
          chapterId: stop.chapterId,
          missable: pickup.missable,
          editionOnly: pickup.editionOnly ?? stop.editionOnly,
        });
      }
    }
  }

  // Ensure all 3 Free Battle milestones are registered even if not duplicated
  for (const melee of FREE_BATTLE_SUMMARY) {
    pushUnique({
      id: melee.id,
      label: `All ${melee.count} ${melee.category} Cleared`,
      category: 'walkthrough',
      chapterId: 'ch10',
    });
  }

  // 36 Noticeboard Side Missions (m46..m81)
  for (const mission of SIDE_MISSIONS) {
    pushUnique({
      id: mission.id,
      label: `M${mission.number}: ${mission.name}`,
      category: 'side-mission',
      chapterId: mission.chapterId,
      missable: mission.missable,
    });
  }

  // 10 Midlight's Deep Floors (md-f01..md-f10, NA/EU exclusive)
  for (const floor of MIDLIGHT_FLOORS) {
    pushUnique({
      id: floor.id,
      label: `Midlight's Deep Floor ${floor.floor}: ${floor.objective}`,
      category: 'midlight',
      chapterId: 'midlight',
      editionOnly: 'na-eu',
    });
  }

  // 19 Rank III Espers, 15 Recipe Books, 14 Mementos
  for (const item of RANK3_ESPER_TRACKABLES) pushUnique(item);
  for (const item of RECIPE_BOOK_TRACKABLES) pushUnique(item);
  for (const item of MEMENTO_TRACKABLES) pushUnique(item);

  return items;
}

export const TRACKABLE_ITEMS: TrackableItem[] = buildTrackables();

export const TRACKABLE_MAP: Map<string, TrackableItem> = new Map(
  TRACKABLE_ITEMS.map((item) => [item.id, item]),
);

export const ALL_TRACKABLE_IDS: string[] = TRACKABLE_ITEMS.map((item) => item.id);

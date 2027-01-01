import { describe, expect, it } from 'vitest';
import { BESTIARY_ENTRIES, TOMAJ_SHOP_SECTIONS } from '../src/data/encyclopediaData';
import { resolveSpoilerString } from '../src/lib/spoilerText';
import type { BestiaryCategory } from '../src/types/guide';

const VALID_CATEGORIES: Record<BestiaryCategory, true> = {
  'Story Boss': true,
  'Optional Esper Boss': true,
  'Midlight Superboss': true,
  'Key Foe': true,
  'Wild Monster': true,
  'Enemy Yarhi': true,
  'Sky Pirate & Aegyl Leader': true,
};

const LEGACY_ENTRIES: readonly [string, string][] = [
  ['be-bagamnan', "Ba'Gamnan"],
  ['be-bangaa-gang', 'Bwagi, Gijuk & Rinok'],
  ['be-judge-of-wings', 'Judge of Wings'],
  ['be-mydia', 'Mydia'],
  ['be-velis', 'Velis'],
  ['be-balthier-fran', 'Balthier & Fran'],
  ['be-rikken-crew', 'Rikken, Elza & Raz'],
  ['be-feolthanos', 'Feolthanos'],
  ['be-feolthanos-exultant', 'Feolthanos Exultant'],
  ['be-ifrit', 'Ifrit'],
  ['be-shiva', 'Shiva'],
  ['be-belias', 'Belias'],
  ['be-odin', 'Odin'],
  ['be-mateus', 'Mateus'],
  ['be-titan', 'Titan'],
  ['be-chaos', 'Chaos'],
  ['be-ramuh', 'Ramuh'],
  ['be-ultima', 'Ultima'],
  ['be-leviathan', 'Leviathan'],
  ['be-hashmal', 'Hashmal'],
  ['be-shemhazai', 'Shemhazai'],
  ['be-exodus', 'Exodus'],
  ['be-zalera', 'Zalera'],
  ['be-famfrit', 'Famfrit'],
  ['be-bahamut', 'Bahamut'],
  ['be-zodiark', 'Zodiark'],
  ['be-gilgamesh', 'Gilgamesh & Enkidu'],
  ['be-yiazmat', 'Yiazmat'],
  ['be-malboro-bomb', 'Great Malboro & Mom Bomb'],
  ['be-trickster', 'Trickster'],
  ['be-infernal-wolf', 'Infernal Wolf'],
  ['be-bomb-king', 'King Bomb'],
  ['be-aspidochelon', 'Aspidochelon'],
  ['be-wing-wraith', 'Wing Wraith'],
];

const NEW_CONTRACT_NAMES: readonly string[] = [
  // Wild Monsters (21)
  'Red Flan',
  'Blue Flan',
  'Yellow Flan',
  'Green Flan',
  'Zombie',
  'Antlion',
  'Minotaur',
  'Malboro',
  'Great Tortoise',
  'Arctic Wolf',
  'Storm Wolf',
  'Rock Wolf',
  'Red Wyrm',
  'Blue Wyrm',
  'Yellow Wyrm',
  'Green Wyrm',
  'Fire Drake',
  'Ice Drake',
  'Thunder Drake',
  'Earth Drake',
  'Vampyr',
  // Rare Game & Misc (9)
  'Red Chocobo',
  'Black Chocobo',
  'Green Chocobo',
  'Mom Bomb',
  'Antlion Queen',
  'Great Malboro',
  'Enkidu',
  'Elder Wyrm',
  'Mimic',
  // Enemy Yarhi (33)
  'Tiamat',
  'Alraune',
  'Chocobo',
  'Tonberry',
  'Sylph',
  'Garchimacera',
  'Diabolos',
  'Djinn',
  'Balasa',
  'Salamander',
  'Lamia',
  'Bomb',
  'Wyvern',
  'Sahagin',
  'Cúchulainn',
  'Shivan',
  'Shivar',
  'Aquarius',
  'Siren',
  'Remora',
  'Ixion',
  'Quetzalcoatl',
  'Sagittarius',
  'Ramih',
  'Raiden',
  'Goblin',
  'Golem',
  'Cactoid',
  'Cu Sith',
  'Gnoam',
  'Atomos',
  'White Hare',
  'Carbuncle',
  // Sky Pirate, Aegyl & Master Job Leaders (24)
  'Sky Pirate (Hume)',
  'Warrior (Hume)',
  'Ninja (Hume)',
  'White Mage (Hume)',
  'Monk (Bangaa)',
  'Gladiator (Bangaa)',
  'Warmage (Viera)',
  'Archer (Viera)',
  'Fusilier (Moogle)',
  'Black Mage (Moogle)',
  'Time Mage (Moogle)',
  'Seeq',
  'Sky Soldier (Aegyl)',
  'Sky Warrior (Aegyl)',
  'Dragon Knight (Aegyl)',
  'Sky Samurai (Aegyl)',
  'Berserker',
  'Assassin',
  'Champion',
  'Ballista',
  'Wizard',
  'War-Chief',
  'Dragoon',
  'Party Replica Clones',
  // Epilogue Boss (1)
  'Feolthanos (True Form)',
];

const FIRESTORE_SAFE_ID_RE = /^[a-z0-9][a-z0-9_-]{0,63}$/;
const HALLUCINATION_RE = /\b(Adrammelech|Zeromus|Bergan|Ghis|Gabranth|Behemoth|High Arcana)\b/i;
const DEV_JARGON_RE =
  /\b(canonical|schema|hydration|telemetry|payload|monolith|PONR|ROM|datamined|unverified|placeholder|TODO|TBD)\b/i;
const SPOILER_NAME_RE = /\b(Mydia|Velis|Feolthanos|Yiazmat)\b/i;

describe('FFXII-RW Bestiary dataset', () => {
  it('contains exactly 122 unique entries, preserves all 34 legacy IDs/names, and includes all 88 new contract names', () => {
    expect(BESTIARY_ENTRIES).toHaveLength(122);
    expect(TOMAJ_SHOP_SECTIONS).toHaveLength(5);

    const byId = new Map(BESTIARY_ENTRIES.map((e) => [e.id, e]));
    const normalizedNames = new Set<string>();

    for (const entry of BESTIARY_ENTRIES) {
      expect(entry.id).toMatch(FIRESTORE_SAFE_ID_RE);
      expect(VALID_CATEGORIES[entry.category]).toBe(true);
      expect(entry.name.trim().length).toBeGreaterThan(0);
      expect(entry.chapters.trim().length).toBeGreaterThan(0);
      expect(entry.unitAndElement.trim().length).toBeGreaterThan(0);
      expect(entry.weakness.trim().length).toBeGreaterThan(0);
      expect(entry.keyAttacks.trim().length).toBeGreaterThan(0);
      expect(entry.tactics.trim().length).toBeGreaterThan(0);
      if (entry.editionOnly !== undefined) {
        expect(entry.editionOnly).toBe('na-eu');
      }

      const norm = entry.name.trim().toLowerCase();
      expect(normalizedNames.has(norm), `Duplicate bestiary name: ${entry.name}`).toBe(false);
      normalizedNames.add(norm);
    }

    expect(byId.size).toBe(122);

    for (const [legacyId, legacyName] of LEGACY_ENTRIES) {
      const found = byId.get(legacyId);
      expect(found, `Missing legacy ID: ${legacyId}`).toBeDefined();
      expect(found?.name).toBe(legacyName);
    }

    for (const newName of NEW_CONTRACT_NAMES) {
      expect(normalizedNames.has(newName.toLowerCase()), `Missing new entry: ${newName}`).toBe(true);
    }
  });

  it('contains zero FFXII PS2/FFTA2 hallucinations and zero developer jargon across all 122 entries', () => {
    for (const entry of BESTIARY_ENTRIES) {
      const combined = [
        entry.name,
        entry.spoilerAlias ?? '',
        entry.chapters,
        entry.unitAndElement,
        entry.weakness,
        entry.keyAttacks,
        entry.tactics,
      ].join(' ');

      expect(combined, `Hallucination in ${entry.id}`).not.toMatch(HALLUCINATION_RE);
      expect(combined, `Developer jargon in ${entry.id}`).not.toMatch(DEV_JARGON_RE);
    }
  });

  it('has zero spoiler leaks when resolved with spoilerSafe = true across all 122 entries', () => {
    for (const entry of BESTIARY_ENTRIES) {
      const safeName = entry.spoilerAlias ?? entry.name;
      const safeFields: Record<string, string> = {
        name: safeName,
        chapters: resolveSpoilerString(entry.chapters, true),
        unitAndElement: resolveSpoilerString(entry.unitAndElement, true),
        weakness: resolveSpoilerString(entry.weakness, true),
        keyAttacks: resolveSpoilerString(entry.keyAttacks, true),
        tactics: resolveSpoilerString(entry.tactics, true),
      };

      for (const [field, value] of Object.entries(safeFields)) {
        expect(value, `Spoiler leak in ${entry.id}.${field}: ${value}`).not.toMatch(SPOILER_NAME_RE);
      }
    }

    const trueForm = BESTIARY_ENTRIES.find((e) => e.id === 'be-feolthanos-true');
    expect(trueForm?.spoilerAlias).toBe('Ch. 10 Final Duel');
    expect(trueForm?.category).toBe('Story Boss');
  });

  it('enforces verified Nintendo DS elemental exceptions, edition tags, and updated entries', () => {
    const byName = new Map(BESTIARY_ENTRIES.map((e) => [e.name, e]));

    // Water-branch Fire-weak exceptions
    for (const name of ['Shivan', 'Shivar', 'Shiva']) {
      const entry = byName.get(name);
      expect(entry, `Missing ${name}`).toBeDefined();
      expect(entry?.weakness).toMatch(/\bFire\b/i);
    }

    // Lightning-branch Water-weak exceptions
    for (const name of ['Remora', 'Ramih']) {
      const entry = byName.get(name);
      expect(entry, `Missing ${name}`).toBeDefined();
      expect(entry?.weakness).toMatch(/\bWater\b/i);
    }

    // King Bomb NA/EU Ranged + JP 2007 Flying note
    const kingBomb = byName.get('King Bomb');
    expect(kingBomb?.unitAndElement).toContain('Ranged');
    expect(kingBomb?.unitAndElement).toContain('Lv. 55');
    expect(kingBomb?.unitAndElement).toMatch(/JP 2007.*Flying.*Lv\. 51/i);

    // Leviathan verified chest contents
    const leviathan = byName.get('Leviathan');
    expect(leviathan?.tactics).toContain('Ice Lance');
    expect(leviathan?.tactics).toContain('Rime Wand');
    expect(leviathan?.tactics).not.toContain('vary across guides');

    // Infernal Wolf appears in both editions (not editionOnly) and covers Fire regions + Midlight F8
    const infernalWolf = byName.get('Infernal Wolf');
    expect(infernalWolf?.editionOnly).toBeUndefined();
    expect(infernalWolf?.chapters).toMatch(/Feol Warren/i);
    expect(infernalWolf?.chapters).toMatch(/Floor 8/i);
    expect(infernalWolf?.tactics).toMatch(/30-wolf/i);

    // Midlight-exclusive new entries carry editionOnly: 'na-eu'
    for (const name of [
      'Red Chocobo',
      'Black Chocobo',
      'Green Chocobo',
      'Mom Bomb',
      'Party Replica Clones',
    ]) {
      expect(byName.get(name)?.editionOnly, `${name} must be na-eu`).toBe('na-eu');
    }

    // Tiamat categorized as Optional Esper Boss & exact category counts across 122 entries
    expect(byName.get('Tiamat')?.category).toBe('Optional Esper Boss');

    const counts: Record<BestiaryCategory, number> = {
      'Story Boss': 0,
      'Optional Esper Boss': 0,
      'Midlight Superboss': 0,
      'Key Foe': 0,
      'Wild Monster': 0,
      'Enemy Yarhi': 0,
      'Sky Pirate & Aegyl Leader': 0,
    };
    for (const entry of BESTIARY_ENTRIES) {
      counts[entry.category] += 1;
    }
    expect(counts).toEqual({
      'Story Boss': 15,
      'Optional Esper Boss': 12,
      'Midlight Superboss': 1,
      'Key Foe': 17,
      'Wild Monster': 21,
      'Enemy Yarhi': 32,
      'Sky Pirate & Aegyl Leader': 24,
    });
  });
});

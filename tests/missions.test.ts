import { describe, expect, it } from 'vitest';
import { BESTIARY_ENTRIES } from '../src/data/encyclopediaData';
import {
  FREE_BATTLE_SUMMARY,
  MIDLIGHT_FLOORS,
  SIDE_MISSIONS,
  STORY_MISSIONS_REF,
} from '../src/data/missionsData';
import {
  ANASTASIA_SCALING,
  MATERIAL_FARM_ROUTES,
  RECIPE_BOOKS,
  TOP_FORGE_RECIPES,
} from '../src/data/synthesisData';
import { WALKTHROUGH_STOPS } from '../src/data/walkthroughData';
import { resolveSpoilerString } from '../src/lib/spoilerText';

const ADAMANT_ORE_RE = /\badamant\s+ore\b/i;
const SERPENT_SKIN_RE = /\bserpent\s+skin\b/i;
const SPOILER_NAME_RE = /\b(Mydia|Velis|Feolthanos|Yiazmat)\b/i;
const DEV_JARGON_RE =
  /\b(ROM|canonical|schema|hydration|telemetry|payload|monolith|PONR|datamined|unverified|placeholder|TODO|TBD)\b/i;

function collectStrings(value: unknown, out: string[] = []): string[] {
  if (typeof value === 'string') {
    out.push(value);
  } else if (Array.isArray(value)) {
    for (const item of value) collectStrings(item, out);
  } else if (value && typeof value === 'object') {
    for (const v of Object.values(value)) collectStrings(v, out);
  }
  return out;
}

describe('FFXII-RW Story & Side Missions data', () => {
  it('exports all 46 story missions (M01–M45 + Final) with unique IDs and verified loot', () => {
    expect(STORY_MISSIONS_REF).toHaveLength(46);

    const expectedIds = [
      ...Array.from({ length: 45 }, (_, i) => `sm-${String(i + 1).padStart(2, '0')}`),
      'sm-final',
    ];
    expect(STORY_MISSIONS_REF.map((m) => m.id)).toEqual(expectedIds);
    expect(new Set(STORY_MISSIONS_REF.map((m) => m.id)).size).toBe(46);

    const expectedNumbers: Array<number | 'Final'> = [
      ...Array.from({ length: 45 }, (_, i) => i + 1),
      'Final',
    ];
    expect(STORY_MISSIONS_REF.map((m) => m.number)).toEqual(expectedNumbers);

    const byId = new Map(STORY_MISSIONS_REF.map((m) => [m.id, m]));

    const m08 = byId.get('sm-08');
    expect(m08?.fieldChests).toContain('SW: Silk Robes');
    expect(m08?.clearRewards).toContain('200 gil');
    expect(m08?.clearRewards).toContain("Incanter's Pouch");
    expect(m08?.clearRewards).toContain('Auracite ×3');

    const m09 = byId.get('sm-09');
    expect(m09?.clearRewards).toContain('600 gil');
    expect(m09?.clearRewards).toContain('Silver Earrings');
    expect(m09?.clearRewards).toContain('Auracite ×2');

    const m10 = byId.get('sm-10');
    expect(m10?.clearRewards).toContain('1,350 gil');
    expect(m10?.clearRewards).toContain('Argyle Armlet');
    expect(m10?.clearRewards).toContain('Auracite ×3');

    const m16 = byId.get('sm-16');
    expect(m16?.fieldChests).toContain('Mimic ×2');
    expect(m16?.clearRewards).toContain('Wavefront');
    expect(m16?.clearRewards).toContain('Trident');

    const m27 = byId.get('sm-27');
    expect(m27?.fieldChests).toContain('Mimic ×3');
    expect(m27?.fieldChests).toMatch(/\bE\b/);
    expect(m27?.hasMissableChests).toBe(true);

    const m30 = byId.get('sm-30');
    expect(m30?.fieldChests).toContain('Blood Sword');
    expect(m30?.fieldChests).toContain('Silver Liquid');
    expect(m30?.fieldChests).toContain('Soul Powder');
    expect(m30?.materialNodes).toContain('Adamantite');
    expect(m30?.hasMissableChests).toBe(true);

    const m31 = byId.get('sm-31');
    expect(m31?.fieldChests).toContain("Connoisseur's Guide");
    expect(m31?.hasMissableChests).toBe(true);

    const m39 = byId.get('sm-39');
    expect(m39?.fieldChests).toContain('Adamantite');
    expect(m39?.fieldChests).toContain('Save the Queen');
    expect(m39?.fieldChests).toContain('Carmagnole');
    expect(m39?.goblinPouch).toContain('Adamantite');

    const finalMission = byId.get('sm-final');
    expect(finalMission?.code).toBe('10-3');
    expect(finalMission?.name).toBe('Revenant Wings');
  });

  it('preserves all 36 side missions, exact 3 missables, and backfilled Goblin Pouch drops', () => {
    expect(SIDE_MISSIONS).toHaveLength(36);
    expect(SIDE_MISSIONS.map((m) => m.id)).toEqual(
      Array.from({ length: 36 }, (_, i) => `m${46 + i}`),
    );

    const missables = SIDE_MISSIONS.filter((m) => m.missable).map((m) => m.id);
    expect(missables).toEqual(['m53', 'm55', 'm59']);

    const byId = new Map(SIDE_MISSIONS.map((m) => [m.id, m]));

    const expectedBackfills: Record<string, RegExp> = {
      m46: /Cherrywood Stick.*Cherrywood Log/i,
      m47: /Mythril Nugget.*Mythril Ore/i,
      m53: /Storm Magicite.*Storm Crystal/i,
      m57: /Fire Magicite.*Fire Crystal/i,
      m67: /Tyrant Wing.*Wyvern Wing/i,
      m68: /Destrier Mane.*Dragon Whisker/i,
      m70: /Water Magicite.*Water Crystal/i,
      m74: /Oakwood Stick.*Oakwood Log/i,
      m76: /Bomb Shell.*Bomb Crank/i,
      m77: /Coral Branch.*Pearl/i,
    };

    for (const [id, pattern] of Object.entries(expectedBackfills)) {
      const entry = byId.get(id);
      expect(entry?.goblinPouch, `Missing goblinPouch on ${id}`).toBeDefined();
      expect(entry?.goblinPouch, `Unexpected goblinPouch on ${id}`).toMatch(pattern);
    }

    const m56 = byId.get('m56');
    expect(m56?.prerequisite).toContain('12–14 different weapon recipes');
    expect(m56?.rewards).toContain('Everburn');
    expect(m56?.rewards).toContain('Recipe Book: Everburn Essentials');

    const m76 = byId.get('m76');
    expect(m76?.location).toBe('Feol Warren (Ivalice)');
    expect(m76?.tip).toContain('Lv. 55');
    expect(m76?.tip).toMatch(/Flying Lv\. 51 in JP/i);
    expect(m76?.fieldLoot).toContain('Adamantite');
  });

  it('contains zero "Adamant Ore" or "Serpent Skin" across missionsData, walkthroughData, and synthesisData', () => {
    const allStrings = [
      ...collectStrings(STORY_MISSIONS_REF),
      ...collectStrings(SIDE_MISSIONS),
      ...collectStrings(MIDLIGHT_FLOORS),
      ...collectStrings(FREE_BATTLE_SUMMARY),
      ...collectStrings(WALKTHROUGH_STOPS),
      ...collectStrings(RECIPE_BOOKS),
      ...collectStrings(TOP_FORGE_RECIPES),
      ...collectStrings(ANASTASIA_SCALING),
      ...collectStrings(MATERIAL_FARM_ROUTES),
    ];

    for (const text of allStrings) {
      expect(text, `Found "Adamant Ore" in: ${text}`).not.toMatch(ADAMANT_ORE_RE);
      expect(text, `Found "Serpent Skin" in: ${text}`).not.toMatch(SERPENT_SKIN_RE);
    }
  });

  it('links every walkthrough stop inlineEnemies entry to a valid BESTIARY_ENTRIES name with <= 12 unique entries', () => {
    const validBestiaryNames = new Set(BESTIARY_ENTRIES.map((e) => e.name));
    expect(WALKTHROUGH_STOPS).toHaveLength(14);

    for (const stop of WALKTHROUGH_STOPS) {
      expect(stop.inlineEnemies.length, `${stop.id} exceeds 12 inlineEnemies`).toBeLessThanOrEqual(
        12,
      );
      expect(
        new Set(stop.inlineEnemies).size,
        `${stop.id} has duplicate inlineEnemies`,
      ).toBe(stop.inlineEnemies.length);

      for (const enemyName of stop.inlineEnemies) {
        expect(
          validBestiaryNames.has(enemyName),
          `${stop.id} references unknown bestiary enemy "${enemyName}"`,
        ).toBe(true);
      }
    }
  });

  it('has zero spoiler leaks across STORY_MISSIONS_REF, SIDE_MISSIONS, and WALKTHROUGH_STOPS under spoilerSafe = true', () => {
    for (const mission of STORY_MISSIONS_REF) {
      for (const [field, value] of Object.entries(mission)) {
        if (typeof value !== 'string') continue;
        const resolved = resolveSpoilerString(value, true);
        expect(resolved, `Spoiler leak in ${mission.id}.${field}: ${resolved}`).not.toMatch(
          SPOILER_NAME_RE,
        );
      }
    }

    for (const mission of SIDE_MISSIONS) {
      for (const [field, value] of Object.entries(mission)) {
        if (typeof value !== 'string') continue;
        const resolved = resolveSpoilerString(value, true);
        expect(resolved, `Spoiler leak in ${mission.id}.${field}: ${resolved}`).not.toMatch(
          SPOILER_NAME_RE,
        );
      }
    }

    for (const floor of MIDLIGHT_FLOORS) {
      for (const [field, value] of Object.entries(floor)) {
        if (typeof value !== 'string') continue;
        const resolved = resolveSpoilerString(value, true);
        expect(resolved, `Spoiler leak in ${floor.id}.${field}: ${resolved}`).not.toMatch(
          SPOILER_NAME_RE,
        );
      }
    }

    for (const stop of WALKTHROUGH_STOPS) {
      const safeTitle = stop.spoilerTitle ?? stop.title;
      expect(
        resolveSpoilerString(safeTitle, true),
        `Spoiler leak in ${stop.id}.title`,
      ).not.toMatch(SPOILER_NAME_RE);

      const proseFields: string[] = [
        stop.area,
        stop.summary,
        stop.cutoffWarning ?? '',
        stop.editionDelta?.naEu ?? '',
        stop.editionDelta?.jp2007 ?? '',
        ...stop.steps,
        ...stop.pickups.flatMap((p) => [p.name, p.location]),
      ];

      if (stop.boss) {
        proseFields.push(
          stop.boss.spoilerAlias ?? stop.boss.name,
          stop.boss.unitType,
          stop.boss.keyAttacks,
          stop.boss.recommendedParty,
          stop.boss.rewards,
          ...stop.boss.strategy,
        );
      }

      for (const text of proseFields) {
        const resolved = resolveSpoilerString(text, true);
        expect(resolved, `Spoiler leak in ${stop.id}: ${resolved}`).not.toMatch(SPOILER_NAME_RE);
      }
    }
  });

  it('contains zero developer jargon across missionsData, walkthroughData, and synthesisData', () => {
    const allStrings = [
      ...collectStrings(STORY_MISSIONS_REF),
      ...collectStrings(SIDE_MISSIONS),
      ...collectStrings(MIDLIGHT_FLOORS),
      ...collectStrings(FREE_BATTLE_SUMMARY),
      ...collectStrings(WALKTHROUGH_STOPS),
      ...collectStrings(RECIPE_BOOKS),
      ...collectStrings(TOP_FORGE_RECIPES),
      ...collectStrings(ANASTASIA_SCALING),
      ...collectStrings(MATERIAL_FARM_ROUTES),
    ];

    for (const text of allStrings) {
      expect(text, `Developer jargon found in: ${text}`).not.toMatch(DEV_JARGON_RE);
    }
  });
});

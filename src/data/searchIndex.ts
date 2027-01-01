import type { NavTabId } from '../types/guide';
import { resolveSpoilerString } from '../lib/spoilerText';
import { WALKTHROUGH_STOPS } from './walkthroughData';
import {
  FREE_BATTLE_SUMMARY,
  MIDLIGHT_FLOORS,
  SIDE_MISSIONS,
  STORY_MISSIONS_REF,
} from './missionsData';
import { PLAYABLE_LEADERS, TEMP_LEADER_NOTE } from './leadersData';

export interface SearchDoc {
  id: string;
  tab: NavTabId;
  targetId?: string;
  title: string;
  spoilerSafeTitle?: string;
  subtitle: string;
  spoilerSafeSubtitle?: string;
  badge: string;
  keywords: string;
  spoilerSafeKeywords?: string;
  editionOnly?: 'na-eu';
}

const INLINE_ENEMY_SPOILER_ALIASES: Record<string, string> = {
  Mydia: 'The Judge of Wings',
  Velis: 'Ch. 5 Guest / Yarhi',
  Feolthanos: 'The Mastermind',
  'Feolthanos Exultant': 'Ch. 10 Final Boss',
  'Feolthanos (True Form)': 'Ch. 10 Final Duel',
  Yiazmat: "Midlight's Deep Final Boss",
};

function resolveEnemyName(name: string, spoilerSafe: boolean): string {
  if (!spoilerSafe) return name;
  return INLINE_ENEMY_SPOILER_ALIASES[name] ?? resolveSpoilerString(name, true);
}

function createSearchDoc(params: {
  id: string;
  tab: NavTabId;
  targetId?: string;
  rawTitle: string;
  safeTitleOverride?: string;
  rawSubtitle: string;
  safeSubtitleOverride?: string;
  badge: string;
  rawKeywords: string;
  safeKeywordsOverride?: string;
  editionOnly?: 'na-eu';
}): SearchDoc {
  const title = resolveSpoilerString(params.rawTitle, false);
  const spoilerSafeTitle = params.safeTitleOverride
    ? resolveSpoilerString(params.safeTitleOverride, true)
    : resolveSpoilerString(params.rawTitle, true);

  const subtitle = resolveSpoilerString(params.rawSubtitle, false);
  const spoilerSafeSubtitle = params.safeSubtitleOverride
    ? resolveSpoilerString(params.safeSubtitleOverride, true)
    : resolveSpoilerString(params.rawSubtitle, true);

  const keywords = resolveSpoilerString(params.rawKeywords, false);
  const spoilerSafeKeywords = params.safeKeywordsOverride
    ? resolveSpoilerString(params.safeKeywordsOverride, true)
    : resolveSpoilerString(params.rawKeywords, true);

  return {
    id: params.id,
    tab: params.tab,
    targetId: params.targetId,
    title,
    spoilerSafeTitle: spoilerSafeTitle !== title ? spoilerSafeTitle : undefined,
    subtitle,
    spoilerSafeSubtitle: spoilerSafeSubtitle !== subtitle ? spoilerSafeSubtitle : undefined,
    badge: params.badge,
    keywords,
    spoilerSafeKeywords: spoilerSafeKeywords !== keywords ? spoilerSafeKeywords : undefined,
    ...(params.editionOnly ? { editionOnly: params.editionOnly } : {}),
  };
}

function buildCoreSearchDocs(): SearchDoc[] {
  const docs: SearchDoc[] = [];

  for (const stop of WALKTHROUGH_STOPS) {
    const rawEnemies = stop.inlineEnemies.join(' ');
    const safeEnemies = stop.inlineEnemies.map((e) => resolveEnemyName(e, true)).join(' ');
    const rawBossName = stop.boss ? stop.boss.name : '';
    const safeBossName = stop.boss ? (stop.boss.spoilerAlias ?? stop.boss.name) : '';
    const rawBossText = stop.boss
      ? `${stop.boss.unitType} ${stop.boss.keyAttacks} ${stop.boss.recommendedParty} ${stop.boss.strategy.join(' ')} ${stop.boss.rewards}`
      : '';
    const pickupsText = stop.pickups.map((p) => `${p.id} ${p.name} ${p.location}`).join(' ');
    const shopText = stop.inlineShop
      ? `${stop.inlineShop.shopName} ${stop.inlineShop.note} ${stop.inlineShop.items.map((i) => `${i.name} ${i.effect}`).join(' ')}`
      : '';
    const deltaText = stop.editionDelta
      ? `${stop.editionDelta.naEu} ${stop.editionDelta.jp2007}`
      : '';
    const sharedText = [
      stop.id,
      stop.chapterLabel,
      stop.area,
      stop.missionRange,
      stop.cutoffWarning ?? '',
      deltaText,
      stop.summary,
      stop.steps.join(' '),
      pickupsText,
      shopText,
      rawBossText,
    ].join(' ');

    docs.push(
      createSearchDoc({
        id: `doc-${stop.id}`,
        tab: 'walkthrough',
        targetId: stop.id,
        rawTitle: `${stop.chapterLabel}: ${stop.title}`,
        safeTitleOverride: `${stop.chapterLabel}: ${stop.spoilerTitle ?? stop.title}`,
        rawSubtitle: `${stop.area} · ${stop.missionRange}`,
        badge: stop.editionOnly === 'na-eu' ? 'NA/EU' : 'Walkthrough',
        rawKeywords: `${stop.title} ${rawBossName} ${rawEnemies} ${sharedText}`,
        safeKeywordsOverride: `${stop.spoilerTitle ?? stop.title} ${safeBossName} ${safeEnemies} ${sharedText}`,
        editionOnly: stop.editionOnly,
      }),
    );
  }

  for (const m of SIDE_MISSIONS) {
    docs.push(
      createSearchDoc({
        id: `doc-${m.id}`,
        tab: 'missions',
        targetId: m.id,
        rawTitle: `Mission ${m.number}: ${m.name}`,
        rawSubtitle: `${m.unlockChapter} · ${m.location}${m.missable ? ' · MISSABLE' : ''}`,
        badge: m.missable ? 'Missable' : 'Mission',
        rawKeywords: `${m.id} m${m.number} mission ${m.number} ${m.name} ${m.unlockChapter} ${m.location} ${m.prerequisite} ${m.rewards} ${m.fieldLoot ?? ''} ${m.goblinPouch ?? ''} ${m.cutoffNote ?? ''} ${m.tip}`,
      }),
    );
  }

  for (const sm of STORY_MISSIONS_REF) {
    const label = sm.number === 'Final' ? 'Final Battle' : `Mission ${sm.number}`;
    const numTag = sm.number === 'Final' ? 'final 10-3' : `m${String(sm.number).padStart(2, '0')} m${sm.number} mission ${sm.number}`;
    docs.push(
      createSearchDoc({
        id: `doc-${sm.id}`,
        tab: 'missions',
        targetId: sm.id,
        rawTitle: `${label} (${sm.code}): ${sm.name}`,
        rawSubtitle: `${sm.chapterLabel} · ${sm.location}${sm.hasMissableChests ? ' · One-Time Chests' : ''}`,
        badge: sm.hasMissableChests ? 'Story Chests' : 'Story',
        rawKeywords: `${sm.id} ${numTag} ${sm.code} ${sm.chapterLabel} ${sm.name} ${sm.location} ${sm.fieldChests} ${sm.materialNodes ?? ''} ${sm.clearRewards} ${sm.goblinPouch ?? ''} ${sm.keyEnemies}`,
      }),
    );
  }

  for (const f of MIDLIGHT_FLOORS) {
    docs.push(
      createSearchDoc({
        id: `doc-${f.id}`,
        tab: 'missions',
        targetId: f.id,
        rawTitle: `Midlight's Deep Floor ${f.floor}: ${f.objective}`,
        rawSubtitle: `NA/EU Bonus Dungeon · ${f.gates}`,
        badge: 'Midlight',
        rawKeywords: `${f.id} floor ${f.floor} midlight deep ${f.objective} ${f.enemySummary} ${f.gates} ${f.strategy} ${f.rewards}`,
        editionOnly: 'na-eu',
      }),
    );
  }

  for (const fb of FREE_BATTLE_SUMMARY) {
    docs.push(
      createSearchDoc({
        id: `doc-${fb.id}`,
        tab: 'missions',
        targetId: fb.id,
        rawTitle: `${fb.category} (${fb.count} Free Battles)`,
        rawSubtitle: 'Repeatable Free Battles across Lemurés & Ivalice',
        badge: 'Melees',
        rawKeywords: `${fb.id} ${fb.category} free battles melees ${fb.highlights}`,
      }),
    );
  }

  for (const leader of PLAYABLE_LEADERS) {
    docs.push(
      createSearchDoc({
        id: `doc-${leader.id}`,
        tab: 'leaders',
        targetId: leader.id,
        rawTitle: `${leader.name} (${leader.unitType} · ${leader.weaponType})`,
        rawSubtitle: `Quickening: ${leader.quickening} · Joins ${leader.joinChapter}`,
        badge: 'Leader',
        rawKeywords: `${leader.id} ${leader.name} ${leader.unitType} ${leader.weaponType} ${leader.joinChapter} ${leader.quickening} ${leader.quickeningUnlock} ${leader.quickeningEffect} ${leader.learnedAbilities} ${leader.recommendedGambit} ${leader.bestWeapon} ${leader.bestArmor} ${leader.bestAccessory}`,
      }),
    );
  }

  docs.push(
    createSearchDoc({
      id: 'doc-leader-temp-bagamnan',
      tab: 'leaders',
      targetId: 'temp-leader-bagamnan',
      rawTitle: TEMP_LEADER_NOTE.name,
      rawSubtitle: 'Temporary Melee Ally (Ch. 2–4, No Quickening)',
      badge: 'Leader',
      rawKeywords: `${TEMP_LEADER_NOTE.name} ${TEMP_LEADER_NOTE.summary} ${TEMP_LEADER_NOTE.abilities}`,
    }),
  );

  return docs;
}

export const CORE_SEARCH_DOCS: SearchDoc[] = buildCoreSearchDocs();

let extendedDocsPromise: Promise<SearchDoc[]> | null = null;

export function loadExtendedSearchDocs(): Promise<SearchDoc[]> {
  if (extendedDocsPromise) return extendedDocsPromise;

  extendedDocsPromise = Promise.all([
    import('./espersData'),
    import('./synthesisData'),
    import('./achievementsData'),
    import('./encyclopediaData'),
  ])
    .then(([espersMod, synthMod, achMod, encMod]) => {
      const docs: SearchDoc[] = [];

      for (const esp of [...espersMod.RANK3_ESPERS, ...espersMod.RANK1_AND_2_ESPERS]) {
        docs.push(
          createSearchDoc({
            id: `doc-${esp.id}`,
            tab: 'espers',
            targetId: esp.id,
            rawTitle: `${esp.name} (Rank ${esp.rank} ${esp.element} · ${esp.unitType})`,
            rawSubtitle: `Affinity ${esp.affinity} · ${esp.auraciteCost} Auracite · ${esp.abilities.split(';')[0]}`,
            badge: `Rank ${esp.rank}`,
            rawKeywords: `${esp.id} ${esp.name} rank ${esp.rank} ${esp.element} ${esp.unitType} affinity ${esp.affinity} auracite ${esp.auraciteCost} ${esp.abilities} ${esp.unlockNote} ${esp.tacticalNote}`,
          }),
        );
      }

      for (const mech of espersMod.COMBAT_MECHANICS) {
        docs.push(
          createSearchDoc({
            id: `doc-mech-${mech.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 32)}`,
            tab: 'espers',
            targetId: 'combat-mechanics',
            rawTitle: mech.title,
            rawSubtitle: 'Ring of Pacts & Battle Mechanics',
            badge: 'Mechanic',
            rawKeywords: `${mech.title} ${mech.detail}`,
          }),
        );
      }

      for (const rb of synthMod.RECIPE_BOOKS) {
        docs.push(
          createSearchDoc({
            id: `doc-${rb.id}`,
            tab: 'synthesis',
            targetId: rb.id,
            rawTitle: `${rb.name} (${rb.recipeCount} Recipes)`,
            rawSubtitle: rb.acquisition,
            badge: 'Recipe Book',
            rawKeywords: `${rb.id} recipe book ${rb.name} ${rb.acquisition} ${rb.notableForges}`,
          }),
        );
      }

      for (const forge of synthMod.TOP_FORGE_RECIPES) {
        docs.push(
          createSearchDoc({
            id: `doc-${forge.id}`,
            tab: 'synthesis',
            targetId: forge.id,
            rawTitle: `${forge.leader}: ${forge.weapon}`,
            rawSubtitle: `${forge.book} · ${forge.highIngredients}`,
            badge: 'Top Forge',
            rawKeywords: `${forge.id} cu sith synthesis forge ${forge.leader} ${forge.weapon} ${forge.book} ${forge.highIngredients} ${forge.statsNote}`,
          }),
        );
      }

      docs.push(
        createSearchDoc({
          id: 'doc-anastasia-scaling',
          tab: 'synthesis',
          targetId: 'anastasia-scaling',
          rawTitle: 'Anastasia (Vaan Scaling Story Sword)',
          rawSubtitle: '80/40 base, Speed +15 · +10 all upgradeable stats per Midlight’s Deep clear (cap 999)',
          badge: 'Anastasia',
          rawKeywords: `anastasia vaan sword ${synthMod.ANASTASIA_SCALING.baseStats} ${synthMod.ANASTASIA_SCALING.acquisition} ${synthMod.ANASTASIA_SCALING.perRunBonus} ${synthMod.ANASTASIA_SCALING.capNote}`,
        }),
      );

      for (const route of synthMod.MATERIAL_FARM_ROUTES) {
        docs.push(
          createSearchDoc({
            id: `doc-${route.id}`,
            tab: 'synthesis',
            targetId: route.id,
            rawTitle: `Material Farm: ${route.materials}`,
            rawSubtitle: route.bestSource,
            badge: route.editionOnly === 'na-eu' ? 'NA/EU Farm' : 'Farm Route',
            rawKeywords: `${route.id} material farm ${route.materials} ${route.bestSource} ${route.tip}`,
            editionOnly: route.editionOnly,
          }),
        );
      }

      for (const mem of achMod.SKY_SALOON_MEMENTOS) {
        docs.push(
          createSearchDoc({
            id: `doc-${mem.id}`,
            tab: 'achievements',
            targetId: mem.id,
            rawTitle: `${mem.mementoName} (${mem.title})`,
            rawSubtitle: `${mem.category} · ${mem.requirement}`,
            badge: mem.missable ? 'Missable' : 'Memento',
            rawKeywords: `${mem.id} memento filo sky saloon ${mem.category} ${mem.title} ${mem.mementoName} ${mem.requirement} ${mem.tip}`,
          }),
        );
      }

      docs.push(
        createSearchDoc({
          id: 'doc-ra-16572',
          tab: 'achievements',
          targetId: 'ra-summary',
          rawTitle: `RetroAchievements (Nintendo DS · ${achMod.RETROACHIEVEMENTS_SUMMARY.totalAchievements} / ${achMod.RETROACHIEVEMENTS_SUMMARY.totalPoints} pts)`,
          rawSubtitle: `${achMod.RETROACHIEVEMENTS_SUMMARY.missableCount} tagged Missable · NA/EU required for Midlight’s Deep mastery`,
          badge: 'Achievements',
          rawKeywords: `retroachievements 16572 74 724 ${achMod.RETROACHIEVEMENTS_SUMMARY.editionNote} ${achMod.RETROACHIEVEMENTS_SUMMARY.highlights.map((h) => `${h.name} ${h.requirement}`).join(' ')}`,
        }),
      );

      for (const entry of encMod.BESTIARY_ENTRIES) {
        const safeName = entry.spoilerAlias ?? entry.name;
        const sharedBestiary = `${entry.category} ${entry.chapters} ${entry.unitAndElement} ${entry.weakness} ${entry.keyAttacks} ${entry.tactics}`;
        docs.push(
          createSearchDoc({
            id: `doc-${entry.id}`,
            tab: 'codex',
            targetId: entry.id,
            rawTitle: entry.name,
            safeTitleOverride: safeName,
            rawSubtitle: `${entry.category} · ${entry.chapters}`,
            badge:
              entry.category === 'Midlight Superboss'
                ? 'NA/EU Boss'
                : entry.editionOnly === 'na-eu'
                  ? 'NA/EU Bestiary'
                  : 'Bestiary',
            rawKeywords: `${entry.id} ${entry.name} ${sharedBestiary}`,
            safeKeywordsOverride: `${safeName} ${sharedBestiary}`,
            editionOnly: entry.editionOnly,
          }),
        );
      }

      for (const section of encMod.TOMAJ_SHOP_SECTIONS) {
        docs.push(
          createSearchDoc({
            id: `doc-${section.id}`,
            tab: 'codex',
            targetId: section.id,
            rawTitle: section.title,
            rawSubtitle: section.note,
            badge: 'Tomaj Shop',
            rawKeywords: `${section.id} tomaj sky saloon shop ${section.title} ${section.note} ${section.items.map((i) => `${i.name} ${i.price} ${i.detail}`).join(' ')}`,
          }),
        );
      }

      return docs;
    })
    .catch((err) => {
      extendedDocsPromise = null;
      throw err;
    });

  return extendedDocsPromise;
}

export function mergeSearchDocs(core: SearchDoc[], extended: SearchDoc[]): SearchDoc[] {
  const seen = new Set<string>();
  const merged: SearchDoc[] = [];
  for (const doc of core) {
    if (!seen.has(doc.id)) {
      seen.add(doc.id);
      merged.push(doc);
    }
  }
  for (const doc of extended) {
    if (!seen.has(doc.id)) {
      seen.add(doc.id);
      merged.push(doc);
    }
  }
  return merged;
}

export function searchDocs(
  docs: SearchDoc[],
  query: string,
  limit = 20,
  spoilerSafe = false,
): SearchDoc[] {
  const trimmed = query.trim().toLowerCase();
  if (!trimmed) return docs.slice(0, limit);
  const terms = trimmed.split(/\s+/).filter(Boolean);
  if (terms.length === 0) return docs.slice(0, limit);

  const scored: { doc: SearchDoc; score: number }[] = [];

  for (const doc of docs) {
    const title = (spoilerSafe && doc.spoilerSafeTitle ? doc.spoilerSafeTitle : doc.title).toLowerCase();
    const subtitle = (
      spoilerSafe && doc.spoilerSafeSubtitle ? doc.spoilerSafeSubtitle : doc.subtitle
    ).toLowerCase();
    const keywords = (
      spoilerSafe && doc.spoilerSafeKeywords ? doc.spoilerSafeKeywords : doc.keywords
    ).toLowerCase();

    const haystack = `${title} ${subtitle} ${keywords}`;
    if (!terms.every((t) => haystack.includes(t))) continue;

    let score = 0;
    if (title === trimmed) score += 120;
    else if (title.startsWith(trimmed)) score += 80;
    else if (title.includes(trimmed)) score += 50;

    for (const term of terms) {
      if (title.includes(term)) score += 20;
      else if (subtitle.includes(term)) score += 10;
      else score += 4;
    }

    scored.push({ doc, score });
  }

  scored.sort((a, b) => b.score - a.score || a.doc.title.localeCompare(b.doc.title));
  return scored.slice(0, limit).map((entry) => entry.doc);
}

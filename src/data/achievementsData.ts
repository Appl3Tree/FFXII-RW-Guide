import type { MementoEntry } from '../types/guide';

export const SKY_SALOON_MEMENTOS: MementoEntry[] = [
  {
    id: 'mem-01',
    category: 'Flowers',
    title: 'Skirmisher',
    mementoName: 'Colorful Flowerbed',
    requirement: 'Win 5 Free Battle Melees',
    tip: 'Speak with Filo at the center garden pool in the Sky Saloon after any 5 Monster, Summoning, or Sky Pirate Melees.',
  },
  {
    id: 'mem-02',
    category: 'Flowers',
    title: 'Combatant',
    mementoName: 'Ephemeral Flowerbed',
    requirement: 'Win 20 Free Battle Melees',
    tip: 'Naturally cleared while farming Ivalice Summoning/Monster Melees for High-grade Cu Sith synthesis materials.',
  },
  {
    id: 'mem-03',
    category: 'Flowers',
    title: 'Warlord',
    mementoName: 'Verdant Flowerbed',
    requirement: 'Win 100 Free Battle Melees',
    tip: 'Repeatable early Zephyr or Dalmasca Melees finish fast with endgame leaders and Chocobo swarms; never missable.',
  },
  {
    id: 'mem-04',
    category: 'Fountains',
    title: 'Fortune Hunter',
    mementoName: 'Marble Fountain',
    requirement: 'Acquire 100,000 cumulative gil (spent gil counts)',
    tip: 'Filo tracks total gil earned across the playthrough, so feel free to buy Tomaj armor and Llyud materials.',
  },
  {
    id: 'mem-05',
    category: 'Fountains',
    title: 'Robber Baron',
    mementoName: 'Gleaming Fountain',
    requirement: 'Acquire 500,000 cumulative gil (spent gil counts)',
    tip: 'Equip Balthier’s Golden Ring (Ch. 8 Tomaj shop) during Ch. 9–10 hunts and Ivalice Melees.',
  },
  {
    id: 'mem-06',
    category: 'Fountains',
    title: 'Merchant Prince',
    mementoName: 'Ardent Fountain',
    requirement: 'Acquire 1,000,000 cumulative gil (spent gil counts)',
    tip: 'Sell surplus endgame materials from Ivalice Melees and Midlight’s Deep runs alongside Balthier’s Golden Ring.',
  },
  {
    id: 'mem-07',
    category: 'Statues',
    title: 'Beastmaster',
    mementoName: 'Wings of the Warbird',
    requirement: 'Enlist 12 Espers on the Ring of Pacts',
    tip: 'Unlocked early in Chapters 2–3 as you expand across Rank I and II elements.',
  },
  {
    id: 'mem-08',
    category: 'Statues',
    title: 'Grand Illusionist',
    mementoName: 'Viera Idol',
    requirement: 'Enlist 25 Espers on the Ring of Pacts',
    tip: 'Reached mid-campaign by spending Auracite earned from Noticeboard missions and Free Battles.',
  },
  {
    id: 'mem-09',
    category: 'Statues',
    title: 'Master Summoner',
    mementoName: 'Tomato Trophy',
    requirement: 'Enlist all 51 Espers on the Ring of Pacts (17 Rank I + 15 Rank II + 19 Rank III)',
    tip: 'Not missable: all 9 optional superboss Espers come from non-missable hunts (M57, M62, M67, M68, M74, M77, M79–81) and Free Battles supply extra Auracite.',
  },
  {
    id: 'mem-10',
    category: 'Crests',
    title: 'Clan Leader',
    mementoName: 'Bronze Crest',
    requirement: 'Reach 10% mission completion (~9 / 81 missions — already met when Sky Saloon opens in Ch. 4)',
    tip: 'Awarded as soon as you speak with Filo in the Sky Saloon in Chapter 4 (by Ch. 4 you have already cleared 15+ missions, well past 10%).',
  },
  {
    id: 'mem-11',
    category: 'Crests',
    title: 'Trained Tactician',
    mementoName: 'Silver Crest',
    requirement: 'Reach 25% mission completion (~21 / 81 missions)',
    tip: 'Check in with Filo in the Sky Saloon after completing Chapter 3–4 Noticeboard missions.',
  },
  {
    id: 'mem-12',
    category: 'Crests',
    title: 'Expert Strategist',
    mementoName: 'Gold Crest',
    requirement: 'Reach 45% mission completion (~37 / 81 missions)',
    tip: 'Reached during Chapter 6 while clearing M53–M62 before the 6-5 cutoff.',
  },
  {
    id: 'mem-13',
    category: 'Crests',
    title: 'Brilliant Visionary',
    mementoName: 'Seraphic Crest',
    requirement: 'Reach 70% mission completion (~57 / 81 missions)',
    tip: 'Reached during Chapters 8–9 as Ivalice and Keep of Forgotten Time hunts wrap up.',
  },
  {
    id: 'mem-14',
    category: 'Crests',
    title: 'Revenant Slayer',
    mementoName: 'Empyreal Crest',
    requirement: 'Reach 100% mission completion (all 81 / 81 numbered missions: M01–45 + M46–81; JP literal: Supreme Heavenly Crest / Revenant Dreamer; JP guide also describes Bronze Crest at 10% missions)',
    missable: true,
    tip: 'PERMANENTLY MISSABLE via M53, M55, and M59! Clear all three before Mission 6-4/6-5, then after clearing M44–45 in Ch. 10 return to the Galbana to claim the Empyreal Crest before facing the Lv. 99 Final Battle (Midlight’s Deep is not required).',
  },
];

export const RETROACHIEVEMENTS_SUMMARY: {
  gameId: number;
  totalAchievements: number;
  totalPoints: number;
  missableCount: number;
  editionNote: string;
  highlights: { name: string; points: number; requirement: string }[];
} = {
  gameId: 16572,
  totalAchievements: 74,
  totalPoints: 724,
  missableCount: 4,
  editionNote: "Nintendo DS Set #16572 includes all 10 Midlight's Deep floor achievements and Anastasia's upgrade milestone, so full mastery requires the NA or EU/PAL release (not JP 2007). Clear M53, M55, and M59 before Mission 6-5 to protect 100% / Secret Ending achievements.",
  highlights: [
    {
      name: 'Ever After',
      points: 50,
      requirement: 'Clear the Lv. 99 Final Battle at 81/81 (100%) and witness the bonus post-credits Secret Ending',
    },
    {
      name: 'Revenant Slayer',
      points: 50,
      requirement: 'Obtain Filo’s Empyreal Crest memento at 100% mission completion (81 / 81 numbered missions)',
    },
    {
      name: 'Warlord',
      points: 25,
      requirement: 'Win 100 Free Battle Melees and obtain the Verdant Flowerbed memento',
    },
    {
      name: 'Crystals in the Well → Coursing with Power',
      points: 25,
      requirement: "Clear all 10 floors of Midlight's Deep (10 pts per floor; 25 pts for Floor 10 defeating [[SPOILER:Midlight's Deep Final Boss|Yiazmat]] & upgrading Anastasia)",
    },
    {
      name: 'Master Summoner',
      points: 10,
      requirement: 'Enlist all 51 Espers on the Ring of Pacts and obtain the Tomato Trophy memento',
    },
    {
      name: 'They Did the Monster Mash',
      points: 10,
      requirement: 'Clear all 18 Monster Melees across Lemurés and Ivalice',
    },
    {
      name: 'Master of Muster',
      points: 10,
      requirement: 'Clear all 12 Summoning Melees across Lemurés and Ivalice',
    },
    {
      name: 'Premiere Privateer',
      points: 10,
      requirement: 'Clear both Sky Pirate Melees',
    },
  ],
};

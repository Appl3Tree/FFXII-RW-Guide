import type { MaterialFarmRoute, RecipeBookEntry, TopForgeRecipe } from '../types/guide';

export const RECIPE_BOOKS: RecipeBookEntry[] = [
  {
    id: 'rb-01',
    name: 'Starter Manual',
    recipeCount: 5,
    acquisition: 'Mission 07: The Winged (Ch. 2-1, Bosco Pampa)',
    notableForges: 'Mythril Blade (Vaan), Cherry Staff (Penelo), Gaia Rod (Kytes), Mythril Cutter (Filo), Storm Lance (Llyud)',
  },
  {
    id: 'rb-02',
    name: "Artificer's Handbook",
    recipeCount: 5,
    acquisition: 'Mission 11: Savagery (Ch. 3-1, Kisne Rise)',
    notableForges: 'Tempestblade (Vaan), Mythril Staff (Penelo), Rod of Lightning (Kytes), Detonator (Filo), Mythril Lance (Llyud)',
  },
  {
    id: 'rb-03',
    name: 'Primary Principles',
    recipeCount: 4,
    acquisition: 'Mission 15: Backstabbing Bangaa (Ch. 3-5, Fane of Tehp Qul)',
    notableForges: 'Flametongue (Vaan), Vesper Pole (Penelo), Storm Wand (Kytes), Trident (Llyud)',
  },
  {
    id: 'rb-04',
    name: 'Secondary Principles',
    recipeCount: 3,
    acquisition: 'Mission 16: Pirates in Peril! (Ch. 4-1, Isshu)',
    notableForges: 'Icebrand (Vaan), Rod of Ice (Kytes), Wavefront (Filo)',
  },
  {
    id: 'rb-05',
    name: 'Arms Encyclopedia',
    recipeCount: 4,
    acquisition: 'Mission 20: Rite of Despair (Ch. 4-5, Yapih Caverns)',
    notableForges: 'Runeblade (Vaan), Earth Wand (Kytes), Discharger (Filo), Red Halberd (Llyud)',
  },
  {
    id: 'rb-06',
    name: 'Armament Almanac',
    recipeCount: 5,
    acquisition: 'Mission 25: A Recurring Nuisance (Ch. 6-1, Ymir Qul Range)',
    notableForges: 'Earthsabre (Vaan), Silver Staff (Penelo), Rime Wand (Kytes), Pressurizer (Filo), Ice Lance (Llyud)',
  },
  {
    id: 'rb-07',
    name: "Connoisseur's Guide",
    recipeCount: 4,
    acquisition: 'Mission 31: Reminiscence (Ch. 7-2, Neverwood)',
    notableForges: 'Blood Sword (Vaan), Rigel (Balthier), Elfin Bow (Fran), Duster (Filo)',
  },
  {
    id: 'rb-08',
    name: "Dragon's Devices",
    recipeCount: 5,
    acquisition: 'Mission 34: An Irresistible Opportunity (Ch. 8-1, Dalmasca Estersand)',
    notableForges: 'Golden Staff (Penelo), Artemis Bow (Fran), Rainmaker (Filo), Blood Lance (Llyud), Hornito (Ashe)',
  },
  {
    id: 'rb-09',
    name: "Tiger's Tactics",
    recipeCount: 5,
    acquisition: 'Mission 34: An Irresistible Opportunity (Ch. 8-1, Dalmasca Estersand)',
    notableForges: 'Arcturus (Balthier), Lava Wand (Kytes), Divider (Filo), Fumarole (Ashe), Defender (Basch)',
  },
  {
    id: 'rb-10',
    name: 'Forged by Fire',
    recipeCount: 4,
    acquisition: 'Mission 75: Flames of Torment (Ch. 9 Noticeboard, Feol Warren)',
    notableForges: "Laevateinn (Vaan), Wizard's Rod (Kytes), Eruptor (Filo), Tumulus (Ashe)",
  },
  {
    id: 'rb-11',
    name: 'Tempered in Ice',
    recipeCount: 4,
    acquisition: 'Mission 76: Restoring Honor (Ch. 9 Noticeboard, Feol Warren)',
    notableForges: 'Coral Blade (Vaan), Perseus Bow (Fran), Whale Whisker (Kytes), Galatyn (Basch)',
  },
  {
    id: 'rb-12',
    name: 'Hammer of Lightning',
    recipeCount: 5,
    acquisition: 'Mission 73: Just for Penelo (Ch. 9 Noticeboard, Giza Plains)',
    notableForges: 'Rudra Talwar (Vaan), Raijoudou (Fran), Zeus Mace (Kytes), Luin (Llyud), Tyrfing (Basch)',
  },
  {
    id: 'rb-13',
    name: 'Anvil of Earth',
    recipeCount: 4,
    acquisition: "Mission 71: For a Moment's Peace (Ch. 9 Noticeboard, Dalmasca Estersand)",
    notableForges: 'Stoneblade (Vaan), Regulus (Balthier), Terra Wand (Kytes), Buluc Chabtan (Llyud)',
  },
  {
    id: 'rb-14',
    name: 'Forbidden Grimoire',
    recipeCount: 6,
    acquisition: 'Mission 72: Dalmascan Treasure (Ch. 9 Noticeboard, Dalmasca Estersand — 41+ distinct Cu Sith forges in NA/EU; 55+ in JP)',
    notableForges: 'Nirvana (Penelo), Polaris (Balthier), Resonator (Filo), Holy Lance (Llyud), Caldera (Ashe), Save the Queen (Basch)',
  },
  {
    id: 'rb-15',
    name: 'Everburn Essentials',
    recipeCount: 5,
    acquisition: 'Mission 56: Stroke of Luck (Ch. 6 Noticeboard, Underfane of Huin Qul — 11–12+ distinct Cu Sith forges in NA/EU; 14 in JP)',
    notableForges: 'Pyroblade (Vaan: Everburn+Braided Twine+Fire Shard), Pyroscepter (Penelo: Everburn+Smooth Wood×2), Pyrowand (Kytes: Everburn+Solid Carapace+Fire Shard), Pyroglide (Filo: Everburn+Lustrous Metal+Fire Shard), Pyrolance (Llyud: Everburn+Smooth Wood+Fire Shard)',
  },
];

export const QUALITY_FORMULA: {
  points: number;
  atkBonus: string;
  statMult: string;
  sellMult: string;
}[] = [
  { points: 3, atkBonus: '+0 ATK / +0 M.ATK', statMult: '×1.0', sellMult: '×1.00' },
  { points: 4, atkBonus: '+3 ATK / +3 M.ATK', statMult: '×1.5', sellMult: '×1.16' },
  { points: 5, atkBonus: '+6 ATK / +6 M.ATK', statMult: '×2.0', sellMult: '×1.33' },
  { points: 6, atkBonus: '+9 ATK / +9 M.ATK', statMult: '×2.5', sellMult: '×1.50' },
  { points: 7, atkBonus: '+12 ATK / +12 M.ATK', statMult: '×3.0', sellMult: '×1.66' },
  { points: 8, atkBonus: '+15 ATK / +15 M.ATK', statMult: '×4.0', sellMult: '×1.83' },
  { points: 9, atkBonus: '+20 ATK / +20 M.ATK', statMult: '×6.0', sellMult: '×2.00' },
];

export const TOP_FORGE_RECIPES: TopForgeRecipe[] = [
  {
    id: 'forge-vaan-laevateinn',
    leader: 'Vaan',
    weapon: 'Laevateinn (or Coral Blade / Rudra Talwar / Stoneblade)',
    book: 'Forged by Fire (rb-10)',
    highIngredients: 'Adamant Ore + Bomb Crank + Fire Gem',
    statsNote: '9-pt High-grade adds +20 ATK / +20 M.ATK (90/45 → 110/65) plus ×6.0 Q&A stat bonuses — outperforms fixed Ultima Weapon before Midlight Anastasia upgrades.',
  },
  {
    id: 'forge-penelo-nirvana',
    leader: 'Penelo',
    weapon: 'Nirvana',
    book: 'Forbidden Grimoire (rb-14)',
    highIngredients: 'Diamond + Ruby + Wyvern Wing',
    statsNote: 'Top forged staff (110 M.ATK at 9 pts) and premier alternative to M80’s Auto-Esuna Raqs Sharqi.',
  },
  {
    id: 'forge-kytes-rods',
    leader: 'Kytes',
    weapon: "Wizard's Rod / Whale Whisker / Zeus Mace / Terra Wand",
    book: 'Forged by Fire / Tempered in Ice / Hammer of Lightning / Anvil of Earth',
    highIngredients: "Wizard's Rod: Oakwood Log + Demon Drink + Fire Gem · Whale Whisker: Wyrm Bone + Pearl + Water Gem · Zeus Mace: Diamond + Emperor Scales + Storm Gem · Terra Wand: Pure Gold + Wyrm Bone + Earth Gem",
    statsNote: 'Kytes has NO fixed 100/50 mission-reward weapon — High-grade elemental rods (base 45/90 → 65/110 at 9 pts) ARE his true endgame BiS!',
  },
  {
    id: 'forge-filo-resonator',
    leader: 'Filo',
    weapon: 'Resonator (or Eruptor)',
    book: 'Forbidden Grimoire (rb-14) / Forged by Fire (rb-10)',
    highIngredients: 'Resonator: Zodiac Ore + Soul Powder + Soul Powder · Eruptor: Zodiac Ore + Sundust + Fire Gem',
    statsNote: 'High-grade 9-pt Resonator/Eruptor reaches 110 ATK / 65 M.ATK; pairs cleanly with M67’s wide-radius Lightning Vortex.',
  },
  {
    id: 'forge-llyud-holy-lance',
    leader: 'Llyud',
    weapon: 'Holy Lance (or Luin / Buluc Chabtan)',
    book: 'Forbidden Grimoire (rb-14) / Hammer of Lightning (rb-12) / Anvil of Earth (rb-13)',
    highIngredients: 'Holy Lance: Adamant Ore + Sundust + Sundust · Luin: Pure Gold + Wyrm Bone + Storm Gem · Buluc Chabtan: Oakwood Log + Dragon Whisker + Earth Gem',
    statsNote: 'High-grade Holy Lance shreds undead & neutral foes at 110/65; complement M79’s Fire spread-damage Gungnir.',
  },
  {
    id: 'forge-balthier-polaris',
    leader: 'Balthier',
    weapon: 'Polaris (or Regulus)',
    book: 'Forbidden Grimoire (rb-14) / Anvil of Earth (rb-13)',
    highIngredients: 'Polaris: Zodiac Ore + Dragon Whisker + Demon Drink · Regulus: Pure Gold + Ruby + Earth Gem',
    statsNote: 'High-grade Polaris/Regulus hits 110/65 for non-Water matchups where M77’s Formalhaut (Fomalhaut) faces Water resistance.',
  },
  {
    id: 'forge-fran-raijoudou',
    leader: 'Fran',
    weapon: 'Raijoudou (or Perseus Bow)',
    book: 'Hammer of Lightning (rb-12) / Tempered in Ice (rb-11)',
    highIngredients: 'Raijoudou: Pure Gold + Dragon Whisker + Storm Gem · Perseus Bow: Oakwood Log + Wyvern Wing + Water Gem',
    statsNote: 'Elemental 110/65 High-grade bows rivaling M70’s neutral Sagittarius (100/50, Mag/Spd +10).',
  },
  {
    id: 'forge-ashe-caldera',
    leader: 'Ashe',
    weapon: 'Caldera (or Tumulus)',
    book: 'Forbidden Grimoire (rb-14) / Forged by Fire (rb-10)',
    highIngredients: 'Caldera: Bomb Crank + Ruby + Sundust · Tumulus: Bomb Crank + Demon Drink + Fire Gem',
    statsNote: '110/65 High-grade hand-bombs offering raw stat scaling alongside M74’s widened-radius Volcano.',
  },
  {
    id: 'forge-basch-save-the-queen',
    leader: 'Basch',
    weapon: 'Save the Queen (or Tyrfing / Galatyn)',
    book: 'Forbidden Grimoire (rb-14) / Hammer of Lightning (rb-12) / Tempered in Ice (rb-11)',
    highIngredients: 'Save the Queen: Adamant Ore ×3 · Tyrfing: Zodiac Ore + Wyvern Wing + Storm Gem · Galatyn: Diamond + Pearl + Water Gem',
    statsNote: 'Cu Sith forges WEAPONS ONLY (never armor/accessories). 9-pt Save the Queen hits 110/65 alongside M79’s wide-radius Excalibur.',
  },
];

export const ANASTASIA_SCALING: {
  baseStats: string;
  acquisition: string;
  perRunBonus: string;
  capNote: string;
} = {
  baseStats: '80 ATK / 40 M.ATK / 60 Attack Speed · Speed +15, +0 other stats (NOT a Cu Sith recipe!)',
  acquisition: "Story weapon automatically granted to Vaan after clearing Chapter 7's World of Illusion events (Mission 32 / 7-3: Where the Heart Lies).",
  perRunBonus: "In NA / EU releases, every complete Midlight's Deep run (defeating [[SPOILER:Midlight's Deep Final Boss|Yiazmat]] on Floor 10) permanently adds +10 to Weapon ATK, Weapon M.ATK, Strength, Magick, Stamina, Mind, and Speed (Attack Speed stays 60).",
  capNote: '10 clears reach 180 ATK (+100 added), 12 clears reach 200 displayed ATK, and 20 clears add +200 ATK (early GameFAQs guides mistakenly cited 10 clears / +200 ATK as a cap). Measured DS hardware testing proves every upgradeable stat caps at 999 (~92 clears for 999 ATK; 100 clears for +999 bonuses). Unavailable to upgrade in JP 2007.',
};

export const MATERIAL_FARM_ROUTES: MaterialFarmRoute[] = [
  {
    id: 'mat-everburn',
    materials: 'Everburn',
    bestSource: 'Gates of Shattered Time — Summoning Melee (plus Mission 56 node/reward)',
    tip: 'Equip Kytes’s Goblin Pouch for extra end-of-battle loot rolls when farming Everburn Essentials weapons.',
  },
  {
    id: 'mat-zodiac-diamond-gems',
    materials: 'Zodiac Ore, Diamond & Fire/Water/Storm/Earth Gems',
    bestSource: "Midlight's Deep Floor 6 (6 chests) & Floor 10 (Well of Whispered Oaths)",
    tip: 'Deploy Filo, Llyud, and Vaan on Floor 6 (2→3→Mid→bait 4→5→6→4) and equip Kytes’s Goblin Pouch on Floor 10 for bonus Diamond & Zodiac Ore.',
    editionOnly: 'na-eu',
  },
  {
    id: 'mat-adamant-scales-drink',
    materials: 'Adamant Ore, Emperor Scales & Demon Drink',
    bestSource: 'Feol Warren Free Battle Melees & Ch. 7–8 / M75–M76 scavenging nodes',
    tip: 'Repeatable Feol Warren Summoning & Monster Melees paired with Goblin Pouch steadily supply Adamant Ore for Save the Queen and Laevateinn.',
  },
  {
    id: 'mat-ruby-earth-gem',
    materials: 'Ruby & Earth Gem',
    bestSource: 'Dalmasca Estersand — Summoning Melee',
    tip: 'Also check desert mission nodes; prime route for Nirvana, Caldera, Regulus, and Anvil of Earth High-grade forges.',
  },
  {
    id: 'mat-pearl',
    materials: 'Pearl',
    bestSource: 'Oghu, the Veiled Isle — Summoning Melee (also M58 & M77)',
    tip: 'Water-aligned island drop required for Coral Blade (Pearl ×2), Whale Whisker, and Galatyn.',
  },
  {
    id: 'mat-wyrm-storm-sundust',
    materials: 'Wyrm Bone, Storm Gem & Sundust',
    bestSource: 'Dalmasca Estersand — Monster Melee',
    tip: 'Single most versatile Ivalice melee farm for Hammer of Lightning, Anvil of Earth, and Holy Lance (Sundust ×2).',
  },
  {
    id: 'mat-wyvern-wing',
    materials: 'Wyvern Wing',
    bestSource: "Heaven's Vigil — Summoning Melee (also Neverwood & Dalmasca Melees)",
    tip: 'Needed in High-grade quality for Nirvana, Perseus Bow, and Tyrfing.',
  },
  {
    id: 'mat-dragon-whisker',
    materials: 'Dragon Whisker',
    bestSource: 'Giza Plains — Monster Melee (also M68 & M73)',
    tip: 'Quick repeatable Ivalice skirmish supplying Polaris, Raijoudou, and Buluc Chabtan.',
  },
  {
    id: 'mat-bomb-crank',
    materials: 'Bomb Crank',
    bestSource: 'Ymir Qul Underground, Neverwood & Feol Warren — Summoning Melees (also M76)',
    tip: 'Essential High-grade volatile compound for Laevateinn, Tumulus, and Caldera.',
  },
  {
    id: 'mat-soul-powder',
    materials: 'Soul Powder',
    bestSource: 'Paramina Rift — Summoning Melee (also M30/M31/M38 nodes)',
    tip: 'Needed twice for Filo’s Forbidden Grimoire skyboard Resonator; bring Fire and Holy damage for Paramina foes.',
  },
];

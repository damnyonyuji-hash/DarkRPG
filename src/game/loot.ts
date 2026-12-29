import {
  ADVANCED_CLASSES,
  CLASS_META,
  DIFFICULTY_META,
  EQUIP_SLOTS,
  GEM_META,
  RARITY_META,
  RARITY_ORDER,
  gemStatValue,
  getDefaultEquippedSkills,
  getDefaultSkillRanks,
} from './constants';
import {
  Affix,
  CharacterSave,
  ComputedStats,
  Difficulty,
  EquipSlot,
  EquipmentItem,
  Gem,
  GemType,
  HeroClass,
  Rarity,
  StatKey,
} from './types';

let uidSeq = 1;
export function nextUid(prefix: string): string {
  uidSeq += 1;
  return `${prefix}_${Date.now().toString(36)}_${uidSeq}_${Math.floor(Math.random() * 999)}`;
}

const SLOT_BASE_STAT: Record<EquipSlot, StatKey> = {
  weapon: 'atk',
  helmet: 'hp',
  armor: 'armor',
  gloves: 'critChance',
  boots: 'moveSpeed',
  belt: 'hp',
  ring: 'critDmg',
  amulet: 'mp',
};

const SLOT_BASE_AMOUNT: Record<EquipSlot, [number, number]> = {
  weapon: [22, 8.2],
  helmet: [115, 42],
  armor: [26, 6.8],
  gloves: [5.5, 0.36],
  boots: [7, 0.32],
  belt: [105, 38],
  ring: [24, 1.8],
  amulet: [50, 12],
};

const NAME_PREFIX: Record<Rarity, string[]> = {
  common: ['Worn', 'Iron', 'Simple', 'Tattered', 'Crude'],
  uncommon: ['Sturdy', 'Tempered', 'Scout', 'Verdant', 'Keen'],
  rare: ['Sapphire', 'Arcane', 'Knightly', 'Storm', 'Shadow'],
  epic: ['Dread', 'Runic', 'Sovereign', 'Valkyrie', 'Void'],
  legendary: ['Solar', 'Dragon', 'Aether', 'Starforged', 'Immortal'],
  unique: ['Abyssal', 'Mythic', 'Bloodmoon', 'Cataclysm', 'Darkrise'],
};

const SLOT_NOUNS: Record<EquipSlot, string[]> = {
  weapon: ['Blade', 'Staff', 'Bow', 'Daggers'],
  helmet: ['Helm', 'Hood', 'Crown', 'Visor'],
  armor: ['Cuirass', 'Robe', 'Brigandine', 'Shroud'],
  gloves: ['Gauntlets', 'Wraps', 'Grips', 'Mitts'],
  boots: ['Greaves', 'Treads', 'Striders', 'Boots'],
  belt: ['Sash', 'Girdle', 'Cord', 'Belt'],
  ring: ['Signet', 'Band', 'Loop', 'Seal'],
  amulet: ['Talisman', 'Pendant', 'Charm', 'Medallion'],
};

const AFFIX_POOL: { stat: StatKey; base: number; perLvl: number }[] = [
  { stat: 'atk', base: 11, perLvl: 3.4 },
  { stat: 'hp', base: 64, perLvl: 22 },
  { stat: 'mp', base: 26, perLvl: 6.2 },
  { stat: 'armor', base: 9, perLvl: 2.8 },
  { stat: 'critChance', base: 3.0, perLvl: 0.2 },
  { stat: 'critDmg', base: 13, perLvl: 0.9 },
  { stat: 'attackSpeed', base: 4.5, perLvl: 0.22 },
  { stat: 'moveSpeed', base: 3.2, perLvl: 0.14 },
  { stat: 'mpRegen', base: 1.1, perLvl: 0.11 },
  { stat: 'goldFind', base: 8, perLvl: 0.6 },
];

export function rollRarity(difficulty: Difficulty, bonus = 0): Rarity {
  // Hardcore Darkrise-authentic rarity odds: Mythic & Legendary are genuinely scarce!
  const diffBonus = DIFFICULTY_META[difficulty].rarityBonus + bonus;
  const scale = 1 + diffBonus * 3.8; // Normal=1.0x, Fatal+MajorBoss≈2.8x
  const r = Math.random();
  const uniqueChance = Math.min(0.012, 0.0008 * Math.pow(scale, 1.55));
  const legChance = Math.min(0.052, 0.0045 * Math.pow(scale, 1.45));
  const epicChance = Math.min(0.14, 0.032 * Math.pow(scale, 1.25));
  const rareChance = Math.min(0.28, 0.115 * Math.pow(scale, 1.1));
  const uncommonChance = Math.min(0.36, 0.28 + diffBonus * 0.12);

  if (r < uniqueChance) return 'unique';
  if (r < uniqueChance + legChance) return 'legendary';
  if (r < uniqueChance + legChance + epicChance) return 'epic';
  if (r < uniqueChance + legChance + epicChance + rareChance) return 'rare';
  if (r < uniqueChance + legChance + epicChance + rareChance + uncommonChance) return 'uncommon';
  return 'common';
}

export function rollWeightedRarity(weights: Record<Rarity, number>): Rarity {
  const total = RARITY_ORDER.reduce((sum, r) => sum + Math.max(0, weights[r] || 0), 0);
  if (total <= 0) return 'common';
  let roll = Math.random() * total;
  for (const r of RARITY_ORDER) {
    roll -= Math.max(0, weights[r] || 0);
    if (roll <= 0) return r;
  }
  return 'common';
}

export function generateAffixes(level: number, rarity: Rarity, excludeStat: StatKey): Affix[] {
  const meta = RARITY_META[rarity];
  const candidates = AFFIX_POOL.filter((a) => a.stat !== excludeStat);
  const chosen: Affix[] = [];
  for (let i = 0; i < meta.affixCount && candidates.length > 0; i++) {
    const idx = Math.floor(Math.random() * candidates.length);
    const pick = candidates.splice(idx, 1)[0];
    const variance = 0.8 + Math.random() * 0.45;
    let raw = (pick.base + pick.perLvl * level) * (0.7 + meta.mult * 0.35) * variance;
    if (pick.stat === 'critChance') raw = Math.min(18, Math.round(raw * 10) / 10);
    else if (pick.stat === 'attackSpeed') raw = Math.min(20, Math.round(raw * 10) / 10);
    else if (pick.stat === 'moveSpeed') raw = Math.min(14, Math.round(raw * 10) / 10);
    else if (pick.stat === 'mpRegen') raw = Math.round(raw * 10) / 10;
    else raw = Math.max(1, Math.round(raw));
    chosen.push({ stat: pick.stat, value: raw });
  }
  return chosen;
}

export function generateItem(
  level: number,
  difficulty: Difficulty,
  opts?: { slot?: EquipSlot; rarity?: Rarity; heroClass?: HeroClass; rarityBonus?: number }
): EquipmentItem {
  const slot = opts?.slot ?? EQUIP_SLOTS[Math.floor(Math.random() * EQUIP_SLOTS.length)];
  const rarity = opts?.rarity ?? rollRarity(difficulty, opts?.rarityBonus ?? 0);
  const meta = RARITY_META[rarity];
  const baseStatKey = SLOT_BASE_STAT[slot];
  const [b0, bLvl] = SLOT_BASE_AMOUNT[slot];
  const variance = 0.88 + Math.random() * 0.28;
  let baseVal = (b0 + bLvl * level) * meta.mult * variance;
  if (baseStatKey === 'critChance') baseVal = Math.min(22, Math.round(baseVal * 10) / 10);
  else if (baseStatKey === 'moveSpeed') baseVal = Math.min(18, Math.round(baseVal * 10) / 10);
  else baseVal = Math.max(2, Math.round(baseVal));

  const prefixes = NAME_PREFIX[rarity];
  const prefix = prefixes[Math.floor(Math.random() * prefixes.length)];
  let noun = SLOT_NOUNS[slot][Math.floor(Math.random() * SLOT_NOUNS[slot].length)];
  if (slot === 'weapon' && opts?.heroClass) {
    noun = CLASS_META[opts.heroClass].weaponPrefix;
  }

  const startSockets =
    rarity === 'common'
      ? 0
      : Math.random() < 0.45
      ? 1
      : rarity === 'legendary' || rarity === 'unique'
      ? 2
      : 0;
  const maxSockets = Math.min(meta.maxSockets, Math.max(startSockets, 1 + (RARITY_ORDER.indexOf(rarity) >= 2 ? 1 : 0) + (RARITY_ORDER.indexOf(rarity) >= 3 ? 1 : 0)));

  return {
    id: nextUid('eq'),
    name: `${prefix} ${noun}`,
    slot,
    rarity,
    level: Math.max(1, Math.round(level)),
    enhance: 0,
    enhancePity: 0,
    baseStat: { stat: baseStatKey, value: baseVal },
    affixes: generateAffixes(level, rarity, baseStatKey),
    maxSockets: Math.min(3, maxSockets),
    sockets: Array.from({ length: Math.min(startSockets, maxSockets) }, () => null),
    classHint: slot === 'weapon' ? opts?.heroClass : undefined,
  };
}

export function generateGem(tier?: number): Gem {
  const types: GemType[] = ['ruby', 'sapphire', 'emerald', 'topaz', 'amethyst'];
  const type = types[Math.floor(Math.random() * types.length)];
  const rolledTier = tier ?? (Math.random() < 0.7 ? 1 : Math.random() < 0.8 ? 2 : 3);
  return {
    id: nextUid('gem'),
    type,
    tier: Math.max(1, Math.min(5, rolledTier)),
  };
}

export function getEnhancedValue(baseValue: number, enhance: number): number {
  const mult = 1 + enhance * 0.22;
  return baseValue < 25 ? Math.round(baseValue * mult * 10) / 10 : Math.round(baseValue * mult);
}

export function enhanceSuccessChance(currentEnhance: number, pity: number): number {
  const table = [95, 85, 72, 60, 48, 38, 30, 23, 18, 14, 10, 8, 6, 4, 2];
  const base = table[Math.min(table.length - 1, currentEnhance)] ?? 2;
  const pityBonus = Math.min(20, pity * 4);
  return Math.min(100, base + pityBonus);
}

export function enhanceGoldCost(item: EquipmentItem): number {
  const rIdx = RARITY_ORDER.indexOf(item.rarity) + 1;
  return Math.round((75 + item.level * 28) * (1 + item.enhance * 0.85) * (0.7 + rIdx * 0.36));
}

export function enhanceShardCost(item: EquipmentItem): number {
  if (item.enhance < 2) return 0;
  const rIdx = RARITY_ORDER.indexOf(item.rarity);
  return Math.max(1, Math.round((item.enhance - 1) * (1.2 + rIdx * 0.55)));
}

export function enhanceDiamondCost(item: EquipmentItem): number {
  if (item.enhance < 7) return 0;
  const rIdx = RARITY_ORDER.indexOf(item.rarity);
  return Math.max(1, Math.round((item.enhance - 6) * (0.8 + rIdx * 0.45)));
}

export function reforgeGoldCost(item: EquipmentItem): number {
  const rIdx = RARITY_ORDER.indexOf(item.rarity) + 1;
  return Math.round((110 + item.level * 26) * (0.75 + rIdx * 0.48));
}

export function reforgeShardCost(item: EquipmentItem): number {
  const rIdx = RARITY_ORDER.indexOf(item.rarity);
  return [1, 2, 4, 9, 18, 36][rIdx] ?? 1;
}

export function craftGearCost(level: number, tier: 'standard' | 'masterwork'): { gold: number; shards: number; diamonds: number } {
  if (tier === 'standard') {
    return { gold: Math.round(180 + level * 42), shards: 10 + Math.floor(level * 0.4), diamonds: 0 };
  }
  return { gold: Math.round(520 + level * 95), shards: 35 + Math.floor(level * 1.1), diamonds: 18 };
}

export function computeHeroStats(save: CharacterSave): ComputedStats {
  const cls = CLASS_META[save.heroClass];
  const lvl = save.level - 1;

  let atk = cls.baseAtk + lvl * cls.atkPerLvl;
  let maxHp = cls.baseHp + lvl * cls.hpPerLvl;
  let maxMp = cls.baseMp + lvl * cls.mpPerLvl;
  let armor = cls.baseArmor + lvl * cls.armorPerLvl;
  let critChance = cls.baseCrit;
  let critDmg = 160;
  let attackSpeedPct = 0;
  let moveSpeedPct = 0;
  let mpRegen = cls.baseMpRegen;
  let goldFind = 0;

  const applyStat = (stat: StatKey, val: number) => {
    switch (stat) {
      case 'atk':
        atk += val;
        break;
      case 'hp':
        maxHp += val;
        break;
      case 'mp':
        maxMp += val;
        break;
      case 'armor':
        armor += val;
        break;
      case 'critChance':
        critChance += val;
        break;
      case 'critDmg':
        critDmg += val;
        break;
      case 'attackSpeed':
        attackSpeedPct += val;
        break;
      case 'moveSpeed':
        moveSpeedPct += val;
        break;
      case 'mpRegen':
        mpRegen += val;
        break;
      case 'goldFind':
        goldFind += val;
        break;
    }
  };

  for (const slot of EQUIP_SLOTS) {
    const item = save.equipped[slot];
    if (!item) continue;
    applyStat(item.baseStat.stat, getEnhancedValue(item.baseStat.value, item.enhance));
    for (const af of item.affixes) {
      applyStat(af.stat, af.value);
    }
    for (const gem of item.sockets) {
      if (!gem) continue;
      applyStat(GEM_META[gem.type].stat, gemStatValue(gem.type, gem.tier));
    }
  }

  // Gear Set Resonance bonus (rewards filling all 8 slots & upgrading rarity!)
  const setBonus = getGearSetBonus(save);
  atk *= 1 + setBonus.atkPct / 100;
  maxHp *= 1 + setBonus.hpPct / 100;
  armor *= 1 + setBonus.armorPct / 100;
  critChance += setBonus.critBonus;

  // Apply Advanced Class awakening multipliers (Shadow Monarch, Dragon Knight, Archmage, etc.)
  const adv =
    save.advancedClass && ADVANCED_CLASSES[save.advancedClass]?.baseClass === save.heroClass
      ? ADVANCED_CLASSES[save.advancedClass]
      : null;
  if (adv) {
    atk *= adv.statMult.atk;
    maxHp *= adv.statMult.hp;
    maxMp *= adv.statMult.mp;
    armor *= adv.statMult.armor;
    critChance += adv.statMult.critChance;
    critDmg += adv.statMult.critDmg;
    mpRegen *= adv.statMult.mpRegen;
  }

  critChance = Math.min(85, Math.max(5, Math.round(critChance * 10) / 10));
  const attackSpeed = Math.min(2.2, Math.max(0.8, 1 + attackSpeedPct / 100));
  const moveSpeed = Math.min(1.8, Math.max(0.85, cls.baseSpeed * (1 + moveSpeedPct / 100)));

  const power = Math.round(
    atk * 3.2 +
      maxHp * 0.28 +
      armor * 2.1 +
      critChance * 14 +
      critDmg * 2.5 +
      attackSpeedPct * 12
  );

  return {
    atk: Math.round(atk),
    maxHp: Math.round(maxHp),
    maxMp: Math.round(maxMp),
    armor: Math.round(armor),
    critChance,
    critDmg: Math.round(critDmg),
    attackSpeed,
    moveSpeed,
    mpRegen: Math.round(mpRegen * 10) / 10,
    goldFind: Math.round(goldFind),
    power,
  };
}

export function itemPowerScore(item: EquipmentItem): number {
  const weights: Record<StatKey, number> = {
    atk: 3.5,
    hp: 0.3,
    mp: 0.4,
    armor: 2.2,
    critChance: 15,
    critDmg: 2.5,
    attackSpeed: 10,
    moveSpeed: 8,
    mpRegen: 9,
    goldFind: 1.5,
  };
  let s = getEnhancedValue(item.baseStat.value, item.enhance) * weights[item.baseStat.stat];
  for (const af of item.affixes) {
    s += af.value * weights[af.stat];
  }
  for (const g of item.sockets) {
    if (g) s += gemStatValue(g.type, g.tier) * weights[GEM_META[g.type].stat];
  }
  return Math.round(s);
}

export function createStarterSave(heroClass: HeroClass): CharacterSave {
  const starterWeapon = generateItem(1, 'normal', {
    slot: 'weapon',
    rarity: 'common',
    heroClass,
  });
  const starterArmor = generateItem(1, 'normal', {
    slot: 'armor',
    rarity: 'common',
    heroClass,
  });
  starterArmor.sockets = [];
  starterArmor.maxSockets = 1;

  return {
    heroClass,
    level: 1,
    xp: 0,
    xpToNext: 120,
    gold: 130,
    diamonds: 8,
    hpPotions: 3,
    mpPotions: 2,
    socketDrills: 1,
    forgeShards: 4,
    equipped: {
      weapon: starterWeapon,
      armor: starterArmor,
    },
    inventory: [
      generateItem(1, 'normal', { slot: 'helmet', rarity: 'common', heroClass }),
    ],
    gems: [
      { id: nextUid('gem'), type: 'ruby', tier: 1 },
      { id: nextUid('gem'), type: 'emerald', tier: 1 },
    ],
    unlockedLocation: { normal: 1, hard: 1, fatal: 1 },
    clearedCount: { normal: 0, hard: 0, fatal: 0 },
    totalKills: 0,
    defectiveKills: 0,
    bossKills: 0,
    difficulty: 'normal',
    lastLocation: 1,
    skillPoints: 0,
    skillRanks: getDefaultSkillRanks(heroClass),
    equippedSkills: getDefaultEquippedSkills(heroClass),
    currentTownId: 'oakhaven',
    acceptedQuests: ['q_oak_1'],
    claimedQuests: [],
    nextBattleBuffs: {},
    shopRefreshSeed: 0,
    shopBoughtKeys: [],
    shopStockTier: 1,
    skillBooks: { common: 1, uncommon: 0, rare: 0, epic: 0, legendary: 0, unique: 0 },
  };
}

export interface GearSetBonus {
  equippedCount: number;
  avgRarityIdx: number;
  rarityBonusPct: number;
  atkPct: number;
  hpPct: number;
  armorPct: number;
  critBonus: number;
  nextCount: number | null;
  nextDesc: string | null;
}

export function getGearSetBonus(save: CharacterSave): GearSetBonus {
  const equippedItems = EQUIP_SLOTS.map((sl) => save.equipped[sl]).filter(
    (it): it is EquipmentItem => Boolean(it)
  );
  const count = equippedItems.length;
  const avgRarityIdx =
    count > 0
      ? equippedItems.reduce((acc, it) => acc + RARITY_ORDER.indexOf(it.rarity), 0) / count
      : 0;

  let baseAtk = 0;
  let baseHp = 0;
  let baseArm = 0;
  let crit = 0;
  let nextCount: number | null = 2;
  let nextDesc: string | null = '+6% ATK/HP';

  if (count >= 8) {
    baseAtk = 36;
    baseHp = 34;
    baseArm = 28;
    crit = 10;
    nextCount = null;
    nextDesc = null;
  } else if (count >= 6) {
    baseAtk = 24;
    baseHp = 24;
    baseArm = 18;
    crit = 5;
    nextCount = 8;
    nextDesc = '+36% ATK, +34% HP, +28% ARM, +10% CRIT';
  } else if (count >= 4) {
    baseAtk = 14;
    baseHp = 14;
    baseArm = 10;
    crit = 0;
    nextCount = 6;
    nextDesc = '+24% ATK/HP, +18% ARM, +5% CRIT';
  } else if (count >= 2) {
    baseAtk = 6;
    baseHp = 6;
    baseArm = 0;
    crit = 0;
    nextCount = 4;
    nextDesc = '+14% ATK/HP, +10% ARM';
  }

  let rarityBonusPct = 0;
  if (count >= 4) {
    if (avgRarityIdx >= 4) rarityBonusPct = 28;
    else if (avgRarityIdx >= 3) rarityBonusPct = 18;
    else if (avgRarityIdx >= 2) rarityBonusPct = 10;
    else if (avgRarityIdx >= 1) rarityBonusPct = 5;
  }

  return {
    equippedCount: count,
    avgRarityIdx,
    rarityBonusPct,
    atkPct: baseAtk + rarityBonusPct,
    hpPct: baseHp + rarityBonusPct,
    armorPct: baseArm + (rarityBonusPct >= 10 ? Math.round(rarityBonusPct * 0.5) : 0),
    critBonus: crit,
    nextCount,
    nextDesc,
  };
}

export interface ShopGearOffer {
  key: string;
  tag: string;
  item: EquipmentItem;
  cost: number;
  currency: 'gold' | 'diamonds';
}

export function getShopStockTier(save: CharacterSave): number {
  const unlocked = save.unlockedLocation?.[save.difficulty] ?? 1;
  return Math.max(1, Math.floor(Math.max(save.level, unlocked) / 2));
}

function seededRandFactory(seedInit: number): () => number {
  let s = (seedInit >>> 0) || 1;
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function makeSeededShopItem(
  rand: () => number,
  level: number,
  slot: EquipSlot,
  rarity: Rarity,
  heroClass: HeroClass,
  idKey: string
): EquipmentItem {
  const meta = RARITY_META[rarity];
  const baseStatKey = SLOT_BASE_STAT[slot];
  const [b0, bLvl] = SLOT_BASE_AMOUNT[slot];
  const variance = 0.96 + rand() * 0.22; // Merchant sells crisp high-roll stock!
  let baseVal = (b0 + bLvl * level) * meta.mult * variance;
  if (baseStatKey === 'critChance') baseVal = Math.min(24, Math.round(baseVal * 10) / 10);
  else if (baseStatKey === 'moveSpeed') baseVal = Math.min(18, Math.round(baseVal * 10) / 10);
  else baseVal = Math.max(3, Math.round(baseVal));

  const prefixes = NAME_PREFIX[rarity];
  const prefix = prefixes[Math.floor(rand() * prefixes.length)];
  const nouns = SLOT_NOUNS[slot];
  const noun =
    slot === 'weapon' ? CLASS_META[heroClass].weaponPrefix : nouns[Math.floor(rand() * nouns.length)];

  const candidates = AFFIX_POOL.filter((a) => a.stat !== baseStatKey);
  const affixes: Affix[] = [];
  for (let i = 0; i < meta.affixCount && candidates.length > 0; i++) {
    const idx = Math.floor(rand() * candidates.length);
    const pick = candidates.splice(idx, 1)[0];
    const afVar = 0.9 + rand() * 0.35;
    let raw = (pick.base + pick.perLvl * level) * (0.72 + meta.mult * 0.36) * afVar;
    if (pick.stat === 'critChance') raw = Math.min(18, Math.round(raw * 10) / 10);
    else if (pick.stat === 'attackSpeed') raw = Math.min(20, Math.round(raw * 10) / 10);
    else if (pick.stat === 'moveSpeed') raw = Math.min(14, Math.round(raw * 10) / 10);
    else if (pick.stat === 'mpRegen') raw = Math.round(raw * 10) / 10;
    else raw = Math.max(1, Math.round(raw));
    affixes.push({ stat: pick.stat, value: raw });
  }

  const rIdx = RARITY_ORDER.indexOf(rarity);
  const startSockets = rIdx >= 4 ? 2 : rIdx >= 1 ? 1 : 0;
  const maxSockets = Math.min(meta.maxSockets, Math.max(startSockets, rIdx >= 3 ? 3 : rIdx >= 2 ? 2 : 1));

  return {
    id: `shop_${idKey}`,
    name: `${prefix} ${noun}`,
    slot,
    rarity,
    level: Math.max(1, Math.round(level)),
    enhance: 0,
    enhancePity: 0,
    baseStat: { stat: baseStatKey, value: baseVal },
    affixes,
    maxSockets,
    sockets: Array.from({ length: startSockets }, () => null),
    classHint: slot === 'weapon' ? heroClass : undefined,
  };
}

export function generateShopGearOffers(save: CharacterSave): ShopGearOffer[] {
  const tier = getShopStockTier(save);
  const refresh = save.shopRefreshSeed ?? 0;
  const unlocked = save.unlockedLocation?.[save.difficulty] ?? 1;
  const itemLevel = Math.max(1, Math.max(save.level, unlocked) + 1);
  const clsHash = save.heroClass.split('').reduce((a, c) => a * 31 + c.charCodeAt(0), 7);
  const rand = seededRandFactory(clsHash * 7919 + tier * 104729 + refresh * 31337);

  const wRarity: Rarity = tier >= 8 ? 'epic' : tier >= 3 ? 'rare' : 'uncommon';
  const aRarity: Rarity = tier >= 9 ? 'epic' : tier >= 4 ? 'rare' : 'uncommon';
  const accRarity: Rarity = tier >= 7 ? 'epic' : tier >= 2 ? 'rare' : 'uncommon';
  const featRarity: Rarity = tier >= 10 ? 'legendary' : tier >= 3 ? 'epic' : 'rare';

  const defSlot: EquipSlot = rand() < 0.55 ? 'armor' : 'helmet';
  const accSlot: EquipSlot = rand() < 0.5 ? 'ring' : 'amulet';
  const featPool: EquipSlot[] = ['weapon', 'gloves', 'boots', 'belt', 'ring', 'amulet'];
  const featSlot = featPool[Math.floor(rand() * featPool.length)];

  const keyPrefix = `${tier}_${refresh}`;
  const goldCost = (rarity: Rarity, mult = 1) => {
    const rIdx = RARITY_ORDER.indexOf(rarity);
    const base = [420, 720, 1450, 2900, 6200, 12500][rIdx] ?? 720;
    return Math.round((base + itemLevel * (65 + rIdx * 38)) * mult);
  };

  return [
    {
      key: `${keyPrefix}_wep`,
      tag: 'CLASS WEAPON',
      item: makeSeededShopItem(rand, itemLevel, 'weapon', wRarity, save.heroClass, `${keyPrefix}_wep`),
      cost: goldCost(wRarity, 1.0),
      currency: 'gold',
    },
    {
      key: `${keyPrefix}_def`,
      tag: 'DEFENSE GEAR',
      item: makeSeededShopItem(rand, itemLevel, defSlot, aRarity, save.heroClass, `${keyPrefix}_def`),
      cost: goldCost(aRarity, 0.92),
      currency: 'gold',
    },
    {
      key: `${keyPrefix}_acc`,
      tag: 'ACCESSORY',
      item: makeSeededShopItem(rand, itemLevel, accSlot, accRarity, save.heroClass, `${keyPrefix}_acc`),
      cost: goldCost(accRarity, 0.88),
      currency: 'gold',
    },
    {
      key: `${keyPrefix}_feat`,
      tag: 'MASTERWORK',
      item: makeSeededShopItem(rand, itemLevel + 1, featSlot, featRarity, save.heroClass, `${keyPrefix}_feat`),
      cost: featRarity === 'legendary' ? 95 : featRarity === 'epic' ? 42 : 22,
      currency: 'diamonds',
    },
  ];
}

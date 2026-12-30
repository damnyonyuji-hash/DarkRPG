import {
  AdvancedClassId,
  AdvancedClassMeta,
  BiomeId,
  CharacterSave,
  Difficulty,
  EquipSlot,
  FactionId,
  GemType,
  HeroClass,
  LocationDef,
  Rarity,
  SkillDef,
  SkillFusionDef,
  StatKey,
  StoryQuestDef,
  TownDef,
  TownId,
} from './types';

export const EQUIP_SLOTS: EquipSlot[] = [
  'weapon',
  'helmet',
  'armor',
  'gloves',
  'boots',
  'belt',
  'ring',
  'amulet',
];

export const SLOT_LABELS: Record<EquipSlot, string> = {
  weapon: 'Weapon',
  helmet: 'Helmet',
  armor: 'Armor',
  gloves: 'Gloves',
  boots: 'Boots',
  belt: 'Belt',
  ring: 'Ring',
  amulet: 'Amulet',
};

export const RARITY_ORDER: Rarity[] = [
  'common',
  'uncommon',
  'rare',
  'epic',
  'legendary',
  'unique',
];

export const RARITY_META: Record<
  Rarity,
  {
    label: string;
    color: string;
    bg: string;
    border: string;
    mult: number;
    affixCount: number;
    maxSockets: number;
    salvageGold: number;
    salvageDiamonds: number;
    salvageShards: number;
  }
> = {
  common: {
    label: 'Common',
    color: '#b8c0d4',
    bg: 'rgba(120,130,155,0.16)',
    border: '#636c85',
    mult: 1.0,
    affixCount: 1,
    maxSockets: 1,
    salvageGold: 12,
    salvageDiamonds: 0,
    salvageShards: 1,
  },
  uncommon: {
    label: 'Uncommon',
    color: '#4ade80',
    bg: 'rgba(34,197,94,0.14)',
    border: '#2e8b57',
    mult: 1.24,
    affixCount: 2,
    maxSockets: 2,
    salvageGold: 28,
    salvageDiamonds: 0,
    salvageShards: 2,
  },
  rare: {
    label: 'Rare',
    color: '#38bdf8',
    bg: 'rgba(56,189,248,0.15)',
    border: '#2579b8',
    mult: 1.55,
    affixCount: 3,
    maxSockets: 2,
    salvageGold: 60,
    salvageDiamonds: 0,
    salvageShards: 5,
  },
  epic: {
    label: 'Epic',
    color: '#c084fc',
    bg: 'rgba(192,132,252,0.16)',
    border: '#8b4ac9',
    mult: 1.98,
    affixCount: 4,
    maxSockets: 3,
    salvageGold: 130,
    salvageDiamonds: 1,
    salvageShards: 12,
  },
  legendary: {
    label: 'Legendary',
    color: '#fbbf24',
    bg: 'rgba(251,191,36,0.16)',
    border: '#c78a1b',
    mult: 2.58,
    affixCount: 4,
    maxSockets: 3,
    salvageGold: 280,
    salvageDiamonds: 3,
    salvageShards: 30,
  },
  unique: {
    label: 'Mythic',
    color: '#fb7185',
    bg: 'rgba(244,63,94,0.18)',
    border: '#be2646',
    mult: 3.3,
    affixCount: 5,
    maxSockets: 3,
    salvageGold: 550,
    salvageDiamonds: 8,
    salvageShards: 75,
  },
};

export const GEM_META: Record<
  GemType,
  { name: string; color: string; glow: string; stat: StatKey; perTier: number; label: string }
> = {
  ruby: {
    name: 'Ruby',
    color: '#f43f5e',
    glow: '#fda4af',
    stat: 'atk',
    perTier: 16,
    label: 'ATK',
  },
  sapphire: {
    name: 'Sapphire',
    color: '#38bdf8',
    glow: '#bae6fd',
    stat: 'mp',
    perTier: 28,
    label: 'MP',
  },
  emerald: {
    name: 'Emerald',
    color: '#22c55e',
    glow: '#86efac',
    stat: 'hp',
    perTier: 90,
    label: 'HP',
  },
  topaz: {
    name: 'Topaz',
    color: '#facc15',
    glow: '#fef08a',
    stat: 'critChance',
    perTier: 3.2,
    label: 'CRIT%',
  },
  amethyst: {
    name: 'Amethyst',
    color: '#a855f7',
    glow: '#e9d5ff',
    stat: 'armor',
    perTier: 18,
    label: 'ARM',
  },
};

export const GEM_TIER_NAMES = ['Cracked', 'Flawed', 'Standard', 'Flawless', 'Radiant'];

export function gemStatValue(type: GemType, tier: number): number {
  const meta = GEM_META[type];
  const scale = [1, 2.2, 4.4, 8.2, 14.5][Math.max(0, Math.min(4, tier - 1))];
  return Math.round(meta.perTier * scale * 10) / 10;
}

export const STAT_LABELS: Record<StatKey, string> = {
  atk: 'ATK',
  hp: 'HP',
  mp: 'MP',
  armor: 'Armor',
  critChance: 'Crit Rate',
  critDmg: 'Crit DMG',
  attackSpeed: 'ATK Spd',
  moveSpeed: 'Move Spd',
  mpRegen: 'MP Regen',
  goldFind: 'Gold Find',
};

export function formatStatValue(stat: StatKey, val: number): string {
  if (stat === 'critChance' || stat === 'critDmg' || stat === 'attackSpeed' || stat === 'moveSpeed' || stat === 'goldFind') {
    return `${val % 1 === 0 ? val : val.toFixed(1)}%`;
  }
  if (stat === 'mpRegen') {
    return `+${val.toFixed(1)}/s`;
  }
  return `+${Math.round(val)}`;
}

export const DIFFICULTY_META: Record<
  Difficulty,
  {
    label: string;
    color: string;
    hpMult: number;
    dmgMult: number;
    lootMult: number;
    rarityBonus: number;
    defectiveChance: number;
    levelOffset: number;
  }
> = {
  normal: {
    label: 'Normal',
    color: '#4ade80',
    hpMult: 1.0,
    dmgMult: 1.0,
    lootMult: 1.0,
    rarityBonus: 0,
    defectiveChance: 0.1,
    levelOffset: 0,
  },
  hard: {
    label: 'Hard',
    color: '#fbbf24',
    hpMult: 2.35,
    dmgMult: 1.75,
    lootMult: 1.85,
    rarityBonus: 0.08,
    defectiveChance: 0.17,
    levelOffset: 15,
  },
  fatal: {
    label: 'Fatal',
    color: '#fb7185',
    hpMult: 5.1,
    dmgMult: 2.85,
    lootMult: 3.2,
    rarityBonus: 0.18,
    defectiveChance: 0.25,
    levelOffset: 35,
  },
};

export interface ClassMeta {
  id: HeroClass;
  name: string;
  role: string;
  strength: string;
  weakness: string;
  primaryColor: string;
  accentColor: string;
  baseHp: number;
  baseMp: number;
  baseAtk: number;
  baseArmor: number;
  baseCrit: number;
  baseSpeed: number;
  baseMpRegen: number;
  hpPerLvl: number;
  mpPerLvl: number;
  atkPerLvl: number;
  armorPerLvl: number;
  weaponPrefix: string;
  skills: SkillDef[];
}

export const HERO_CLASSES: HeroClass[] = [
  'mage',
  'warrior',
  'archer',
  'rogue',
  'paladin',
  'necromancer',
  'berserker',
  'gunner',
  'druid',
  'monk',
  'valkyrie',
  'pyromancer',
];

export const CLASS_META: Record<HeroClass, ClassMeta> = {
  mage: {
    id: 'mage',
    name: 'Mage',
    role: 'Arcane Artillery',
    strength: 'Massive AoE & spell bursts',
    weakness: 'Lower base armor & HP',
    primaryColor: '#7c3aed',
    accentColor: '#38bdf8',
    baseHp: 460,
    baseMp: 240,
    baseAtk: 42,
    baseArmor: 16,
    baseCrit: 14,
    baseSpeed: 1.04,
    baseMpRegen: 13.5,
    hpPerLvl: 54,
    mpPerLvl: 18,
    atkPerLvl: 8.5,
    armorPerLvl: 2.2,
    weaponPrefix: 'Staff',
    skills: [
      {
        id: 'arcane_bolt',
        name: 'Arcane Bolt',
        shortName: 'Bolt',
        desc: 'Piercing arcane orb',
        manaCost: 0,
        cooldown: 0.28,
        accent: '#0ea5e9',
        glow: '#7dd3fc',
        icon: 'bolt',
        slotIndex: 0,
        tier: 1,
        branch: 'core',
        maxRank: 5,
        effectTag: 'Pierce',
      },
      {
        id: 'frost_nova',
        name: 'Frost Nova',
        shortName: 'Nova',
        desc: 'Freeze & shatter nearby foes',
        manaCost: 18,
        cooldown: 3.4,
        accent: '#06b6d4',
        glow: '#a5f3fc',
        icon: 'frost',
        slotIndex: 1,
        tier: 1,
        branch: 'core',
        maxRank: 5,
        effectTag: 'Freeze',
      },
      {
        id: 'chain_lightning',
        name: 'Chain Lightning',
        shortName: 'Chain',
        desc: 'Arcs across up to 5 enemies',
        manaCost: 28,
        cooldown: 4.0,
        accent: '#3b82f6',
        glow: '#bfdbfe',
        icon: 'chain',
        slotIndex: 2,
        tier: 2,
        branch: 'offense',
        maxRank: 5,
        requires: 'arcane_bolt',
        effectTag: 'Arc x5',
      },
      {
        id: 'ice_lance',
        name: 'Ice Lance',
        shortName: 'Lance',
        desc: '3 crystalline spears piercing & slowing',
        manaCost: 22,
        cooldown: 3.2,
        accent: '#22d3ee',
        glow: '#cffafe',
        icon: 'lance_ice',
        slotIndex: -1,
        tier: 2,
        branch: 'offense',
        maxRank: 5,
        requires: 'frost_nova',
        effectTag: '3x Chill',
      },
      {
        id: 'aether_shield',
        name: 'Aether Shield',
        shortName: 'Shield',
        desc: 'Barrier + spell power surge',
        manaCost: 24,
        cooldown: 7.5,
        accent: '#a855f7',
        glow: '#e9d5ff',
        icon: 'shield',
        slotIndex: 3,
        tier: 2,
        branch: 'utility',
        maxRank: 5,
        requires: 'frost_nova',
        effectTag: 'Barrier',
      },
      {
        id: 'meteor_storm',
        name: 'Meteor Storm',
        shortName: 'Meteor',
        desc: 'Rains blazing meteors ahead',
        manaCost: 52,
        cooldown: 8.5,
        accent: '#ea580c',
        glow: '#fde047',
        icon: 'meteor',
        slotIndex: 4,
        tier: 3,
        branch: 'offense',
        maxRank: 5,
        requires: 'chain_lightning',
        effectTag: 'AoE Fire',
      },
      {
        id: 'blizzard_zone',
        name: 'Blizzard Field',
        shortName: 'Blizz',
        desc: 'Freezing storm zone shredding enemies',
        manaCost: 44,
        cooldown: 8.0,
        accent: '#0891b2',
        glow: '#a5f3fc',
        icon: 'blizzard',
        slotIndex: -1,
        tier: 3,
        branch: 'offense',
        maxRank: 5,
        requires: 'ice_lance',
        effectTag: 'Zone DoT',
      },
      {
        id: 'arcane_nova',
        name: 'Arcane Nova',
        shortName: 'Pulse',
        desc: 'Radial beam blast + restores MP',
        manaCost: 34,
        cooldown: 6.5,
        accent: '#c084fc',
        glow: '#f5d0fe',
        icon: 'nova_arcane',
        slotIndex: -1,
        tier: 3,
        branch: 'utility',
        maxRank: 5,
        requires: 'aether_shield',
        effectTag: 'MP Gain',
      },
    ],
  },
  warrior: {
    id: 'warrior',
    name: 'Warrior',
    role: 'Iron Vanguard',
    strength: 'High HP, armor & knockback',
    weakness: 'Short attack reach',
    primaryColor: '#b91c1c',
    accentColor: '#f59e0b',
    baseHp: 760,
    baseMp: 140,
    baseAtk: 38,
    baseArmor: 34,
    baseCrit: 12,
    baseSpeed: 1.0,
    baseMpRegen: 9.5,
    hpPerLvl: 96,
    mpPerLvl: 9,
    atkPerLvl: 7.6,
    armorPerLvl: 4.5,
    weaponPrefix: 'Greatsword',
    skills: [
      {
        id: 'cleave',
        name: 'Cleaving Strike',
        shortName: 'Slash',
        desc: 'Wide sweeping sword arc',
        manaCost: 0,
        cooldown: 0.3,
        accent: '#dc2626',
        glow: '#fca5a5',
        icon: 'slash',
        slotIndex: 0,
        tier: 1,
        branch: 'core',
        maxRank: 5,
        effectTag: 'Cleave',
      },
      {
        id: 'shield_bash',
        name: 'Shield Bash',
        shortName: 'Bash',
        desc: 'Dash slam that stuns foes',
        manaCost: 14,
        cooldown: 3.0,
        accent: '#d97706',
        glow: '#fcd34d',
        icon: 'bash',
        slotIndex: 1,
        tier: 1,
        branch: 'core',
        maxRank: 5,
        effectTag: 'Stun',
      },
      {
        id: 'whirlwind',
        name: 'Whirlwind',
        shortName: 'Spin',
        desc: 'Spinning blade storm',
        manaCost: 26,
        cooldown: 5.0,
        accent: '#f97316',
        glow: '#fed7aa',
        icon: 'whirl',
        slotIndex: 2,
        tier: 2,
        branch: 'offense',
        maxRank: 5,
        requires: 'cleave',
        effectTag: 'Spin AoE',
      },
      {
        id: 'blade_wave',
        name: 'Tempest Wave',
        shortName: 'Wave',
        desc: 'Launches twin steel shockwaves',
        manaCost: 20,
        cooldown: 3.5,
        accent: '#f43f5e',
        glow: '#fecdd3',
        icon: 'blade_wave',
        slotIndex: -1,
        tier: 2,
        branch: 'offense',
        maxRank: 5,
        requires: 'cleave',
        effectTag: 'Ranged',
      },
      {
        id: 'iron_resolve',
        name: 'Iron Resolve',
        shortName: 'Guard',
        desc: 'Heal + fortify armor',
        manaCost: 22,
        cooldown: 8.0,
        accent: '#16a34a',
        glow: '#86efac',
        icon: 'resolve',
        slotIndex: 3,
        tier: 2,
        branch: 'utility',
        maxRank: 5,
        requires: 'shield_bash',
        effectTag: 'Heal+DEF',
      },
      {
        id: 'earthshatter',
        name: 'Earthshatter',
        shortName: 'Slam',
        desc: 'Shockwave crushing both sides',
        manaCost: 42,
        cooldown: 7.5,
        accent: '#eab308',
        glow: '#fef08a',
        icon: 'slam',
        slotIndex: 4,
        tier: 3,
        branch: 'offense',
        maxRank: 5,
        requires: 'whirlwind',
        effectTag: 'Quake',
      },
      {
        id: 'leap_strike',
        name: 'Heroic Leap',
        shortName: 'Leap',
        desc: 'Soar & crash down stunning enemies',
        manaCost: 28,
        cooldown: 5.8,
        accent: '#fb923c',
        glow: '#fef08a',
        icon: 'leap',
        slotIndex: -1,
        tier: 3,
        branch: 'offense',
        maxRank: 5,
        requires: 'blade_wave',
        effectTag: 'Crash',
      },
      {
        id: 'war_banner',
        name: 'War Banner',
        shortName: 'Banner',
        desc: 'Plants rally flag pulsing ATK & heal',
        manaCost: 30,
        cooldown: 9.0,
        accent: '#f59e0b',
        glow: '#fde68a',
        icon: 'banner',
        slotIndex: -1,
        tier: 3,
        branch: 'utility',
        maxRank: 5,
        requires: 'iron_resolve',
        effectTag: 'Zone Buff',
      },
    ],
  },
  archer: {
    id: 'archer',
    name: 'Archer',
    role: 'Sharpshooter',
    strength: 'Long range, crits & kiting',
    weakness: 'Vulnerable if cornered',
    primaryColor: '#15803d',
    accentColor: '#facc15',
    baseHp: 520,
    baseMp: 185,
    baseAtk: 40,
    baseArmor: 20,
    baseCrit: 20,
    baseSpeed: 1.12,
    baseMpRegen: 11.2,
    hpPerLvl: 62,
    mpPerLvl: 13,
    atkPerLvl: 8.2,
    armorPerLvl: 2.8,
    weaponPrefix: 'Longbow',
    skills: [
      {
        id: 'quick_shot',
        name: 'Quick Shot',
        shortName: 'Shot',
        desc: 'Fast crisp crit arrow',
        manaCost: 0,
        cooldown: 0.24,
        accent: '#0284c7',
        glow: '#7dd3fc',
        icon: 'arrow',
        slotIndex: 0,
        tier: 1,
        branch: 'core',
        maxRank: 5,
        effectTag: 'Crit',
      },
      {
        id: 'volley',
        name: 'Piercing Volley',
        shortName: 'Volley',
        desc: '5-arrow fan piercing wave',
        manaCost: 18,
        cooldown: 3.0,
        accent: '#22c55e',
        glow: '#bbf7d0',
        icon: 'volley',
        slotIndex: 1,
        tier: 1,
        branch: 'core',
        maxRank: 5,
        effectTag: '5x Pierce',
      },
      {
        id: 'shadow_vault',
        name: 'Gale Vault',
        shortName: 'Vault',
        desc: 'Leap back & fire 3 explosive bolts',
        manaCost: 16,
        cooldown: 3.8,
        accent: '#14b8a6',
        glow: '#99f6e4',
        icon: 'vault',
        slotIndex: 2,
        tier: 2,
        branch: 'utility',
        maxRank: 5,
        requires: 'quick_shot',
        effectTag: 'Evade',
      },
      {
        id: 'venom_snipe',
        name: 'Venom Snipe',
        shortName: 'Venom',
        desc: 'Heavy arrow with poison DoT',
        manaCost: 24,
        cooldown: 4.8,
        accent: '#65a30d',
        glow: '#d9f99d',
        icon: 'venom',
        slotIndex: 3,
        tier: 2,
        branch: 'offense',
        maxRank: 5,
        requires: 'volley',
        effectTag: 'Poison',
      },
      {
        id: 'explosive_arrow',
        name: 'Blast Arrow',
        shortName: 'Blast',
        desc: 'Igniting warhead arrow exploding wide',
        manaCost: 22,
        cooldown: 3.6,
        accent: '#f97316',
        glow: '#fed7aa',
        icon: 'bomb_arrow',
        slotIndex: -1,
        tier: 2,
        branch: 'offense',
        maxRank: 5,
        requires: 'volley',
        effectTag: 'Explode',
      },
      {
        id: 'arrow_rain',
        name: 'Arrow Rain',
        shortName: 'Rain',
        desc: 'Storm of falling astral arrows',
        manaCost: 44,
        cooldown: 7.2,
        accent: '#9333ea',
        glow: '#e9d5ff',
        icon: 'rain',
        slotIndex: 4,
        tier: 3,
        branch: 'offense',
        maxRank: 5,
        requires: 'venom_snipe',
        effectTag: 'Rain x14',
      },
      {
        id: 'snare_trap',
        name: 'Snare Trap',
        shortName: 'Trap',
        desc: 'Drops bear-traps pinning & bleeding foes',
        manaCost: 20,
        cooldown: 6.2,
        accent: '#eab308',
        glow: '#fef08a',
        icon: 'snare',
        slotIndex: -1,
        tier: 3,
        branch: 'utility',
        maxRank: 5,
        requires: 'shadow_vault',
        effectTag: 'Zone Stun',
      },
      {
        id: 'snipe_beam',
        name: 'Rail Snipe',
        shortName: 'Rail',
        desc: 'Piercing golden laser arrow hitting all',
        manaCost: 40,
        cooldown: 6.8,
        accent: '#38bdf8',
        glow: '#fef08a',
        icon: 'snipe_beam',
        slotIndex: -1,
        tier: 3,
        branch: 'offense',
        maxRank: 5,
        requires: 'explosive_arrow',
        effectTag: 'Beam',
      },
    ],
  },
  rogue: {
    id: 'rogue',
    name: 'Rogue',
    role: 'Shadow Assassin',
    strength: 'Fastest speed & massive crits',
    weakness: 'Squishy in prolonged brawls',
    primaryColor: '#4c1d95',
    accentColor: '#f43f5e',
    baseHp: 495,
    baseMp: 165,
    baseAtk: 44,
    baseArmor: 18,
    baseCrit: 26,
    baseSpeed: 1.24,
    baseMpRegen: 11.8,
    hpPerLvl: 58,
    mpPerLvl: 12,
    atkPerLvl: 8.8,
    armorPerLvl: 2.5,
    weaponPrefix: 'Daggers',
    skills: [
      {
        id: 'twin_slash',
        name: 'Twin Slash',
        shortName: 'Twin',
        desc: 'Blazing double dagger hit',
        manaCost: 0,
        cooldown: 0.2,
        accent: '#e11d48',
        glow: '#fda4af',
        icon: 'twin',
        slotIndex: 0,
        tier: 1,
        branch: 'core',
        maxRank: 5,
        effectTag: '2x Hit',
      },
      {
        id: 'shadow_dash',
        name: 'Shadow Dash',
        shortName: 'Dash',
        desc: 'Blink slash through enemies',
        manaCost: 16,
        cooldown: 2.6,
        accent: '#7c3aed',
        glow: '#ddd6fe',
        icon: 'dash',
        slotIndex: 1,
        tier: 1,
        branch: 'core',
        maxRank: 5,
        effectTag: 'Blink',
      },
      {
        id: 'fan_knives',
        name: 'Fan of Knives',
        shortName: 'Knives',
        desc: 'Hurl 8 blades both ways',
        manaCost: 22,
        cooldown: 3.6,
        accent: '#0891b2',
        glow: '#a5f3fc',
        icon: 'knives',
        slotIndex: 2,
        tier: 2,
        branch: 'offense',
        maxRank: 5,
        requires: 'twin_slash',
        effectTag: '8x Spin',
      },
      {
        id: 'smoke_bomb',
        name: 'Smoke Bomb',
        shortName: 'Smoke',
        desc: 'Evasion cloud + crit surge',
        manaCost: 20,
        cooldown: 7.0,
        accent: '#475569',
        glow: '#cbd5e1',
        icon: 'smoke',
        slotIndex: 3,
        tier: 2,
        branch: 'utility',
        maxRank: 5,
        requires: 'shadow_dash',
        effectTag: 'Cloak',
      },
      {
        id: 'poison_cloud',
        name: 'Venom Cloud',
        shortName: 'Toxin',
        desc: 'Lingering toxic mist melting packs',
        manaCost: 24,
        cooldown: 5.5,
        accent: '#65a30d',
        glow: '#bef264',
        icon: 'poison_cloud',
        slotIndex: -1,
        tier: 2,
        branch: 'utility',
        maxRank: 5,
        requires: 'shadow_dash',
        effectTag: 'Zone DoT',
      },
      {
        id: 'death_blossom',
        name: 'Death Blossom',
        shortName: 'Blossom',
        desc: 'Teleporting multi-crit frenzy',
        manaCost: 48,
        cooldown: 8.0,
        accent: '#be123c',
        glow: '#fecdd3',
        icon: 'blossom',
        slotIndex: 4,
        tier: 3,
        branch: 'offense',
        maxRank: 5,
        requires: 'fan_knives',
        effectTag: 'Frenzy',
      },
      {
        id: 'shadow_clone',
        name: 'Phantom Volley',
        shortName: 'Clone',
        desc: 'Spawns shadow blades slicing both ways',
        manaCost: 34,
        cooldown: 6.2,
        accent: '#a855f7',
        glow: '#f3e8ff',
        icon: 'clone_slash',
        slotIndex: -1,
        tier: 3,
        branch: 'offense',
        maxRank: 5,
        requires: 'fan_knives',
        effectTag: 'Mirage',
      },
      {
        id: 'backstab_execute',
        name: 'Shadow Execute',
        shortName: 'Exec',
        desc: 'Blink behind nearest foe for huge crit',
        manaCost: 30,
        cooldown: 5.0,
        accent: '#f43f5e',
        glow: '#fef08a',
        icon: 'backstab',
        slotIndex: -1,
        tier: 3,
        branch: 'utility',
        maxRank: 5,
        requires: 'smoke_bomb',
        effectTag: 'Execute',
      },
    ],
  },
  paladin: {
    id: 'paladin',
    name: 'Paladin',
    role: 'Sacred Crusader',
    strength: 'Holy heals, shields & AoE smite',
    weakness: 'Slower attack speed',
    primaryColor: '#ca8a04',
    accentColor: '#fef08a',
    baseHp: 820,
    baseMp: 180,
    baseAtk: 37,
    baseArmor: 38,
    baseCrit: 12,
    baseSpeed: 0.98,
    baseMpRegen: 11.0,
    hpPerLvl: 102,
    mpPerLvl: 13,
    atkPerLvl: 7.5,
    armorPerLvl: 4.8,
    weaponPrefix: 'Warhammer',
    skills: [
      {
        id: 'holy_strike',
        name: 'Holy Strike',
        shortName: 'Smite',
        desc: 'Radiant golden hammer cleave',
        manaCost: 0,
        cooldown: 0.32,
        accent: '#eab308',
        glow: '#fef08a',
        icon: 'hammer',
        slotIndex: 0,
        tier: 1,
        branch: 'core',
        maxRank: 5,
        effectTag: 'Smite',
      },
      {
        id: 'judgment_wave',
        name: 'Judgment Wave',
        shortName: 'Wave',
        desc: 'Golden cross-wave piercing foes',
        manaCost: 18,
        cooldown: 3.2,
        accent: '#f59e0b',
        glow: '#fde68a',
        icon: 'wave_holy',
        slotIndex: 1,
        tier: 1,
        branch: 'core',
        maxRank: 5,
        effectTag: 'Pierce',
      },
      {
        id: 'consecration',
        name: 'Consecration',
        shortName: 'Bless',
        desc: 'Sacred ground circle healing & burning',
        manaCost: 24,
        cooldown: 5.8,
        accent: '#22c55e',
        glow: '#bbf7d0',
        icon: 'consecrate',
        slotIndex: 2,
        tier: 2,
        branch: 'utility',
        maxRank: 5,
        requires: 'holy_strike',
        effectTag: 'Zone Heal',
      },
      {
        id: 'aegis_grace',
        name: 'Aegis Grace',
        shortName: 'Aegis',
        desc: 'Huge radiant barrier + armor',
        manaCost: 26,
        cooldown: 7.8,
        accent: '#38bdf8',
        glow: '#e0f2fe',
        icon: 'aegis',
        slotIndex: 3,
        tier: 2,
        branch: 'utility',
        maxRank: 5,
        requires: 'holy_strike',
        effectTag: 'Shield',
      },
      {
        id: 'hammer_orbit',
        name: 'Blessed Hammers',
        shortName: 'Orbit',
        desc: '4 golden hammers spiral outward',
        manaCost: 24,
        cooldown: 4.5,
        accent: '#facc15',
        glow: '#fef9c3',
        icon: 'hammer_orbit',
        slotIndex: -1,
        tier: 2,
        branch: 'offense',
        maxRank: 5,
        requires: 'judgment_wave',
        effectTag: 'Spiral x4',
      },
      {
        id: 'heavens_hammer',
        name: "Heaven's Hammer",
        shortName: 'Hammer',
        desc: 'Storm of giant falling hammers',
        manaCost: 46,
        cooldown: 8.0,
        accent: '#d97706',
        glow: '#fef9c3',
        icon: 'heavens_hammer',
        slotIndex: 4,
        tier: 3,
        branch: 'offense',
        maxRank: 5,
        requires: 'judgment_wave',
        effectTag: 'Rain x7',
      },
      {
        id: 'radiant_beam',
        name: 'Radiant Beam',
        shortName: 'Beam',
        desc: 'Heavenly laser searing straight ahead',
        manaCost: 38,
        cooldown: 6.4,
        accent: '#fde047',
        glow: '#ffffff',
        icon: 'radiant_beam',
        slotIndex: -1,
        tier: 3,
        branch: 'offense',
        maxRank: 5,
        requires: 'hammer_orbit',
        effectTag: 'Holy Beam',
      },
      {
        id: 'divine_leap',
        name: 'Divine Dive',
        shortName: 'Dive',
        desc: 'Leap slam leaving a holy shock zone',
        manaCost: 32,
        cooldown: 6.8,
        accent: '#fbbf24',
        glow: '#fef08a',
        icon: 'divine_leap',
        slotIndex: -1,
        tier: 3,
        branch: 'utility',
        maxRank: 5,
        requires: 'consecration',
        effectTag: 'Leap+Heal',
      },
    ],
  },
  necromancer: {
    id: 'necromancer',
    name: 'Necromancer',
    role: 'Bone Sovereign',
    strength: 'Soul drain, pierce & dark AoE',
    weakness: 'Low base defense',
    primaryColor: '#0f766e',
    accentColor: '#2dd4bf',
    baseHp: 490,
    baseMp: 250,
    baseAtk: 43,
    baseArmor: 17,
    baseCrit: 16,
    baseSpeed: 1.03,
    baseMpRegen: 14.0,
    hpPerLvl: 58,
    mpPerLvl: 19,
    atkPerLvl: 8.7,
    armorPerLvl: 2.3,
    weaponPrefix: 'Scythe',
    skills: [
      {
        id: 'soul_bolt',
        name: 'Soul Bolt',
        shortName: 'Soul',
        desc: 'Trailing spirit orb',
        manaCost: 0,
        cooldown: 0.27,
        accent: '#14b8a6',
        glow: '#ccfbf1',
        icon: 'soul_bolt',
        slotIndex: 0,
        tier: 1,
        branch: 'core',
        maxRank: 5,
        effectTag: 'Spirit',
      },
      {
        id: 'bone_spear',
        name: 'Bone Spear',
        shortName: 'Spear',
        desc: 'Ivory lance piercing entire line',
        manaCost: 16,
        cooldown: 2.8,
        accent: '#94a3b8',
        glow: '#f1f5f9',
        icon: 'spear_bone',
        slotIndex: 1,
        tier: 1,
        branch: 'core',
        maxRank: 5,
        effectTag: 'Pierce 12',
      },
      {
        id: 'raise_skeletons',
        name: 'Raise Undead',
        shortName: 'Summon',
        desc: 'Summons skeleton warrior & archer allies',
        manaCost: 26,
        cooldown: 6.2,
        accent: '#2dd4bf',
        glow: '#ccfbf1',
        icon: 'summon_skeleton',
        slotIndex: 2,
        tier: 2,
        branch: 'utility',
        maxRank: 5,
        requires: 'soul_bolt',
        effectTag: 'Summon',
      },
      {
        id: 'soul_siphon',
        name: 'Soul Siphon',
        shortName: 'Drain',
        desc: 'Tether beams draining HP from foes',
        manaCost: 24,
        cooldown: 4.5,
        accent: '#10b981',
        glow: '#a7f3d0',
        icon: 'siphon',
        slotIndex: -1,
        tier: 2,
        branch: 'utility',
        maxRank: 5,
        requires: 'soul_bolt',
        effectTag: 'Lifesteal',
      },
      {
        id: 'death_veil',
        name: 'Death Veil',
        shortName: 'Veil',
        desc: 'Bone shield + ghost cloak + ATK',
        manaCost: 24,
        cooldown: 7.2,
        accent: '#7c3aed',
        glow: '#ddd6fe',
        icon: 'veil',
        slotIndex: 3,
        tier: 2,
        branch: 'utility',
        maxRank: 5,
        requires: 'soul_bolt',
        effectTag: 'Shd+Cloak',
      },
      {
        id: 'spectral_scythe',
        name: 'Spectral Scythe',
        shortName: 'Scythe',
        desc: 'Hurls giant spinning crescent scythe',
        manaCost: 22,
        cooldown: 3.6,
        accent: '#06b6d4',
        glow: '#cffafe',
        icon: 'spectral_scythe',
        slotIndex: -1,
        tier: 2,
        branch: 'offense',
        maxRank: 5,
        requires: 'bone_spear',
        effectTag: 'Reap',
      },
      {
        id: 'grim_harvest',
        name: 'Grim Harvest',
        shortName: 'Harvest',
        desc: 'Rains flaming cursed skulls ahead',
        manaCost: 50,
        cooldown: 8.2,
        accent: '#0d9488',
        glow: '#ccfbf1',
        icon: 'harvest',
        slotIndex: 4,
        tier: 3,
        branch: 'offense',
        maxRank: 5,
        requires: 'soul_siphon',
        effectTag: 'Skull x8',
      },
      {
        id: 'cursed_nova',
        name: 'Cursed Nova',
        shortName: 'Curse',
        desc: 'Blight ring slowing & poisoning all',
        manaCost: 34,
        cooldown: 6.2,
        accent: '#a855f7',
        glow: '#e9d5ff',
        icon: 'curse_nova',
        slotIndex: -1,
        tier: 3,
        branch: 'utility',
        maxRank: 5,
        requires: 'death_veil',
        effectTag: 'Hex AoE',
      },
      {
        id: 'bone_rain',
        name: 'Bone Storm',
        shortName: 'Bones',
        desc: 'Volley of 12 bone lances from above',
        manaCost: 44,
        cooldown: 7.4,
        accent: '#cbd5e1',
        glow: '#f8fafc',
        icon: 'bone_rain',
        slotIndex: -1,
        tier: 3,
        branch: 'offense',
        maxRank: 5,
        requires: 'spectral_scythe',
        effectTag: 'Rain x12',
      },
      {
        id: 'summon_golem',
        name: 'Bone Golem',
        shortName: 'Golem',
        desc: 'Summons a giant golem slamming & stunning',
        manaCost: 46,
        cooldown: 11.0,
        accent: '#14b8a6',
        glow: '#99f6e4',
        icon: 'summon_golem',
        slotIndex: -1,
        tier: 3,
        branch: 'offense',
        maxRank: 5,
        requires: 'raise_skeletons',
        effectTag: 'Boss Ally',
      },
    ],
  },
  berserker: {
    id: 'berserker',
    name: 'Berserker',
    role: 'Blood Raider',
    strength: 'Furious melee DPS & lifesteal',
    weakness: 'Relies on close range',
    primaryColor: '#991b1b',
    accentColor: '#fb7185',
    baseHp: 740,
    baseMp: 135,
    baseAtk: 45,
    baseArmor: 28,
    baseCrit: 18,
    baseSpeed: 1.11,
    baseMpRegen: 10.2,
    hpPerLvl: 90,
    mpPerLvl: 9,
    atkPerLvl: 9.0,
    armorPerLvl: 3.6,
    weaponPrefix: 'Battleaxe',
    skills: [
      {
        id: 'axe_chop',
        name: 'Axe Chop',
        shortName: 'Chop',
        desc: 'Vicious crimson axe slash + leech',
        manaCost: 0,
        cooldown: 0.25,
        accent: '#dc2626',
        glow: '#fecaca',
        icon: 'axe',
        slotIndex: 0,
        tier: 1,
        branch: 'core',
        maxRank: 5,
        effectTag: 'Leech',
      },
      {
        id: 'blood_charge',
        name: 'Blood Charge',
        shortName: 'Charge',
        desc: 'Savagely rush through foes',
        manaCost: 14,
        cooldown: 2.7,
        accent: '#e11d48',
        glow: '#fda4af',
        icon: 'charge',
        slotIndex: 1,
        tier: 1,
        branch: 'core',
        maxRank: 5,
        effectTag: 'Rush',
      },
      {
        id: 'raging_spin',
        name: 'Raging Spin',
        shortName: 'Spin',
        desc: 'Fast crimson blade cyclone',
        manaCost: 26,
        cooldown: 4.8,
        accent: '#ea580c',
        glow: '#fed7aa',
        icon: 'raging_spin',
        slotIndex: 2,
        tier: 2,
        branch: 'offense',
        maxRank: 5,
        requires: 'axe_chop',
        effectTag: 'Cyclone',
      },
      {
        id: 'war_cry',
        name: 'War Cry',
        shortName: 'Cry',
        desc: 'Heal + massive fury ATK boost',
        manaCost: 20,
        cooldown: 7.0,
        accent: '#f59e0b',
        glow: '#fef08a',
        icon: 'warcry',
        slotIndex: 3,
        tier: 2,
        branch: 'utility',
        maxRank: 5,
        requires: 'blood_charge',
        effectTag: 'Fury',
      },
      {
        id: 'axe_throw',
        name: 'Whirling Axes',
        shortName: 'Throw',
        desc: 'Hurls 3 spinning blood axes forward',
        manaCost: 18,
        cooldown: 3.1,
        accent: '#f43f5e',
        glow: '#fecdd3',
        icon: 'axe_throw',
        slotIndex: -1,
        tier: 2,
        branch: 'offense',
        maxRank: 5,
        requires: 'axe_chop',
        effectTag: 'Ranged x3',
      },
      {
        id: 'ragequake',
        name: 'Ragequake',
        shortName: 'Quake',
        desc: 'Brutal twin crimson shockwaves',
        manaCost: 44,
        cooldown: 7.4,
        accent: '#b91c1c',
        glow: '#fca5a5',
        icon: 'quake',
        slotIndex: 4,
        tier: 3,
        branch: 'offense',
        maxRank: 5,
        requires: 'raging_spin',
        effectTag: 'Twin Wave',
      },
      {
        id: 'frenzy_leap',
        name: 'Frenzy Leap',
        shortName: 'Frenzy',
        desc: 'Savage leap slam leeching HP on hit',
        manaCost: 28,
        cooldown: 5.4,
        accent: '#ef4444',
        glow: '#fde047',
        icon: 'frenzy_leap',
        slotIndex: -1,
        tier: 3,
        branch: 'offense',
        maxRank: 5,
        requires: 'axe_throw',
        effectTag: 'Slam+HP',
      },
      {
        id: 'blood_vortex',
        name: 'Blood Vortex',
        shortName: 'Vortex',
        desc: 'Crimson storm zone pulling & draining',
        manaCost: 40,
        cooldown: 7.8,
        accent: '#be123c',
        glow: '#fda4af',
        icon: 'blood_vortex',
        slotIndex: -1,
        tier: 3,
        branch: 'utility',
        maxRank: 5,
        requires: 'war_cry',
        effectTag: 'Zone Pull',
      },
    ],
  },
  gunner: {
    id: 'gunner',
    name: 'Gunner',
    role: 'Arcane Marksman',
    strength: 'Rapid gunfire & explosive bombs',
    weakness: 'Squishy at close quarters',
    primaryColor: '#0369a1',
    accentColor: '#fb923c',
    baseHp: 510,
    baseMp: 195,
    baseAtk: 42,
    baseArmor: 21,
    baseCrit: 21,
    baseSpeed: 1.1,
    baseMpRegen: 12.2,
    hpPerLvl: 61,
    mpPerLvl: 14,
    atkPerLvl: 8.4,
    armorPerLvl: 2.9,
    weaponPrefix: 'Blaster',
    skills: [
      {
        id: 'rapid_shot',
        name: 'Rapid Shot',
        shortName: 'Fire',
        desc: 'High-velocity brass/plasma slug',
        manaCost: 0,
        cooldown: 0.21,
        accent: '#0284c7',
        glow: '#fef08a',
        icon: 'bullet',
        slotIndex: 0,
        tier: 1,
        branch: 'core',
        maxRank: 5,
        effectTag: 'Rapid',
      },
      {
        id: 'scatter_blast',
        name: 'Scatter Blast',
        shortName: 'Blast',
        desc: '6-pellet shotgun spread cone',
        manaCost: 16,
        cooldown: 2.9,
        accent: '#f97316',
        glow: '#ffedd5',
        icon: 'scatter',
        slotIndex: 1,
        tier: 1,
        branch: 'core',
        maxRank: 5,
        effectTag: 'Shotgun',
      },
      {
        id: 'shock_grenade',
        name: 'Shock Grenade',
        shortName: 'Bomb',
        desc: 'Blinking grenade blasting wide',
        manaCost: 24,
        cooldown: 3.8,
        accent: '#eab308',
        glow: '#fef9c3',
        icon: 'grenade',
        slotIndex: 2,
        tier: 2,
        branch: 'offense',
        maxRank: 5,
        requires: 'scatter_blast',
        effectTag: 'Blast+Stun',
      },
      {
        id: 'overdrive',
        name: 'Overdrive',
        shortName: 'Boost',
        desc: 'Energy shield + power + MP refill',
        manaCost: 22,
        cooldown: 7.2,
        accent: '#22d3ee',
        glow: '#cffafe',
        icon: 'overdrive',
        slotIndex: 3,
        tier: 2,
        branch: 'utility',
        maxRank: 5,
        requires: 'rapid_shot',
        effectTag: 'Buff+MP',
      },
      {
        id: 'turret_volley',
        name: 'Drone Volley',
        shortName: 'Drone',
        desc: 'Fires 5 homing plasma bursts ahead',
        manaCost: 26,
        cooldown: 4.4,
        accent: '#38bdf8',
        glow: '#e0f2fe',
        icon: 'turret_volley',
        slotIndex: -1,
        tier: 2,
        branch: 'offense',
        maxRank: 5,
        requires: 'rapid_shot',
        effectTag: 'Burst x5',
      },
      {
        id: 'sky_barrage',
        name: 'Sky Barrage',
        shortName: 'Barrage',
        desc: 'Target reticle + artillery rocket rain',
        manaCost: 48,
        cooldown: 7.8,
        accent: '#ef4444',
        glow: '#fecaca',
        icon: 'barrage',
        slotIndex: 4,
        tier: 3,
        branch: 'offense',
        maxRank: 5,
        requires: 'shock_grenade',
        effectTag: 'Artillery',
      },
      {
        id: 'laser_beam',
        name: 'Ion Cannon',
        shortName: 'Laser',
        desc: 'Sweeping cyan ion beam piercing all',
        manaCost: 38,
        cooldown: 6.2,
        accent: '#06b6d4',
        glow: '#ffffff',
        icon: 'laser_beam',
        slotIndex: -1,
        tier: 3,
        branch: 'offense',
        maxRank: 5,
        requires: 'turret_volley',
        effectTag: 'Beam',
      },
      {
        id: 'napalm_strike',
        name: 'Napalm Drop',
        shortName: 'Napalm',
        desc: 'Scorches the ground in blazing fire',
        manaCost: 34,
        cooldown: 6.6,
        accent: '#ea580c',
        glow: '#fde047',
        icon: 'napalm',
        slotIndex: -1,
        tier: 3,
        branch: 'utility',
        maxRank: 5,
        requires: 'overdrive',
        effectTag: 'Fire Zone',
      },
    ],
  },
  druid: {
    id: 'druid',
    name: 'Druid',
    role: 'Nature Warden',
    strength: 'Spirit wolf ally, roots & heals',
    weakness: 'Moderate burst mobility',
    primaryColor: '#166534',
    accentColor: '#86efac',
    baseHp: 640,
    baseMp: 220,
    baseAtk: 39,
    baseArmor: 26,
    baseCrit: 15,
    baseSpeed: 1.06,
    baseMpRegen: 13.0,
    hpPerLvl: 76,
    mpPerLvl: 16,
    atkPerLvl: 7.9,
    armorPerLvl: 3.4,
    weaponPrefix: 'Totem',
    skills: [
      {
        id: 'thorn_dart',
        name: 'Thorn Dart',
        shortName: 'Thorn',
        desc: 'Piercing poisoned nature barb',
        manaCost: 0,
        cooldown: 0.27,
        accent: '#22c55e',
        glow: '#bbf7d0',
        icon: 'thorn_dart',
        slotIndex: 0,
        tier: 1,
        branch: 'core',
        maxRank: 5,
        effectTag: 'Poison',
      },
      {
        id: 'entangle_roots',
        name: 'Entangling Roots',
        shortName: 'Roots',
        desc: 'Thorny ground trap pinning & poisoning',
        manaCost: 18,
        cooldown: 4.0,
        accent: '#15803d',
        glow: '#86efac',
        icon: 'roots',
        slotIndex: 1,
        tier: 1,
        branch: 'core',
        maxRank: 5,
        effectTag: 'Zone DoT',
      },
      {
        id: 'wolf_spirit',
        name: 'Spirit Wolf',
        shortName: 'Wolf',
        desc: 'Summons swift spirit wolf biting foes',
        manaCost: 26,
        cooldown: 7.0,
        accent: '#10b981',
        glow: '#a7f3d0',
        icon: 'spirit_wolf',
        slotIndex: 2,
        tier: 2,
        branch: 'offense',
        maxRank: 5,
        requires: 'entangle_roots',
        effectTag: 'Summon',
      },
      {
        id: 'nature_bloom',
        name: 'Nature Bloom',
        shortName: 'Bloom',
        desc: 'Emerald barrier + instant heal pulse',
        manaCost: 24,
        cooldown: 7.2,
        accent: '#4ade80',
        glow: '#dcfce7',
        icon: 'nature_bloom',
        slotIndex: 3,
        tier: 2,
        branch: 'utility',
        maxRank: 5,
        requires: 'thorn_dart',
        effectTag: 'Heal+Shd',
      },
      {
        id: 'lunar_beam',
        name: 'Lunar Beam',
        shortName: 'Lunar',
        desc: 'Silver moonlight beam piercing all foes',
        manaCost: 28,
        cooldown: 4.8,
        accent: '#38bdf8',
        glow: '#e0f2fe',
        icon: 'lunar_beam',
        slotIndex: -1,
        tier: 2,
        branch: 'offense',
        maxRank: 5,
        requires: 'thorn_dart',
        effectTag: 'Beam',
      },
      {
        id: 'solar_storm',
        name: 'Solar Storm',
        shortName: 'Solar',
        desc: 'Calls down emerald starfire bolts ahead',
        manaCost: 46,
        cooldown: 7.8,
        accent: '#84cc16',
        glow: '#fef08a',
        icon: 'solar_storm',
        slotIndex: 4,
        tier: 3,
        branch: 'offense',
        maxRank: 5,
        requires: 'wolf_spirit',
        effectTag: 'Storm x9',
      },
      {
        id: 'boulder_crush',
        name: 'Rolling Boulder',
        shortName: 'Rock',
        desc: 'Giant stone crushing & stunning line',
        manaCost: 34,
        cooldown: 5.8,
        accent: '#a16207',
        glow: '#fde68a',
        icon: 'boulder',
        slotIndex: -1,
        tier: 3,
        branch: 'offense',
        maxRank: 5,
        requires: 'entangle_roots',
        effectTag: 'Stun',
      },
      {
        id: 'grove_ward',
        name: 'Grove Sanctuary',
        shortName: 'Grove',
        desc: 'Large nature circle healing & burning',
        manaCost: 36,
        cooldown: 8.5,
        accent: '#16a34a',
        glow: '#bbf7d0',
        icon: 'grove_ward',
        slotIndex: -1,
        tier: 3,
        branch: 'utility',
        maxRank: 5,
        requires: 'nature_bloom',
        effectTag: 'Zone Heal',
      },
    ],
  },
  monk: {
    id: 'monk',
    name: 'Monk',
    role: 'Tempest Brawler',
    strength: 'Lightning combos & crowd control',
    weakness: 'Mostly close-range combat',
    primaryColor: '#d97706',
    accentColor: '#38bdf8',
    baseHp: 680,
    baseMp: 175,
    baseAtk: 42,
    baseArmor: 29,
    baseCrit: 20,
    baseSpeed: 1.18,
    baseMpRegen: 12.0,
    hpPerLvl: 82,
    mpPerLvl: 12,
    atkPerLvl: 8.3,
    armorPerLvl: 3.7,
    weaponPrefix: 'Fistwraps',
    skills: [
      {
        id: 'palm_strike',
        name: 'Palm Strike',
        shortName: 'Palm',
        desc: 'Swift golden palm combo strike',
        manaCost: 0,
        cooldown: 0.22,
        accent: '#f59e0b',
        glow: '#fef08a',
        icon: 'palm_strike',
        slotIndex: 0,
        tier: 1,
        branch: 'core',
        maxRank: 5,
        effectTag: 'Fast Hit',
      },
      {
        id: 'dragon_kick',
        name: 'Dragon Kick',
        shortName: 'Kick',
        desc: 'Soaring dash kick knocking back & stun',
        manaCost: 15,
        cooldown: 2.8,
        accent: '#0284c7',
        glow: '#bae6fd',
        icon: 'dragon_kick',
        slotIndex: 1,
        tier: 1,
        branch: 'core',
        maxRank: 5,
        effectTag: 'Dash+Stun',
      },
      {
        id: 'cyclone_pull',
        name: 'Cyclone Strike',
        shortName: 'Cyclone',
        desc: 'Wind vortex pulling foes inward',
        manaCost: 22,
        cooldown: 4.8,
        accent: '#06b6d4',
        glow: '#cffafe',
        icon: 'cyclone',
        slotIndex: 2,
        tier: 2,
        branch: 'utility',
        maxRank: 5,
        requires: 'palm_strike',
        effectTag: 'Zone Pull',
      },
      {
        id: 'chi_barrier',
        name: 'Chi Barrier',
        shortName: 'Chi',
        desc: 'Spirit shield + heal + ATK surge',
        manaCost: 22,
        cooldown: 7.0,
        accent: '#eab308',
        glow: '#fef9c3',
        icon: 'chi_barrier',
        slotIndex: 3,
        tier: 2,
        branch: 'utility',
        maxRank: 5,
        requires: 'dragon_kick',
        effectTag: 'Shd+Heal',
      },
      {
        id: 'chi_wave',
        name: 'Chi Wave',
        shortName: 'Wave',
        desc: 'Piercing golden ki wave forward',
        manaCost: 18,
        cooldown: 3.1,
        accent: '#38bdf8',
        glow: '#e0f2fe',
        icon: 'chi_wave',
        slotIndex: -1,
        tier: 2,
        branch: 'offense',
        maxRank: 5,
        requires: 'palm_strike',
        effectTag: 'Pierce',
      },
      {
        id: 'thousand_fists',
        name: 'Thousand Fists',
        shortName: 'Flurry',
        desc: 'Blazing spinning multi-strike storm',
        manaCost: 42,
        cooldown: 7.2,
        accent: '#f97316',
        glow: '#fef08a',
        icon: 'fists',
        slotIndex: 4,
        tier: 3,
        branch: 'offense',
        maxRank: 5,
        requires: 'cyclone_pull',
        effectTag: 'Frenzy',
      },
      {
        id: 'tempest_bell',
        name: 'Golden Bell',
        shortName: 'Bell',
        desc: 'Shocking chime stunning all around',
        manaCost: 34,
        cooldown: 6.2,
        accent: '#eab308',
        glow: '#ffffff',
        icon: 'bell',
        slotIndex: -1,
        tier: 3,
        branch: 'offense',
        maxRank: 5,
        requires: 'chi_wave',
        effectTag: 'AoE Stun',
      },
      {
        id: 'inner_zen',
        name: 'Inner Zen',
        shortName: 'Zen',
        desc: 'Huge heal + MP refill + fury buff',
        manaCost: 26,
        cooldown: 8.5,
        accent: '#22d3ee',
        glow: '#fef08a',
        icon: 'zen',
        slotIndex: -1,
        tier: 3,
        branch: 'utility',
        maxRank: 5,
        requires: 'chi_barrier',
        effectTag: 'Full Buff',
      },
    ],
  },
  valkyrie: {
    id: 'valkyrie',
    name: 'Valkyrie',
    role: 'Sky Lancer',
    strength: 'Aerial speed, javelins & holy power',
    weakness: 'Relies on skill cooldowns',
    primaryColor: '#0284c7',
    accentColor: '#fde047',
    baseHp: 690,
    baseMp: 190,
    baseAtk: 41,
    baseArmor: 31,
    baseCrit: 17,
    baseSpeed: 1.15,
    baseMpRegen: 11.8,
    hpPerLvl: 84,
    mpPerLvl: 14,
    atkPerLvl: 8.2,
    armorPerLvl: 3.9,
    weaponPrefix: 'Spear',
    skills: [
      {
        id: 'lance_thrust',
        name: 'Lance Thrust',
        shortName: 'Thrust',
        desc: 'Long-reach radiant spear pierce',
        manaCost: 0,
        cooldown: 0.25,
        accent: '#38bdf8',
        glow: '#fef08a',
        icon: 'lance',
        slotIndex: 0,
        tier: 1,
        branch: 'core',
        maxRank: 5,
        effectTag: 'Reach',
      },
      {
        id: 'sky_throw',
        name: 'Sky Javelin',
        shortName: 'Javelin',
        desc: 'Hurls blazing golden spear piercing line',
        manaCost: 16,
        cooldown: 2.9,
        accent: '#eab308',
        glow: '#fef9c3',
        icon: 'sky_throw',
        slotIndex: 1,
        tier: 1,
        branch: 'core',
        maxRank: 5,
        effectTag: 'Pierce 10',
      },
      {
        id: 'wing_dash',
        name: 'Winged Charge',
        shortName: 'Dash',
        desc: 'Soaring sky dash slicing through enemies',
        manaCost: 18,
        cooldown: 3.2,
        accent: '#0ea5e9',
        glow: '#e0f2fe',
        icon: 'wing_dash',
        slotIndex: 2,
        tier: 2,
        branch: 'utility',
        maxRank: 5,
        requires: 'lance_thrust',
        effectTag: 'Blink',
      },
      {
        id: 'aegis_wings',
        name: 'Aegis Wings',
        shortName: 'Wings',
        desc: 'Holy barrier + attack surge + armor',
        manaCost: 24,
        cooldown: 7.4,
        accent: '#facc15',
        glow: '#ffffff',
        icon: 'aegis_wings',
        slotIndex: 3,
        tier: 2,
        branch: 'utility',
        maxRank: 5,
        requires: 'sky_throw',
        effectTag: 'Barrier',
      },
      {
        id: 'feathers_volley',
        name: 'Light Feathers',
        shortName: 'Plumes',
        desc: '6 homing golden light blades',
        manaCost: 24,
        cooldown: 4.1,
        accent: '#fde047',
        glow: '#ffffff',
        icon: 'feathers',
        slotIndex: -1,
        tier: 2,
        branch: 'offense',
        maxRank: 5,
        requires: 'sky_throw',
        effectTag: 'Homing x6',
      },
      {
        id: 'valhalla_drop',
        name: 'Valhalla Drop',
        shortName: 'Drop',
        desc: 'Dive-bomb slam leaving consecration',
        manaCost: 44,
        cooldown: 7.5,
        accent: '#f59e0b',
        glow: '#fef08a',
        icon: 'valhalla',
        slotIndex: 4,
        tier: 3,
        branch: 'offense',
        maxRank: 5,
        requires: 'wing_dash',
        effectTag: 'Dive+Zone',
      },
      {
        id: 'lightning_spear',
        name: 'Storm Spear',
        shortName: 'Storm',
        desc: 'Lightning beam piercing & chaining',
        manaCost: 38,
        cooldown: 6.2,
        accent: '#38bdf8',
        glow: '#fde047',
        icon: 'lightning_spear',
        slotIndex: -1,
        tier: 3,
        branch: 'offense',
        maxRank: 5,
        requires: 'feathers_volley',
        effectTag: 'Beam+Arc',
      },
      {
        id: 'heaven_choir',
        name: 'Valkyrie Choir',
        shortName: 'Choir',
        desc: '4 orbiting golden hammers + heal',
        manaCost: 36,
        cooldown: 7.8,
        accent: '#fbbf24',
        glow: '#fef9c3',
        icon: 'heaven_choir',
        slotIndex: -1,
        tier: 3,
        branch: 'utility',
        maxRank: 5,
        requires: 'aegis_wings',
        effectTag: 'Orbit+HP',
      },
    ],
  },
  pyromancer: {
    id: 'pyromancer',
    name: 'Pyromancer',
    role: 'Inferno Weaver',
    strength: 'Explosive burns & fire zones',
    weakness: 'Fragile defenses',
    primaryColor: '#c2410c',
    accentColor: '#fde047',
    baseHp: 475,
    baseMp: 245,
    baseAtk: 46,
    baseArmor: 16,
    baseCrit: 18,
    baseSpeed: 1.05,
    baseMpRegen: 13.8,
    hpPerLvl: 55,
    mpPerLvl: 18,
    atkPerLvl: 9.2,
    armorPerLvl: 2.2,
    weaponPrefix: 'Flameorb',
    skills: [
      {
        id: 'ember_bolt',
        name: 'Ember Bolt',
        shortName: 'Ember',
        desc: 'Blazing fireball exploding on impact',
        manaCost: 0,
        cooldown: 0.27,
        accent: '#ea580c',
        glow: '#fde047',
        icon: 'ember',
        slotIndex: 0,
        tier: 1,
        branch: 'core',
        maxRank: 5,
        effectTag: 'Burn',
      },
      {
        id: 'flame_wave',
        name: 'Flame Wave',
        shortName: 'Wave',
        desc: 'Piercing crimson wall of fire',
        manaCost: 18,
        cooldown: 3.1,
        accent: '#dc2626',
        glow: '#fed7aa',
        icon: 'flame_wave',
        slotIndex: 1,
        tier: 1,
        branch: 'core',
        maxRank: 5,
        effectTag: 'Pierce AoE',
      },
      {
        id: 'fire_ring',
        name: 'Ring of Fire',
        shortName: 'Ring',
        desc: 'Explosive ring blasting all nearby foes',
        manaCost: 22,
        cooldown: 4.0,
        accent: '#f97316',
        glow: '#fef08a',
        icon: 'fire_ring',
        slotIndex: 2,
        tier: 2,
        branch: 'offense',
        maxRank: 5,
        requires: 'ember_bolt',
        effectTag: 'Knockback',
      },
      {
        id: 'phoenix_ward',
        name: 'Phoenix Ward',
        shortName: 'Ward',
        desc: 'Fire shield + heal + spell power',
        manaCost: 24,
        cooldown: 7.4,
        accent: '#fb923c',
        glow: '#fef08a',
        icon: 'phoenix',
        slotIndex: 3,
        tier: 2,
        branch: 'utility',
        maxRank: 5,
        requires: 'ember_bolt',
        effectTag: 'Heal+Shd',
      },
      {
        id: 'lava_fissure',
        name: 'Lava Fissure',
        shortName: 'Lava',
        desc: 'Scorched earth zone melting packs',
        manaCost: 26,
        cooldown: 5.4,
        accent: '#ea580c',
        glow: '#facc15',
        icon: 'lava_fissure',
        slotIndex: -1,
        tier: 2,
        branch: 'offense',
        maxRank: 5,
        requires: 'flame_wave',
        effectTag: 'Fire Zone',
      },
      {
        id: 'supernova',
        name: 'Supernova',
        shortName: 'Nova',
        desc: 'Blazing blast + raining fireballs',
        manaCost: 52,
        cooldown: 8.2,
        accent: '#ef4444',
        glow: '#fde047',
        icon: 'supernova',
        slotIndex: 4,
        tier: 3,
        branch: 'offense',
        maxRank: 5,
        requires: 'fire_ring',
        effectTag: 'Mega AoE',
      },
      {
        id: 'dragon_breath',
        name: 'Dragon Breath',
        shortName: 'Breath',
        desc: 'Massive crimson-gold beam searing line',
        manaCost: 40,
        cooldown: 6.0,
        accent: '#f97316',
        glow: '#ffffff',
        icon: 'dragon_breath',
        slotIndex: -1,
        tier: 3,
        branch: 'offense',
        maxRank: 5,
        requires: 'lava_fissure',
        effectTag: 'Fire Beam',
      },
      {
        id: 'inferno_pillars',
        name: 'Inferno Rain',
        shortName: 'Inferno',
        desc: '6 giant meteors slamming sky-to-earth',
        manaCost: 46,
        cooldown: 7.4,
        accent: '#b91c1c',
        glow: '#fde047',
        icon: 'inferno_pillars',
        slotIndex: -1,
        tier: 3,
        branch: 'utility',
        maxRank: 5,
        requires: 'phoenix_ward',
        effectTag: 'Meteor x6',
      },
    ],
  },
};

export const BIOME_META: Record<
  BiomeId,
  {
    name: string;
    skyTop: string;
    skyBottom: string;
    fogColor: string;
    moonColor: string;
    groundTop: string;
    groundMain: string;
    groundDark: string;
    grass: string;
    grassDark: string;
    accentLight: string;
    portalColor: string;
  }
> = {
  mossy_ruins: {
    name: 'Mossy Ruins',
    skyTop: '#0d1d22',
    skyBottom: '#1c3b36',
    fogColor: 'rgba(56, 219, 219, 0.24)',
    moonColor: '#99f6e4',
    groundTop: '#4c5f28',
    groundMain: '#382a23',
    groundDark: '#1f1613',
    grass: '#598c31',
    grassDark: '#36581c',
    accentLight: '#ff9e2c',
    portalColor: '#ff991a',
  },
  graveyard: {
    name: 'Cursed Graveyard',
    skyTop: '#16163a',
    skyBottom: '#312b63',
    fogColor: 'rgba(130, 140, 235, 0.16)',
    moonColor: '#f1f5f9',
    groundTop: '#3e546e',
    groundMain: '#28233d',
    groundDark: '#141122',
    grass: '#4d7c70',
    grassDark: '#2c4b45',
    accentLight: '#7dd3fc',
    portalColor: '#c084fc',
  },
  goblin_stronghold: {
    name: 'Goblin Stronghold',
    skyTop: '#2a1812',
    skyBottom: '#5e2c1a',
    fogColor: 'rgba(245, 130, 50, 0.18)',
    moonColor: '#fdba74',
    groundTop: '#6d4c2d',
    groundMain: '#3d2518',
    groundDark: '#1e120c',
    grass: '#7c5d26',
    grassDark: '#4e3916',
    accentLight: '#fb923c',
    portalColor: '#f59e0b',
  },
  obsidian_citadel: {
    name: 'Obsidian Citadel',
    skyTop: '#121521',
    skyBottom: '#262d42',
    fogColor: 'rgba(148, 163, 184, 0.15)',
    moonColor: '#cbd5e1',
    groundTop: '#475569',
    groundMain: '#252b3b',
    groundDark: '#10131c',
    grass: '#64748b',
    grassDark: '#334155',
    accentLight: '#f43f5e',
    portalColor: '#38bdf8',
  },
  abyssal_rift: {
    name: 'Abyssal Rift',
    skyTop: '#1b090e',
    skyBottom: '#4e111a',
    fogColor: 'rgba(244, 63, 94, 0.22)',
    moonColor: '#fb7185',
    groundTop: '#5b212a',
    groundMain: '#2a1216',
    groundDark: '#120709',
    grass: '#9f1239',
    grassDark: '#5b0c22',
    accentLight: '#fb7185',
    portalColor: '#f43f5e',
  },
};

const BIOME_PREFIXES: Record<BiomeId, string[]> = {
  mossy_ruins: ['Whispering', 'Overgrown', 'Sunken', 'Misty', 'Ancient', 'Forgotten', 'Mossy', 'Verdant', 'Silent', 'Emerald'],
  graveyard: ['Moonlit', 'Hollow', 'Wailing', 'Ashen', 'Cursed', 'Pale', 'Rotting', 'Somber', 'Gloomy', 'Bone'],
  goblin_stronghold: ['Jagged', 'Raider', 'Craggy', 'Scorched', 'Ironbark', 'Redrock', 'Timber', 'Scrap', 'Dire', 'Outpost'],
  obsidian_citadel: ['Storm', 'Dread', 'Blackstone', 'Highwall', 'Royal', 'Iron', 'Shattered', 'Sovereign', 'Ash', 'Gilded'],
  abyssal_rift: ['Brimstone', 'Hellgate', 'Infernal', 'Crimson', 'Molten', 'Void', 'Soulfire', 'Riven', 'Doom', 'Abyss'],
};

const BIOME_NOUNS: Record<BiomeId, string[]> = {
  mossy_ruins: ['Gate', 'Arch', 'Sanctum', 'Courtyard', 'Path', 'Vault', 'Hollow', 'Bridge', 'Hall', 'Shrine'],
  graveyard: ['Crypt', 'Barrow', 'Tombs', 'Mausoleum', 'Crossroads', 'Row', 'Chapel', 'Graves', 'Steps', 'Keep'],
  goblin_stronghold: ['Camp', 'Trench', 'Gorge', 'Bridge', 'Wall', 'Pit', 'Tower', 'Yard', 'Lair', 'Fort'],
  obsidian_citadel: ['Bastion', 'Rampart', 'Causeway', 'Armory', 'Keep', 'Plaza', 'Spire', 'Gate', 'Court', 'Throne'],
  abyssal_rift: ['Chasm', 'Forge', 'Bridge', 'Crater', 'Altar', 'Sanctum', 'Spire', 'Rift', 'Heart', 'Citadel'],
};

export const LOCATIONS: LocationDef[] = Array.from({ length: 100 }, (_, i) => {
  const id = i + 1;
  let biome: BiomeId = 'mossy_ruins';
  let faction: FactionId = 'goblins';
  if (id <= 20) {
    biome = 'mossy_ruins';
    faction = id % 3 === 0 ? 'undead' : 'goblins';
  } else if (id <= 40) {
    biome = 'graveyard';
    faction = 'undead';
  } else if (id <= 60) {
    biome = 'goblin_stronghold';
    faction = id % 4 === 0 ? 'kingdom' : 'goblins';
  } else if (id <= 80) {
    biome = 'obsidian_citadel';
    faction = id % 3 === 0 ? 'demons' : 'kingdom';
  } else {
    biome = 'abyssal_rift';
    faction = id % 4 === 0 ? 'kingdom' : 'demons';
  }

  const localIdx = (id - 1) % 20;
  const pList = BIOME_PREFIXES[biome];
  const nList = BIOME_NOUNS[biome];
  const isMajorBoss = id % 10 === 0;
  const isBossStage = id % 5 === 0;
  const baseName = `${pList[localIdx % pList.length]} ${nList[Math.floor(localIdx / 2) % nList.length]}`;

  return {
    id,
    name: isMajorBoss ? `${baseName} Sanctum` : baseName,
    biome,
    faction,
    enemyLevel: Math.max(1, Math.round(id * 1.15)),
    waves: isMajorBoss ? 4 : isBossStage ? 3 : id <= 5 ? 2 : 3,
    isBossStage,
    isMajorBoss,
  };
});

export function getLocation(id: number): LocationDef {
  return LOCATIONS[Math.max(0, Math.min(LOCATIONS.length - 1, id - 1))];
}

// ===== Multi-Town World Map & NPC Story Quests =====
export const TOWNS: TownDef[] = [
  {
    id: 'oakhaven',
    name: 'Oakhaven Outpost',
    subtitle: 'Starter Supply Village',
    biome: 'mossy_ruins',
    unlockStage: 0,
    stageRange: [1, 20],
    npcName: 'Elder Rowan',
    npcTitle: 'Village Keeper',
    npcGreeting: 'Welcome, traveler! Gear up at the Shop before marching into the Mossy Ruins.',
    accent: '#10b981',
    glow: '#a7f3d0',
    facilities: ['shop', 'quests', 'map'],
    buildings: [
      { station: 'shop', label: 'SHOP', roof: '#0e7490', body: '#273449', x: 135, w: 100, h: 68 },
      { station: 'quests', label: 'ELDER', roof: '#047857', body: '#29382e', x: 355, w: 104, h: 74 },
      { station: 'map', label: 'BATTLE', roof: '#b91c1c', body: '#1f2937', x: 590, w: 86, h: 86 },
    ],
  },
  {
    id: 'ironforge',
    name: 'Ironforge Bastion',
    subtitle: 'Home of the Great Anvil',
    biome: 'graveyard',
    unlockStage: 5,
    stageRange: [21, 40],
    npcName: 'Master Torin',
    npcTitle: 'Grand Blacksmith',
    npcGreeting: 'The undead march! Only steel tempered at my forge will shatter their bones.',
    accent: '#f59e0b',
    glow: '#fde68a',
    facilities: ['smith', 'quests', 'map'],
    buildings: [
      { station: 'smith', label: 'SMITH', roof: '#b45309', body: '#3b2c2a', x: 135, w: 108, h: 78 },
      { station: 'quests', label: 'TORIN', roof: '#c2410c', body: '#362624', x: 355, w: 102, h: 72 },
      { station: 'map', label: 'BATTLE', roof: '#991b1b', body: '#1f2937', x: 590, w: 86, h: 86 },
    ],
  },
  {
    id: 'crystalspire',
    name: 'Crystal Spire',
    subtitle: 'Sanctum of Gem & Arcane',
    biome: 'goblin_stronghold',
    unlockStage: 15,
    stageRange: [41, 60],
    npcName: 'Archivist Lyra',
    npcTitle: 'Gem Seer',
    npcGreeting: 'Fuse three identical gems at our shrine to awaken hidden power in your armor.',
    accent: '#a855f7',
    glow: '#e9d5ff',
    facilities: ['gems', 'shop', 'quests', 'map'],
    buildings: [
      { station: 'gems', label: 'GEMS', roof: '#6d28d9', body: '#2b2442', x: 95, w: 96, h: 74 },
      { station: 'shop', label: 'SHOP', roof: '#0e7490', body: '#263147', x: 265, w: 94, h: 68 },
      { station: 'quests', label: 'LYRA', roof: '#7e22ce', body: '#2c2040', x: 435, w: 94, h: 76 },
      { station: 'map', label: 'BATTLE', roof: '#b91c1c', body: '#1f2937', x: 610, w: 84, h: 86 },
    ],
  },
  {
    id: 'stormkeep',
    name: 'Stormkeep Citadel',
    subtitle: 'Hall of Awakening',
    biome: 'obsidian_citadel',
    unlockStage: 30,
    stageRange: [61, 80],
    npcName: 'Commander Vane',
    npcTitle: 'Royal Warlord',
    npcGreeting: 'You have proved your strength. Awaken your Advanced Class before entering the Citadel!',
    accent: '#38bdf8',
    glow: '#fef08a',
    facilities: ['classes', 'smith', 'quests', 'map'],
    buildings: [
      { station: 'classes', label: 'CLASS', roof: '#ca8a04', body: '#2f2938', x: 95, w: 96, h: 76 },
      { station: 'smith', label: 'SMITH', roof: '#b45309', body: '#3b2c2a', x: 265, w: 96, h: 74 },
      { station: 'quests', label: 'VANE', roof: '#0369a1', body: '#243044', x: 435, w: 94, h: 76 },
      { station: 'map', label: 'BATTLE', roof: '#be123c', body: '#1f2937', x: 610, w: 84, h: 86 },
    ],
  },
  {
    id: 'ashen_citadel',
    name: 'Ashen Citadel',
    subtitle: 'Final Bastion of the Rift',
    biome: 'abyssal_rift',
    unlockStage: 50,
    stageRange: [81, 100],
    npcName: 'Oracle Nyx',
    npcTitle: 'Rift Watcher',
    npcGreeting: 'Every smith, merchant, and crystal master gathers here for the final stand against the Rift.',
    accent: '#f43f5e',
    glow: '#fecdd3',
    facilities: ['shop', 'smith', 'gems', 'classes', 'quests', 'map'],
    buildings: [
      { station: 'shop', label: 'SHOP', roof: '#0e7490', body: '#262f42', x: 52, w: 82, h: 66 },
      { station: 'smith', label: 'SMITH', roof: '#b45309', body: '#3b2826', x: 162, w: 84, h: 72 },
      { station: 'gems', label: 'GEMS', roof: '#6d28d9', body: '#2b223e', x: 274, w: 84, h: 70 },
      { station: 'classes', label: 'CLASS', roof: '#ca8a04', body: '#2f2730', x: 386, w: 84, h: 72 },
      { station: 'quests', label: 'NYX', roof: '#be123c', body: '#321c29', x: 498, w: 84, h: 76 },
      { station: 'map', label: 'BATTLE', roof: '#7f1d1d', body: '#1a1a28', x: 612, w: 82, h: 86 },
    ],
  },
];

export const TOWN_MAP: Record<TownId, TownDef> = TOWNS.reduce(
  (acc, t) => ({ ...acc, [t.id]: t }),
  {} as Record<TownId, TownDef>
);

export function getTown(id?: TownId): TownDef {
  return (id && TOWN_MAP[id]) ? TOWN_MAP[id] : TOWNS[0];
}

export function getTownForBiome(biome: BiomeId): TownDef {
  return TOWNS.find((t) => t.biome === biome) ?? TOWNS[0];
}

export function isTownUnlocked(town: TownDef, save: Pick<CharacterSave, 'clearedCount'>): boolean {
  const bestCleared = Math.max(save.clearedCount.normal, save.clearedCount.hard, save.clearedCount.fatal);
  return bestCleared >= town.unlockStage;
}

export const STORY_QUESTS: StoryQuestDef[] = [
  // Oakhaven Outpost (Starter)
  {
    id: 'q_oak_1', townId: 'oakhaven', title: 'First Patrol',
    story: 'Goblins lurk near the forest gate. Clear Stage #3 to secure Oakhaven.',
    goalKind: 'clear_stage', goalTarget: 3, rewardGold: 160, rewardShards: 2, rewardDiamonds: 3, rewardPotions: 2,
  },
  {
    id: 'q_oak_2', townId: 'oakhaven', title: 'Clear the Scouts',
    story: 'Defeat 20 monsters across the ruins so supply carts can pass safely.',
    goalKind: 'kills', goalTarget: 20, rewardGold: 220, rewardShards: 3, rewardDiamonds: 4,
  },
  {
    id: 'q_oak_3', townId: 'oakhaven', title: 'Road to Ironforge',
    story: 'Conquer the Sanctum Boss at Stage #5 to open the road to Ironforge Bastion.',
    goalKind: 'clear_stage', goalTarget: 5, rewardGold: 320, rewardShards: 5, rewardDiamonds: 6,
  },
  // Ironforge Bastion (Blacksmith)
  {
    id: 'q_iron_1', townId: 'ironforge', title: 'Fuel the Anvil',
    story: 'Slay 60 foes to collect scrap metal for Master Torin’s Great Forge.',
    goalKind: 'kills', goalTarget: 60, rewardGold: 450, rewardShards: 8, rewardDiamonds: 5,
  },
  {
    id: 'q_iron_2', townId: 'ironforge', title: 'Graveyard Purge',
    story: 'Push into the cursed crypts and clear Stage #15 to unlock Crystal Spire.',
    goalKind: 'clear_stage', goalTarget: 15, rewardGold: 620, rewardShards: 12, rewardDiamonds: 8,
  },
  {
    id: 'q_iron_3', townId: 'ironforge', title: 'Breaker of Bosses',
    story: 'Defeat 3 stage bosses to prove your forged gear can hold the line.',
    goalKind: 'boss_kills', goalTarget: 3, rewardGold: 750, rewardShards: 14, rewardDiamonds: 10,
  },
  // Crystal Spire (Gem Shrine)
  {
    id: 'q_crys_1', townId: 'crystalspire', title: 'Arcane Awakening',
    story: 'Reach Level 15 so your soul can withstand higher-tier class evolution.',
    goalKind: 'level', goalTarget: 15, rewardGold: 1000, rewardShards: 16, rewardDiamonds: 12, rewardPotions: 3,
  },
  {
    id: 'q_crys_2', townId: 'crystalspire', title: 'Shattered Stronghold',
    story: 'Clear Stage #30 to gain passage to Stormkeep Citadel.',
    goalKind: 'clear_stage', goalTarget: 30, rewardGold: 1100, rewardShards: 18, rewardDiamonds: 15,
  },
  {
    id: 'q_crys_3', townId: 'crystalspire', title: 'Crystal Hunter',
    story: 'Vanquish 160 monsters to harvest resonating mana crystals.',
    goalKind: 'kills', goalTarget: 160, rewardGold: 1250, rewardShards: 22, rewardDiamonds: 15,
  },
  // Stormkeep Citadel (Classes + Smith)
  {
    id: 'q_storm_1', townId: 'stormkeep', title: 'Warlord’s Trial',
    story: 'Defeat 8 bosses across the kingdom to earn Commander Vane’s banner.',
    goalKind: 'boss_kills', goalTarget: 8, rewardGold: 1600, rewardShards: 26, rewardDiamonds: 18,
  },
  {
    id: 'q_storm_2', townId: 'stormkeep', title: 'March to the Rift',
    story: 'Clear Stage #50 to open the grand gates of Ashen Citadel.',
    goalKind: 'clear_stage', goalTarget: 50, rewardGold: 2200, rewardShards: 32, rewardDiamonds: 25,
  },
  // Ashen Citadel (Endgame All-in-One)
  {
    id: 'q_ash_1', townId: 'ashen_citadel', title: 'Rift Slayer',
    story: 'Eliminate 350 abyssal foes before their portals consume the world.',
    goalKind: 'kills', goalTarget: 350, rewardGold: 3200, rewardShards: 40, rewardDiamonds: 30,
  },
  {
    id: 'q_ash_2', townId: 'ashen_citadel', title: 'Darkrise Sovereign',
    story: 'Clear Stage #100 and seal the Abyssal Rift once and for all.',
    goalKind: 'clear_stage', goalTarget: 100, rewardGold: 6000, rewardShards: 80, rewardDiamonds: 60,
  },
];

export function getQuestProgress(q: StoryQuestDef, save: CharacterSave): number {
  switch (q.goalKind) {
    case 'clear_stage':
      return Math.max(save.clearedCount.normal, save.clearedCount.hard, save.clearedCount.fatal);
    case 'kills':
      return save.totalKills;
    case 'boss_kills':
      return save.bossKills;
    case 'level':
      return save.level;
  }
}

export function getTownClaimableQuestCount(townId: TownId, save: CharacterSave): number {
  const claimed = new Set(save.claimedQuests ?? []);
  return STORY_QUESTS.filter(
    (q) => q.townId === townId && !claimed.has(q.id) && getQuestProgress(q, save) >= q.goalTarget
  ).length;
}

// ===== Skill Tree Helpers =====
export function getClassSkills(heroClass: HeroClass): SkillDef[] {
  return CLASS_META[heroClass].skills;
}

export function getSkillById(heroClass: HeroClass, id: string): SkillDef | undefined {
  return CLASS_META[heroClass].skills.find((s) => s.id === id);
}

export function getDefaultEquippedSkills(heroClass: HeroClass): string[] {
  const skills = CLASS_META[heroClass].skills;
  const defaults = [0, 1, 2, 3, 4].map((slot) => {
    const found = skills.find((s) => s.slotIndex === slot);
    return found ? found.id : skills[slot]?.id ?? skills[0].id;
  });
  return defaults;
}

export function getDefaultSkillRanks(heroClass: HeroClass): Record<string, number> {
  const ranks: Record<string, number> = {};
  for (const s of CLASS_META[heroClass].skills) {
    ranks[s.id] = s.slotIndex >= 0 ? 1 : 0;
  }
  return ranks;
}

export function getEquippedSkills(
  save: Pick<CharacterSave, 'heroClass' | 'equippedSkills' | 'advancedClass'>
): SkillDef[] {
  const adv =
    save.advancedClass && ADVANCED_CLASSES[save.advancedClass]?.baseClass === save.heroClass
      ? ADVANCED_CLASSES[save.advancedClass]
      : null;
  if (adv) return adv.skills;
  const skills = CLASS_META[save.heroClass].skills;
  const fallback = getDefaultEquippedSkills(save.heroClass);
  const ids = Array.isArray(save.equippedSkills) && save.equippedSkills.length === 5
    ? save.equippedSkills
    : fallback;
  return [0, 1, 2, 3, 4].map((i) => {
    const id = ids[i];
    return skills.find((s) => s.id === id) ?? skills.find((s) => s.id === fallback[i]) ?? skills[0];
  });
}

export interface SkillBookDef {
  rarity: Rarity;
  name: string;
  shortName: string;
  sp: number;
  shopCost: number;
  currency: 'gold' | 'diamonds';
  dropNote: string;
}

export const SKILL_BOOK_META: Record<Rarity, SkillBookDef> = {
  common: {
    rarity: 'common',
    name: 'Tattered Tome',
    shortName: 'Tome',
    sp: 1,
    shopCost: 650,
    currency: 'gold',
    dropNote: 'Common drop',
  },
  uncommon: {
    rarity: 'uncommon',
    name: 'Apprentice Grimoire',
    shortName: 'Grimoire',
    sp: 3,
    shopCost: 1850,
    currency: 'gold',
    dropNote: 'Rare mob drop',
  },
  rare: {
    rarity: 'rare',
    name: 'Arcane Codex',
    shortName: 'Codex',
    sp: 8,
    shopCost: 36,
    currency: 'diamonds',
    dropNote: 'Mini-Boss drop',
  },
  epic: {
    rarity: 'epic',
    name: 'Sovereign Manuscript',
    shortName: 'Manuscript',
    sp: 18,
    shopCost: 85,
    currency: 'diamonds',
    dropNote: 'Scarce Boss drop',
  },
  legendary: {
    rarity: 'legendary',
    name: 'Astral Scripture',
    shortName: 'Scripture',
    sp: 40,
    shopCost: 190,
    currency: 'diamonds',
    dropNote: 'Ultra-rare drop',
  },
  unique: {
    rarity: 'unique',
    name: 'Mythic Forbidden Tome',
    shortName: 'Forbidden',
    sp: 100,
    shopCost: 420,
    currency: 'diamonds',
    dropNote: 'Legendary drop',
  },
};

export function rollSkillBookDrop(
  difficulty: Difficulty,
  source: 'normal' | 'defective' | 'mini_boss' | 'boss' | 'major_boss'
): Rarity | null {
  const diffMult = difficulty === 'fatal' ? 2.1 : difficulty === 'hard' ? 1.45 : 1.0;
  // Total drop chance per source (steep rarity curve!)
  const chance =
    source === 'major_boss'
      ? 0.92
      : source === 'boss'
      ? 0.58
      : source === 'mini_boss'
      ? 0.34
      : source === 'defective'
      ? 0.1
      : 0.032;
  if (Math.random() > Math.min(0.98, chance * (0.9 + diffMult * 0.12))) return null;

  const r = Math.random();
  if (source === 'major_boss') {
    if (r < 0.004 * diffMult) return 'unique';
    if (r < 0.025 * diffMult) return 'legendary';
    if (r < 0.11 * diffMult) return 'epic';
    if (r < 0.34) return 'rare';
    if (r < 0.68) return 'uncommon';
    return 'common';
  }
  if (source === 'boss') {
    if (r < 0.0015 * diffMult) return 'unique';
    if (r < 0.012 * diffMult) return 'legendary';
    if (r < 0.065 * diffMult) return 'epic';
    if (r < 0.24) return 'rare';
    if (r < 0.58) return 'uncommon';
    return 'common';
  }
  if (source === 'mini_boss') {
    if (r < 0.0004 * diffMult) return 'unique';
    if (r < 0.005 * diffMult) return 'legendary';
    if (r < 0.028 * diffMult) return 'epic';
    if (r < 0.14) return 'rare';
    if (r < 0.44) return 'uncommon';
    return 'common';
  }
  if (source === 'defective') {
    if (r < 0.0015 * diffMult) return 'legendary';
    if (r < 0.01 * diffMult) return 'epic';
    if (r < 0.06) return 'rare';
    if (r < 0.28) return 'uncommon';
    return 'common';
  }
  // Regular mob
  if (r < 0.002 * diffMult) return 'epic';
  if (r < 0.018 * diffMult) return 'rare';
  if (r < 0.14) return 'uncommon';
  return 'common';
}

// Multiples-of-5 Skill Point upgrade costs: Unlock(0->1)=5, R1->2=5, R2->3=15, R3->4=25, R4->5=50
export const SKILL_UPGRADE_COSTS: Record<number, number> = {
  0: 5,
  1: 5,
  2: 15,
  3: 25,
  4: 50,
};

export function getSkillUpgradeCost(currentRank: number): number {
  return SKILL_UPGRADE_COSTS[currentRank] ?? 50;
}

export function getSkillTotalInvested(baseRank: number, currentRank: number): number {
  let total = 0;
  for (let r = Math.max(0, baseRank); r < Math.max(0, currentRank); r++) {
    total += getSkillUpgradeCost(r);
  }
  return total;
}

export function getSkillRankMultiplier(rank: number): number {
  const table = [1.0, 1.45, 2.1, 2.95, 4.1];
  const idx = Math.max(0, Math.min(table.length - 1, Math.floor(rank) - 1));
  return table[idx];
}

export function getSkillRankCooldown(baseCooldown: number, rank: number): number {
  const table = [1.0, 0.89, 0.78, 0.68, 0.58];
  const idx = Math.max(0, Math.min(table.length - 1, Math.floor(rank) - 1));
  return Math.max(0.2, Math.round(baseCooldown * table[idx] * 10) / 10);
}

export type SkillUpgradeTheme =
  | 'summon'
  | 'shield'
  | 'heal'
  | 'projectile'
  | 'lightning'
  | 'aoe_storm'
  | 'dash_mobility'
  | 'melee_spin';

const SUMMON_SKILL_IDS = new Set([
  'raise_skeletons',
  'summon_golem',
  'arise_army',
  'monarch_eclipse',
  'wolf_spirit',
  'pack_alpha',
  'ancient_colossus',
  'turret_volley',
  'shadow_clone',
  'legion_eternal',
  'abyss_cataclysm',
]);

export function getSkillUpgradeTheme(skill: SkillDef): SkillUpgradeTheme {
  const id = skill.id.toLowerCase();
  const icon = (skill.icon || '').toLowerCase();
  const tag = (skill.effectTag || '').toLowerCase();
  if (SUMMON_SKILL_IDS.has(id)) return 'summon';
  if (
    id.includes('shield') ||
    id.includes('barrier') ||
    id.includes('resolve') ||
    id.includes('aegis') ||
    id.includes('ward') ||
    id.includes('dominion') ||
    icon.includes('shield') ||
    icon.includes('aegis') ||
    icon.includes('resolve')
  ) {
    return 'shield';
  }
  if (
    id.includes('bloom') ||
    id.includes('zen') ||
    id.includes('consecrat') ||
    id.includes('banner') ||
    id.includes('smoke') ||
    tag.includes('heal') ||
    tag.includes('buff')
  ) {
    return 'heal';
  }
  if (
    id.includes('lightning') ||
    id.includes('beam') ||
    id.includes('snipe_beam') ||
    id.includes('thunder') ||
    id.includes('storm_arc') ||
    icon.includes('chain') ||
    icon.includes('beam')
  ) {
    return 'lightning';
  }
  if (
    id.includes('dash') ||
    id.includes('vault') ||
    id.includes('leap') ||
    id.includes('dive') ||
    id.includes('exchange') ||
    id.includes('backstab') ||
    id.includes('blink') ||
    icon.includes('dash') ||
    icon.includes('vault') ||
    icon.includes('leap')
  ) {
    return 'dash_mobility';
  }
  if (
    id.includes('meteor') ||
    id.includes('blizzard') ||
    id.includes('nova') ||
    id.includes('rain') ||
    id.includes('barrage') ||
    id.includes('shatter') ||
    id.includes('slam') ||
    id.includes('vortex') ||
    id.includes('roots') ||
    id.includes('cloud') ||
    id.includes('trap') ||
    id.includes('heavens_hammer') ||
    icon.includes('meteor') ||
    icon.includes('blizzard') ||
    icon.includes('rain') ||
    icon.includes('slam') ||
    icon.includes('poison_cloud')
  ) {
    return 'aoe_storm';
  }
  if (
    id.includes('bolt') ||
    id.includes('lance') ||
    id.includes('shot') ||
    id.includes('volley') ||
    id.includes('arrow') ||
    id.includes('knives') ||
    id.includes('snipe') ||
    id.includes('thorn') ||
    id.includes('wave') ||
    id.includes('orbit') ||
    icon.includes('arrow') ||
    icon.includes('bolt') ||
    icon.includes('bullet') ||
    icon.includes('knives')
  ) {
    return 'projectile';
  }
  return 'melee_spin';
}

export function getSkillRankMilestoneTag(rank: number, theme: SkillUpgradeTheme = 'melee_spin'): string {
  if (theme === 'shield') {
    if (rank >= 5) return 'R5: Bastion (0.8s Invuln + Retribution + ATK Buff)';
    if (rank >= 4) return 'R4: Restores +14% HP & +12% MP on cast';
    if (rank >= 3) return 'R3: Thorns Pulse damages nearby foes + Armor Buff';
    if (rank >= 2) return 'R2: Stronger Shield (+15%) + Brief Speed/Cleanse';
    return 'Upgrade to unlock stronger barrier & thorns!';
  }
  if (theme === 'heal') {
    if (rank >= 5) return 'R5: Sanctuary Aura (+22% HP/MP + ATK & ARM Buff)';
    if (rank >= 4) return 'R4: Purifying Pulse knocks back & slows foes';
    if (rank >= 3) return 'R3: Overheal Barrier (+20% Max HP Shield)';
    if (rank >= 2) return 'R2: Vital Surge (+12% extra HP & +15% MP)';
    return 'Upgrade to unlock overheal shield & aura!';
  }
  if (theme === 'lightning') {
    if (rank >= 5) return 'R5: Tempest Surge (3 Arcs + Stun + Power Buff)';
    if (rank >= 4) return 'R4: Overload Twin Arcs chain nearby enemies';
    if (rank >= 3) return 'R3: Shock Stun (0.85s) on arc targets';
    if (rank >= 2) return 'R2: Bonus Static Arc jumps to nearest foe';
    return 'Upgrade to unlock extra arcs & shock stun!';
  }
  if (theme === 'projectile') {
    if (rank >= 5) return 'R5: Explosive Barrage (+3 exploding piercing shots)';
    if (rank >= 4) return 'R4: +2 Bonus Fan Projectiles (Triple Spread)';
    if (rank >= 3) return 'R3: Piercing Tip (extra pierce & velocity)';
    if (rank >= 2) return 'R2: +1 Bonus Angled Projectile';
    return 'Upgrade to add extra shots & explosive tips!';
  }
  if (theme === 'aoe_storm') {
    if (rank >= 5) return 'R5: Cataclysm Encore (6 extra strikes + Twin Ring)';
    if (rank >= 4) return 'R4: Gravity Pull & Chill slows enemies inside';
    if (rank >= 3) return 'R3: +3 Falling Elemental Shards strike area';
    if (rank >= 2) return 'R2: Bigger Blast Radius + Aftershock Ring';
    return 'Upgrade to expand blast & rain extra shards!';
  }
  if (theme === 'dash_mobility') {
    if (rank >= 5) return 'R5: Execution Surge (Twin Echo + Crit Burst)';
    if (rank >= 4) return 'R4: Phantom Dodge (+0.45s Invuln + Arrival Stun)';
    if (rank >= 3) return 'R3: Leaves damaging elemental trail zone';
    if (rank >= 2) return 'R2: Afterimage Echo Slash at departure spot';
    return 'Upgrade to add afterimage echo & trail zone!';
  }
  if (rank >= 5) return 'R5: Bloodlust Wave (Giant Cleave + Execute + ATK)';
  if (rank >= 4) return 'R4: Shockwave Fissure forward (Stun & Launch)';
  if (rank >= 3) return 'R3: Lifesteal Cleave (+4% HP/hit up to 16%) + DoT';
  if (rank >= 2) return 'R2: Twin Echo Slash extends blade arc';
  return 'Upgrade to add echo cleave & lifesteal!';
}

export function getSkillRankBonusNote(skill: SkillDef, rank: number): string {
  const effRank = Math.max(1, rank);
  switch (skill.id) {
    // === UNIQUE SUMMON EVOLUTIONS ===
    case 'raise_skeletons': {
      const cnt = effRank >= 5 ? 5 : effRank >= 3 ? 4 : effRank >= 2 ? 3 : 2;
      const cap = effRank >= 5 ? 12 : effRank >= 4 ? 10 : effRank >= 3 ? 8 : effRank >= 2 ? 6 : 4;
      const types =
        effRank >= 5
          ? ' +Death Knight +Bone Golem'
          : effRank >= 4
          ? ' +Death Knight +Mage'
          : effRank >= 3
          ? ' +2× Skeleton Mage'
          : effRank >= 2
          ? ' +Skeleton Mage'
          : ' (Warrior/Archer)';
      return `Raise ${cnt} (Cap ${cap})${types}`;
    }
    case 'summon_golem': {
      const atkPct = Math.round(195 * getSkillRankMultiplier(effRank));
      if (effRank >= 5) return `2× Titan Golems + Death Knight · ATK ${atkPct}% · Quake`;
      if (effRank >= 4) return `Golem + Death Knight · Bone Ward SHD · ATK ${atkPct}%`;
      if (effRank >= 3) return `2× Bone Golems (Twin Slam) · ATK ${atkPct}%`;
      if (effRank >= 2) return `Giant Golem (Slow Slam +30% range) · ATK ${atkPct}%`;
      return `1× Bone Golem (AoE Slam) · ATK ${atkPct}%`;
    }
    case 'arise_army': {
      const cnt = effRank >= 5 ? 6 : effRank >= 4 ? 5 : effRank >= 2 ? 4 : 3;
      const cap = effRank >= 5 ? 14 : effRank >= 4 ? 12 : effRank >= 3 ? 10 : effRank >= 2 ? 8 : 6;
      const extra =
        effRank >= 5
          ? ' +Royal Death Knight & 2 Mages'
          : effRank >= 4
          ? ' +Shadow Death Knight (Shred)'
          : effRank >= 3
          ? ' +Shadow Death Knight'
          : effRank >= 2
          ? ' +Shadow Mage'
          : ' (Shadow Soldiers)';
      return `Raise ${cnt} (Cap ${cap})${extra}`;
    }
    case 'monarch_eclipse': {
      const skulls = effRank >= 5 ? 18 : effRank >= 2 ? 14 : 10;
      const squad =
        effRank >= 5
          ? '2× Shadow Knights + Death Knight'
          : effRank >= 4
          ? 'Shadow Knight + 2 Mages + Heal'
          : effRank >= 3
          ? 'Shadow Knight + Death Knight'
          : 'Shadow Knight';
      return `${squad} · ${skulls} homing skulls`;
    }
    case 'wolf_spirit': {
      const cap = effRank;
      const spawn = effRank >= 5 ? 3 : effRank >= 4 ? 2 : 1;
      const extra =
        effRank >= 5
          ? ' (2× Alpha Wolves +25% Howl Heal)'
          : effRank >= 4
          ? ' (Alpha Wolf +18% Howl Heal)'
          : effRank >= 3
          ? ' +Alpha Spirit Wolf!'
          : effRank >= 2
          ? ' (Faster pack lunge)'
          : ' (Spirit Wolf)';
      return `Spawn ${spawn} (Cap ${cap})${extra}`;
    }
    case 'pack_alpha': {
      const cnt = effRank >= 5 ? 6 : effRank >= 4 ? 5 : effRank >= 2 ? 4 : 3;
      const cap = effRank >= 5 ? 12 : effRank >= 4 ? 11 : effRank >= 3 ? 9 : effRank >= 2 ? 7 : 5;
      const extra =
        effRank >= 5
          ? ' (3× Alpha +Thorn Ring)'
          : effRank >= 4
          ? ' (2× Alpha +Howl SHD)'
          : effRank >= 3
          ? ' (2× Alpha Wolves)'
          : effRank >= 2
          ? ' +Alpha Wolf'
          : ' (Spirit Wolves)';
      return `Pack ${cnt} (Cap ${cap})${extra}`;
    }
    case 'ancient_colossus': {
      const bCnt = effRank >= 4 ? 12 : effRank >= 2 ? 9 : 6;
      const squad =
        effRank >= 5
          ? '2× Colossi + Alpha Pack + Heal'
          : effRank >= 4
          ? '2× Elder Colossi'
          : effRank >= 3
          ? 'Colossus + 2× Alpha Wolves'
          : 'Elder Colossus';
      return `${squad} · ${bCnt} boulders`;
    }
    case 'turret_volley': {
      const orbs = effRank >= 5 ? 9 : effRank >= 3 ? 7 : 5;
      const extra =
        effRank >= 5
          ? ' +2 Overcharged Turrets (Cap 4, Explosive)'
          : effRank >= 4
          ? ' +2 Auto-Turrets (Cap 3, Pierce)'
          : effRank >= 3
          ? ' +Auto-Turret (Cap 2)'
          : effRank >= 2
          ? ' +Deploys 1 Auto-Turret!'
          : '';
      return `${orbs} homing orbs${extra}`;
    }
    case 'shadow_clone': {
      const waves = effRank >= 5 ? 5 : effRank >= 3 ? 4 : 3;
      const extra =
        effRank >= 5
          ? ' +3 Shadow Decoys (Cap 4)'
          : effRank >= 4
          ? ' +2 Decoys (Cap 3, Poison)'
          : effRank >= 3
          ? ' +Decoy Cap 2'
          : effRank >= 2
          ? ' +1 Shadow Decoy ally!'
          : '';
      return `${waves} waves/side${extra}`;
    }
    case 'legion_eternal': {
      const cnt = effRank >= 5 ? 7 : effRank >= 4 ? 6 : effRank >= 2 ? 5 : 4;
      const cap = effRank >= 5 ? 18 : effRank >= 4 ? 15 : effRank >= 3 ? 12 : effRank >= 2 ? 10 : 8;
      const extra =
        effRank >= 5
          ? ' +2 Death Knights +Titan Golem!'
          : effRank >= 4
          ? ' +2 Death Knights +2 Mages'
          : effRank >= 3
          ? ' +Death Knight +2 Mages'
          : effRank >= 2
          ? ' +Shadow Mage'
          : ' (Abyssal Guard)';
      return `Raise ${cnt} (Cap ${cap})${extra}`;
    }
    case 'abyss_cataclysm': {
      const skulls = effRank >= 5 ? 24 : effRank >= 3 ? 18 : effRank >= 2 ? 14 : 12;
      const squad =
        effRank >= 5
          ? '2× Sovereign Knights + 2× Death Knights'
          : effRank >= 4
          ? '2× Sovereign Knights + Death Knight'
          : effRank >= 3
          ? 'Sovereign Knight + Death Knight + Mages'
          : 'Sovereign Knight';
      return `${squad} · ${skulls} void skulls`;
    }

    // === CLASSIC SPECIFIC STATS + THEME MILESTONE ===
    case 'arcane_bolt':
      return `Pierce ${2 + Math.floor(effRank / 2)} · ${getSkillRankMilestoneTag(effRank, 'projectile')}`;
    case 'chain_lightning':
      return `Chains ${5 + effRank} foes · ${getSkillRankMilestoneTag(effRank, 'lightning')}`;
    case 'aether_shield': {
      const pct = Math.round(Math.min(0.95, 0.42 * getSkillRankMultiplier(effRank)) * 100);
      return `Shield ${pct}% HP · ${(6 + effRank * 1.4).toFixed(1)}s · ${getSkillRankMilestoneTag(effRank, 'shield')}`;
    }
    case 'whirlwind':
      return `Duration ${(1.8 + (effRank - 1) * 0.25).toFixed(1)}s · ${getSkillRankMilestoneTag(effRank, 'melee_spin')}`;
    case 'raging_spin':
      return `Duration ${(2.0 + (effRank - 1) * 0.25).toFixed(1)}s · ${getSkillRankMilestoneTag(effRank, 'melee_spin')}`;
    case 'death_blossom':
      return `Duration ${(1.4 + (effRank - 1) * 0.2).toFixed(2)}s · ${getSkillRankMilestoneTag(effRank, 'melee_spin')}`;
    case 'thousand_fists':
      return `Duration ${(1.65 + (effRank - 1) * 0.24).toFixed(2)}s · ${getSkillRankMilestoneTag(effRank, 'melee_spin')}`;
    case 'inner_zen': {
      const rPct = Math.round(Math.min(0.95, 0.42 * getSkillRankMultiplier(effRank)) * 100);
      return `Heal ${rPct}% HP/MP · ${getSkillRankMilestoneTag(effRank, 'heal')}`;
    }
    case 'nature_bloom': {
      const hPct = Math.round(Math.min(0.75, 0.28 * getSkillRankMultiplier(effRank)) * 100);
      const sPct = Math.round(Math.min(0.9, 0.28 * getSkillRankMultiplier(effRank)) * 100);
      return `Heal ${hPct}% · SHD ${sPct}% · ${getSkillRankMilestoneTag(effRank, 'heal')}`;
    }
    case 'chi_barrier': {
      const hPct = Math.round(Math.min(0.65, 0.2 * getSkillRankMultiplier(effRank)) * 100);
      const sPct = Math.round(Math.min(0.92, 0.34 * getSkillRankMultiplier(effRank)) * 100);
      return `Heal ${hPct}% · SHD ${sPct}% · ${getSkillRankMilestoneTag(effRank, 'shield')}`;
    }
    case 'aegis_wings': {
      const sPct = Math.round(Math.min(0.95, 0.38 * getSkillRankMultiplier(effRank)) * 100);
      return `Shield ${sPct}% Max HP · ${getSkillRankMilestoneTag(effRank, 'shield')}`;
    }
    case 'phoenix_ward': {
      const hPct = Math.round(Math.min(0.7, 0.24 * getSkillRankMultiplier(effRank)) * 100);
      const sPct = Math.round(Math.min(0.92, 0.32 * getSkillRankMultiplier(effRank)) * 100);
      return `Heal ${hPct}% · SHD ${sPct}% · ${getSkillRankMilestoneTag(effRank, 'shield')}`;
    }
    default:
      return getSkillRankMilestoneTag(effRank, getSkillUpgradeTheme(skill));
  }
}

export function skillResetCost(level: number): number {
  return Math.max(450, level * 220);
}

export const SKILL_FUSIONS: Record<
  HeroClass,
  {
    id: string;
    heroClass: HeroClass;
    name: string;
    shortName: string;
    desc: string;
    effectTag: string;
    firstSkillId: string;
    secondSkillId: string;
    accent: string;
    glow: string;
    icon: SkillDef['icon'];
  }
> = {
  mage: {
    id: 'fusion_tempest_shatter',
    heroClass: 'mage',
    name: 'Tempest Shatter',
    shortName: 'Tempest',
    desc: 'Giant frost nova + chained storm lightning striking every visible foe',
    effectTag: 'Fusion AoE',
    firstSkillId: 'frost_nova',
    secondSkillId: 'chain_lightning',
    accent: '#22d3ee',
    glow: '#e0f2fe',
    icon: 'blizzard',
  },
  warrior: {
    id: 'fusion_titan_maelstrom',
    heroClass: 'warrior',
    name: 'Titan Maelstrom',
    shortName: 'Maelstrom',
    desc: 'Stun shockwave, dual giant blade waves & iron armor surge',
    effectTag: 'Fusion Wave',
    firstSkillId: 'shield_bash',
    secondSkillId: 'whirlwind',
    accent: '#f59e0b',
    glow: '#fef08a',
    icon: 'blade_wave',
  },
  archer: {
    id: 'fusion_phantom_barrage',
    heroClass: 'archer',
    name: 'Phantom Barrage',
    shortName: 'Barrage',
    desc: 'Rains 14 piercing emerald-gold homing arrows across the arena',
    effectTag: 'Fusion Rain',
    firstSkillId: 'volley',
    secondSkillId: 'shadow_vault',
    accent: '#4ade80',
    glow: '#dcfce7',
    icon: 'rain',
  },
  rogue: {
    id: 'fusion_crimson_eclipse',
    heroClass: 'rogue',
    name: 'Crimson Eclipse',
    shortName: 'Eclipse',
    desc: 'Shadow blinks across up to 8 foes leaving toxic crimson bursts',
    effectTag: 'Fusion Blink',
    firstSkillId: 'shadow_dash',
    secondSkillId: 'fan_knives',
    accent: '#e11d48',
    glow: '#fecdd3',
    icon: 'blossom',
  },
  paladin: {
    id: 'fusion_seraph_judgment',
    heroClass: 'paladin',
    name: 'Seraph Judgment',
    shortName: 'Seraph',
    desc: 'Twin holy beams, healing sanctuary & 6 orbiting golden hammers',
    effectTag: 'Fusion Holy',
    firstSkillId: 'judgment_wave',
    secondSkillId: 'consecration',
    accent: '#facc15',
    glow: '#fef9c3',
    icon: 'heavens_hammer',
  },
  necromancer: {
    id: 'fusion_army_damned',
    heroClass: 'necromancer',
    name: 'Army of the Damned',
    shortName: 'Damned',
    desc: 'Raises 4 empowered skeletons & triggers a massive HP/MP soul nova',
    effectTag: 'Fusion Summon',
    firstSkillId: 'bone_spear',
    secondSkillId: 'raise_skeletons',
    accent: '#14b8a6',
    glow: '#99f6e4',
    icon: 'summon_golem',
  },
  berserker: {
    id: 'fusion_carnage_cataclysm',
    heroClass: 'berserker',
    name: 'Carnage Cataclysm',
    shortName: 'Carnage',
    desc: 'Huge crimson vortex pulling foes into magma axe shockwaves + heal',
    effectTag: 'Fusion Vortex',
    firstSkillId: 'blood_charge',
    secondSkillId: 'raging_spin',
    accent: '#dc2626',
    glow: '#fca5a5',
    icon: 'blood_vortex',
  },
  gunner: {
    id: 'fusion_orbital_annihilation',
    heroClass: 'gunner',
    name: 'Orbital Annihilation',
    shortName: 'Orbital',
    desc: 'Twin sky plasma lasers + 8 carpet-bomb shells blanketing foes',
    effectTag: 'Fusion Strike',
    firstSkillId: 'scatter_blast',
    secondSkillId: 'shock_grenade',
    accent: '#38bdf8',
    glow: '#fde047',
    icon: 'barrage',
  },
  druid: {
    id: 'fusion_primal_stampede',
    heroClass: 'druid',
    name: 'Primal Stampede',
    shortName: 'Stampede',
    desc: 'Summons 2 Alpha Spirit Wolves, emerald heal bloom & thorn nova',
    effectTag: 'Fusion Pack',
    firstSkillId: 'entangle_roots',
    secondSkillId: 'wolf_spirit',
    accent: '#10b981',
    glow: '#bbf7d0',
    icon: 'spirit_wolf',
  },
  monk: {
    id: 'fusion_astral_dragon',
    heroClass: 'monk',
    name: 'Astral Dragon',
    shortName: 'Dragon',
    desc: 'Colossal chi dragon beam blasting the lane + shield & stun wave',
    effectTag: 'Fusion Beam',
    firstSkillId: 'dragon_kick',
    secondSkillId: 'cyclone_pull',
    accent: '#06b6d4',
    glow: '#fef08a',
    icon: 'chi_wave',
  },
  valkyrie: {
    id: 'fusion_valhalla_ascension',
    heroClass: 'valkyrie',
    name: 'Valhalla Ascension',
    shortName: 'Ascension',
    desc: 'Rains 10 golden homing spears & feathers + radiant winged shield',
    effectTag: 'Fusion Sky',
    firstSkillId: 'sky_throw',
    secondSkillId: 'wing_dash',
    accent: '#eab308',
    glow: '#fef9c3',
    icon: 'heaven_choir',
  },
  pyromancer: {
    id: 'fusion_solar_cataclysm',
    heroClass: 'pyromancer',
    name: 'Solar Cataclysm',
    shortName: 'Cataclysm',
    desc: 'Blinding supernova + 10 falling inferno meteors & giant lava zone',
    effectTag: 'Fusion Nova',
    firstSkillId: 'flame_wave',
    secondSkillId: 'fire_ring',
    accent: '#ea580c',
    glow: '#fef08a',
    icon: 'supernova',
  },
};

export const ADVANCED_CLASSES: Record<AdvancedClassId, AdvancedClassMeta> = {
  shadow_monarch: {
    id: 'shadow_monarch',
    baseClass: 'necromancer',
    name: 'Shadow Monarch',
    title: 'Sovereign of the Dead',
    desc: 'Command an army of royal violet shadow soldiers with ruthless blink-slashes and abyssal summons.',
    reqLevel: 30,
    goldCost: 12000,
    accent: '#a855f7',
    glow: '#f0abfc',
    statMult: {
      atk: 1.28,
      hp: 1.22,
      mp: 1.3,
      armor: 1.12,
      critChance: 12,
      critDmg: 20,
      mpRegen: 1.25,
    },
    skills: [
      {
        id: 'monarch_slash',
        name: "Ruler's Slash",
        shortName: 'Slash',
        desc: 'Hurls a wide royal-violet shadow crescent piercing 6 foes and stealing HP.',
        manaCost: 0,
        cooldown: 0.34,
        accent: '#a855f7',
        glow: '#f0abfc',
        icon: 'sm_slash',
        slotIndex: 0,
        tier: 1,
        branch: 'core',
        maxRank: 5,
        effectTag: 'Pierce+HP',
      },
      {
        id: 'arise_army',
        name: 'ARISE!',
        shortName: 'Arise',
        desc: 'Commands 3 empowered violet shadow soldiers to rise and tear enemies apart.',
        manaCost: 24,
        cooldown: 4.5,
        accent: '#9333ea',
        glow: '#e879f9',
        icon: 'sm_arise',
        slotIndex: 1,
        tier: 1,
        branch: 'offense',
        maxRank: 5,
        effectTag: 'Summon x3',
      },
      {
        id: 'shadow_exchange',
        name: 'Shadow Step',
        shortName: 'Step',
        desc: 'Blinks through up to 6 foes leaving violet tether slashes and hex poison.',
        manaCost: 20,
        cooldown: 3.8,
        accent: '#7e22ce',
        glow: '#f0abfc',
        icon: 'sm_step',
        slotIndex: 2,
        tier: 2,
        branch: 'offense',
        maxRank: 5,
        effectTag: 'Blink x6',
      },
      {
        id: 'sovereign_dominion',
        name: 'Dominion',
        shortName: 'Dominion',
        desc: 'Wraps the Monarch in sovereign shadow armor, restoring HP/MP and boosting ATK.',
        manaCost: 28,
        cooldown: 8.5,
        accent: '#c084fc',
        glow: '#fae8ff',
        icon: 'sm_dominion',
        slotIndex: 3,
        tier: 2,
        branch: 'utility',
        maxRank: 5,
        effectTag: 'Shd+Heal+MP',
      },
      {
        id: 'monarch_eclipse',
        name: 'Shadow Eclipse',
        shortName: 'Eclipse',
        desc: 'Summons a Shadow Knight boss ally & unleashes 10 homing abyssal skulls.',
        manaCost: 50,
        cooldown: 11.5,
        accent: '#6b21a8',
        glow: '#f0abfc',
        icon: 'sm_eclipse',
        slotIndex: 4,
        tier: 3,
        branch: 'offense',
        maxRank: 5,
        effectTag: 'Boss+Skull',
      },
    ],
    signatureFusion: {
      id: 'fusion_monarch_legion',
      name: "Monarch's Legion",
      shortName: 'Legion',
      desc: 'Raises 4 elite violet soldiers, blinks across 8 foes & blasts a royal shadow nova',
      firstSkillId: 'arise_army',
      secondSkillId: 'shadow_exchange',
      accent: '#a855f7',
      glow: '#f0abfc',
      icon: 'sm_legion',
    },
  },
  dragon_knight: {
    id: 'dragon_knight',
    baseClass: 'warrior',
    name: 'Dragon Knight',
    title: 'Blazing Wyrm Slayer',
    desc: 'Wield molten draconic steel to scorch battlefields with crimson charges, vortexes, and meteor dives.',
    reqLevel: 30,
    goldCost: 12000,
    accent: '#ef4444',
    glow: '#fde047',
    statMult: {
      atk: 1.3,
      hp: 1.32,
      mp: 1.15,
      armor: 1.28,
      critChance: 8,
      critDmg: 22,
      mpRegen: 1.15,
    },
    skills: [
      {
        id: 'drake_cleave',
        name: 'Drake Cleave',
        shortName: 'Cleave',
        desc: 'Sweeps a blazing molten greatsword arc launching a fiery wave forward.',
        manaCost: 0,
        cooldown: 0.34,
        accent: '#ef4444',
        glow: '#fde047',
        icon: 'dk_cleave',
        slotIndex: 0,
        tier: 1,
        branch: 'core',
        maxRank: 5,
        effectTag: 'Fire Wave',
      },
      {
        id: 'inferno_bash',
        name: 'Dragon Charge',
        shortName: 'Charge',
        desc: 'Rushes forward in dragon flame, stunning enemies and erupting a magma ring.',
        manaCost: 16,
        cooldown: 3.4,
        accent: '#dc2626',
        glow: '#fca5a5',
        icon: 'dk_charge',
        slotIndex: 1,
        tier: 1,
        branch: 'offense',
        maxRank: 5,
        effectTag: 'Dash+Stun',
      },
      {
        id: 'wyrm_spiral',
        name: 'Wyrm Tempest',
        shortName: 'Tempest',
        desc: 'Summons a crimson fire vortex that pulls foes inward while flinging magma blades.',
        manaCost: 26,
        cooldown: 5.5,
        accent: '#f97316',
        glow: '#fef08a',
        icon: 'dk_tempest',
        slotIndex: 2,
        tier: 2,
        branch: 'offense',
        maxRank: 5,
        effectTag: 'Zone Pull',
      },
      {
        id: 'dragon_scales',
        name: 'Dragon Scales',
        shortName: 'Scales',
        desc: 'Hardens skin with draconic plates: heals HP, grants magma shield, ATK & Armor.',
        manaCost: 24,
        cooldown: 8.5,
        accent: '#f59e0b',
        glow: '#fef9c3',
        icon: 'dk_scales',
        slotIndex: 3,
        tier: 2,
        branch: 'utility',
        maxRank: 5,
        effectTag: 'Heal+Shd+DEF',
      },
      {
        id: 'cataclysm_dive',
        name: 'Dragon Fall',
        shortName: 'Fall',
        desc: 'Slams the ground to rain 8 molten meteors and leave a giant lava crater.',
        manaCost: 46,
        cooldown: 10.5,
        accent: '#b91c1c',
        glow: '#fde047',
        icon: 'dk_fall',
        slotIndex: 4,
        tier: 3,
        branch: 'offense',
        maxRank: 5,
        effectTag: 'Meteor x8',
      },
    ],
    signatureFusion: {
      id: 'fusion_crimson_wyrmstorm',
      name: 'Crimson Wyrmstorm',
      shortName: 'Wyrmstorm',
      desc: 'Colossal magma vortex, twin dragon flame waves & 8 falling crimson meteors',
      firstSkillId: 'inferno_bash',
      secondSkillId: 'wyrm_spiral',
      accent: '#ef4444',
      glow: '#fde047',
      icon: 'dk_wyrmstorm',
    },
  },
  archmage: {
    id: 'archmage',
    baseClass: 'mage',
    name: 'Archmage',
    title: 'Celestial Starweaver',
    desc: 'Channel cosmic sapphire starlight with time-freezing novas, astral beams, and meteor storms.',
    reqLevel: 30,
    goldCost: 12000,
    accent: '#38bdf8',
    glow: '#fde047',
    statMult: {
      atk: 1.34,
      hp: 1.18,
      mp: 1.4,
      armor: 1.12,
      critChance: 14,
      critDmg: 25,
      mpRegen: 1.35,
    },
    skills: [
      {
        id: 'astral_orb',
        name: 'Astral Bolt',
        shortName: 'Astral',
        desc: 'Fires twin homing celestial star orbs piercing foes with golden-blue trails.',
        manaCost: 0,
        cooldown: 0.34,
        accent: '#38bdf8',
        glow: '#fef08a',
        icon: 'am_astral',
        slotIndex: 0,
        tier: 1,
        branch: 'core',
        maxRank: 5,
        effectTag: 'Homing',
      },
      {
        id: 'time_freeze',
        name: 'Chrono Nova',
        shortName: 'Chrono',
        desc: 'Freezes time in a sapphire-gold pulse, slowing and stunning every nearby foe.',
        manaCost: 20,
        cooldown: 4.2,
        accent: '#60a5fa',
        glow: '#e0f2fe',
        icon: 'am_chrono',
        slotIndex: 1,
        tier: 1,
        branch: 'offense',
        maxRank: 5,
        effectTag: 'Freeze+Stun',
      },
      {
        id: 'star_beam',
        name: 'Starlight Beam',
        shortName: 'Starbeam',
        desc: 'Fires a piercing celestial laser beam chaining golden arcs across enemies.',
        manaCost: 28,
        cooldown: 5.0,
        accent: '#818cf8',
        glow: '#fde047',
        icon: 'am_starbeam',
        slotIndex: 2,
        tier: 2,
        branch: 'offense',
        maxRank: 5,
        effectTag: 'Beam+Arc',
      },
      {
        id: 'celestial_ward',
        name: 'Astral Aegis',
        shortName: 'Aegis',
        desc: 'Generates a cosmic shield, restores massive MP, and fires orbiting star bursts.',
        manaCost: 26,
        cooldown: 8.5,
        accent: '#c084fc',
        glow: '#fef9c3',
        icon: 'am_aegis',
        slotIndex: 3,
        tier: 2,
        branch: 'utility',
        maxRank: 5,
        effectTag: 'Shd+MP+Buff',
      },
      {
        id: 'supernova_rain',
        name: 'Astral Cataclysm',
        shortName: 'Cataclysm',
        desc: 'Opens a cosmic storm zone while raining 10 blinding starry meteors.',
        manaCost: 52,
        cooldown: 11.0,
        accent: '#0ea5e9',
        glow: '#fde047',
        icon: 'am_cataclysm',
        slotIndex: 4,
        tier: 3,
        branch: 'offense',
        maxRank: 5,
        effectTag: 'Storm x10',
      },
    ],
    signatureFusion: {
      id: 'fusion_cosmic_singularity',
      name: 'Cosmic Singularity',
      shortName: 'Singularity',
      desc: 'Stops time, fires twin starlight beams & rains 10 cosmic meteors across the arena',
      firstSkillId: 'time_freeze',
      secondSkillId: 'star_beam',
      accent: '#38bdf8',
      glow: '#fde047',
      icon: 'am_singularity',
    },
  },
  windstrider: {
    id: 'windstrider',
    baseClass: 'archer',
    name: 'Windstrider',
    title: 'Tempest Bowmaster',
    desc: 'Ride emerald gales to launch piercing wind arrows, hurricane volleys, and falcon storms.',
    reqLevel: 30,
    goldCost: 12000,
    accent: '#10b981',
    glow: '#a7f3d0',
    statMult: {
      atk: 1.32,
      hp: 1.18,
      mp: 1.24,
      armor: 1.12,
      critChance: 16,
      critDmg: 28,
      mpRegen: 1.25,
    },
    skills: [
      {
        id: 'gale_arrow',
        name: 'Gale Arrow',
        shortName: 'Gale',
        desc: 'Fires 3 razor emerald wind arrows in a tight high-speed fan.',
        manaCost: 0,
        cooldown: 0.32,
        accent: '#10b981',
        glow: '#a7f3d0',
        icon: 'ws_arrow',
        slotIndex: 0,
        tier: 1,
        branch: 'core',
        maxRank: 5,
        effectTag: 'Triple Shot',
      },
      {
        id: 'tempest_rain',
        name: 'Tempest Rain',
        shortName: 'Rain',
        desc: 'Calls down 10 emerald sky arrows piercing foes across the battlefield.',
        manaCost: 22,
        cooldown: 4.0,
        accent: '#059669',
        glow: '#6ee7b7',
        icon: 'ws_rain',
        slotIndex: 1,
        tier: 1,
        branch: 'offense',
        maxRank: 5,
        effectTag: 'Arrow x10',
      },
      {
        id: 'sky_pierce',
        name: 'Sky Piercer',
        shortName: 'Pierce',
        desc: 'Blasts a massive sonic gale beam piercing every enemy in line.',
        manaCost: 24,
        cooldown: 4.4,
        accent: '#06b6d4',
        glow: '#cffafe',
        icon: 'ws_pierce',
        slotIndex: 2,
        tier: 2,
        branch: 'offense',
        maxRank: 5,
        effectTag: 'Beam+Slow',
      },
      {
        id: 'zephyr_cloak',
        name: 'Zephyr Cloak',
        shortName: 'Cloak',
        desc: 'Wraps yourself in swift tailwind: restores HP, grants shield, ATK & evasion.',
        manaCost: 24,
        cooldown: 8.5,
        accent: '#34d399',
        glow: '#d1fae5',
        icon: 'ws_cloak',
        slotIndex: 3,
        tier: 2,
        branch: 'utility',
        maxRank: 5,
        effectTag: 'Shd+Buff',
      },
      {
        id: 'storm_falcon',
        name: 'Storm Falcon',
        shortName: 'Falcon',
        desc: 'Unleashes a raging emerald tornado zone and 8 homing wind feathers.',
        manaCost: 46,
        cooldown: 10.5,
        accent: '#047857',
        glow: '#a7f3d0',
        icon: 'ws_falcon',
        slotIndex: 4,
        tier: 3,
        branch: 'offense',
        maxRank: 5,
        effectTag: 'Storm+Home',
      },
    ],
    signatureFusion: {
      id: 'fusion_hurricane_volley',
      name: 'Hurricane Volley',
      shortName: 'Hurricane',
      desc: 'Colossal emerald vortex, twin gale beams & 14 falling sky arrows',
      firstSkillId: 'tempest_rain',
      secondSkillId: 'sky_pierce',
      accent: '#10b981',
      glow: '#a7f3d0',
      icon: 'ws_hurricane',
    },
  },
  phantom_blade: {
    id: 'phantom_blade',
    baseClass: 'rogue',
    name: 'Phantom Blade',
    title: 'Crimson Night Sovereign',
    desc: 'Vanish into crimson mist to chain blink-executions, phantom slashes, and lethal marks.',
    reqLevel: 30,
    goldCost: 12000,
    accent: '#f43f5e',
    glow: '#fda4af',
    statMult: {
      atk: 1.35,
      hp: 1.16,
      mp: 1.24,
      armor: 1.1,
      critChance: 20,
      critDmg: 35,
      mpRegen: 1.25,
    },
    skills: [
      {
        id: 'void_cut',
        name: 'Void Cut',
        shortName: 'Cut',
        desc: 'Fast crimson-obsidian crescent slash firing dual shadow blades.',
        manaCost: 0,
        cooldown: 0.28,
        accent: '#f43f5e',
        glow: '#fda4af',
        icon: 'pb_cut',
        slotIndex: 0,
        tier: 1,
        branch: 'core',
        maxRank: 5,
        effectTag: 'Twin Crit',
      },
      {
        id: 'phantom_flurry',
        name: 'Phantom Flurry',
        shortName: 'Flurry',
        desc: 'Throws 7 lethal crimson daggers poisoning and shredding every target.',
        manaCost: 18,
        cooldown: 3.4,
        accent: '#e11d48',
        glow: '#fecdd3',
        icon: 'pb_flurry',
        slotIndex: 1,
        tier: 1,
        branch: 'offense',
        maxRank: 5,
        effectTag: 'Knife x7',
      },
      {
        id: 'night_blink',
        name: 'Night Blink',
        shortName: 'Blink',
        desc: 'Teleports across up to 7 foes dealing massive crit chain slashes.',
        manaCost: 22,
        cooldown: 4.0,
        accent: '#9f1239',
        glow: '#fda4af',
        icon: 'pb_blink',
        slotIndex: 2,
        tier: 2,
        branch: 'offense',
        maxRank: 5,
        effectTag: 'Chain x7',
      },
      {
        id: 'blood_shroud',
        name: 'Blood Shroud',
        shortName: 'Shroud',
        desc: 'Drops crimson shadow veil granting shield, stealth, heal & crit surge.',
        manaCost: 24,
        cooldown: 8.0,
        accent: '#be123c',
        glow: '#ffe4e6',
        icon: 'pb_shroud',
        slotIndex: 3,
        tier: 2,
        branch: 'utility',
        maxRank: 5,
        effectTag: 'Veil+Heal',
      },
      {
        id: 'death_mark',
        name: 'Death Mark',
        shortName: 'Mark',
        desc: 'Marks and detonates all nearby foes with lethal crimson shockwaves.',
        manaCost: 46,
        cooldown: 10.0,
        accent: '#881337',
        glow: '#fda4af',
        icon: 'pb_mark',
        slotIndex: 4,
        tier: 3,
        branch: 'offense',
        maxRank: 5,
        effectTag: 'Execute',
      },
    ],
    signatureFusion: {
      id: 'fusion_eclipse_execution',
      name: 'Eclipse Execution',
      shortName: 'Execution',
      desc: 'Chain-blinks 9 foes, unleashes 10 poison knives & detonates a crimson nova',
      firstSkillId: 'phantom_flurry',
      secondSkillId: 'night_blink',
      accent: '#f43f5e',
      glow: '#fda4af',
      icon: 'pb_execution',
    },
  },
  seraphim: {
    id: 'seraphim',
    baseClass: 'paladin',
    name: 'Seraphim',
    title: 'Radiant Winged Warden',
    desc: 'Channel heaven’s sanctuary with angelic hammers, radiant beams, and divine shields.',
    reqLevel: 30,
    goldCost: 12000,
    accent: '#eab308',
    glow: '#fef9c3',
    statMult: {
      atk: 1.26,
      hp: 1.36,
      mp: 1.28,
      armor: 1.34,
      critChance: 10,
      critDmg: 20,
      mpRegen: 1.25,
    },
    skills: [
      {
        id: 'dawn_smite',
        name: 'Dawn Smite',
        shortName: 'Smite',
        desc: 'Swings a gilded greatsword launching a piercing holy cross wave.',
        manaCost: 0,
        cooldown: 0.34,
        accent: '#eab308',
        glow: '#fef9c3',
        icon: 'sr_smite',
        slotIndex: 0,
        tier: 1,
        branch: 'core',
        maxRank: 5,
        effectTag: 'Holy Wave',
      },
      {
        id: 'angelic_hammers',
        name: 'Seraph Hammers',
        shortName: 'Hammers',
        desc: 'Summons 5 radiant spinning hammers orbiting and shredding enemies.',
        manaCost: 22,
        cooldown: 4.5,
        accent: '#facc15',
        glow: '#fef9c3',
        icon: 'sr_hammers',
        slotIndex: 1,
        tier: 1,
        branch: 'offense',
        maxRank: 5,
        effectTag: 'Orbit x5',
      },
      {
        id: 'sanctuary_nova',
        name: 'Sanctuary',
        shortName: 'Sanctuary',
        desc: 'Consecrates golden ground that burns foes and continuously heals you.',
        manaCost: 26,
        cooldown: 5.5,
        accent: '#ca8a04',
        glow: '#fef08a',
        icon: 'sr_sanctuary',
        slotIndex: 2,
        tier: 2,
        branch: 'offense',
        maxRank: 5,
        effectTag: 'Zone+Heal',
      },
      {
        id: 'halo_aegis',
        name: 'Halo Aegis',
        shortName: 'Aegis',
        desc: 'Massive sacred shield, HP/MP restoration, ATK & Armor blessing.',
        manaCost: 26,
        cooldown: 8.5,
        accent: '#f59e0b',
        glow: '#ffffff',
        icon: 'sr_aegis',
        slotIndex: 3,
        tier: 2,
        branch: 'utility',
        maxRank: 5,
        effectTag: 'Shd+Heal+DEF',
      },
      {
        id: 'heaven_decree',
        name: 'Heaven Decree',
        shortName: 'Decree',
        desc: 'Calls down 7 blinding golden pillars of divine judgment across foes.',
        manaCost: 48,
        cooldown: 10.5,
        accent: '#a16207',
        glow: '#fef9c3',
        icon: 'sr_decree',
        slotIndex: 4,
        tier: 3,
        branch: 'offense',
        maxRank: 5,
        effectTag: 'Pillar x7',
      },
    ],
    signatureFusion: {
      id: 'fusion_divine_judgment',
      name: 'Divine Judgment',
      shortName: 'Judgment',
      desc: 'Giant golden sanctuary, 6 orbiting hammers & 8 heavenly lightning beams',
      firstSkillId: 'angelic_hammers',
      secondSkillId: 'sanctuary_nova',
      accent: '#facc15',
      glow: '#fef9c3',
      icon: 'sr_judgment',
    },
  },
  bloodlord: {
    id: 'bloodlord',
    baseClass: 'berserker',
    name: 'Bloodlord',
    title: 'Crimson War Tyrant',
    desc: 'Feed on carnage with massive lifesteal waves, spinning execution axes, and blood moons.',
    reqLevel: 30,
    goldCost: 12000,
    accent: '#dc2626',
    glow: '#fca5a5',
    statMult: {
      atk: 1.38,
      hp: 1.34,
      mp: 1.15,
      armor: 1.18,
      critChance: 14,
      critDmg: 28,
      mpRegen: 1.15,
    },
    skills: [
      {
        id: 'reaver_rend',
        name: 'Reaver Rend',
        shortName: 'Rend',
        desc: 'Wide crimson blood wave that pierces foes and drains HP per swing.',
        manaCost: 0,
        cooldown: 0.34,
        accent: '#dc2626',
        glow: '#fca5a5',
        icon: 'bl_rend',
        slotIndex: 0,
        tier: 1,
        branch: 'core',
        maxRank: 5,
        effectTag: 'Drain Wave',
      },
      {
        id: 'crimson_spin',
        name: 'Crimson Spin',
        shortName: 'Spin',
        desc: 'Whirlwind of blood blades shredding enemies in all directions.',
        manaCost: 18,
        cooldown: 3.6,
        accent: '#991b1b',
        glow: '#fca5a5',
        icon: 'bl_spin',
        slotIndex: 1,
        tier: 1,
        branch: 'offense',
        maxRank: 5,
        effectTag: 'AoE Spin',
      },
      {
        id: 'artery_pull',
        name: 'Blood Vortex',
        shortName: 'Vortex',
        desc: 'Drags every enemy into a crimson siphon zone draining their life.',
        manaCost: 26,
        cooldown: 5.2,
        accent: '#b91c1c',
        glow: '#fecaca',
        icon: 'bl_pull',
        slotIndex: 2,
        tier: 2,
        branch: 'offense',
        maxRank: 5,
        effectTag: 'Pull+Drain',
      },
      {
        id: 'undying_rage',
        name: 'Undying Rage',
        shortName: 'Rage',
        desc: 'Restores 38% HP, grants blood shield, massive ATK and lifesteal aura.',
        manaCost: 24,
        cooldown: 8.5,
        accent: '#ef4444',
        glow: '#fef08a',
        icon: 'bl_rage',
        slotIndex: 3,
        tier: 2,
        branch: 'utility',
        maxRank: 5,
        effectTag: 'Heal+ATK+Shd',
      },
      {
        id: 'scarlet_apocalypse',
        name: 'Scarlet Ruin',
        shortName: 'Ruin',
        desc: 'Erupts a giant blood wave & rains 7 molten war axes across the arena.',
        manaCost: 48,
        cooldown: 10.5,
        accent: '#7f1d1d',
        glow: '#fca5a5',
        icon: 'bl_apocalypse',
        slotIndex: 4,
        tier: 3,
        branch: 'offense',
        maxRank: 5,
        effectTag: 'Wave+Axes',
      },
    ],
    signatureFusion: {
      id: 'fusion_blood_moon_cleave',
      name: 'Blood Moon Cleave',
      shortName: 'Bloodmoon',
      desc: 'Colossal crimson vortex, twin blood waves & 35% instant HP lifesteal burst',
      firstSkillId: 'crimson_spin',
      secondSkillId: 'artery_pull',
      accent: '#dc2626',
      glow: '#fca5a5',
      icon: 'bl_bloodmoon',
    },
  },
  cyber_mech: {
    id: 'cyber_mech',
    baseClass: 'gunner',
    name: 'Cyber Mech',
    title: 'Orbital Strike Vanguard',
    desc: 'Deploy railguns, plasma salvos, ion cannons, and tactical orbital nukes.',
    reqLevel: 30,
    goldCost: 12000,
    accent: '#06b6d4',
    glow: '#a5f3fc',
    statMult: {
      atk: 1.32,
      hp: 1.24,
      mp: 1.26,
      armor: 1.26,
      critChance: 14,
      critDmg: 24,
      mpRegen: 1.25,
    },
    skills: [
      {
        id: 'rail_burst',
        name: 'Rail Burst',
        shortName: 'Rail',
        desc: 'Fires 4 hyper-velocity cyan rail rounds piercing armor.',
        manaCost: 0,
        cooldown: 0.3,
        accent: '#06b6d4',
        glow: '#a5f3fc',
        icon: 'cm_rail',
        slotIndex: 0,
        tier: 1,
        branch: 'core',
        maxRank: 5,
        effectTag: 'Burst x4',
      },
      {
        id: 'plasma_salvo',
        name: 'Plasma Salvo',
        shortName: 'Salvo',
        desc: 'Launches 5 explosive plasma grenades blanketing enemies in fire.',
        manaCost: 22,
        cooldown: 4.0,
        accent: '#0891b2',
        glow: '#67e8f9',
        icon: 'cm_salvo',
        slotIndex: 1,
        tier: 1,
        branch: 'offense',
        maxRank: 5,
        effectTag: 'Grenade x5',
      },
      {
        id: 'ion_laser',
        name: 'Ion Cannon',
        shortName: 'Ion',
        desc: 'Sweeps a high-powered cyan ion beam vaporizing foes in a line.',
        manaCost: 26,
        cooldown: 4.8,
        accent: '#38bdf8',
        glow: '#e0f2fe',
        icon: 'cm_laser',
        slotIndex: 2,
        tier: 2,
        branch: 'offense',
        maxRank: 5,
        effectTag: 'Laser+Stun',
      },
      {
        id: 'nano_barrier',
        name: 'Nano Barrier',
        shortName: 'Nano',
        desc: 'Deploys hexagonal plasma shield, restores HP/MP & overclocks ATK.',
        manaCost: 24,
        cooldown: 8.5,
        accent: '#22d3ee',
        glow: '#fef08a',
        icon: 'cm_barrier',
        slotIndex: 3,
        tier: 2,
        branch: 'utility',
        maxRank: 5,
        effectTag: 'Shd+MP+ATK',
      },
      {
        id: 'orbital_nuke',
        name: 'Orbital Strike',
        shortName: 'Orbital',
        desc: 'Calls down 7 heavy orbital shells & scorches a giant plasma crater.',
        manaCost: 48,
        cooldown: 11.0,
        accent: '#0284c7',
        glow: '#fef08a',
        icon: 'cm_nuke',
        slotIndex: 4,
        tier: 3,
        branch: 'offense',
        maxRank: 5,
        effectTag: 'Nuke x7',
      },
    ],
    signatureFusion: {
      id: 'fusion_hyperion_barrage',
      name: 'Hyperion Barrage',
      shortName: 'Hyperion',
      desc: 'Twin ion laser beams, 8 heavy orbital shells & blazing napalm ground zone',
      firstSkillId: 'plasma_salvo',
      secondSkillId: 'ion_laser',
      accent: '#06b6d4',
      glow: '#fde047',
      icon: 'cm_hyperion',
    },
  },
  archdruid: {
    id: 'archdruid',
    baseClass: 'druid',
    name: 'Archdruid',
    title: 'Keeper of the Worldtree',
    desc: 'Awaken alpha spirit wolves, emerald world-roots, and ancient forest colossi.',
    reqLevel: 30,
    goldCost: 12000,
    accent: '#059669',
    glow: '#6ee7b7',
    statMult: {
      atk: 1.28,
      hp: 1.32,
      mp: 1.32,
      armor: 1.22,
      critChance: 10,
      critDmg: 20,
      mpRegen: 1.3,
    },
    skills: [
      {
        id: 'gaia_thorn',
        name: 'Gaia Thorn',
        shortName: 'Thorn',
        desc: 'Fires 3 piercing emerald nature thorns inflicting lethal venom.',
        manaCost: 0,
        cooldown: 0.34,
        accent: '#059669',
        glow: '#6ee7b7',
        icon: 'ad_thorn',
        slotIndex: 0,
        tier: 1,
        branch: 'core',
        maxRank: 5,
        effectTag: 'Venom x3',
      },
      {
        id: 'pack_alpha',
        name: 'Alpha Pack',
        shortName: 'Pack',
        desc: 'Summons 3 empowered spirit wolves to hunt down every enemy.',
        manaCost: 24,
        cooldown: 4.8,
        accent: '#10b981',
        glow: '#a7f3d0',
        icon: 'ad_pack',
        slotIndex: 1,
        tier: 1,
        branch: 'offense',
        maxRank: 5,
        effectTag: 'Wolf x3',
      },
      {
        id: 'world_roots',
        name: 'World Roots',
        shortName: 'Roots',
        desc: 'Spawns a giant poison-root sanctuary slowing, poisoning & damaging foes.',
        manaCost: 26,
        cooldown: 5.5,
        accent: '#15803d',
        glow: '#86efac',
        icon: 'ad_roots',
        slotIndex: 2,
        tier: 2,
        branch: 'offense',
        maxRank: 5,
        effectTag: 'Zone+Venom',
      },
      {
        id: 'verdant_bloom',
        name: 'Verdant Bloom',
        shortName: 'Bloom',
        desc: 'Nature’s blessing: heals 36% HP, grants vine shield, MP & ATK boost.',
        manaCost: 24,
        cooldown: 8.5,
        accent: '#34d399',
        glow: '#fef9c3',
        icon: 'ad_bloom',
        slotIndex: 3,
        tier: 2,
        branch: 'utility',
        maxRank: 5,
        effectTag: 'Heal+Shd+MP',
      },
      {
        id: 'ancient_colossus',
        name: 'Elder Colossus',
        shortName: 'Colossus',
        desc: 'Summons a towering Guardian ally & drops 6 crushing boulders.',
        manaCost: 48,
        cooldown: 11.5,
        accent: '#047857',
        glow: '#fde047',
        icon: 'ad_colossus',
        slotIndex: 4,
        tier: 3,
        branch: 'offense',
        maxRank: 5,
        effectTag: 'Boss+Rocks',
      },
    ],
    signatureFusion: {
      id: 'fusion_primal_awakening',
      name: 'Primal Awakening',
      shortName: 'Primal',
      desc: 'Raises 4 alpha wolves, heals 30% HP & rains 8 crushing emerald boulders',
      firstSkillId: 'pack_alpha',
      secondSkillId: 'world_roots',
      accent: '#10b981',
      glow: '#fde047',
      icon: 'ad_primal',
    },
  },
  asura: {
    id: 'asura',
    baseClass: 'monk',
    name: 'Asura',
    title: 'Six-Armed Thunder Sage',
    desc: 'Unleash golden-jade chi waves, rapid multi-arm flurries, and thunder palm cataclysms.',
    reqLevel: 30,
    goldCost: 12000,
    accent: '#0891b2',
    glow: '#fde047',
    statMult: {
      atk: 1.32,
      hp: 1.28,
      mp: 1.26,
      armor: 1.24,
      critChance: 15,
      critDmg: 26,
      mpRegen: 1.3,
    },
    skills: [
      {
        id: 'asura_fist',
        name: 'Asura Fist',
        shortName: 'Fist',
        desc: 'High-impact golden-cyan chi punch launching piercing shockwaves.',
        manaCost: 0,
        cooldown: 0.28,
        accent: '#0891b2',
        glow: '#fde047',
        icon: 'as_fist',
        slotIndex: 0,
        tier: 1,
        branch: 'core',
        maxRank: 5,
        effectTag: 'Chi Wave',
      },
      {
        id: 'six_arm_flurry',
        name: 'Six-Arm Flurry',
        shortName: 'Flurry',
        desc: 'Rushes forward delivering a blazing chain of golden chi strikes.',
        manaCost: 18,
        cooldown: 3.4,
        accent: '#06b6d4',
        glow: '#fef08a',
        icon: 'as_flurry',
        slotIndex: 1,
        tier: 1,
        branch: 'offense',
        maxRank: 5,
        effectTag: 'Dash+Chain',
      },
      {
        id: 'thunder_palm',
        name: 'Thunder Palm',
        shortName: 'Palm',
        desc: 'Shattering palm blast chaining jade lightning bolts to 7 enemies.',
        manaCost: 24,
        cooldown: 4.6,
        accent: '#eab308',
        glow: '#a5f3fc',
        icon: 'as_palm',
        slotIndex: 2,
        tier: 2,
        branch: 'offense',
        maxRank: 5,
        effectTag: 'Chain Shock',
      },
      {
        id: 'nirvana_seal',
        name: 'Nirvana Seal',
        shortName: 'Nirvana',
        desc: 'Sacred chi barrier restoring HP/MP while buffing ATK and Armor.',
        manaCost: 24,
        cooldown: 8.5,
        accent: '#22d3ee',
        glow: '#fef9c3',
        icon: 'as_seal',
        slotIndex: 3,
        tier: 2,
        branch: 'utility',
        maxRank: 5,
        effectTag: 'Shd+Heal+MP',
      },
      {
        id: 'lotus_cataclysm',
        name: 'Lotus Storm',
        shortName: 'Lotus',
        desc: 'Creates a pulling cyclone vortex and fires twin golden chi beams.',
        manaCost: 46,
        cooldown: 10.5,
        accent: '#ca8a04',
        glow: '#67e8f9',
        icon: 'as_lotus',
        slotIndex: 4,
        tier: 3,
        branch: 'offense',
        maxRank: 5,
        effectTag: 'Vortex+Beam',
      },
    ],
    signatureFusion: {
      id: 'fusion_thousand_buddha',
      name: 'Thousand Buddha',
      shortName: 'Buddha',
      desc: 'Colossal jade vortex, twin chi beams & 8 chaining golden thunder strikes',
      firstSkillId: 'six_arm_flurry',
      secondSkillId: 'thunder_palm',
      accent: '#22d3ee',
      glow: '#fde047',
      icon: 'as_buddha',
    },
  },
  astral_valkyrie: {
    id: 'astral_valkyrie',
    baseClass: 'valkyrie',
    name: 'Astral Valkyrie',
    title: 'Bifrost War Maiden',
    desc: 'Soar on starlight wings casting astral javelins, Bifrost beams, and Ragnarok storms.',
    reqLevel: 30,
    goldCost: 12000,
    accent: '#a855f7',
    glow: '#fef08a',
    statMult: {
      atk: 1.32,
      hp: 1.28,
      mp: 1.28,
      armor: 1.26,
      critChance: 14,
      critDmg: 24,
      mpRegen: 1.25,
    },
    skills: [
      {
        id: 'star_lance',
        name: 'Star Lance',
        shortName: 'Lance',
        desc: 'Hurls twin piercing violet-gold astral javelins across the arena.',
        manaCost: 0,
        cooldown: 0.32,
        accent: '#a855f7',
        glow: '#fef08a',
        icon: 'av_lance',
        slotIndex: 0,
        tier: 1,
        branch: 'core',
        maxRank: 5,
        effectTag: 'Lance x2',
      },
      {
        id: 'valkyrie_dive',
        name: 'Skyward Dive',
        shortName: 'Dive',
        desc: 'Soars forward leaving radiant feathers and slamming a golden shockwave.',
        manaCost: 18,
        cooldown: 3.6,
        accent: '#c084fc',
        glow: '#fef08a',
        icon: 'av_dive',
        slotIndex: 1,
        tier: 1,
        branch: 'offense',
        maxRank: 5,
        effectTag: 'Dash+Stun',
      },
      {
        id: 'bifrost_spears',
        name: 'Bifrost Spears',
        shortName: 'Bifrost',
        desc: 'Rains 8 lightning-charged astral spears blasting every foe below.',
        manaCost: 26,
        cooldown: 5.0,
        accent: '#eab308',
        glow: '#e9d5ff',
        icon: 'av_bifrost',
        slotIndex: 2,
        tier: 2,
        branch: 'offense',
        maxRank: 5,
        effectTag: 'Spear x8',
      },
      {
        id: 'wings_of_dawn',
        name: 'Dawn Wings',
        shortName: 'Wings',
        desc: 'Radiant winged barrier healing HP/MP and boosting ATK & Armor.',
        manaCost: 24,
        cooldown: 8.5,
        accent: '#facc15',
        glow: '#f3e8ff',
        icon: 'av_wings',
        slotIndex: 3,
        tier: 2,
        branch: 'utility',
        maxRank: 5,
        effectTag: 'Shd+Heal+DEF',
      },
      {
        id: 'ragnarok_storm',
        name: 'Ragnarok Storm',
        shortName: 'Ragnarok',
        desc: 'Strikes all enemies with chained violet-gold heavenly lightning.',
        manaCost: 48,
        cooldown: 10.5,
        accent: '#7e22ce',
        glow: '#fde047',
        icon: 'av_ragnarok',
        slotIndex: 4,
        tier: 3,
        branch: 'offense',
        maxRank: 5,
        effectTag: 'Lightning',
      },
    ],
    signatureFusion: {
      id: 'fusion_bifrost_descent',
      name: 'Bifrost Descent',
      shortName: 'Bifrost',
      desc: 'Rains 10 astral spears, twin radiant beams & massive Valhalla lightning burst',
      firstSkillId: 'valkyrie_dive',
      secondSkillId: 'bifrost_spears',
      accent: '#a855f7',
      glow: '#fde047',
      icon: 'av_descent',
    },
  },
  solar_sovereign: {
    id: 'solar_sovereign',
    baseClass: 'pyromancer',
    name: 'Solar Sovereign',
    title: 'Emperor of the Sun',
    desc: 'Command incandescent starlight flames, magma lances, and collapsing solar cores.',
    reqLevel: 30,
    goldCost: 12000,
    accent: '#f97316',
    glow: '#fef08a',
    statMult: {
      atk: 1.38,
      hp: 1.18,
      mp: 1.36,
      armor: 1.12,
      critChance: 15,
      critDmg: 28,
      mpRegen: 1.32,
    },
    skills: [
      {
        id: 'sun_bolt',
        name: 'Sun Bolt',
        shortName: 'Sunbolt',
        desc: 'Fires twin blazing solar orbs that explode with golden ember sparks.',
        manaCost: 0,
        cooldown: 0.32,
        accent: '#f97316',
        glow: '#fef08a',
        icon: 'ss_bolt',
        slotIndex: 0,
        tier: 1,
        branch: 'core',
        maxRank: 5,
        effectTag: 'Solar x2',
      },
      {
        id: 'solar_eruption',
        name: 'Solar Eruption',
        shortName: 'Eruption',
        desc: 'Ignites a burning lava field beneath enemies while tossing fireballs.',
        manaCost: 22,
        cooldown: 4.2,
        accent: '#ea580c',
        glow: '#fde047',
        icon: 'ss_eruption',
        slotIndex: 1,
        tier: 1,
        branch: 'offense',
        maxRank: 5,
        effectTag: 'Lava+Burn',
      },
      {
        id: 'magma_lance',
        name: 'Helios Lance',
        shortName: 'Helios',
        desc: 'Blasts a searing golden-white solar beam scorching every enemy.',
        manaCost: 26,
        cooldown: 4.8,
        accent: '#facc15',
        glow: '#ffffff',
        icon: 'ss_lance',
        slotIndex: 2,
        tier: 2,
        branch: 'offense',
        maxRank: 5,
        effectTag: 'Beam+Burn',
      },
      {
        id: 'corona_shield',
        name: 'Corona Shield',
        shortName: 'Corona',
        desc: 'Blazing sun corona barrier restoring MP & HP with huge ATK boost.',
        manaCost: 24,
        cooldown: 8.5,
        accent: '#fb923c',
        glow: '#fef9c3',
        icon: 'ss_corona',
        slotIndex: 3,
        tier: 2,
        branch: 'utility',
        maxRank: 5,
        effectTag: 'Shd+MP+ATK',
      },
      {
        id: 'superstar_collapse',
        name: 'Star Collapse',
        shortName: 'Collapse',
        desc: 'Collapses a sun over foes raining 12 blinding solar meteors.',
        manaCost: 52,
        cooldown: 11.0,
        accent: '#dc2626',
        glow: '#fef08a',
        icon: 'ss_collapse',
        slotIndex: 4,
        tier: 3,
        branch: 'offense',
        maxRank: 5,
        effectTag: 'Meteor x12',
      },
    ],
    signatureFusion: {
      id: 'fusion_helios_nova',
      name: 'Helios Nova',
      shortName: 'Helios',
      desc: 'Colossal lava crater, twin solar beams & 12 blazing sun meteors',
      firstSkillId: 'solar_eruption',
      secondSkillId: 'magma_lance',
      accent: '#f97316',
      glow: '#fef08a',
      icon: 'ss_helios',
    },
  },
  abyssal_sovereign: {
    id: 'abyssal_sovereign',
    baseClass: 'necromancer',
    name: 'Abyssal Sovereign',
    title: 'True Monarch of the Void',
    desc: 'Supreme Tier-3 awakening beyond Shadow Monarch. Wields crimson-gold void scythes and commands an eternal legion.',
    reqLevel: 30,
    goldCost: 35000,
    tier: 3,
    requiresAdvancedId: 'shadow_monarch',
    accent: '#e11d48',
    glow: '#fde047',
    statMult: {
      atk: 1.62,
      hp: 1.52,
      mp: 1.55,
      armor: 1.35,
      critChance: 22,
      critDmg: 45,
      mpRegen: 1.5,
    },
    skills: [
      {
        id: 'abyss_rend',
        name: 'Void Scythe Rend',
        shortName: 'Rend',
        desc: 'Sweeps an obsidian-crimson crescent piercing 8 foes and siphoning HP.',
        manaCost: 0,
        cooldown: 0.24,
        accent: '#e11d48',
        glow: '#fde047',
        icon: 'sm_slash',
        slotIndex: 0,
        tier: 1,
        branch: 'core',
        maxRank: 5,
        effectTag: 'Pierce8+HP',
      },
      {
        id: 'legion_eternal',
        name: 'Eternal Legion',
        shortName: 'Legion',
        desc: 'Summons elite crimson Death Knights, Mages, and soldiers (Cap grows up to 18!).',
        manaCost: 32,
        cooldown: 6.0,
        accent: '#be123c',
        glow: '#fda4af',
        icon: 'sm_arise',
        slotIndex: 1,
        tier: 1,
        branch: 'offense',
        maxRank: 5,
        effectTag: 'Army x4+',
      },
      {
        id: 'void_step',
        name: 'Astral Blink',
        shortName: 'Blink',
        desc: 'Blinks through up to 8 enemies leaving crimson void rifts and hex poison.',
        manaCost: 24,
        cooldown: 4.2,
        accent: '#e11d48',
        glow: '#fde047',
        icon: 'sm_step',
        slotIndex: 2,
        tier: 2,
        branch: 'offense',
        maxRank: 5,
        effectTag: 'Blink x8',
      },
      {
        id: 'throne_domain',
        name: "Monarch's Throne",
        shortName: 'Throne',
        desc: 'Forges sovereign armor, restores HP/MP, boosts ATK & blasts nearby foes.',
        manaCost: 40,
        cooldown: 10.0,
        accent: '#f59e0b',
        glow: '#fef08a',
        icon: 'sm_dominion',
        slotIndex: 3,
        tier: 2,
        branch: 'utility',
        maxRank: 5,
        effectTag: 'Shd+Aura',
      },
      {
        id: 'abyss_cataclysm',
        name: 'Abyssal Cataclysm',
        shortName: 'Cataclysm',
        desc: 'Calls Abyssal Sovereign Knights & fires a storm of homing void skulls.',
        manaCost: 64,
        cooldown: 10.5,
        accent: '#9f1239',
        glow: '#fde047',
        icon: 'sm_eclipse',
        slotIndex: 4,
        tier: 3,
        branch: 'offense',
        maxRank: 5,
        effectTag: 'Knights+Skulls',
      },
    ],
    signatureFusion: {
      id: 'fusion_abyssal_eclipse',
      name: 'Abyssal Eclipse',
      shortName: 'Eclipse',
      desc: 'Summons 2 Death Knights, 4 elite soldiers, blinks through 10 foes & detonates crimson eclipse',
      firstSkillId: 'legion_eternal',
      secondSkillId: 'void_step',
      accent: '#e11d48',
      glow: '#fde047',
      icon: 'sm_legion',
    },
  },
};

export function getAdvancedClassForBase(cls: HeroClass): AdvancedClassMeta | null {
  return (
    Object.values(ADVANCED_CLASSES).find((meta) => meta.baseClass === cls) ?? null
  );
}

export function getActiveAdvancedClass(
  save: Pick<CharacterSave, 'heroClass' | 'advancedClass'>
): AdvancedClassMeta | null {
  if (!save.advancedClass) return null;
  const meta = ADVANCED_CLASSES[save.advancedClass];
  return meta && meta.baseClass === save.heroClass ? meta : null;
}

export function resolveSkillFusion(
  heroClass: HeroClass,
  first: SkillDef,
  second: SkillDef,
  advancedClass?: AdvancedClassId
): SkillFusionDef {
  const adv =
    advancedClass && ADVANCED_CLASSES[advancedClass]?.baseClass === heroClass
      ? ADVANCED_CLASSES[advancedClass]
      : null;
  if (adv) {
    const aSig = adv.signatureFusion;
    if (
      (first.id === aSig.firstSkillId && second.id === aSig.secondSkillId) ||
      (first.id === aSig.secondSkillId && second.id === aSig.firstSkillId)
    ) {
      return {
        ...aSig,
        heroClass,
        effectTag: 'EX Fusion',
        isSignature: true,
        secondIcon: first.icon,
        secondAccent: first.accent,
      };
    }
  } else {
    const sig = SKILL_FUSIONS[heroClass];
    if (
      sig &&
      ((first.id === sig.firstSkillId && second.id === sig.secondSkillId) ||
        (first.id === sig.secondSkillId && second.id === sig.firstSkillId))
    ) {
      return {
        ...sig,
        isSignature: true,
        secondIcon: first.icon,
        secondAccent: first.accent,
      };
    }
  }
  const combinedName = `${first.shortName} ${second.shortName}`;
  const shortName =
    combinedName.length <= 13 ? combinedName : `${first.shortName.slice(0, 5)}·${second.shortName.slice(0, 6)}`;
  return {
    id: `dyn_${first.id}_${second.id}`,
    heroClass,
    name: combinedName,
    shortName,
    desc: `Empowered fusion combining ${first.name} (${first.effectTag}) + ${second.name} (${second.effectTag})`,
    effectTag: 'Fusion Combo',
    firstSkillId: first.id,
    secondSkillId: second.id,
    accent: second.accent,
    glow: first.glow,
    icon: second.icon,
    isSignature: false,
    secondIcon: first.icon,
    secondAccent: first.accent,
  };
}

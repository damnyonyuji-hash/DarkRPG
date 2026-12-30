export type HeroClass =
  | 'mage'
  | 'warrior'
  | 'archer'
  | 'rogue'
  | 'paladin'
  | 'necromancer'
  | 'berserker'
  | 'gunner'
  | 'druid'
  | 'monk'
  | 'valkyrie'
  | 'pyromancer';

export type AdvancedClassId =
  | 'shadow_monarch'
  | 'dragon_knight'
  | 'archmage'
  | 'windstrider'
  | 'phantom_blade'
  | 'seraphim'
  | 'bloodlord'
  | 'cyber_mech'
  | 'archdruid'
  | 'asura'
  | 'astral_valkyrie'
  | 'solar_sovereign'
  | 'abyssal_sovereign';

export type Difficulty = 'normal' | 'hard' | 'fatal';

export type BiomeId =
  | 'mossy_ruins'
  | 'graveyard'
  | 'goblin_stronghold'
  | 'obsidian_citadel'
  | 'abyssal_rift';

export type TownId =
  | 'oakhaven'
  | 'ironforge'
  | 'crystalspire'
  | 'stormkeep'
  | 'ashen_citadel';

export type TownStationId = 'shop' | 'smith' | 'gems' | 'classes' | 'quests' | 'map';

export type FactionId = 'goblins' | 'undead' | 'demons' | 'kingdom';

export type EquipSlot =
  | 'weapon'
  | 'helmet'
  | 'armor'
  | 'gloves'
  | 'boots'
  | 'belt'
  | 'ring'
  | 'amulet';

export type Rarity =
  | 'common'
  | 'uncommon'
  | 'rare'
  | 'epic'
  | 'legendary'
  | 'unique';

export type GemType = 'ruby' | 'sapphire' | 'emerald' | 'topaz' | 'amethyst';

export interface Gem {
  id: string;
  type: GemType;
  tier: number; // 1 to 5
}

export type StatKey =
  | 'atk'
  | 'hp'
  | 'mp'
  | 'armor'
  | 'critChance'
  | 'critDmg'
  | 'attackSpeed'
  | 'moveSpeed'
  | 'mpRegen'
  | 'goldFind';

export interface Affix {
  stat: StatKey;
  value: number;
}

export interface EquipmentItem {
  id: string;
  name: string;
  slot: EquipSlot;
  rarity: Rarity;
  level: number;
  enhance: number; // 0..15
  enhancePity: number; // increases chance on fail
  baseStat: Affix;
  affixes: Affix[];
  maxSockets: number; // 0..3
  sockets: (Gem | null)[];
  classHint?: HeroClass;
}

export interface ComputedStats {
  atk: number;
  maxHp: number;
  maxMp: number;
  armor: number;
  critChance: number; // 0..85
  critDmg: number; // e.g. 165 => 1.65x
  attackSpeed: number; // multiplier e.g. 1.0..2.2
  moveSpeed: number; // multiplier e.g. 1.0..1.75
  mpRegen: number; // per second
  goldFind: number; // percent bonus
  power: number;
}

export type SkillIconId =
  | 'bolt'
  | 'frost'
  | 'chain'
  | 'meteor'
  | 'shield'
  | 'slash'
  | 'bash'
  | 'whirl'
  | 'slam'
  | 'resolve'
  | 'arrow'
  | 'volley'
  | 'rain'
  | 'venom'
  | 'vault'
  | 'twin'
  | 'dash'
  | 'knives'
  | 'blossom'
  | 'smoke'
  | 'hammer'
  | 'wave_holy'
  | 'consecrate'
  | 'aegis'
  | 'spear_bone'
  | 'siphon'
  | 'veil'
  | 'harvest'
  | 'axe'
  | 'charge'
  | 'warcry'
  | 'quake'
  | 'bullet'
  | 'scatter'
  | 'grenade'
  | 'overdrive'
  | 'barrage'
  | 'lance_ice'
  | 'blizzard'
  | 'nova_arcane'
  | 'leap'
  | 'blade_wave'
  | 'banner'
  | 'bomb_arrow'
  | 'snare'
  | 'snipe_beam'
  | 'poison_cloud'
  | 'clone_slash'
  | 'backstab'
  | 'radiant_beam'
  | 'hammer_orbit'
  | 'divine_leap'
  | 'curse_nova'
  | 'bone_rain'
  | 'spectral_scythe'
  | 'axe_throw'
  | 'frenzy_leap'
  | 'blood_vortex'
  | 'laser_beam'
  | 'turret_volley'
  | 'napalm'
  | 'summon_skeleton'
  | 'summon_golem'
  | 'thorn_dart'
  | 'roots'
  | 'nature_bloom'
  | 'spirit_wolf'
  | 'lunar_beam'
  | 'solar_storm'
  | 'boulder'
  | 'grove_ward'
  | 'palm_strike'
  | 'dragon_kick'
  | 'cyclone'
  | 'chi_barrier'
  | 'chi_wave'
  | 'fists'
  | 'bell'
  | 'zen'
  | 'lance'
  | 'sky_throw'
  | 'wing_dash'
  | 'aegis_wings'
  | 'feathers'
  | 'valhalla'
  | 'lightning_spear'
  | 'heaven_choir'
  | 'ember'
  | 'flame_wave'
  | 'fire_ring'
  | 'phoenix'
  | 'lava_fissure'
  | 'supernova'
  | 'dragon_breath'
  | 'inferno_pillars'
  | 'soul_bolt'
  | 'heavens_hammer'
  | 'raging_spin'
  | 'sm_slash'
  | 'sm_arise'
  | 'sm_step'
  | 'sm_dominion'
  | 'sm_eclipse'
  | 'sm_legion'
  | 'dk_cleave'
  | 'dk_charge'
  | 'dk_tempest'
  | 'dk_scales'
  | 'dk_fall'
  | 'dk_wyrmstorm'
  | 'am_astral'
  | 'am_chrono'
  | 'am_starbeam'
  | 'am_aegis'
  | 'am_cataclysm'
  | 'am_singularity'
  | 'ws_arrow'
  | 'ws_rain'
  | 'ws_pierce'
  | 'ws_cloak'
  | 'ws_falcon'
  | 'ws_hurricane'
  | 'pb_cut'
  | 'pb_flurry'
  | 'pb_blink'
  | 'pb_shroud'
  | 'pb_mark'
  | 'pb_execution'
  | 'sr_smite'
  | 'sr_hammers'
  | 'sr_sanctuary'
  | 'sr_aegis'
  | 'sr_decree'
  | 'sr_judgment'
  | 'bl_rend'
  | 'bl_spin'
  | 'bl_pull'
  | 'bl_rage'
  | 'bl_apocalypse'
  | 'bl_bloodmoon'
  | 'cm_rail'
  | 'cm_salvo'
  | 'cm_laser'
  | 'cm_barrier'
  | 'cm_nuke'
  | 'cm_hyperion'
  | 'ad_thorn'
  | 'ad_pack'
  | 'ad_roots'
  | 'ad_bloom'
  | 'ad_colossus'
  | 'ad_primal'
  | 'as_fist'
  | 'as_flurry'
  | 'as_palm'
  | 'as_seal'
  | 'as_lotus'
  | 'as_buddha'
  | 'av_lance'
  | 'av_dive'
  | 'av_bifrost'
  | 'av_wings'
  | 'av_ragnarok'
  | 'av_descent'
  | 'ss_bolt'
  | 'ss_eruption'
  | 'ss_lance'
  | 'ss_corona'
  | 'ss_collapse'
  | 'ss_helios';

export interface SkillDef {
  id: string;
  name: string;
  shortName: string;
  desc: string;
  manaCost: number;
  cooldown: number; // seconds
  accent: string;
  glow: string;
  icon: SkillIconId;
  slotIndex: number; // default slot 0..4 (for starter skills)
  tier: 1 | 2 | 3;
  branch: 'core' | 'offense' | 'utility';
  maxRank: number;
  requires?: string;
  effectTag: string;
}

export interface SkillFusionDef {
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
  icon: SkillIconId;
  isSignature?: boolean;
  secondIcon?: SkillIconId;
  secondAccent?: string;
}

export interface AdvancedClassMeta {
  id: AdvancedClassId;
  baseClass: HeroClass;
  name: string;
  title: string;
  desc: string;
  reqLevel: number;
  goldCost: number;
  tier?: 2 | 3;
  requiresAdvancedId?: AdvancedClassId;
  accent: string;
  glow: string;
  statMult: {
    atk: number;
    hp: number;
    mp: number;
    armor: number;
    critChance: number;
    critDmg: number;
    mpRegen: number;
  };
  skills: SkillDef[];
  signatureFusion: {
    id: string;
    name: string;
    shortName: string;
    desc: string;
    firstSkillId: string;
    secondSkillId: string;
    accent: string;
    glow: string;
    icon: SkillIconId;
  };
}

export interface LocationDef {
  id: number; // 1..100
  name: string;
  biome: BiomeId;
  faction: FactionId;
  enemyLevel: number;
  waves: number;
  isBossStage: boolean;
  isMajorBoss: boolean;
}

export interface BattleBuffFlags {
  atk?: boolean;
  def?: boolean;
  crit?: boolean;
  xp?: boolean;
}

export interface CharacterSave {
  heroClass: HeroClass;
  level: number;
  xp: number;
  xpToNext: number;
  gold: number;
  diamonds: number;
  hpPotions: number;
  mpPotions: number;
  socketDrills: number;
  forgeShards: number;
  equipped: Partial<Record<EquipSlot, EquipmentItem>>;
  inventory: EquipmentItem[];
  gems: Gem[];
  unlockedLocation: Record<Difficulty, number>; // highest unlocked location (1..100)
  clearedCount: Record<Difficulty, number>; // total unique cleared
  totalKills: number;
  defectiveKills: number;
  bossKills: number;
  difficulty: Difficulty;
  lastLocation: number;
  skillPoints: number;
  skillRanks: Record<string, number>;
  equippedSkills: string[];
  advancedClass?: AdvancedClassId;
  unlockedAdvanced?: AdvancedClassId[];
  currentTownId?: TownId;
  acceptedQuests?: string[];
  claimedQuests?: string[];
  nextBattleBuffs?: BattleBuffFlags;
  shopRefreshSeed?: number;
  shopBoughtKeys?: string[];
  shopStockTier?: number;
  skillBooks?: Partial<Record<Rarity, number>>;
}

export interface TownBuildingDef {
  station: TownStationId;
  label: string;
  roof: string;
  body: string;
  x: number;
  w: number;
  h: number;
}

export interface TownDef {
  id: TownId;
  name: string;
  subtitle: string;
  biome: BiomeId;
  unlockStage: number; // cleared stage required (0 = always unlocked)
  stageRange: [number, number];
  npcName: string;
  npcTitle: string;
  npcGreeting: string;
  accent: string;
  glow: string;
  facilities: TownStationId[];
  buildings: TownBuildingDef[];
}

export type QuestGoalKind = 'clear_stage' | 'kills' | 'boss_kills' | 'level';

export interface StoryQuestDef {
  id: string;
  townId: TownId;
  title: string;
  story: string;
  goalKind: QuestGoalKind;
  goalTarget: number;
  rewardGold: number;
  rewardShards: number;
  rewardDiamonds: number;
  rewardPotions?: number;
}

export type GameMode = 'title' | 'town' | 'battle' | 'victory' | 'defeat';

export type OverlayPanel =
  | 'none'
  | 'inventory'
  | 'smith'
  | 'gems'
  | 'map'
  | 'shop'
  | 'classes'
  | 'skills'
  | 'quests';

export interface HudSnapshot {
  hp: number;
  maxHp: number;
  shield: number;
  mp: number;
  maxMp: number;
  xp: number;
  xpToNext: number;
  level: number;
  skillPoints: number;
  equippedSkillIds: string[];
  gold: number;
  diamonds: number;
  hpPotions: number;
  mpPotions: number;
  wave: number;
  totalWaves: number;
  enemiesAlive: number;
  enemiesRemaining: number;
  portalsActive: number;
  locationId: number;
  locationName: string;
  biome: BiomeId;
  difficulty: Difficulty;
  currentTownId?: TownId;
  skillCooldowns: number[];
  skillMaxCooldowns: number[];
  buffs: { id: string; label: string; remaining: number; color: string }[];
  boss: { name: string; hp: number; maxHp: number; trailHp: number; defective: boolean } | null;
  stageLootGold: number;
  stageLootDiamonds: number;
  stageLootItems: EquipmentItem[];
  stageLootGems: Gem[];
  stageLootBooks?: Rarity[];
  stageXpEarned: number;
  stageKills: number;
  stageDefective: number;
  combo: number;
  paused: boolean;
  bannerText: string | null;
  fusionReady: {
    name: string;
    shortName: string;
    accent: string;
    glow: string;
    icon: SkillIconId;
    remaining: number;
    maxDuration: number;
    isSignature?: boolean;
    secondIcon?: SkillIconId;
    secondAccent?: string;
  } | null;
  fusionPrimedSkillId: string | null;
  fusionNextSkillId: string | null;
  fusionStepTimer: number;
  advancedClass?: AdvancedClassId;
}

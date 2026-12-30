import { sfx } from './audio';
import {
  BIOME_META,
  CLASS_META,
  DIFFICULTY_META,
  RARITY_META,
  SKILL_BOOK_META,
  SKILL_FUSIONS,
  getActiveAdvancedClass,
  getEquippedSkills,
  getLocation,
  getSkillRankCooldown,
  getSkillRankMultiplier,
  getSkillUpgradeTheme,
  getTown,
  getTownClaimableQuestCount,
  isTownUnlocked,
  resolveSkillFusion,
  rollSkillBookDrop,
} from './constants';
import { computeHeroStats, generateGem, generateItem, nextUid } from './loot';
import { EnemyArchetype, getEnemySprite, getHeroSprite } from './sprites';
import {
  BiomeId,
  CharacterSave,
  ComputedStats,
  Difficulty,
  EquipmentItem,
  FactionId,
  GameMode,
  Gem,
  HeroClass,
  HudSnapshot,
  Rarity,
  SkillDef,
  SkillFusionDef,
  TownId,
  TownStationId,
} from './types';

interface HeroState {
  x: number;
  y: number;
  vx: number;
  vy: number;
  w: number;
  h: number;
  facing: 1 | -1;
  onGround: boolean;
  jumpsLeft: number;
  hp: number;
  mp: number;
  shield: number;
  shieldTimer: number;
  powerBuffTimer: number;
  armorBuffTimer: number;
  smokeTimer: number;
  whirlTimer: number;
  whirlTick: number;
  whirlMult: number;
  whirlColor: string;
  whirlGlow: string;
  blossomTimer: number;
  blossomTick: number;
  blossomMult: number;
  blossomColor: string;
  blossomGlow: string;
  invulnTimer: number;
  flashTimer: number;
  attackAnim: number;
  runCycle: number;
  coyoteTimer: number;
  dashTimer: number;
  dashVx: number;
  afterimages: { x: number; y: number; facing: 1 | -1; life: number }[];
}

interface EnemyEntity {
  id: string;
  archetype: EnemyArchetype;
  name: string;
  faction: FactionId;
  x: number;
  y: number;
  vx: number;
  vy: number;
  w: number;
  h: number;
  facing: 1 | -1;
  hp: number;
  maxHp: number;
  trailHp: number; // smooth trailing damage bar
  atk: number;
  speed: number;
  attackRange: number;
  ranged: boolean;
  attackCd: number;
  attackTimer: number;
  stunTimer: number;
  slowTimer: number;
  poisonTimer: number;
  poisonDmg: number;
  poisonTick: number;
  flashTimer: number;
  isBoss: boolean;
  isMiniBoss: boolean;
  isMajorBoss: boolean;
  defective: boolean;
  scale: number;
  runCycle: number;
  jumpCd: number;
  specialCd: number;
  resurrected?: boolean;
  revivingTimer?: number;
  shieldTimer?: number;
  telegraphTimer?: number;
  chargeTimer?: number;
  chargeDir?: 1 | -1;
  xpValue: number;
  goldValue: number;
}

interface WaterPool {
  x1: number;
  x2: number;
  surfaceY: number;
  depth: number;
}

interface BreakableCrate {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
  hp: number;
  maxHp: number;
  kind: 'wood' | 'iron' | 'relic';
  flashTimer: number;
  broken: boolean;
}

interface Projectile {
  id: string;
  owner: 'hero' | 'enemy';
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  damage: number;
  color: string;
  glow: string;
  shape:
    | 'orb'
    | 'arrow'
    | 'knife'
    | 'meteor'
    | 'wave'
    | 'bolt'
    | 'fireball'
    | 'hammer'
    | 'bone_spear'
    | 'bullet'
    | 'grenade'
    | 'shell'
    | 'holy_wave'
    | 'blood_wave'
    | 'ice_shard'
    | 'soul_orb'
    | 'skull'
    | 'axe'
    | 'scythe_wave'
    | 'blade_wave'
    | 'boulder'
    | 'javelin'
    | 'feather'
    | 'thorn'
    | 'monarch_crescent'
    | 'shadow_skull'
    | 'dragon_fang'
    | 'wyrm_axe'
    | 'drake_meteor'
    | 'astral_star'
    | 'astral_meteor';
  pierce: number;
  hitIds: Set<string>;
  life: number;
  gravity: number;
  poisonDmg?: number;
  slowDur?: number;
  stunDur?: number;
  explodeRadius?: number;
  isCrit?: boolean;
  trailColor?: string;
  homing?: boolean;
}

interface PortalEntity {
  id: string;
  x: number;
  y: number;
  life: number;
  maxLife: number;
  spawnTimer: number;
  spawnsLeft: number;
  color: string;
}

interface LootDrop {
  id: string;
  kind: 'gold' | 'diamond' | 'item' | 'gem' | 'book' | 'orb_hp' | 'orb_mp';
  x: number;
  y: number;
  vx: number;
  vy: number;
  amount: number;
  item?: EquipmentItem;
  gem?: Gem;
  bookRarity?: Rarity;
  color: string;
  life: number;
  grounded: boolean;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  life: number;
  maxLife: number;
  gravity: number;
}

interface DamageText {
  x: number;
  y: number;
  vy: number;
  text: string;
  color: string;
  size: number;
  isCrit: boolean;
  life: number;
  maxLife: number;
}

interface SlashArc {
  x: number;
  y: number;
  facing: 1 | -1;
  radius: number;
  color: string;
  glow: string;
  life: number;
  maxLife: number;
  spin?: boolean;
}

interface LightningBolt {
  points: { x: number; y: number }[];
  color: string;
  life: number;
  maxLife: number;
}

interface ShockRing {
  x: number;
  y: number;
  r: number;
  maxR: number;
  color: string;
  life: number;
  maxLife: number;
}

interface TetherBeam {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  color: string;
  glow: string;
  width: number;
  life: number;
  maxLife: number;
}

interface GroundZone {
  id: string;
  kind: 'consecrate' | 'blizzard' | 'poison' | 'smoke' | 'banner' | 'trap' | 'vortex' | 'napalm' | 'reticle';
  x: number;
  radius: number;
  life: number;
  maxLife: number;
  tickTimer: number;
  dmg: number;
  heal?: number;
  color: string;
  glow: string;
}

interface OrbitHammer {
  angle: number;
  dist: number;
  life: number;
  maxLife: number;
  dmg: number;
  isCrit: boolean;
  hitTimers: Map<string, number>;
}

interface SummonEntity {
  id: string;
  kind:
    | 'skeleton_warrior'
    | 'skeleton_archer'
    | 'skeleton_mage'
    | 'death_knight'
    | 'bone_golem'
    | 'spirit_wolf'
    | 'alpha_wolf'
    | 'gun_turret'
    | 'shadow_decoy';
  x: number;
  y: number;
  vx: number;
  vy: number;
  w: number;
  h: number;
  facing: 1 | -1;
  atk: number;
  speed: number;
  attackRange: number;
  ranged: boolean;
  attackCd: number;
  attackAnim: number;
  life: number;
  maxLife: number;
  runCycle: number;
  color: string;
  glow: string;
  stationary?: boolean;
  explosive?: boolean;
  hitCounter?: number;
}

const WORLD_WIDTH = 1360;
const GROUND_Y = 300;
const GRAVITY = 1040;

const RARITY_COLOR: Record<Rarity, string> = {
  common: '#cbd5e1',
  uncommon: '#4ade80',
  rare: '#38bdf8',
  epic: '#c084fc',
  legendary: '#fbbf24',
  unique: '#fb7185',
};

export interface EngineCallbacks {
  onHudUpdate: (hud: HudSnapshot) => void;
  onSaveMutated: (save: CharacterSave) => void;
  onStageEnd: (result: 'victory' | 'defeat', summary: HudSnapshot) => void;
  onOpenTownStation: (station: TownStationId) => void;
}

export class DarkriseEngine {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private callbacks: EngineCallbacks;
  private rafId: number | null = null;
  private lastTs = 0;
  private hudTimer = 0;

  private mode: GameMode = 'title';
  private save: CharacterSave;
  private stats: ComputedStats;
  private paused = false;

  private hero: HeroState;
  private enemies: EnemyEntity[] = [];
  private projectiles: Projectile[] = [];
  private portals: PortalEntity[] = [];
  private lootDrops: LootDrop[] = [];
  private particles: Particle[] = [];
  private damageTexts: DamageText[] = [];
  private slashes: SlashArc[] = [];
  private lightnings: LightningBolt[] = [];
  private rings: ShockRing[] = [];
  private beams: TetherBeam[] = [];
  private zones: GroundZone[] = [];
  private orbitHammers: OrbitHammer[] = [];
  private summons: SummonEntity[] = [];
  private terrainProfile: { x: number; y: number }[] = [];
  private waterPools: WaterPool[] = [];
  private crates: BreakableCrate[] = [];
  private heroInWater = false;
  private heroWaterTick = 0;
  private crateSwingCd = 0;

  private inputLeft = false;
  private inputRight = false;
  private inputJumpHeld = false;
  private skillHeld: boolean[] = [false, false, false, false, false];
  private skillCooldowns: number[] = [0, 0, 0, 0, 0];
  private fusionPrimedSkillId: string | null = null;
  private fusionPrimedTimer = 0;
  private fusionReady: SkillFusionDef | null = null;
  private fusionReadyTimer = 0;
  private fusionCooldown = 0;

  private camX = 280;
  private shakeMag = 0;
  private hitstopTimer = 0;
  private animTime = 0;

  // Stage state
  private locationId = 1;
  private biome: BiomeId = 'mossy_ruins';
  private difficulty: Difficulty = 'normal';
  private wave = 1;
  private totalWaves = 3;
  private waveSpawnsLeft = 0;
  private portalSpawnTimer = 2.5;
  private waveClearDelay = 0;
  private bossSpawned = false;
  private bannerText: string | null = null;
  private bannerTimer = 0;
  private combo = 0;
  private comboTimer = 0;

  // Stage loot stats
  private stageLootGold = 0;
  private stageLootDiamonds = 0;
  private stageLootItems: EquipmentItem[] = [];
  private stageLootGems: Gem[] = [];
  private stageLootBooks: Rarity[] = [];
  private stageXpEarned = 0;
  private stageKills = 0;
  private stageDefective = 0;

  // Stage-long Shop Elixir buffs
  private stageAtkElixir = false;
  private stageDefElixir = false;
  private stageCritElixir = false;
  private stageXpElixir = false;

  // Internal viewport dims
  private viewW = 480;
  private viewH = 360;
  private clouds: { x: number; y: number; w: number; h: number; s: number }[] = [];

  constructor(canvas: HTMLCanvasElement, initialSave: CharacterSave, callbacks: EngineCallbacks) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d')!;
    this.save = initialSave;
    this.callbacks = callbacks;
    this.stats = computeHeroStats(this.save);
    this.hero = this.createHeroState();
    this.locationId = initialSave.lastLocation || 1;
    this.difficulty = initialSave.difficulty || 'normal';
    this.biome = getLocation(this.locationId).biome;

    for (let i = 0; i < 12; i++) {
      this.clouds.push({
        x: Math.random() * 900,
        y: 18 + Math.random() * 105,
        w: 44 + Math.random() * 68,
        h: 14 + Math.random() * 14,
        s: 4 + Math.random() * 8,
      });
    }

    this.resize();
    this.emitHud();
  }

  private createHeroState(): HeroState {
    return {
      x: 240,
      y: GROUND_Y,
      vx: 0,
      vy: 0,
      w: 22,
      h: 32,
      facing: 1,
      onGround: true,
      jumpsLeft: 2,
      hp: this.stats.maxHp,
      mp: this.stats.maxMp,
      shield: 0,
      shieldTimer: 0,
      powerBuffTimer: 0,
      armorBuffTimer: 0,
      smokeTimer: 0,
      whirlTimer: 0,
      whirlTick: 0,
      whirlMult: 1,
      whirlColor: '#fb923c',
      whirlGlow: '#fef08a',
      blossomTimer: 0,
      blossomTick: 0,
      blossomMult: 1,
      blossomColor: '#fb7185',
      blossomGlow: '#fef08a',
      invulnTimer: 0,
      flashTimer: 0,
      attackAnim: 0,
      runCycle: 0,
      coyoteTimer: 0,
      dashTimer: 0,
      dashVx: 0,
      afterimages: [],
    };
  }

  public startLoop() {
    if (this.rafId !== null) return;
    this.lastTs = performance.now();
    const tick = (ts: number) => {
      const rawDt = (ts - this.lastTs) / 1000;
      this.lastTs = ts;
      const dt = Math.min(0.05, Math.max(0, rawDt));
      this.update(dt);
      this.render();
      this.rafId = requestAnimationFrame(tick);
    };
    this.rafId = requestAnimationFrame(tick);
  }

  public stopLoop() {
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  }

  public resize() {
    const parent = this.canvas.parentElement;
    if (!parent) return;
    const rect = parent.getBoundingClientRect();
    const cw = Math.max(200, Math.floor(rect.width));
    const ch = Math.max(180, Math.floor(rect.height));
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    this.canvas.width = Math.floor(cw * dpr);
    this.canvas.height = Math.floor(ch * dpr);

    // Choose virtual pixel resolution so characters look chunky, readable & glorious in portrait AND landscape!
    const isPortrait = ch > cw * 0.92;
    if (isPortrait) {
      const targetH = 385;
      const aspect = cw / ch;
      this.viewH = targetH;
      this.viewW = Math.max(270, Math.round(targetH * aspect));
    } else {
      const targetH = 355;
      const aspect = cw / ch;
      this.viewH = targetH;
      this.viewW = Math.max(420, Math.round(targetH * aspect));
    }
  }

  public syncSave(save: CharacterSave) {
    const prevMaxHp = this.stats.maxHp;
    const prevMaxMp = this.stats.maxMp;
    const classChanged =
      this.save.heroClass !== save.heroClass || this.save.advancedClass !== save.advancedClass;
    const prevEquipped = getEquippedSkills(this.save).map((s) => s.id);
    this.save = save;
    this.stats = computeHeroStats(save);
    if (classChanged) {
      this.hero.hp = this.stats.maxHp;
      this.hero.mp = this.stats.maxMp;
      this.skillCooldowns = [0, 0, 0, 0, 0];
      this.resetFusionState();
      const adv = getActiveAdvancedClass(save);
      if (adv) {
        this.rings.push({ x: this.hero.x, y: this.hero.y - 16, r: 10, maxR: 135, color: adv.accent, life: 0.65, maxLife: 0.65 });
        this.spawnText(this.hero.x, this.hero.y - 52, `${adv.name.toUpperCase()}!`, adv.glow, 13, true);
      }
    } else {
      const nextEquipped = getEquippedSkills(save);
      for (let i = 0; i < 5; i++) {
        if (nextEquipped[i].id !== prevEquipped[i]) {
          // Avoid free cooldown-reset exploits during battle, zero in town
          this.skillCooldowns[i] =
            this.mode === 'battle'
              ? Math.max(this.skillCooldowns[i], Math.min(nextEquipped[i].cooldown, 1.0))
              : 0;
        }
      }
      if (this.stats.maxHp > prevMaxHp) this.hero.hp += this.stats.maxHp - prevMaxHp;
      if (this.stats.maxMp > prevMaxMp) this.hero.mp += this.stats.maxMp - prevMaxMp;
      this.hero.hp = Math.min(this.hero.hp, this.stats.maxHp);
      this.hero.mp = Math.min(this.hero.mp, this.stats.maxMp);
    }
    if (this.mode === 'town') {
      this.hero.hp = this.stats.maxHp;
      this.hero.mp = this.stats.maxMp;
    }
    this.emitHud();
  }

  public travelToTown(townId: TownId) {
    const town = getTown(townId);
    if (!isTownUnlocked(town, this.save)) return;
    this.save.currentTownId = town.id;
    this.callbacks.onSaveMutated(this.save);
    this.setMode('town');
  }

  public setMode(mode: GameMode) {
    this.mode = mode;
    if (mode === 'town') {
      const town = getTown(this.save.currentTownId);
      this.enemies = [];
      this.projectiles = [];
      this.portals = [];
      this.lootDrops = [];
      this.slashes = [];
      this.lightnings = [];
      this.rings = [];
      this.beams = [];
      this.zones = [];
      this.orbitHammers = [];
      this.summons = [];
      const npcB = town.buildings.find((b) => b.station === 'quests');
      this.hero.x = npcB ? Math.max(90, Math.min(620, npcB.x - 16)) : 320;
      this.hero.y = GROUND_Y;
      this.hero.vx = 0;
      this.hero.vy = 0;
      this.hero.hp = this.stats.maxHp;
      this.hero.mp = this.stats.maxMp;
      this.biome = town.biome;
      this.paused = false;
      this.resetFusionState();
      this.bannerText = town.name;
      this.bannerTimer = 2.4;
    }
    this.emitHud();
  }

  private resetFusionState() {
    this.fusionPrimedSkillId = null;
    this.fusionPrimedTimer = 0;
    this.fusionReady = null;
    this.fusionReadyTimer = 0;
    this.fusionCooldown = 0;
  }

  public clearInputs() {
    this.inputLeft = false;
    this.inputRight = false;
    this.inputJumpHeld = false;
    this.skillHeld = [false, false, false, false, false];
  }

  public setPaused(p: boolean) {
    this.paused = p;
    if (p) this.clearInputs();
    this.emitHud();
  }

  public startBattle(locId: number, difficulty: Difficulty) {
    sfx.unlock();
    const loc = getLocation(locId);
    this.locationId = loc.id;
    this.biome = loc.biome;
    this.difficulty = difficulty;
    this.save.lastLocation = loc.id;
    this.save.difficulty = difficulty;
    this.callbacks.onSaveMutated(this.save);

    this.mode = 'battle';
    this.paused = false;
    this.clearInputs();
    this.stats = computeHeroStats(this.save);
    this.hero = this.createHeroState();
    this.hero.x = 240;
    this.enemies = [];
    this.projectiles = [];
    this.portals = [];
    this.lootDrops = [];
    this.particles = [];
    this.damageTexts = [];
    this.slashes = [];
    this.lightnings = [];
    this.rings = [];
    this.beams = [];
    this.zones = [];
    this.orbitHammers = [];
    this.summons = [];
    this.skillCooldowns = [0, 0, 0, 0, 0];
    this.resetFusionState();

    this.wave = 1;
    this.totalWaves = loc.waves;
    this.bossSpawned = false;
    this.waveClearDelay = 0;
    this.combo = 0;
    this.comboTimer = 0;

    this.stageLootGold = 0;
    this.stageLootDiamonds = 0;
    this.stageLootItems = [];
    this.stageLootGems = [];
    this.stageLootBooks = [];
    this.stageXpEarned = 0;
    this.stageKills = 0;
    this.stageDefective = 0;

    this.generateStageTerrain(loc.id);
    this.hero.y = this.getGroundY(this.hero.x);
    this.heroInWater = false;
    this.heroWaterTick = 0;
    this.crateSwingCd = 0;

    // Activate purchased Shop Battle Elixirs for this stage
    const nb = this.save.nextBattleBuffs;
    this.stageAtkElixir = Boolean(nb?.atk);
    this.stageDefElixir = Boolean(nb?.def);
    this.stageCritElixir = Boolean(nb?.crit);
    this.stageXpElixir = Boolean(nb?.xp);
    if (this.stageAtkElixir || this.stageDefElixir || this.stageCritElixir || this.stageXpElixir) {
      if (this.stageDefElixir) {
        this.hero.shield = Math.max(this.hero.shield, Math.round(this.stats.maxHp * 0.25));
        this.hero.shieldTimer = Math.max(this.hero.shieldTimer, 180);
      }
      this.save.nextBattleBuffs = {};
      this.callbacks.onSaveMutated(this.save);
      this.spawnText(this.hero.x, this.hero.y - 52, 'ELIXIRS ACTIVE!', '#fde047', 12, true);
      this.rings.push({
        x: this.hero.x,
        y: this.hero.y - 18,
        r: 12,
        maxR: 72,
        color: '#f59e0b',
        life: 0.55,
        maxLife: 0.55,
      });
    }

    this.startWave(1);
    this.emitHud();
  }

  private generateStageTerrain(locId: number) {
    // Deterministic seeded PRNG so each stage has a memorable uphill/downhill/water layout
    let seed = (locId * 2654435761 + 1013904223) >>> 0;
    const rand = () => {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      return seed / 4294967296;
    };

    const style = locId % 4;
    let nodes: { x: number; y: number }[] = [];
    this.waterPools = [];

    if (style === 1) {
      // Gentle valley with water crossing + uphill plateau + descent
      nodes = [
        { x: 0, y: GROUND_Y - 10 },
        { x: 180, y: GROUND_Y - 6 },
        { x: 310, y: GROUND_Y + 4 },
        { x: 380, y: GROUND_Y + 26 },
        { x: 540, y: GROUND_Y + 26 },
        { x: 630, y: GROUND_Y },
        { x: 790, y: GROUND_Y - 38 },
        { x: 960, y: GROUND_Y - 40 },
        { x: 1120, y: GROUND_Y - 10 },
        { x: WORLD_WIDTH, y: GROUND_Y - 12 },
      ];
      this.waterPools.push({ x1: 350, x2: 575, surfaceY: GROUND_Y + 8, depth: 20 });
    } else if (style === 2) {
      // Twin hills with a sunken stream in the center
      nodes = [
        { x: 0, y: GROUND_Y },
        { x: 190, y: GROUND_Y - 34 },
        { x: 340, y: GROUND_Y - 34 },
        { x: 470, y: GROUND_Y + 6 },
        { x: 545, y: GROUND_Y + 28 },
        { x: 735, y: GROUND_Y + 28 },
        { x: 820, y: GROUND_Y + 4 },
        { x: 960, y: GROUND_Y - 44 },
        { x: 1160, y: GROUND_Y - 42 },
        { x: WORLD_WIDTH, y: GROUND_Y - 16 },
      ];
      this.waterPools.push({ x1: 515, x2: 765, surfaceY: GROUND_Y + 10, depth: 20 });
    } else if (style === 3) {
      // Ascending climb followed by steep downhill & coastal shallow
      nodes = [
        { x: 0, y: GROUND_Y + 6 },
        { x: 210, y: GROUND_Y },
        { x: 380, y: GROUND_Y - 26 },
        { x: 560, y: GROUND_Y - 48 },
        { x: 740, y: GROUND_Y - 46 },
        { x: 900, y: GROUND_Y - 8 },
        { x: 975, y: GROUND_Y + 26 },
        { x: 1180, y: GROUND_Y + 26 },
        { x: 1265, y: GROUND_Y - 2 },
        { x: WORLD_WIDTH, y: GROUND_Y - 6 },
      ];
      this.waterPools.push({ x1: 945, x2: 1210, surfaceY: GROUND_Y + 8, depth: 20 });
    } else {
      // Rolling canyon with two shallow water crossings
      nodes = [
        { x: 0, y: GROUND_Y - 24 },
        { x: 200, y: GROUND_Y - 22 },
        { x: 295, y: GROUND_Y + 22 },
        { x: 430, y: GROUND_Y + 22 },
        { x: 530, y: GROUND_Y - 28 },
        { x: 710, y: GROUND_Y - 44 },
        { x: 840, y: GROUND_Y - 24 },
        { x: 925, y: GROUND_Y + 22 },
        { x: 1085, y: GROUND_Y + 22 },
        { x: 1185, y: GROUND_Y - 14 },
        { x: WORLD_WIDTH, y: GROUND_Y - 18 },
      ];
      this.waterPools.push({ x1: 270, x2: 455, surfaceY: GROUND_Y + 6, depth: 18 });
      this.waterPools.push({ x1: 900, x2: 1110, surfaceY: GROUND_Y + 6, depth: 18 });
    }

    // Small organic jitter on middle ridge nodes for uniqueness
    for (let i = 1; i < nodes.length - 1; i++) {
      const inWater = this.waterPools.some((w) => nodes[i].x >= w.x1 - 10 && nodes[i].x <= w.x2 + 10);
      if (!inWater) {
        nodes[i].y += Math.round((rand() - 0.5) * 10);
      }
    }
    this.terrainProfile = nodes;

    // Scatter destructible crates (wood, iron, golden relic) on dry terrain
    this.crates = [];
    const crateCount = 7 + Math.floor(rand() * 3);
    let attempts = 0;
    while (this.crates.length < crateCount && attempts < 40) {
      attempts++;
      const cx = Math.round(130 + rand() * (WORLD_WIDTH - 240));
      if (this.waterPools.some((w) => cx > w.x1 - 16 && cx < w.x2 + 16)) continue;
      if (this.crates.some((c) => Math.abs(c.x - cx) < 76)) continue;
      const roll = rand();
      const kind: BreakableCrate['kind'] = roll < 0.14 ? 'relic' : roll < 0.42 ? 'iron' : 'wood';
      const size = kind === 'iron' ? 28 : kind === 'relic' ? 26 : 24;
      const baseHp = kind === 'iron' ? 75 : kind === 'relic' ? 50 : 30;
      const locHpScale = Math.max(1, 1 + locId * 0.25);
      const maxHp = Math.round(baseHp * locHpScale);
      this.crates.push({
        id: nextUid('crate'),
        x: cx,
        y: this.getGroundY(cx),
        w: size,
        h: size,
        hp: maxHp,
        maxHp,
        kind,
        flashTimer: 0,
        broken: false,
      });
    }
  }

  private getGroundY(x: number): number {
    if (this.mode !== 'battle' || this.terrainProfile.length < 2) {
      return GROUND_Y;
    }
    const cx = Math.max(0, Math.min(WORLD_WIDTH, x));
    const prof = this.terrainProfile;
    for (let i = 0; i < prof.length - 1; i++) {
      const a = prof[i];
      const b = prof[i + 1];
      if (cx >= a.x && cx <= b.x) {
        const t = (cx - a.x) / Math.max(1, b.x - a.x);
        return a.y + (b.y - a.y) * t;
      }
    }
    return prof[prof.length - 1].y;
  }

  private getWaterAt(x: number): WaterPool | null {
    if (this.mode !== 'battle') return null;
    for (const w of this.waterPools) {
      if (x >= w.x1 && x <= w.x2) return w;
    }
    return null;
  }

  private spawnWaterSplash(x: number, y: number, count = 6) {
    const color =
      this.biome === 'abyssal_rift'
        ? '#fb7185'
        : this.biome === 'graveyard'
        ? '#67e8f9'
        : this.biome === 'obsidian_citadel'
        ? '#a78bfa'
        : '#38bdf8';
    for (let i = 0; i < count; i++) {
      this.particles.push({
        x: x + (Math.random() - 0.5) * 14,
        y: y - 2,
        vx: (Math.random() - 0.5) * 110,
        vy: -55 - Math.random() * 85,
        size: 2.5 + Math.random() * 2,
        color: i % 2 === 0 ? '#e0f2fe' : color,
        life: 0.28 + Math.random() * 0.2,
        maxLife: 0.48,
        gravity: 340,
      });
    }
  }

  private damageCrate(c: BreakableCrate, dmg: number) {
    if (c.broken) return;
    c.hp -= dmg;
    c.flashTimer = 0.09;
    sfx.playHit(false);
    const chipColor = c.kind === 'relic' ? '#facc15' : c.kind === 'iron' ? '#94a3b8' : '#b45309';
    for (let i = 0; i < 4; i++) {
      this.particles.push({
        x: c.x + (Math.random() - 0.5) * c.w * 0.6,
        y: c.y - c.h * 0.5,
        vx: (Math.random() - 0.5) * 120,
        vy: -40 - Math.random() * 90,
        size: 3,
        color: chipColor,
        life: 0.24,
        maxLife: 0.24,
        gravity: 360,
      });
    }
    if (c.hp <= 0) {
      c.broken = true;
      sfx.playExplosion();
      for (let i = 0; i < 12; i++) {
        this.particles.push({
          x: c.x + (Math.random() - 0.5) * c.w,
          y: c.y - Math.random() * c.h,
          vx: (Math.random() - 0.5) * 200,
          vy: -60 - Math.random() * 140,
          size: 3.5 + Math.random() * 3,
          color: i % 2 === 0 ? chipColor : '#fde68a',
          life: 0.35 + Math.random() * 0.22,
          maxLife: 0.57,
          gravity: 380,
        });
      }
      const loc = getLocation(this.locationId);
      const diff = DIFFICULTY_META[this.difficulty];
      const baseGold = Math.round((12 + loc.enemyLevel * 4.5) * diff.lootMult * (c.kind === 'relic' ? 2.4 : c.kind === 'iron' ? 1.45 : 1));
      const coins = c.kind === 'relic' ? 4 : 2;
      for (let i = 0; i < coins; i++) {
        this.lootDrops.push({
          id: nextUid('l'),
          kind: 'gold',
          x: c.x,
          y: c.y - 12,
          vx: (Math.random() - 0.5) * 150,
          vy: -160 - Math.random() * 90,
          amount: Math.max(1, Math.round(baseGold / coins)),
          color: '#fbbf24',
          life: 24,
          grounded: false,
        });
      }
      if (Math.random() < (c.kind === 'relic' ? 0.65 : 0.24)) {
        this.lootDrops.push({
          id: nextUid('l'),
          kind: Math.random() < 0.6 ? 'orb_hp' : 'orb_mp',
          x: c.x,
          y: c.y - 14,
          vx: (Math.random() - 0.5) * 110,
          vy: -175,
          amount: 1,
          color: '#4ade80',
          life: 16,
          grounded: false,
        });
      }
      if (c.kind === 'relic' || Math.random() < 0.14) {
        if (c.kind === 'relic' && Math.random() < 0.45) {
          const item = generateItem(loc.enemyLevel + diff.levelOffset, this.difficulty, {
            rarityBonus: 0.14,
          });
          this.lootDrops.push({
            id: nextUid('l'),
            kind: 'item',
            x: c.x,
            y: c.y - 16,
            vx: (Math.random() - 0.5) * 140,
            vy: -220,
            amount: 1,
            item,
            color: RARITY_COLOR[item.rarity],
            life: 28,
            grounded: false,
          });
        } else {
          this.lootDrops.push({
            id: nextUid('l'),
            kind: 'diamond',
            x: c.x,
            y: c.y - 14,
            vx: (Math.random() - 0.5) * 120,
            vy: -195,
            amount: 1,
            color: '#38bdf8',
            life: 22,
            grounded: false,
          });
        }
      }
      this.spawnText(c.x, c.y - c.h - 6, c.kind === 'relic' ? 'RELIC CRATE!' : 'CRACK!', chipColor, 9, c.kind === 'relic');
    }
  }

  private startWave(w: number) {
    this.wave = w;
    const loc = getLocation(this.locationId);
    const baseCount = 5 + Math.min(8, Math.floor(loc.id / 12)) + w * 2;
    this.waveSpawnsLeft = baseCount;
    this.portalSpawnTimer = 2.6;

    // Immediate frontline spawn in front of hero (just like Darkrise!)
    const immediate = Math.min(4, this.waveSpawnsLeft);
    for (let i = 0; i < immediate; i++) {
      const dist = 160 + i * 52 + Math.random() * 24;
      const sx = Math.min(WORLD_WIDTH - 90, this.hero.x + dist);
      this.spawnEnemy(sx, 'normal');
      this.waveSpawnsLeft--;
    }

    // Spawn 1 swirling portal early for excitement
    if (this.waveSpawnsLeft > 0) {
      this.spawnPortal();
    }

    // Spawn full Boss on boss stages OR a Mini-Boss on EVERY regular stage!
    if (w === this.totalWaves && !this.bossSpawned) {
      this.bossSpawned = true;
      const bx = Math.min(WORLD_WIDTH - 120, this.hero.x + 250);
      if (loc.isBossStage) {
        this.spawnEnemy(bx, 'boss');
        this.showBanner(`BOSS · ${loc.name}`);
      } else {
        this.spawnEnemy(bx, 'mini_boss');
        this.showBanner(`MINI-BOSS · ${loc.name}`);
      }
      sfx.playPortal();
    } else {
      this.showBanner(`Wave ${w} / ${this.totalWaves}`);
    }
  }

  private showBanner(text: string) {
    this.bannerText = text;
    this.bannerTimer = 2.1;
  }

  private pickEnemyArchetype(faction: FactionId, isBoss: boolean): EnemyArchetype {
    if (faction === 'goblins') {
      if (isBoss) return 'goblin_brute';
      const r = Math.random();
      if (r < 0.5) return 'goblin_scout';
      if (r < 0.8) return 'goblin_shaman';
      return 'goblin_brute';
    }
    if (faction === 'undead') {
      if (isBoss) return 'necromancer';
      const r = Math.random();
      if (r < 0.45) return 'skeleton_warrior';
      if (r < 0.82) return 'skeleton_archer';
      return 'necromancer';
    }
    if (faction === 'demons') {
      if (isBoss) return 'demon_warlord';
      const r = Math.random();
      if (r < 0.48) return 'imp_fiend';
      if (r < 0.86) return 'demon_guard';
      return 'demon_warlord';
    }
    // kingdom
    if (isBoss) return 'royal_dreadknight';
    const r = Math.random();
    if (r < 0.5) return 'royal_halberd';
    if (r < 0.82) return 'royal_crossbow';
    return 'royal_dreadknight';
  }

  private spawnPortal() {
    const offset = (Math.random() < 0.5 ? 1 : -1) * (150 + Math.random() * 210);
    const px = Math.max(90, Math.min(WORLD_WIDTH - 90, this.hero.x + offset));
    const count = Math.min(this.waveSpawnsLeft, 2 + Math.floor(Math.random() * 3));
    if (count <= 0) return;
    this.waveSpawnsLeft -= count;
    const bMeta = BIOME_META[this.biome];
    this.portals.push({
      id: nextUid('portal'),
      x: px,
      y: this.getGroundY(px) - 38,
      life: 0,
      maxLife: 1.5 + count * 0.9,
      spawnTimer: 0.45,
      spawnsLeft: count,
      color: bMeta.portalColor,
    });
    sfx.playPortal();
    this.shakeMag = Math.max(this.shakeMag, 3);
  }

  private spawnEnemy(
    x: number,
    rank: 'normal' | 'mini_boss' | 'boss' | boolean = 'normal',
    forcedArchetype?: EnemyArchetype
  ) {
    const mode: 'normal' | 'mini_boss' | 'boss' =
      rank === true ? 'boss' : rank === false ? 'normal' : rank;
    const isBoss = mode === 'boss' || mode === 'mini_boss';
    const isMiniBoss = mode === 'mini_boss';
    const loc = getLocation(this.locationId);
    const diff = DIFFICULTY_META[this.difficulty];
    const archetype = forcedArchetype ?? this.pickEnemyArchetype(loc.faction, mode === 'boss');
    const eLvl = loc.enemyLevel + diff.levelOffset;

    const defective =
      mode === 'normal'
        ? Math.random() < diff.defectiveChance
        : Math.random() < diff.defectiveChance * 0.35;

    const stageHpPressure = eLvl <= 2 ? 1 : 1 + Math.min(1.65, (eLvl - 2) * 0.085);
    const stageAtkPressure = eLvl <= 2 ? 1 : 1 + Math.min(1.15, (eLvl - 2) * 0.055);
    let hpBase = (135 + eLvl * 42 + eLvl * eLvl * 1.15) * stageHpPressure;
    let atkBase = (16 + eLvl * 5.2) * stageAtkPressure;
    let speedBase = 88 + Math.random() * 24;
    let ranged = false;
    let attackRange = 36;
    let scale = 1.85;
    let name = archetype
      .split('_')
      .map((s) => s[0].toUpperCase() + s.slice(1))
      .join(' ');

    if (archetype === 'goblin_scout' || archetype === 'imp_fiend') {
      hpBase *= 0.8;
      speedBase *= 1.32;
      atkBase *= 0.92;
      scale = 1.75;
    } else if (archetype === 'goblin_shaman' || archetype === 'skeleton_archer' || archetype === 'royal_crossbow' || archetype === 'necromancer') {
      ranged = true;
      attackRange = 240;
      hpBase *= 0.78;
      speedBase *= 0.88;
    } else if (archetype === 'goblin_brute' || archetype === 'demon_guard' || archetype === 'royal_halberd') {
      hpBase *= 1.38;
      atkBase *= 1.15;
      speedBase *= 0.86;
      attackRange = 46;
      scale = 2.05;
    } else if (archetype === 'demon_warlord' || archetype === 'royal_dreadknight') {
      hpBase *= 1.8;
      atkBase *= 1.35;
      speedBase *= 0.9;
      attackRange = 54;
      scale = 2.25;
    }

    if (mode === 'boss') {
      const majorMult = loc.isMajorBoss ? 1.75 : 1.2;
      hpBase *= 4.8 * majorMult;
      atkBase *= 1.48;
      scale = loc.isMajorBoss ? 3.2 : 2.7;
      attackRange = Math.max(attackRange, 60);
      name = loc.isMajorBoss ? `Overlord ${name}` : `Champion ${name}`;
    } else if (mode === 'mini_boss') {
      const titles = ['Alpha', 'Captain', 'Warden', 'Elder'];
      const prefix = titles[loc.id % titles.length];
      hpBase *= 2.9;
      atkBase *= 1.24;
      scale = Math.max(2.35, scale * 1.28);
      attackRange = Math.max(attackRange, 52);
      name = `Mini-Boss ${prefix} ${name}`;
    }

    // Defective random wild stats!
    let defHpMult = 1;
    let defAtkMult = 1;
    let defSpdMult = 1;
    if (defective) {
      defHpMult = 0.7 + Math.random() * 1.9;
      defAtkMult = 0.75 + Math.random() * 1.15;
      defSpdMult = 0.85 + Math.random() * 0.85;
      scale *= 0.88 + Math.random() * 0.36;
      name = `Defective ${name}`;
    }

    const sx = Math.max(40, Math.min(WORLD_WIDTH - 40, x));
    const groundAtX = this.getGroundY(sx);
    const maxHp = Math.round(hpBase * diff.hpMult * defHpMult);
    const atk = Math.round(atkBase * diff.dmgMult * defAtkMult);
    const w = Math.round(13 * scale);
    const h = Math.round(12 * scale);

    this.enemies.push({
      id: nextUid('en'),
      archetype,
      name,
      faction: loc.faction,
      x: sx,
      y: groundAtX,
      vx: 0,
      vy: 0,
      w,
      h,
      facing: sx > this.hero.x ? -1 : 1,
      hp: maxHp,
      maxHp,
      trailHp: maxHp,
      atk,
      speed: speedBase * defSpdMult,
      attackRange,
      ranged,
      attackCd: 0.5 + Math.random() * 0.7,
      attackTimer: 0,
      stunTimer: 0,
      slowTimer: 0,
      poisonTimer: 0,
      poisonDmg: 0,
      poisonTick: 0,
      flashTimer: 0,
      isBoss,
      isMiniBoss,
      isMajorBoss: mode === 'boss' && loc.isMajorBoss,
      defective,
      scale,
      runCycle: Math.random() * 6,
      jumpCd: 2 + Math.random() * 4,
      specialCd: 2.2 + Math.random() * 2.2,
      resurrected: false,
      revivingTimer: 0,
      shieldTimer: 0,
      telegraphTimer: 0,
      chargeTimer: 0,
      xpValue: Math.round(
        (24 + eLvl * 8.5) * diff.lootMult * (mode === 'boss' ? 5.5 : isMiniBoss ? 3.1 : defective ? 1.85 : 1)
      ),
      goldValue: Math.round(
        (10 + eLvl * 3.1) * diff.lootMult * (mode === 'boss' ? 5.0 : isMiniBoss ? 2.6 : defective ? 1.85 : 1)
      ),
    });

    // Spawn burst particles
    for (let i = 0; i < (defective || isBoss ? 14 : 8); i++) {
      this.particles.push({
        x: sx + (Math.random() - 0.5) * 18,
        y: groundAtX - 14,
        vx: (Math.random() - 0.5) * 140,
        vy: -40 - Math.random() * 120,
        size: 3 + Math.random() * 3,
        color: defective ? '#e879f9' : isMiniBoss ? '#facc15' : BIOME_META[this.biome].portalColor,
        life: 0.35 + Math.random() * 0.25,
        maxLife: 0.6,
        gravity: 220,
      });
    }
  }

  // ---- Input Controls ----
  public setMoveLeft(down: boolean) {
    this.inputLeft = down;
  }

  public setMoveRight(down: boolean) {
    this.inputRight = down;
  }

  public triggerJump() {
    sfx.unlock();
    this.inputJumpHeld = true;
    if (this.paused || (this.mode !== 'battle' && this.mode !== 'town')) return;
    if (this.hero.jumpsLeft > 0 || this.hero.coyoteTimer > 0) {
      const isDouble = this.hero.jumpsLeft < 2 && this.hero.coyoteTimer <= 0;
      this.hero.vy = isDouble ? -390 : -425;
      this.hero.onGround = false;
      this.hero.coyoteTimer = 0;
      this.hero.jumpsLeft = Math.max(0, this.hero.jumpsLeft - 1);
      sfx.playJump();
      for (let i = 0; i < 6; i++) {
        this.particles.push({
          x: this.hero.x + (Math.random() - 0.5) * 16,
          y: this.hero.y,
          vx: (Math.random() - 0.5) * 90,
          vy: -15 - Math.random() * 45,
          size: 3,
          color: isDouble ? '#a5f3fc' : '#94a3b8',
          life: 0.26,
          maxLife: 0.26,
          gravity: 80,
        });
      }
    }
  }

  public releaseJump() {
    this.inputJumpHeld = false;
    if (this.hero.vy < -180) {
      this.hero.vy *= 0.6;
    }
  }

  public setSkillHeld(idx: number, held: boolean) {
    this.skillHeld[idx] = held;
    if (held) {
      sfx.unlock();
      this.tryCastSkill(idx);
    }
  }

  public usePotion(kind: 'hp' | 'mp') {
    sfx.unlock();
    if (this.mode !== 'battle' || this.paused) return;
    if (kind === 'hp') {
      if (this.save.hpPotions <= 0 || this.hero.hp >= this.stats.maxHp) return;
      this.save.hpPotions -= 1;
      const heal = Math.round(this.stats.maxHp * 0.5);
      this.hero.hp = Math.min(this.stats.maxHp, this.hero.hp + heal);
      this.spawnText(this.hero.x, this.hero.y - 38, `+${heal}`, '#4ade80', 13, false);
      sfx.playLoot();
    } else {
      if (this.save.mpPotions <= 0 || this.hero.mp >= this.stats.maxMp) return;
      this.save.mpPotions -= 1;
      const gain = Math.round(this.stats.maxMp * 0.6);
      this.hero.mp = Math.min(this.stats.maxMp, this.hero.mp + gain);
      this.spawnText(this.hero.x, this.hero.y - 38, `+${gain} MP`, '#38bdf8', 11, false);
      sfx.playSpell();
    }
    this.callbacks.onSaveMutated(this.save);
    this.emitHud();
  }

  public interactTown() {
    if (this.mode !== 'town') return;
    const town = getTown(this.save.currentTownId);
    let nearest = town.buildings[0];
    let bestDist = Infinity;
    for (const b of town.buildings) {
      const dist = Math.abs(this.hero.x - (b.x + b.w * 0.5));
      if (dist < bestDist) {
        bestDist = dist;
        nearest = b;
      }
    }
    if (nearest) {
      this.callbacks.onOpenTownStation(nearest.station);
    }
  }

  private rollHeroDamage(multiplier: number, extraCrit = 0): { dmg: number; isCrit: boolean } {
    const buffMult =
      (this.hero.powerBuffTimer > 0 ? 1.32 : 1) * (this.stageAtkElixir ? 1.35 : 1);
    const critChance =
      this.stats.critChance +
      (this.hero.smokeTimer > 0 ? 35 : 0) +
      (this.stageCritElixir ? 18 : 0) +
      extraCrit;
    const isCrit = Math.random() * 100 < critChance;
    const variance = 0.88 + Math.random() * 0.24;
    let dmg = this.stats.atk * multiplier * buffMult * variance;
    if (isCrit) dmg *= (this.stats.critDmg + (this.stageCritElixir ? 35 : 0)) / 100;
    return { dmg: Math.max(1, Math.round(dmg)), isCrit };
  }

  private tryCastSkill(idx: number) {
    if (this.paused || this.mode !== 'battle') return;
    const equipped = getEquippedSkills(this.save);
    const skill = equipped[idx];
    if (!skill) return;
    if (this.skillCooldowns[idx] > 0) return;
    if (this.hero.mp < skill.manaCost) {
      this.spawnText(this.hero.x, this.hero.y - 36, 'LOW MP', '#38bdf8', 9, false);
      return;
    }

    const rank = Math.max(1, this.save.skillRanks?.[skill.id] ?? 1);
    const rMult = getSkillRankMultiplier(rank);

    this.hero.mp -= skill.manaCost;
    this.skillCooldowns[idx] =
      idx === 0
        ? skill.cooldown / this.stats.attackSpeed
        : getSkillRankCooldown(skill.cooldown, rank);
    this.hero.attackAnim = 0.22;

    const dir = this.hero.facing;
    const hx = this.hero.x;
    const hy = this.hero.y - 16;

    // Auto-face nearest enemy if idle & casting offensive skill
    const nearest = this.findNearestEnemy(380);
    if (nearest && !this.inputLeft && !this.inputRight && skill.id !== 'shadow_vault') {
      this.hero.facing = nearest.x >= hx ? 1 : -1;
    }
    const f = this.hero.facing;

    switch (skill.id) {
      // ===== MAGE =====
      case 'arcane_bolt': {
        const { dmg, isCrit } = this.rollHeroDamage(1.18 * rMult);
        this.projectiles.push({
          id: nextUid('p'), owner: 'hero', x: hx + f * 14, y: hy, vx: f * 430, vy: 0,
          radius: 7, damage: dmg, color: '#38bdf8', glow: '#e0f2fe', shape: 'orb',
          pierce: 2 + Math.floor(rank / 3), hitIds: new Set(), life: 1.4, gravity: 0, isCrit, trailColor: '#7dd3fc',
        });
        sfx.playSpell();
        break;
      }
      case 'frost_nova': {
        this.rings.push({ x: hx, y: hy, r: 8, maxR: 145, color: '#67e8f9', life: 0.4, maxLife: 0.4 });
        for (let i = 0; i < 8; i++) {
          const ang = (i / 8) * Math.PI * 2;
          this.projectiles.push({
            id: nextUid('p'), owner: 'hero', x: hx, y: hy,
            vx: Math.cos(ang) * 240, vy: Math.sin(ang) * 140, radius: 5,
            damage: Math.round(this.rollHeroDamage(0.55 * rMult).dmg), color: '#22d3ee', glow: '#ecfeff',
            shape: 'ice_shard', pierce: 1, hitIds: new Set(), life: 0.45, gravity: 0, slowDur: 2.5, trailColor: '#a5f3fc',
          });
        }
        this.shakeMag = Math.max(this.shakeMag, 6);
        sfx.playSpell();
        for (const en of this.enemies) {
          if (Math.hypot(en.x - hx, en.y - this.hero.y) < 148) {
            const { dmg, isCrit } = this.rollHeroDamage(2.15 * rMult);
            this.damageEnemy(en, dmg, isCrit, (en.x >= hx ? 1 : -1) * 140, -140, '#67e8f9');
            en.slowTimer = 3.4;
          }
        }
        break;
      }
      case 'ice_lance': {
        sfx.playSpell();
        for (let i = -1; i <= 1; i++) {
          const { dmg, isCrit } = this.rollHeroDamage(1.55 * rMult, 8);
          this.projectiles.push({
            id: nextUid('p'), owner: 'hero', x: hx + f * 12, y: hy + i * 7,
            vx: f * 520, vy: i * 18, radius: 6, damage: dmg, color: '#06b6d4', glow: '#e0f2fe',
            shape: 'ice_shard', pierce: 5, hitIds: new Set(), life: 1.15, gravity: 0, slowDur: 3.0, isCrit, trailColor: '#cffafe',
          });
        }
        break;
      }
      case 'chain_lightning': {
        sfx.playSpell();
        const targets = [...this.enemies]
          .sort((a, b) => Math.abs(a.x - hx) - Math.abs(b.x - hx))
          .filter((e) => Math.abs(e.x - hx) < 330)
          .slice(0, 5 + Math.floor(rank / 2));
        let prevX = hx;
        let prevY = hy;
        for (const en of targets) {
          this.addLightning(prevX, prevY, en.x, en.y - en.h * 0.5, '#60a5fa');
          const { dmg, isCrit } = this.rollHeroDamage(2.45 * rMult);
          this.damageEnemy(en, dmg, isCrit, (en.x >= hx ? 1 : -1) * 70, -90, '#93c5fd');
          prevX = en.x;
          prevY = en.y - en.h * 0.5;
        }
        if (targets.length === 0) {
          this.addLightning(hx, hy, hx + f * 190, hy, '#60a5fa');
        }
        this.shakeMag = Math.max(this.shakeMag, 5);
        break;
      }
      case 'aether_shield': {
        this.hero.shield = Math.round(this.stats.maxHp * Math.min(0.95, 0.42 * rMult));
        this.hero.shieldTimer = 6.0 + rank * 1.4;
        this.hero.powerBuffTimer = Math.max(this.hero.powerBuffTimer, 6.0 + rank * 1.0);
        this.rings.push({ x: hx, y: hy, r: 8, maxR: 62 + rank * 8, color: '#c084fc', life: 0.42, maxLife: 0.42 });
        this.spawnText(hx, hy - 28, 'AETHER SHIELD', '#e9d5ff', 10, false);
        sfx.playLevelUp();
        break;
      }
      case 'meteor_storm': {
        sfx.playExplosion();
        const center = nearest ? nearest.x : hx + f * 150;
        const count = 6 + (rank >= 4 ? 2 : 0);
        for (let i = 0; i < count; i++) {
          const tx = center + (i - (count - 1) / 2) * 42 + (Math.random() - 0.5) * 18;
          const { dmg, isCrit } = this.rollHeroDamage(2.35 * rMult);
          this.projectiles.push({
            id: nextUid('p'), owner: 'hero', x: tx - f * 75, y: GROUND_Y - 290 - i * 42,
            vx: f * 110, vy: 430, radius: 13, damage: dmg, color: '#f97316', glow: '#fef08a',
            shape: 'meteor', pierce: 1, hitIds: new Set(), life: 1.6, gravity: 180, explodeRadius: 72, isCrit, trailColor: '#fb923c',
          });
        }
        this.shakeMag = Math.max(this.shakeMag, 8.5);
        break;
      }
      case 'blizzard_zone': {
        sfx.playSpell();
        const tx = nearest ? nearest.x : hx + f * 135;
        const { dmg } = this.rollHeroDamage(1.15 * rMult);
        this.zones.push({
          id: nextUid('z'), kind: 'blizzard', x: tx, radius: 105, life: 4.5, maxLife: 4.5,
          tickTimer: 0.1, dmg, color: '#06b6d4', glow: '#cffafe',
        });
        this.spawnText(tx, GROUND_Y - 58, 'BLIZZARD', '#a5f3fc', 10, false);
        break;
      }
      case 'arcane_nova': {
        sfx.playExplosion();
        this.shakeMag = Math.max(this.shakeMag, 8);
        const mpGain = Math.round(this.stats.maxMp * 0.28);
        this.hero.mp = Math.min(this.stats.maxMp, this.hero.mp + mpGain);
        this.rings.push({ x: hx, y: hy, r: 8, maxR: 165, color: '#c084fc', life: 0.45, maxLife: 0.45 });
        this.spawnText(hx, hy - 30, `+${mpGain} MP`, '#e9d5ff', 10, false);
        for (let i = 0; i < 6; i++) {
          const ang = (i / 6) * Math.PI * 2;
          this.beams.push({
            x1: hx, y1: hy, x2: hx + Math.cos(ang) * 155, y2: hy + Math.sin(ang) * 100,
            color: '#a855f7', glow: '#f5d0fe', width: 6, life: 0.24, maxLife: 0.24,
          });
        }
        for (const en of this.enemies) {
          if (Math.hypot(en.x - hx, en.y - this.hero.y) < 165) {
            const { dmg, isCrit } = this.rollHeroDamage(2.65 * rMult, 12);
            this.damageEnemy(en, dmg, isCrit, (en.x >= hx ? 1 : -1) * 165, -130, '#e879f9');
          }
        }
        break;
      }

      // ===== WARRIOR =====
      case 'cleave': {
        this.slashes.push({ x: hx + f * 18, y: hy, facing: f, radius: 52, color: '#ef4444', glow: '#fde047', life: 0.18, maxLife: 0.18 });
        sfx.playSlash();
        for (const en of this.enemies) {
          const dx = en.x - hx;
          if (Math.sign(dx || f) === f && Math.abs(dx) < 76 && Math.abs(en.y - this.hero.y) < 56) {
            const { dmg, isCrit } = this.rollHeroDamage(1.38 * rMult);
            this.damageEnemy(en, dmg, isCrit, f * 120, -100);
          }
        }
        break;
      }
      case 'shield_bash': {
        this.hero.dashTimer = 0.2;
        this.hero.dashVx = f * 410;
        this.hero.invulnTimer = 0.25;
        this.slashes.push({ x: hx + f * 22, y: hy, facing: f, radius: 44, color: '#f59e0b', glow: '#fef08a', life: 0.22, maxLife: 0.22 });
        sfx.playExplosion();
        this.shakeMag = Math.max(this.shakeMag, 6);
        for (const en of this.enemies) {
          if (Math.abs(en.x - (hx + f * 42)) < 85 && Math.abs(en.y - this.hero.y) < 52) {
            const { dmg, isCrit } = this.rollHeroDamage(2.15 * rMult);
            this.damageEnemy(en, dmg, isCrit, f * 230, -190, '#fcd34d');
            en.stunTimer = 1.6 + (rank - 1) * 0.2;
          }
        }
        break;
      }
      case 'whirlwind': {
        this.hero.whirlTimer = 1.8 + (rank - 1) * 0.18;
        this.hero.whirlTick = 0;
        this.hero.whirlMult = rMult;
        this.hero.whirlColor = '#f59e0b';
        this.hero.whirlGlow = '#fef08a';
        sfx.playSlash();
        break;
      }
      case 'blade_wave': {
        sfx.playSlash();
        for (let i = 0; i < 2; i++) {
          const { dmg, isCrit } = this.rollHeroDamage(1.65 * rMult);
          this.projectiles.push({
            id: nextUid('p'), owner: 'hero', x: hx + f * (14 + i * 16), y: hy - (i * 4),
            vx: f * (410 + i * 65), vy: 0, radius: 11, damage: dmg, color: '#f43f5e', glow: '#fef08a',
            shape: 'blade_wave', pierce: 8, hitIds: new Set(), life: 0.95, gravity: 0, isCrit, trailColor: '#fda4af',
          });
        }
        break;
      }
      case 'iron_resolve': {
        const heal = Math.round(this.stats.maxHp * Math.min(0.65, 0.34 * rMult));
        this.hero.hp = Math.min(this.stats.maxHp, this.hero.hp + heal);
        this.hero.armorBuffTimer = 7.0;
        this.hero.powerBuffTimer = 5.0;
        this.spawnText(hx, hy - 26, `+${heal} HP`, '#4ade80', 12, false);
        this.rings.push({ x: hx, y: hy, r: 8, maxR: 65, color: '#4ade80', life: 0.4, maxLife: 0.4 });
        sfx.playLevelUp();
        break;
      }
      case 'earthshatter': {
        this.hero.vy = -210;
        this.hero.onGround = false;
        this.shakeMag = Math.max(this.shakeMag, 12);
        sfx.playExplosion();
        this.rings.push({ x: hx, y: GROUND_Y - 6, r: 10, maxR: 150, color: '#facc15', life: 0.45, maxLife: 0.45 });
        for (const side of [-1, 1] as const) {
          const { dmg, isCrit } = this.rollHeroDamage(2.85 * rMult);
          this.projectiles.push({
            id: nextUid('p'), owner: 'hero', x: hx + side * 16, y: GROUND_Y - 12,
            vx: side * 320, vy: 0, radius: 14, damage: dmg, color: '#eab308', glow: '#fef9c3',
            shape: 'wave', pierce: 99, hitIds: new Set(), life: 0.85, gravity: 0, isCrit, trailColor: '#fde047',
          });
        }
        for (const en of this.enemies) {
          if (Math.abs(en.x - hx) < 110) {
            const { dmg, isCrit } = this.rollHeroDamage(2.6 * rMult);
            this.damageEnemy(en, dmg, isCrit, (en.x >= hx ? 1 : -1) * 180, -240, '#fde047');
            en.stunTimer = 1.2;
          }
        }
        break;
      }
      case 'leap_strike': {
        this.hero.dashTimer = 0.24;
        this.hero.dashVx = f * 370;
        this.hero.vy = -265;
        this.hero.onGround = false;
        this.hero.invulnTimer = 0.38;
        this.shakeMag = Math.max(this.shakeMag, 10);
        sfx.playExplosion();
        const tx = Math.min(WORLD_WIDTH - 40, Math.max(40, hx + f * 90));
        this.rings.push({ x: tx, y: GROUND_Y - 6, r: 10, maxR: 135, color: '#fb923c', life: 0.42, maxLife: 0.42 });
        for (const en of this.enemies) {
          if (Math.abs(en.x - tx) < 120) {
            const { dmg, isCrit } = this.rollHeroDamage(2.75 * rMult, 12);
            this.damageEnemy(en, dmg, isCrit, (en.x >= tx ? 1 : -1) * 165, -210, '#fed7aa');
            en.stunTimer = 1.5;
          }
        }
        break;
      }
      case 'war_banner': {
        sfx.playLevelUp();
        this.hero.powerBuffTimer = Math.max(this.hero.powerBuffTimer, 6.5);
        this.hero.armorBuffTimer = Math.max(this.hero.armorBuffTimer, 6.5);
        this.zones.push({
          id: nextUid('z'), kind: 'banner', x: hx, radius: 118, life: 6.5, maxLife: 6.5,
          tickTimer: 0.1, dmg: 0, heal: Math.round(this.stats.maxHp * 0.06 * rMult),
          color: '#f59e0b', glow: '#fde68a',
        });
        this.spawnText(hx, hy - 34, 'WAR BANNER', '#fde047', 10, false);
        break;
      }

      // ===== ARCHER =====
      case 'quick_shot': {
        const { dmg, isCrit } = this.rollHeroDamage(1.16 * rMult, 6);
        this.projectiles.push({
          id: nextUid('p'), owner: 'hero', x: hx + f * 12, y: hy, vx: f * 520, vy: -8,
          radius: 5, damage: dmg, color: '#e2e8f0', glow: '#7dd3fc', shape: 'arrow',
          pierce: 1 + (rank >= 4 ? 1 : 0), hitIds: new Set(), life: 1.2, gravity: 25, isCrit,
        });
        sfx.playArrow();
        break;
      }
      case 'volley': {
        sfx.playArrow();
        for (let i = -2; i <= 2; i++) {
          const { dmg, isCrit } = this.rollHeroDamage(1.22 * rMult, 8);
          this.projectiles.push({
            id: nextUid('p'), owner: 'hero', x: hx + f * 12, y: hy,
            vx: f * 490, vy: i * 52, radius: 5, damage: dmg, color: '#38bdf8', glow: '#bae6fd',
            shape: 'arrow', pierce: 3, hitIds: new Set(), life: 1.1, gravity: 35, isCrit, trailColor: '#7dd3fc',
          });
        }
        this.shakeMag = Math.max(this.shakeMag, 3);
        break;
      }
      case 'shadow_vault': {
        this.hero.vy = -340;
        this.hero.onGround = false;
        this.hero.vx = -dir * 260;
        this.hero.dashTimer = 0.22;
        this.hero.dashVx = -dir * 260;
        this.hero.invulnTimer = 0.45;
        sfx.playJump();
        for (let i = 0; i < 3; i++) {
          const { dmg, isCrit } = this.rollHeroDamage(1.45 * rMult, 12);
          this.projectiles.push({
            id: nextUid('p'), owner: 'hero', x: hx, y: hy,
            vx: dir * (400 + i * 35), vy: (i - 1) * 45, radius: 6, damage: dmg,
            color: '#2dd4bf', glow: '#ccfbf1', shape: 'arrow', pierce: 2, hitIds: new Set(),
            life: 1.0, gravity: 25, explodeRadius: 36, isCrit, trailColor: '#99f6e4',
          });
        }
        break;
      }
      case 'venom_snipe': {
        const { dmg, isCrit } = this.rollHeroDamage(2.45 * rMult, 15);
        this.projectiles.push({
          id: nextUid('p'), owner: 'hero', x: hx + f * 12, y: hy, vx: f * 600, vy: 0,
          radius: 7, damage: dmg, color: '#84cc16', glow: '#ecfccb', shape: 'arrow',
          pierce: 8, hitIds: new Set(), life: 1.2, gravity: 0,
          poisonDmg: Math.round(this.stats.atk * 0.65 * rMult), isCrit, trailColor: '#bef264',
        });
        this.shakeMag = Math.max(this.shakeMag, 5);
        sfx.playArrow();
        break;
      }
      case 'explosive_arrow': {
        const { dmg, isCrit } = this.rollHeroDamage(2.6 * rMult, 14);
        this.projectiles.push({
          id: nextUid('p'), owner: 'hero', x: hx + f * 12, y: hy, vx: f * 520, vy: -12,
          radius: 8, damage: dmg, color: '#f97316', glow: '#fef08a', shape: 'arrow',
          pierce: 1, hitIds: new Set(), life: 1.15, gravity: 35, explodeRadius: 92, isCrit, trailColor: '#fb923c',
        });
        sfx.playArrow();
        break;
      }
      case 'arrow_rain': {
        sfx.playArrow();
        const center = nearest ? nearest.x : hx + f * 155;
        const count = 14 + (rank >= 4 ? 4 : 0);
        for (let i = 0; i < count; i++) {
          const tx = center + (Math.random() - 0.5) * 230;
          const { dmg, isCrit } = this.rollHeroDamage(1.08 * rMult, 10);
          this.projectiles.push({
            id: nextUid('p'), owner: 'hero', x: tx - f * 40, y: GROUND_Y - 260 - i * 22,
            vx: f * 90, vy: 520, radius: 5, damage: dmg, color: '#c084fc', glow: '#f3e8ff',
            shape: 'arrow', pierce: 1, hitIds: new Set(), life: 1.3, gravity: 60, isCrit, trailColor: '#e9d5ff',
          });
        }
        this.shakeMag = Math.max(this.shakeMag, 6);
        break;
      }
      case 'snare_trap': {
        sfx.playSpell();
        const tx = nearest ? nearest.x : hx + f * 90;
        const { dmg } = this.rollHeroDamage(1.1 * rMult, 10);
        this.zones.push({
          id: nextUid('z'), kind: 'trap', x: tx, radius: 68, life: 5.5, maxLife: 5.5,
          tickTimer: 0.15, dmg, color: '#eab308', glow: '#fef08a',
        });
        this.spawnText(tx, GROUND_Y - 38, 'TRAP SET', '#fde047', 9, false);
        break;
      }
      case 'snipe_beam': {
        sfx.playExplosion();
        this.shakeMag = Math.max(this.shakeMag, 9);
        const endX = Math.max(0, Math.min(WORLD_WIDTH, hx + f * 420));
        this.beams.push({ x1: hx + f * 12, y1: hy, x2: endX, y2: hy, color: '#38bdf8', glow: '#fef08a', width: 9, life: 0.3, maxLife: 0.3 });
        for (const en of this.enemies) {
          if (Math.sign(en.x - hx || f) === f && Math.abs(en.x - hx) < 425 && Math.abs(en.y - this.hero.y) < 58) {
            const { dmg, isCrit } = this.rollHeroDamage(3.3 * rMult, 25);
            this.damageEnemy(en, dmg, isCrit, f * 140, -100, '#fef08a');
          }
        }
        break;
      }

      // ===== ROGUE =====
      case 'twin_slash': {
        this.slashes.push({ x: hx + f * 18, y: hy, facing: f, radius: 38, color: '#f43f5e', glow: '#fecdd3', life: 0.14, maxLife: 0.14 });
        sfx.playSlash();
        for (const en of this.enemies) {
          if (Math.abs(en.x - (hx + f * 24)) < 58 && Math.abs(en.y - this.hero.y) < 46) {
            const h1 = this.rollHeroDamage(0.85 * rMult, 8);
            const h2 = this.rollHeroDamage(0.85 * rMult, 12);
            this.damageEnemy(en, h1.dmg, h1.isCrit, f * 60, -60);
            this.damageEnemy(en, h2.dmg, h2.isCrit, f * 95, -90);
          }
        }
        break;
      }
      case 'shadow_dash': {
        this.hero.dashTimer = 0.2;
        this.hero.dashVx = f * 520;
        this.hero.invulnTimer = 0.35;
        sfx.playSlash();
        for (const en of this.enemies) {
          if (Math.abs(en.x - (hx + f * 65)) < 110 && Math.abs(en.y - this.hero.y) < 55) {
            const { dmg, isCrit } = this.rollHeroDamage(2.25 * rMult, 22);
            this.damageEnemy(en, dmg, isCrit, f * 110, -130, '#e879f9');
          }
        }
        this.shakeMag = Math.max(this.shakeMag, 5);
        break;
      }
      case 'fan_knives': {
        sfx.playArrow();
        const total = 8 + (rank >= 4 ? 4 : 0);
        for (let i = 0; i < total; i++) {
          const ang = (i / total) * Math.PI * 2;
          const { dmg, isCrit } = this.rollHeroDamage(1.32 * rMult, 10);
          this.projectiles.push({
            id: nextUid('p'), owner: 'hero', x: hx, y: hy,
            vx: Math.cos(ang) * 410, vy: Math.sin(ang) * 165 - 40,
            radius: 5, damage: dmg, color: '#22d3ee', glow: '#e0f2fe',
            shape: 'knife', pierce: 2, hitIds: new Set(), life: 0.9, gravity: 150, isCrit, trailColor: '#67e8f9',
          });
        }
        break;
      }
      case 'smoke_bomb': {
        this.hero.smokeTimer = 5.0 + (rank - 1) * 0.4;
        this.hero.invulnTimer = 0.95;
        this.hero.powerBuffTimer = 5.0;
        this.zones.push({
          id: nextUid('z'), kind: 'smoke', x: hx, radius: 78, life: 3.5, maxLife: 3.5,
          tickTimer: 0.5, dmg: 0, color: '#64748b', glow: '#cbd5e1',
        });
        this.spawnText(hx, hy - 28, 'CRIT CLOAK', '#e2e8f0', 10, false);
        sfx.playSpell();
        break;
      }
      case 'poison_cloud': {
        sfx.playSpell();
        const tx = nearest ? nearest.x : hx + f * 95;
        const { dmg } = this.rollHeroDamage(0.95 * rMult);
        this.zones.push({
          id: nextUid('z'), kind: 'poison', x: tx, radius: 98, life: 4.8, maxLife: 4.8,
          tickTimer: 0.15, dmg, color: '#65a30d', glow: '#bef264',
        });
        this.spawnText(tx, GROUND_Y - 54, 'TOXIN CLOUD', '#bef264', 10, false);
        break;
      }
      case 'death_blossom': {
        this.hero.blossomTimer = 1.4 + (rank - 1) * 0.15;
        this.hero.blossomTick = 0;
        this.hero.blossomMult = rMult;
        this.hero.blossomColor = '#e11d48';
        this.hero.blossomGlow = '#fda4af';
        this.hero.invulnTimer = this.hero.blossomTimer;
        sfx.playExplosion();
        break;
      }
      case 'shadow_clone': {
        sfx.playSlash();
        const wavePerSide = rank >= 5 ? 5 : rank >= 3 ? 4 : 3;
        for (const side of [-1, 1] as const) {
          this.slashes.push({ x: hx + side * 42, y: hy, facing: side, radius: 46 + rank * 4, color: '#a855f7', glow: '#f5d0fe', life: 0.22, maxLife: 0.22 });
          for (let k = 0; k < wavePerSide; k++) {
            const offset = k - (wavePerSide - 1) / 2;
            const { dmg, isCrit } = this.rollHeroDamage(1.45 * rMult, 18);
            this.projectiles.push({
              id: nextUid('p'), owner: 'hero', x: hx + side * 28, y: hy + offset * 10,
              vx: side * (440 + k * 36), vy: offset * 24, radius: 8, damage: dmg,
              color: '#c084fc', glow: '#f5d0fe', shape: 'scythe_wave', pierce: 4 + (rank >= 4 ? 2 : 0), hitIds: new Set(),
              life: 0.85, gravity: 0, isCrit, trailColor: '#d8b4fe',
              poisonDmg: rank >= 4 ? Math.round(this.stats.atk * 0.35 * rMult) : undefined,
            });
          }
        }
        if (rank >= 2) {
          const decoyCap = rank >= 5 ? 4 : rank >= 4 ? 3 : rank >= 3 ? 2 : 1;
          const decoySpawn = rank >= 5 ? 3 : rank >= 4 ? 2 : 1;
          for (let d = 0; d < decoySpawn; d++) {
            const decoys = this.summons.filter((s) => s.kind === 'shadow_decoy');
            if (decoys.length >= decoyCap) {
              const oldIdx = this.summons.findIndex((s) => s.kind === 'shadow_decoy');
              if (oldIdx >= 0) this.summons.splice(oldIdx, 1);
            }
            const side = d % 2 === 0 ? 1 : -1;
            const dx = Math.max(36, Math.min(WORLD_WIDTH - 36, hx + side * (36 + d * 24)));
            this.summons.push({
              id: nextUid('sum'), kind: 'shadow_decoy', x: dx, y: GROUND_Y, vx: side * 80, vy: -120,
              w: 22, h: 28, facing: side, atk: Math.round(this.stats.atk * 0.95 * rMult),
              speed: 255, attackRange: 48, ranged: false, attackCd: 0.16, attackAnim: 0,
              life: 10 + rank * 2.5, maxLife: 10 + rank * 2.5, runCycle: d * 1.4,
              color: '#9333ea', glow: '#f5d0fe', explosive: rank >= 4,
            });
            this.rings.push({ x: dx, y: GROUND_Y - 12, r: 4, maxR: 36, color: '#c084fc', life: 0.3, maxLife: 0.3 });
          }
          this.spawnText(hx, hy - 38, `DECOY x${decoySpawn}!`, '#f0abfc', 10, rank >= 4);
        }
        break;
      }
      case 'backstab_execute': {
        const target = this.findNearestEnemy(380);
        if (target) {
          this.hero.afterimages.push({ x: hx, y: this.hero.y, facing: this.hero.facing, life: 0.35 });
          this.hero.x = Math.max(36, Math.min(WORLD_WIDTH - 36, target.x - Math.sign(target.x - hx || 1) * -28));
          this.hero.facing = target.x >= this.hero.x ? 1 : -1;
          this.hero.invulnTimer = 0.4;
          const executeBonus = target.hp < target.maxHp * 0.45 ? 1.55 : 1;
          const { dmg, isCrit } = this.rollHeroDamage(3.2 * rMult * executeBonus, 40);
          this.slashes.push({ x: target.x, y: target.y - target.h * 0.5, facing: this.hero.facing, radius: 52, color: '#f43f5e', glow: '#fef08a', life: 0.24, maxLife: 0.24 });
          this.damageEnemy(target, dmg, isCrit, this.hero.facing * 120, -130, '#fef08a');
          this.shakeMag = Math.max(this.shakeMag, 8);
          sfx.playExplosion();
        } else {
          this.slashes.push({ x: hx + f * 24, y: hy, facing: f, radius: 48, color: '#f43f5e', glow: '#fef08a', life: 0.2, maxLife: 0.2 });
          sfx.playSlash();
        }
        break;
      }

      // ===== PALADIN =====
      case 'holy_strike': {
        this.slashes.push({ x: hx + f * 18, y: hy, facing: f, radius: 50, color: '#eab308', glow: '#fef9c3', life: 0.2, maxLife: 0.2 });
        sfx.playSlash();
        for (const en of this.enemies) {
          if (Math.abs(en.x - (hx + f * 28)) < 68 && Math.abs(en.y - this.hero.y) < 56) {
            const { dmg, isCrit } = this.rollHeroDamage(1.36 * rMult);
            this.damageEnemy(en, dmg, isCrit, f * 130, -90, '#fde68a');
          }
        }
        break;
      }
      case 'judgment_wave': {
        const { dmg, isCrit } = this.rollHeroDamage(2.1 * rMult);
        this.projectiles.push({
          id: nextUid('p'), owner: 'hero', x: hx + f * 16, y: GROUND_Y - 14,
          vx: f * 355, vy: 0, radius: 15, damage: dmg, color: '#f59e0b', glow: '#fef9c3',
          shape: 'holy_wave', pierce: 12, hitIds: new Set(), life: 1.05, gravity: 0, isCrit, trailColor: '#fde047',
        });
        this.shakeMag = Math.max(this.shakeMag, 4.5);
        sfx.playExplosion();
        break;
      }
      case 'consecration': {
        const heal = Math.round(this.stats.maxHp * 0.14 * rMult);
        this.hero.hp = Math.min(this.stats.maxHp, this.hero.hp + heal);
        const { dmg } = this.rollHeroDamage(1.05 * rMult);
        this.zones.push({
          id: nextUid('z'), kind: 'consecrate', x: hx, radius: 112, life: 4.5, maxLife: 4.5,
          tickTimer: 0.1, dmg, heal: Math.round(this.stats.maxHp * 0.05 * rMult),
          color: '#facc15', glow: '#fef9c3',
        });
        this.spawnText(hx, hy - 28, `+${heal} HP`, '#4ade80', 11, false);
        sfx.playLevelUp();
        break;
      }
      case 'aegis_grace': {
        this.hero.shield = Math.round(this.stats.maxHp * Math.min(0.85, 0.55 * rMult));
        this.hero.shieldTimer = 7.5;
        this.hero.armorBuffTimer = 7.5;
        this.rings.push({ x: hx, y: hy, r: 8, maxR: 72, color: '#7dd3fc', life: 0.42, maxLife: 0.42 });
        this.spawnText(hx, hy - 28, 'AEGIS GRACE', '#bae6fd', 10, false);
        sfx.playSpell();
        break;
      }
      case 'hammer_orbit': {
        sfx.playSpell();
        const { dmg, isCrit } = this.rollHeroDamage(1.6 * rMult, 8);
        for (let i = 0; i < 4; i++) {
          this.orbitHammers.push({
            angle: (i / 4) * Math.PI * 2, dist: 24, life: 3.4, maxLife: 3.4,
            dmg, isCrit, hitTimers: new Map(),
          });
        }
        break;
      }
      case 'heavens_hammer': {
        sfx.playExplosion();
        const center = nearest ? nearest.x : hx + f * 130;
        for (let i = 0; i < 7; i++) {
          const tx = center + (i - 3) * 40 + (Math.random() - 0.5) * 18;
          const { dmg, isCrit } = this.rollHeroDamage(2.2 * rMult);
          this.projectiles.push({
            id: nextUid('p'), owner: 'hero', x: tx, y: GROUND_Y - 280 - i * 32,
            vx: 0, vy: 460, radius: 12, damage: dmg, color: '#facc15', glow: '#fef9c3',
            shape: 'hammer', pierce: 1, hitIds: new Set(), life: 1.5, gravity: 180, explodeRadius: 68, isCrit, trailColor: '#fde047',
          });
        }
        this.shakeMag = Math.max(this.shakeMag, 8.5);
        break;
      }
      case 'radiant_beam': {
        sfx.playExplosion();
        this.shakeMag = Math.max(this.shakeMag, 8);
        const endX = Math.max(0, Math.min(WORLD_WIDTH, hx + f * 370));
        this.beams.push({ x1: hx + f * 10, y1: hy, x2: endX, y2: hy, color: '#facc15', glow: '#ffffff', width: 12, life: 0.34, maxLife: 0.34 });
        for (const en of this.enemies) {
          if (Math.sign(en.x - hx || f) === f && Math.abs(en.x - hx) < 380 && Math.abs(en.y - this.hero.y) < 62) {
            const { dmg, isCrit } = this.rollHeroDamage(3.05 * rMult, 15);
            this.damageEnemy(en, dmg, isCrit, f * 115, -100, '#fef08a');
          }
        }
        break;
      }
      case 'divine_leap': {
        this.hero.dashTimer = 0.22;
        this.hero.dashVx = f * 330;
        this.hero.vy = -255;
        this.hero.onGround = false;
        this.hero.invulnTimer = 0.38;
        const heal = Math.round(this.stats.maxHp * 0.22 * rMult);
        this.hero.hp = Math.min(this.stats.maxHp, this.hero.hp + heal);
        const tx = Math.min(WORLD_WIDTH - 40, Math.max(40, hx + f * 80));
        this.zones.push({
          id: nextUid('z'), kind: 'consecrate', x: tx, radius: 96, life: 3.4, maxLife: 3.4,
          tickTimer: 0.1, dmg: this.rollHeroDamage(1.1 * rMult).dmg,
          heal: Math.round(this.stats.maxHp * 0.04 * rMult), color: '#fbbf24', glow: '#fef9c3',
        });
        this.spawnText(hx, hy - 30, `+${heal} HP`, '#4ade80', 11, false);
        sfx.playExplosion();
        this.shakeMag = Math.max(this.shakeMag, 9);
        break;
      }

      // ===== NECROMANCER =====
      case 'soul_bolt': {
        const { dmg, isCrit } = this.rollHeroDamage(1.22 * rMult);
        this.projectiles.push({
          id: nextUid('p'), owner: 'hero', x: hx + f * 14, y: hy, vx: f * 425, vy: 0,
          radius: 7, damage: dmg, color: '#14b8a6', glow: '#ccfbf1', shape: 'soul_orb',
          pierce: 2, hitIds: new Set(), life: 1.35, gravity: 0, isCrit, trailColor: '#2dd4bf',
        });
        sfx.playSpell();
        break;
      }
      case 'bone_spear': {
        const { dmg, isCrit } = this.rollHeroDamage(2.3 * rMult, 10);
        this.projectiles.push({
          id: nextUid('p'), owner: 'hero', x: hx + f * 14, y: hy, vx: f * 580, vy: 0,
          radius: 8, damage: dmg, color: '#e2e8f0', glow: '#2dd4bf', shape: 'bone_spear',
          pierce: 14, hitIds: new Set(), life: 1.3, gravity: 0, isCrit, trailColor: '#99f6e4',
        });
        this.shakeMag = Math.max(this.shakeMag, 4.5);
        sfx.playArrow();
        break;
      }
      case 'soul_siphon': {
        this.rings.push({ x: hx, y: hy, r: 8, maxR: 150, color: '#2dd4bf', life: 0.4, maxLife: 0.4 });
        sfx.playSpell();
        let totalDrain = 0;
        for (const en of this.enemies) {
          if (Math.hypot(en.x - hx, en.y - this.hero.y) < 170) {
            this.beams.push({
              x1: en.x, y1: en.y - en.h * 0.5, x2: hx, y2: hy,
              color: '#10b981', glow: '#a7f3d0', width: 5, life: 0.32, maxLife: 0.32,
            });
            const { dmg, isCrit } = this.rollHeroDamage(1.9 * rMult);
            this.damageEnemy(en, dmg, isCrit, (en.x >= hx ? -1 : 1) * 55, -60, '#5eead4');
            totalDrain += Math.round(this.stats.maxHp * 0.065 * rMult);
          }
        }
        if (totalDrain > 0) {
          const heal = Math.min(Math.round(this.stats.maxHp * 0.42), totalDrain);
          this.hero.hp = Math.min(this.stats.maxHp, this.hero.hp + heal);
          this.spawnText(hx, hy - 30, `+${heal} HP`, '#4ade80', 11, false);
        }
        break;
      }
      case 'death_veil': {
        this.hero.shield = Math.round(this.stats.maxHp * Math.min(0.68, 0.38 * rMult));
        this.hero.shieldTimer = 6.5;
        this.hero.powerBuffTimer = 6.5;
        this.hero.smokeTimer = 4.0;
        this.rings.push({ x: hx, y: hy, r: 8, maxR: 64, color: '#a78bfa', life: 0.38, maxLife: 0.38 });
        this.spawnText(hx, hy - 28, 'DEATH VEIL', '#ddd6fe', 10, false);
        sfx.playSpell();
        break;
      }
      case 'spectral_scythe': {
        sfx.playSlash();
        const { dmg, isCrit } = this.rollHeroDamage(2.35 * rMult, 12);
        this.projectiles.push({
          id: nextUid('p'), owner: 'hero', x: hx + f * 16, y: hy, vx: f * 370, vy: 0,
          radius: 13, damage: dmg, color: '#2dd4bf', glow: '#f0fdfa', shape: 'scythe_wave',
          pierce: 10, hitIds: new Set(), life: 1.05, gravity: 0, isCrit, trailColor: '#5eead4',
        });
        break;
      }
      case 'grim_harvest': {
        sfx.playExplosion();
        const center = nearest ? nearest.x : hx + f * 140;
        for (let i = 0; i < 8; i++) {
          const tx = center + (i - 3.5) * 38;
          const { dmg, isCrit } = this.rollHeroDamage(2.25 * rMult);
          this.projectiles.push({
            id: nextUid('p'), owner: 'hero', x: tx - f * 40, y: GROUND_Y - 260 - i * 28,
            vx: f * 60, vy: 430, radius: 12, damage: dmg, color: '#0d9488', glow: '#ccfbf1',
            shape: 'skull', pierce: 1, hitIds: new Set(), life: 1.5, gravity: 150, explodeRadius: 70, isCrit, trailColor: '#2dd4bf',
          });
        }
        this.shakeMag = Math.max(this.shakeMag, 8.5);
        break;
      }
      case 'cursed_nova': {
        sfx.playSpell();
        this.rings.push({ x: hx, y: hy, r: 8, maxR: 165, color: '#a855f7', life: 0.48, maxLife: 0.48 });
        for (const en of this.enemies) {
          if (Math.hypot(en.x - hx, en.y - this.hero.y) < 165) {
            const { dmg, isCrit } = this.rollHeroDamage(2.1 * rMult);
            this.damageEnemy(en, dmg, isCrit, (en.x >= hx ? 1 : -1) * 90, -80, '#d8b4fe');
            en.slowTimer = 3.8;
            en.poisonTimer = 4.5;
            en.poisonDmg = Math.round(this.stats.atk * 0.5 * rMult);
            en.poisonTick = 0.45;
          }
        }
        break;
      }
      case 'bone_rain': {
        sfx.playArrow();
        const center = nearest ? nearest.x : hx + f * 150;
        for (let i = 0; i < 12; i++) {
          const tx = center + (Math.random() - 0.5) * 230;
          const { dmg, isCrit } = this.rollHeroDamage(1.38 * rMult, 12);
          this.projectiles.push({
            id: nextUid('p'), owner: 'hero', x: tx - f * 30, y: GROUND_Y - 260 - i * 24,
            vx: f * 65, vy: 510, radius: 6, damage: dmg, color: '#f1f5f9', glow: '#2dd4bf',
            shape: 'bone_spear', pierce: 2, hitIds: new Set(), life: 1.4, gravity: 90, isCrit, trailColor: '#cbd5e1',
          });
        }
        this.shakeMag = Math.max(this.shakeMag, 7);
        break;
      }
      case 'raise_skeletons': {
        sfx.playSpell();
        const spawnCount = rank >= 5 ? 5 : rank >= 3 ? 4 : rank >= 2 ? 3 : 2;
        const maxSkels = rank >= 5 ? 12 : rank >= 4 ? 10 : rank >= 3 ? 8 : rank >= 2 ? 6 : 4;
        const speedBonus = rank >= 5 ? 1.4 : rank >= 3 ? 1.2 : 1.0;
        const isUndead = (s: SummonEntity) =>
          s.kind === 'skeleton_warrior' ||
          s.kind === 'skeleton_archer' ||
          s.kind === 'skeleton_mage' ||
          s.kind === 'death_knight';
        for (let i = 0; i < spawnCount; i++) {
          const existing = this.summons.filter(isUndead);
          if (existing.length >= maxSkels) {
            const oldestIdx = this.summons.findIndex(isUndead);
            if (oldestIdx >= 0) this.summons.splice(oldestIdx, 1);
          }
          let kind: SummonEntity['kind'] = i % 2 === 1 ? 'skeleton_archer' : 'skeleton_warrior';
          if (rank >= 4 && i === 0) kind = 'death_knight';
          else if (rank >= 3 && (i === 1 || i === 3)) kind = 'skeleton_mage';
          else if (rank >= 2 && i === spawnCount - 1) kind = 'skeleton_mage';
          const sx = Math.max(36, Math.min(WORLD_WIDTH - 36, hx + f * (28 + i * 24)));
          const isMage = kind === 'skeleton_mage';
          const isDK = kind === 'death_knight';
          const isArcher = kind === 'skeleton_archer';
          this.summons.push({
            id: nextUid('sum'),
            kind,
            x: sx,
            y: GROUND_Y,
            vx: f * 40,
            vy: -130,
            w: isDK ? 30 : 22,
            h: isDK ? 38 : 28,
            facing: f,
            atk: Math.round(this.stats.atk * (isDK ? 1.45 : isMage ? 1.02 : isArcher ? 0.68 : 0.85) * rMult),
            speed: Math.round((isDK ? 152 : isMage ? 124 : isArcher ? 128 : 168) * speedBonus),
            attackRange: isMage ? 255 : isArcher ? 245 : isDK ? 62 : 46,
            ranged: isMage || isArcher,
            attackCd: 0.25,
            attackAnim: 0,
            life: 16 + rank * 3.5,
            maxLife: 16 + rank * 3.5,
            runCycle: Math.random() * 6,
            color: isDK ? '#7c3aed' : isMage ? '#38bdf8' : rank >= 4 ? '#a855f7' : '#14b8a6',
            glow: isDK ? '#fde047' : isMage ? '#bae6fd' : rank >= 4 ? '#e9d5ff' : '#5eead4',
          });
          this.rings.push({ x: sx, y: GROUND_Y - 10, r: 4, maxR: isDK ? 48 : 34, color: isDK ? '#c084fc' : isMage ? '#38bdf8' : '#2dd4bf', life: 0.32, maxLife: 0.32 });
          for (let p = 0; p < 8; p++) {
            this.particles.push({
              x: sx + (Math.random() - 0.5) * 18, y: GROUND_Y - 4,
              vx: (Math.random() - 0.5) * 60, vy: -50 - Math.random() * 90,
              size: 3.5, color: isDK ? '#e9d5ff' : isMage ? '#7dd3fc' : '#5eead4', life: 0.45, maxLife: 0.45, gravity: 80,
            });
          }
        }
        // Rank 5 bonus: raises a towering Bone Golem alongside your legion!
        if (rank >= 5) {
          const oldIdx = this.summons.findIndex((s) => s.kind === 'bone_golem');
          if (oldIdx >= 0) this.summons.splice(oldIdx, 1);
          const gx = Math.max(46, Math.min(WORLD_WIDTH - 46, hx + f * 60));
          this.summons.push({
            id: nextUid('sum'), kind: 'bone_golem', x: gx, y: GROUND_Y, vx: 0, vy: -170,
            w: 44, h: 54, facing: f, atk: Math.round(this.stats.atk * 1.9 * rMult),
            speed: 132, attackRange: 68, ranged: false, attackCd: 0.3, attackAnim: 0,
            life: 24, maxLife: 24, runCycle: 0, color: '#9333ea', glow: '#f3e8ff',
          });
        }
        const label =
          rank >= 5
            ? `LEGION +${spawnCount} & GOLEM!`
            : rank >= 4
            ? `DEATH KNIGHT +${spawnCount - 1}!`
            : rank >= 2
            ? `SKELETONS +${spawnCount} & MAGE!`
            : `RAISED +${spawnCount}`;
        this.spawnText(hx, hy - 34, label, '#5eead4', 10, rank >= 4);
        break;
      }
      case 'summon_golem': {
        sfx.playExplosion();
        this.shakeMag = Math.max(this.shakeMag, rank >= 5 ? 12 : 9);
        const golemCount = rank >= 5 ? 2 : rank >= 3 ? 2 : 1;
        while (this.summons.filter((s) => s.kind === 'bone_golem').length > 0) {
          const oldIdx = this.summons.findIndex((s) => s.kind === 'bone_golem');
          if (oldIdx >= 0) this.summons.splice(oldIdx, 1);
          else break;
        }
        for (let g = 0; g < golemCount; g++) {
          const gx = Math.max(46, Math.min(WORLD_WIDTH - 46, hx + f * (48 + g * 48)));
          this.summons.push({
            id: nextUid('sum'),
            kind: 'bone_golem',
            x: gx,
            y: GROUND_Y,
            vx: 0,
            vy: -170,
            w: rank >= 5 ? 50 : rank >= 2 ? 44 : 40,
            h: rank >= 5 ? 60 : rank >= 2 ? 54 : 50,
            facing: f,
            atk: Math.round(this.stats.atk * 1.95 * rMult),
            speed: 112 + rank * 8,
            attackRange: (rank >= 2 ? 78 : 64) + rank * 4,
            ranged: false,
            attackCd: 0.35,
            attackAnim: 0,
            life: 22 + rank * 4,
            maxLife: 22 + rank * 4,
            runCycle: 0,
            color: rank >= 5 ? '#7c3aed' : '#0d9488',
            glow: rank >= 5 ? '#fde047' : '#99f6e4',
            explosive: rank >= 2,
          });
          this.rings.push({ x: gx, y: GROUND_Y - 10, r: 8, maxR: rank >= 5 ? 115 : 88, color: rank >= 5 ? '#c084fc' : '#2dd4bf', life: 0.48, maxLife: 0.48 });
        }
        if (rank >= 4) {
          const dkOld = this.summons.findIndex((s) => s.kind === 'death_knight');
          if (dkOld >= 0) this.summons.splice(dkOld, 1);
          const dx = Math.max(46, Math.min(WORLD_WIDTH - 46, hx - f * 32));
          this.summons.push({
            id: nextUid('sum'), kind: 'death_knight', x: dx, y: GROUND_Y, vx: f * 30, vy: -150,
            w: 32, h: 40, facing: f, atk: Math.round(this.stats.atk * 1.55 * rMult),
            speed: 170, attackRange: 64, ranged: false, attackCd: 0.25, attackAnim: 0,
            life: 22 + rank * 3, maxLife: 22 + rank * 3, runCycle: 0, color: '#6d28d9', glow: '#fde047',
          });
          this.hero.shield = Math.max(this.hero.shield, Math.round(this.stats.maxHp * 0.28));
          this.hero.shieldTimer = Math.max(this.hero.shieldTimer, 7.5);
        }
        if (rank >= 5) {
          for (const en of this.enemies) {
            if (Math.abs(en.x - hx) < 210) {
              const { dmg, isCrit } = this.rollHeroDamage(2.2 * rMult, 12);
              this.damageEnemy(en, dmg, isCrit, (en.x >= hx ? 1 : -1) * 140, -140, '#fde047');
              en.stunTimer = Math.max(en.stunTimer, 1.1);
            }
          }
        }
        this.spawnText(
          hx + f * 48,
          GROUND_Y - 58,
          rank >= 5 ? 'TITAN SQUAD!' : rank >= 4 ? 'GOLEM & KNIGHT!' : golemCount > 1 ? 'TWIN GOLEMS!' : 'BONE GOLEM!',
          '#99f6e4',
          11,
          true
        );
        break;
      }

      // ===== BERSERKER =====
      case 'axe_chop': {
        this.slashes.push({ x: hx + f * 18, y: hy, facing: f, radius: 48, color: '#dc2626', glow: '#fecaca', life: 0.16, maxLife: 0.16 });
        sfx.playSlash();
        let hitAny = false;
        for (const en of this.enemies) {
          if (Math.abs(en.x - (hx + f * 26)) < 70 && Math.abs(en.y - this.hero.y) < 52) {
            const { dmg, isCrit } = this.rollHeroDamage(1.42 * rMult, 6);
            this.damageEnemy(en, dmg, isCrit, f * 115, -80);
            hitAny = true;
          }
        }
        if (hitAny && this.hero.hp < this.stats.maxHp) {
          this.hero.hp = Math.min(this.stats.maxHp, this.hero.hp + Math.round(this.stats.maxHp * 0.022));
        }
        break;
      }
      case 'blood_charge': {
        this.hero.dashTimer = 0.22;
        this.hero.dashVx = f * 470;
        this.hero.invulnTimer = 0.28;
        this.slashes.push({ x: hx + f * 24, y: hy, facing: f, radius: 48, color: '#f43f5e', glow: '#fde047', life: 0.2, maxLife: 0.2 });
        sfx.playExplosion();
        this.shakeMag = Math.max(this.shakeMag, 6);
        for (const en of this.enemies) {
          if (Math.abs(en.x - (hx + f * 52)) < 98 && Math.abs(en.y - this.hero.y) < 52) {
            const { dmg, isCrit } = this.rollHeroDamage(2.25 * rMult, 14);
            this.damageEnemy(en, dmg, isCrit, f * 210, -160, '#fda4af');
          }
        }
        break;
      }
      case 'axe_throw': {
        sfx.playSlash();
        for (let i = -1; i <= 1; i++) {
          const { dmg, isCrit } = this.rollHeroDamage(1.45 * rMult, 10);
          this.projectiles.push({
            id: nextUid('p'), owner: 'hero', x: hx + f * 14, y: hy - 4,
            vx: f * 390, vy: -50 + i * 52, radius: 9, damage: dmg, color: '#ef4444', glow: '#fecaca',
            shape: 'axe', pierce: 4, hitIds: new Set(), life: 1.05, gravity: 130, isCrit, trailColor: '#fb7185',
          });
        }
        break;
      }
      case 'raging_spin': {
        this.hero.whirlTimer = 2.0 + (rank - 1) * 0.2;
        this.hero.whirlTick = 0;
        this.hero.whirlMult = rMult;
        this.hero.whirlColor = '#dc2626';
        this.hero.whirlGlow = '#fca5a5';
        sfx.playSlash();
        break;
      }
      case 'war_cry': {
        const heal = Math.round(this.stats.maxHp * Math.min(0.6, 0.3 * rMult));
        this.hero.hp = Math.min(this.stats.maxHp, this.hero.hp + heal);
        this.hero.powerBuffTimer = 7.5;
        this.rings.push({ x: hx, y: hy, r: 8, maxR: 92, color: '#f43f5e', life: 0.38, maxLife: 0.38 });
        this.spawnText(hx, hy - 28, `WAR CRY +${heal}`, '#fde047', 11, false);
        sfx.playLevelUp();
        break;
      }
      case 'ragequake': {
        this.hero.vy = -220;
        this.hero.onGround = false;
        this.shakeMag = Math.max(this.shakeMag, 12);
        sfx.playExplosion();
        this.rings.push({ x: hx, y: GROUND_Y - 6, r: 10, maxR: 155, color: '#ef4444', life: 0.45, maxLife: 0.45 });
        for (const side of [-1, 1] as const) {
          const { dmg, isCrit } = this.rollHeroDamage(2.95 * rMult, 12);
          this.projectiles.push({
            id: nextUid('p'), owner: 'hero', x: hx + side * 16, y: GROUND_Y - 14,
            vx: side * 365, vy: 0, radius: 15, damage: dmg, color: '#dc2626', glow: '#fecaca',
            shape: 'blood_wave', pierce: 99, hitIds: new Set(), life: 0.9, gravity: 0, isCrit, trailColor: '#f43f5e',
          });
        }
        break;
      }
      case 'frenzy_leap': {
        this.hero.dashTimer = 0.22;
        this.hero.dashVx = f * 355;
        this.hero.vy = -250;
        this.hero.onGround = false;
        this.hero.invulnTimer = 0.35;
        const tx = Math.min(WORLD_WIDTH - 40, Math.max(40, hx + f * 84));
        this.rings.push({ x: tx, y: GROUND_Y - 6, r: 10, maxR: 128, color: '#ef4444', life: 0.42, maxLife: 0.42 });
        let drained = 0;
        for (const en of this.enemies) {
          if (Math.abs(en.x - tx) < 118) {
            const { dmg, isCrit } = this.rollHeroDamage(2.65 * rMult, 16);
            this.damageEnemy(en, dmg, isCrit, (en.x >= tx ? 1 : -1) * 145, -180, '#fda4af');
            drained += Math.round(this.stats.maxHp * 0.045);
          }
        }
        if (drained > 0) {
          const h = Math.min(Math.round(this.stats.maxHp * 0.32), drained);
          this.hero.hp = Math.min(this.stats.maxHp, this.hero.hp + h);
          this.spawnText(hx, hy - 30, `+${h} HP`, '#4ade80', 10, false);
        }
        sfx.playExplosion();
        this.shakeMag = Math.max(this.shakeMag, 9.5);
        break;
      }
      case 'blood_vortex': {
        sfx.playExplosion();
        const tx = nearest ? nearest.x : hx + f * 95;
        const { dmg } = this.rollHeroDamage(1.18 * rMult);
        this.zones.push({
          id: nextUid('z'), kind: 'vortex', x: tx, radius: 118, life: 4.4, maxLife: 4.4,
          tickTimer: 0.1, dmg, heal: Math.round(this.stats.maxHp * 0.03 * rMult),
          color: '#dc2626', glow: '#fda4af',
        });
        this.spawnText(tx, GROUND_Y - 52, 'BLOOD VORTEX', '#fda4af', 10, false);
        break;
      }

      // ===== GUNNER =====
      case 'rapid_shot': {
        const { dmg, isCrit } = this.rollHeroDamage(1.18 * rMult, 8);
        this.projectiles.push({
          id: nextUid('p'), owner: 'hero', x: hx + f * 15, y: hy, vx: f * 620, vy: (Math.random() - 0.5) * 16,
          radius: 5, damage: dmg, color: '#fbbf24', glow: '#ffffff', shape: 'bullet',
          pierce: 1 + (rank >= 5 ? 1 : 0), hitIds: new Set(), life: 1.0, gravity: 0, isCrit, trailColor: '#fde047',
        });
        sfx.playArrow();
        break;
      }
      case 'scatter_blast': {
        sfx.playExplosion();
        this.shakeMag = Math.max(this.shakeMag, 3.8);
        for (let i = 0; i < 6; i++) {
          const { dmg, isCrit } = this.rollHeroDamage(1.04 * rMult, 8);
          this.projectiles.push({
            id: nextUid('p'), owner: 'hero', x: hx + f * 14, y: hy,
            vx: f * (470 + Math.random() * 80), vy: (i - 2.5) * 44,
            radius: 4.5, damage: dmg, color: '#fb923c', glow: '#fef08a', shape: 'bullet',
            pierce: 2, hitIds: new Set(), life: 0.62, gravity: 20, isCrit, trailColor: '#fdba74',
          });
        }
        break;
      }
      case 'shock_grenade': {
        sfx.playExplosion();
        const { dmg, isCrit } = this.rollHeroDamage(2.55 * rMult, 10);
        this.projectiles.push({
          id: nextUid('p'), owner: 'hero', x: hx + f * 14, y: hy - 4,
          vx: f * 315, vy: -195, radius: 8, damage: dmg, color: '#facc15', glow: '#ffffff',
          shape: 'grenade', pierce: 1, hitIds: new Set(), life: 1.5, gravity: 620, explodeRadius: 92, stunDur: 1.1, isCrit,
        });
        break;
      }
      case 'overdrive': {
        this.hero.shield = Math.round(this.stats.maxHp * Math.min(0.65, 0.35 * rMult));
        this.hero.shieldTimer = 6.5;
        this.hero.powerBuffTimer = 6.5;
        this.hero.mp = Math.min(this.stats.maxMp, this.hero.mp + Math.round(this.stats.maxMp * 0.28));
        this.rings.push({ x: hx, y: hy, r: 8, maxR: 62, color: '#22d3ee', life: 0.36, maxLife: 0.36 });
        this.spawnText(hx, hy - 28, 'OVERDRIVE', '#67e8f9', 10, false);
        sfx.playSpell();
        break;
      }
      case 'turret_volley': {
        sfx.playSpell();
        const orbCount = rank >= 5 ? 9 : rank >= 3 ? 7 : 5;
        for (let i = 0; i < orbCount; i++) {
          const { dmg, isCrit } = this.rollHeroDamage(1.32 * rMult, 10);
          this.projectiles.push({
            id: nextUid('p'), owner: 'hero', x: hx + f * 10, y: hy - 22 - (i % 5) * 4,
            vx: f * (340 + i * 24), vy: -110 + (i % 5) * 28, radius: 6, damage: dmg,
            color: '#38bdf8', glow: '#e0f2fe', shape: 'orb', pierce: 2 + (rank >= 4 ? 1 : 0), hitIds: new Set(),
            life: 1.35, gravity: 0, isCrit, trailColor: '#7dd3fc', homing: true,
            explodeRadius: rank >= 5 ? 44 : undefined,
          });
        }
        if (rank >= 2) {
          const cap = rank >= 5 ? 4 : rank >= 4 ? 3 : rank >= 3 ? 2 : 1;
          const deploy = rank >= 4 ? 2 : 1;
          for (let t = 0; t < deploy; t++) {
            const turrets = this.summons.filter((s) => s.kind === 'gun_turret');
            if (turrets.length >= cap) {
              const oldIdx = this.summons.findIndex((s) => s.kind === 'gun_turret');
              if (oldIdx >= 0) this.summons.splice(oldIdx, 1);
            }
            const tx = Math.max(38, Math.min(WORLD_WIDTH - 38, hx + f * (28 + t * 34)));
            this.summons.push({
              id: nextUid('sum'), kind: 'gun_turret', x: tx, y: GROUND_Y, vx: 0, vy: 0,
              w: 24, h: 24, facing: f, atk: Math.round(this.stats.atk * 0.92 * rMult),
              speed: 0, attackRange: 300, ranged: true, attackCd: 0.25, attackAnim: 0,
              life: 13 + rank * 2.5, maxLife: 13 + rank * 2.5, runCycle: 0,
              color: rank >= 5 ? '#f59e0b' : '#0284c7', glow: rank >= 5 ? '#fef08a' : '#7dd3fc',
              stationary: true, explosive: rank >= 5,
            });
            this.rings.push({ x: tx, y: GROUND_Y - 10, r: 4, maxR: 34, color: '#38bdf8', life: 0.3, maxLife: 0.3 });
          }
          this.spawnText(hx, hy - 38, `TURRET +${deploy}!`, '#7dd3fc', 10, rank >= 4);
        }
        break;
      }
      case 'sky_barrage': {
        sfx.playExplosion();
        const center = nearest ? nearest.x : hx + f * 165;
        this.zones.push({
          id: nextUid('z'), kind: 'reticle', x: center, radius: 120, life: 1.35, maxLife: 1.35,
          tickTimer: 99, dmg: 0, color: '#ef4444', glow: '#fef08a',
        });
        for (let i = 0; i < 9; i++) {
          const tx = center + (i - 4) * 34 + (Math.random() - 0.5) * 16;
          const { dmg, isCrit } = this.rollHeroDamage(2.0 * rMult, 12);
          this.projectiles.push({
            id: nextUid('p'), owner: 'hero', x: tx - f * 35, y: GROUND_Y - 265 - i * 32,
            vx: f * 75, vy: 500, radius: 9, damage: dmg, color: '#ef4444', glow: '#fde047',
            shape: 'shell', pierce: 1, hitIds: new Set(), life: 1.5, gravity: 150, explodeRadius: 62, isCrit, trailColor: '#fb923c',
          });
        }
        this.shakeMag = Math.max(this.shakeMag, 9.5);
        break;
      }
      case 'laser_beam': {
        sfx.playExplosion();
        this.shakeMag = Math.max(this.shakeMag, 8.5);
        const endX = Math.max(0, Math.min(WORLD_WIDTH, hx + f * 410));
        this.beams.push({ x1: hx + f * 14, y1: hy, x2: endX, y2: hy, color: '#06b6d4', glow: '#ffffff', width: 11, life: 0.34, maxLife: 0.34 });
        for (const en of this.enemies) {
          if (Math.sign(en.x - hx || f) === f && Math.abs(en.x - hx) < 415 && Math.abs(en.y - this.hero.y) < 58) {
            const { dmg, isCrit } = this.rollHeroDamage(3.15 * rMult, 18);
            this.damageEnemy(en, dmg, isCrit, f * 130, -90, '#67e8f9');
          }
        }
        break;
      }
      case 'napalm_strike': {
        sfx.playExplosion();
        const tx = nearest ? nearest.x : hx + f * 130;
        const { dmg } = this.rollHeroDamage(1.18 * rMult);
        this.zones.push({
          id: nextUid('z'), kind: 'napalm', x: tx, radius: 116, life: 4.8, maxLife: 4.8,
          tickTimer: 0.1, dmg, color: '#ea580c', glow: '#fde047',
        });
        this.shakeMag = Math.max(this.shakeMag, 7);
        this.spawnText(tx, GROUND_Y - 50, 'NAPALM', '#fde047', 10, false);
        break;
      }

      // ===== DRUID =====
      case 'thorn_dart': {
        const { dmg, isCrit } = this.rollHeroDamage(1.2 * rMult, 8);
        this.projectiles.push({
          id: nextUid('p'), owner: 'hero', x: hx + f * 14, y: hy, vx: f * 490, vy: 0,
          radius: 6, damage: dmg, color: '#22c55e', glow: '#bbf7d0', shape: 'thorn',
          pierce: 2, hitIds: new Set(), life: 1.15, gravity: 0,
          poisonDmg: Math.round(this.stats.atk * 0.28 * rMult), isCrit, trailColor: '#4ade80',
        });
        sfx.playArrow();
        break;
      }
      case 'entangle_roots': {
        sfx.playSpell();
        const tx = nearest ? nearest.x : hx + f * 115;
        const { dmg } = this.rollHeroDamage(0.95 * rMult);
        this.zones.push({
          id: nextUid('z'), kind: 'poison', x: tx, radius: 108, life: 4.6, maxLife: 4.6,
          tickTimer: 0.08, dmg, color: '#15803d', glow: '#86efac',
        });
        this.spawnText(tx, GROUND_Y - 46, 'ROOTS', '#86efac', 10, false);
        break;
      }
      case 'wolf_spirit': {
        sfx.playSpell();
        const maxWolves = Math.max(1, rank);
        const isWolf = (s: SummonEntity) => s.kind === 'spirit_wolf' || s.kind === 'alpha_wolf';
        const spawnQty = rank >= 5 ? 3 : rank >= 4 ? 2 : 1;
        for (let wi = 0; wi < spawnQty; wi++) {
          while (this.summons.filter(isWolf).length >= maxWolves) {
            const idx = this.summons.findIndex(isWolf);
            if (idx >= 0) this.summons.splice(idx, 1);
            else break;
          }
          const isAlpha = (rank >= 5 && wi < 2) || (rank >= 3 && wi === 0);
          const wx = Math.max(36, Math.min(WORLD_WIDTH - 36, hx + f * (34 + wi * 24)));
          this.summons.push({
            id: nextUid('sum'), kind: isAlpha ? 'alpha_wolf' : 'spirit_wolf', x: wx, y: GROUND_Y, vx: f * 90, vy: -140,
            w: isAlpha ? 36 : 30, h: isAlpha ? 26 : 20, facing: f,
            atk: Math.round(this.stats.atk * (isAlpha ? 1.55 : 1.2) * rMult),
            speed: isAlpha ? 290 : rank >= 2 ? 255 : 220, attackRange: isAlpha ? 56 : 48,
            ranged: false, attackCd: 0.16, attackAnim: 0,
            life: 18 + rank * 3, maxLife: 18 + rank * 3, runCycle: wi * 1.1,
            color: isAlpha ? '#047857' : '#10b981', glow: isAlpha ? '#fde047' : '#a7f3d0',
            hitCounter: 0,
          });
          this.rings.push({ x: wx, y: GROUND_Y - 8, r: 6, maxR: isAlpha ? 58 : 46, color: isAlpha ? '#fde047' : '#4ade80', life: 0.36, maxLife: 0.36 });
        }
        if (rank >= 4) {
          const healPct = rank >= 5 ? 0.25 : 0.18;
          const wolfHeal = Math.round(this.stats.maxHp * healPct);
          this.hero.hp = Math.min(this.stats.maxHp, this.hero.hp + wolfHeal);
          if (rank >= 5) this.hero.powerBuffTimer = Math.max(this.hero.powerBuffTimer, 6.0);
          this.spawnText(hx, hy - 44, rank >= 5 ? `ALPHA PACK +${wolfHeal}` : `PACK HOWL +${wolfHeal}`, '#86efac', 10, true);
        } else {
          this.spawnText(hx + f * 36, GROUND_Y - 38, rank >= 3 ? 'ALPHA WOLF!' : 'SPIRIT WOLF', '#86efac', 10, rank >= 3);
        }
        break;
      }
      case 'nature_bloom': {
        const heal = Math.round(this.stats.maxHp * Math.min(0.75, 0.28 * rMult));
        this.hero.hp = Math.min(this.stats.maxHp, this.hero.hp + heal);
        this.hero.shield = Math.round(this.stats.maxHp * Math.min(0.9, 0.28 * rMult));
        this.hero.shieldTimer = 6.0 + rank * 1.2;
        this.rings.push({ x: hx, y: hy, r: 6, maxR: 84 + rank * 10, color: '#4ade80', life: 0.42, maxLife: 0.42 });
        this.spawnText(hx, hy - 30, `BLOOM +${heal}`, '#86efac', 10, false);
        sfx.playLevelUp();
        break;
      }
      case 'lunar_beam': {
        sfx.playSpell();
        this.shakeMag = Math.max(this.shakeMag, 6.5);
        const endX = Math.max(0, Math.min(WORLD_WIDTH, hx + f * 390));
        this.beams.push({ x1: hx + f * 12, y1: hy, x2: endX, y2: hy, color: '#38bdf8', glow: '#f8fafc', width: 9, life: 0.32, maxLife: 0.32 });
        for (const en of this.enemies) {
          if (Math.sign(en.x - hx || f) === f && Math.abs(en.x - hx) < 395 && Math.abs(en.y - this.hero.y) < 58) {
            const { dmg, isCrit } = this.rollHeroDamage(2.55 * rMult, 14);
            this.damageEnemy(en, dmg, isCrit, f * 95, -80, '#bae6fd');
          }
        }
        break;
      }
      case 'solar_storm': {
        sfx.playExplosion();
        const center = nearest ? nearest.x : hx + f * 150;
        for (let i = 0; i < 9; i++) {
          const tx = center + (i - 4) * 32;
          const { dmg, isCrit } = this.rollHeroDamage(1.82 * rMult, 10);
          this.projectiles.push({
            id: nextUid('p'), owner: 'hero', x: tx, y: GROUND_Y - 265 - i * 24,
            vx: (Math.random() - 0.5) * 40, vy: 490, radius: 10, damage: dmg,
            color: '#84cc16', glow: '#fef08a', shape: 'meteor', pierce: 1, hitIds: new Set(),
            life: 1.5, gravity: 120, explodeRadius: 58, isCrit, trailColor: '#fde047',
          });
        }
        this.shakeMag = Math.max(this.shakeMag, 8.5);
        break;
      }
      case 'boulder_crush': {
        sfx.playExplosion();
        this.shakeMag = Math.max(this.shakeMag, 7);
        const { dmg, isCrit } = this.rollHeroDamage(2.65 * rMult, 12);
        this.projectiles.push({
          id: nextUid('p'), owner: 'hero', x: hx + f * 20, y: GROUND_Y - 16,
          vx: f * 265, vy: 0, radius: 16, damage: dmg, color: '#a16207', glow: '#fde68a',
          shape: 'boulder', pierce: 14, hitIds: new Set(), life: 1.65, gravity: 0, stunDur: 1.2, isCrit, trailColor: '#ca8a04',
        });
        break;
      }
      case 'grove_ward': {
        sfx.playLevelUp();
        const { dmg } = this.rollHeroDamage(1.1 * rMult);
        this.zones.push({
          id: nextUid('z'), kind: 'consecrate', x: hx, radius: 126, life: 5.5, maxLife: 5.5,
          tickTimer: 0.1, dmg, heal: Math.round(this.stats.maxHp * 0.048 * rMult), color: '#22c55e', glow: '#bbf7d0',
        });
        this.spawnText(hx, GROUND_Y - 52, 'SANCTUARY', '#86efac', 10, false);
        break;
      }

      // ===== MONK =====
      case 'palm_strike': {
        this.slashes.push({ x: hx + f * 18, y: hy, facing: f, radius: 42, color: '#f59e0b', glow: '#fef08a', life: 0.14, maxLife: 0.14 });
        sfx.playSlash();
        for (const en of this.enemies) {
          if (Math.abs(en.x - (hx + f * 26)) < 66 && Math.abs(en.y - this.hero.y) < 48) {
            const { dmg, isCrit } = this.rollHeroDamage(1.28 * rMult, 12);
            this.damageEnemy(en, dmg, isCrit, f * 95, -60, '#fef08a');
          }
        }
        break;
      }
      case 'dragon_kick': {
        this.hero.dashTimer = 0.2;
        this.hero.dashVx = f * 490;
        this.hero.invulnTimer = 0.26;
        this.slashes.push({ x: hx + f * 26, y: hy, facing: f, radius: 48, color: '#0ea5e9', glow: '#bae6fd', life: 0.19, maxLife: 0.19 });
        sfx.playExplosion();
        this.shakeMag = Math.max(this.shakeMag, 5);
        for (const en of this.enemies) {
          if (Math.abs(en.x - (hx + f * 52)) < 96 && Math.abs(en.y - this.hero.y) < 52) {
            const { dmg, isCrit } = this.rollHeroDamage(2.15 * rMult, 14);
            this.damageEnemy(en, dmg, isCrit, f * 220, -160, '#7dd3fc');
            en.stunTimer = Math.max(en.stunTimer, 1.3);
          }
        }
        break;
      }
      case 'cyclone_pull': {
        sfx.playSpell();
        const { dmg } = this.rollHeroDamage(1.05 * rMult);
        this.zones.push({
          id: nextUid('z'), kind: 'vortex', x: hx + f * 65, radius: 130, life: 3.4, maxLife: 3.4,
          tickTimer: 0.08, dmg, color: '#06b6d4', glow: '#cffafe',
        });
        this.spawnText(hx + f * 65, GROUND_Y - 50, 'CYCLONE', '#a5f3fc', 10, false);
        break;
      }
      case 'chi_barrier': {
        const heal = Math.round(this.stats.maxHp * 0.2 * rMult);
        this.hero.hp = Math.min(this.stats.maxHp, this.hero.hp + heal);
        this.hero.shield = Math.round(this.stats.maxHp * Math.min(0.62, 0.34 * rMult));
        this.hero.shieldTimer = 6.5;
        this.hero.powerBuffTimer = 6.0;
        this.rings.push({ x: hx, y: hy, r: 8, maxR: 70, color: '#eab308', life: 0.38, maxLife: 0.38 });
        this.spawnText(hx, hy - 30, `CHI +${heal}`, '#fef08a', 10, false);
        sfx.playLevelUp();
        break;
      }
      case 'chi_wave': {
        sfx.playSpell();
        const { dmg, isCrit } = this.rollHeroDamage(2.1 * rMult, 12);
        this.projectiles.push({
          id: nextUid('p'), owner: 'hero', x: hx + f * 16, y: hy, vx: f * 440, vy: 0,
          radius: 13, damage: dmg, color: '#38bdf8', glow: '#fef08a', shape: 'holy_wave',
          pierce: 10, hitIds: new Set(), life: 1.0, gravity: 0, isCrit, trailColor: '#7dd3fc',
        });
        break;
      }
      case 'thousand_fists': {
        this.hero.blossomTimer = 1.65 + (rank - 1) * 0.2;
        this.hero.blossomTick = 0;
        this.hero.blossomMult = rMult;
        this.hero.blossomColor = '#0ea5e9';
        this.hero.blossomGlow = '#fef08a';
        this.hero.invulnTimer = this.hero.blossomTimer;
        sfx.playSlash();
        this.spawnText(hx, hy - 34, 'FLURRY!', '#fde047', 11, true);
        break;
      }
      case 'tempest_bell': {
        sfx.playExplosion();
        this.shakeMag = Math.max(this.shakeMag, 10);
        this.rings.push({ x: hx, y: hy, r: 10, maxR: 175, color: '#facc15', life: 0.5, maxLife: 0.5 });
        for (const en of this.enemies) {
          if (Math.hypot(en.x - hx, en.y - this.hero.y) < 175) {
            const { dmg, isCrit } = this.rollHeroDamage(2.7 * rMult, 15);
            this.damageEnemy(en, dmg, isCrit, (en.x >= hx ? 1 : -1) * 140, -130, '#fef08a');
            en.stunTimer = Math.max(en.stunTimer, 1.8);
          }
        }
        break;
      }
      case 'inner_zen': {
        const restoreFrac = Math.min(0.85, 0.42 * rMult);
        const heal = Math.round(this.stats.maxHp * restoreFrac);
        const mpGain = Math.round(this.stats.maxMp * restoreFrac);
        const dur = 7 + rank * 1.2;
        this.hero.hp = Math.min(this.stats.maxHp, this.hero.hp + heal);
        this.hero.mp = Math.min(this.stats.maxMp, this.hero.mp + mpGain);
        this.hero.powerBuffTimer = dur;
        this.hero.armorBuffTimer = dur;
        this.rings.push({ x: hx, y: hy, r: 8, maxR: 92, color: '#22d3ee', life: 0.45, maxLife: 0.45 });
        this.spawnText(hx, hy - 34, `ZEN +${heal}`, '#67e8f9', 11, true);
        sfx.playLevelUp();
        break;
      }

      // ===== VALKYRIE =====
      case 'lance_thrust': {
        this.slashes.push({ x: hx + f * 26, y: hy, facing: f, radius: 56, color: '#38bdf8', glow: '#fef08a', life: 0.14, maxLife: 0.14 });
        sfx.playSlash();
        for (const en of this.enemies) {
          if (Math.abs(en.x - (hx + f * 42)) < 88 && Math.abs(en.y - this.hero.y) < 46) {
            const { dmg, isCrit } = this.rollHeroDamage(1.3 * rMult, 10);
            this.damageEnemy(en, dmg, isCrit, f * 90, -55, '#fef08a');
          }
        }
        break;
      }
      case 'sky_throw': {
        const { dmg, isCrit } = this.rollHeroDamage(2.25 * rMult, 12);
        this.projectiles.push({
          id: nextUid('p'), owner: 'hero', x: hx + f * 16, y: hy, vx: f * 590, vy: 0,
          radius: 8, damage: dmg, color: '#eab308', glow: '#fef9c3', shape: 'javelin',
          pierce: 10, hitIds: new Set(), life: 1.25, gravity: 0, isCrit, trailColor: '#fde047',
        });
        sfx.playArrow();
        break;
      }
      case 'wing_dash': {
        this.hero.dashTimer = 0.22;
        this.hero.dashVx = f * 520;
        this.hero.invulnTimer = 0.3;
        sfx.playSlash();
        for (const en of this.enemies) {
          if (Math.abs(en.x - (hx + f * 58)) < 110 && Math.abs(en.y - this.hero.y) < 55) {
            const { dmg, isCrit } = this.rollHeroDamage(2.05 * rMult, 14);
            this.damageEnemy(en, dmg, isCrit, f * 140, -100, '#bae6fd');
          }
        }
        break;
      }
      case 'aegis_wings': {
        this.hero.shield = Math.round(this.stats.maxHp * Math.min(0.68, 0.38 * rMult));
        this.hero.shieldTimer = 7.0;
        this.hero.armorBuffTimer = 7.0;
        this.hero.powerBuffTimer = 6.0;
        this.rings.push({ x: hx, y: hy, r: 8, maxR: 72, color: '#facc15', life: 0.4, maxLife: 0.4 });
        this.spawnText(hx, hy - 32, 'AEGIS WINGS', '#fef08a', 10, false);
        sfx.playLevelUp();
        break;
      }
      case 'feathers_volley': {
        sfx.playSpell();
        for (let i = 0; i < 6; i++) {
          const { dmg, isCrit } = this.rollHeroDamage(1.18 * rMult, 10);
          this.projectiles.push({
            id: nextUid('p'), owner: 'hero', x: hx + f * 10, y: hy - 18 - i * 4,
            vx: f * (340 + i * 22), vy: -120 + i * 32, radius: 6, damage: dmg,
            color: '#fde047', glow: '#ffffff', shape: 'feather', pierce: 2, hitIds: new Set(),
            life: 1.4, gravity: 0, isCrit, trailColor: '#fef9c3', homing: true,
          });
        }
        break;
      }
      case 'valhalla_drop': {
        this.hero.dashTimer = 0.24;
        this.hero.dashVx = f * 350;
        this.hero.vy = -260;
        this.hero.onGround = false;
        this.hero.invulnTimer = 0.4;
        const tx = Math.min(WORLD_WIDTH - 40, Math.max(40, hx + f * 86));
        this.rings.push({ x: tx, y: GROUND_Y - 6, r: 10, maxR: 138, color: '#facc15', life: 0.45, maxLife: 0.45 });
        for (const en of this.enemies) {
          if (Math.abs(en.x - tx) < 126) {
            const { dmg, isCrit } = this.rollHeroDamage(2.8 * rMult, 16);
            this.damageEnemy(en, dmg, isCrit, (en.x >= tx ? 1 : -1) * 140, -180, '#fef08a');
            en.stunTimer = Math.max(en.stunTimer, 1.2);
          }
        }
        this.zones.push({
          id: nextUid('z'), kind: 'consecrate', x: tx, radius: 100, life: 4.5, maxLife: 4.5,
          tickTimer: 0.2, dmg: Math.round(this.stats.atk * 0.85 * rMult),
          heal: Math.round(this.stats.maxHp * 0.032 * rMult), color: '#facc15', glow: '#fef9c3',
        });
        sfx.playExplosion();
        this.shakeMag = Math.max(this.shakeMag, 10);
        break;
      }
      case 'lightning_spear': {
        sfx.playExplosion();
        this.shakeMag = Math.max(this.shakeMag, 8);
        const endX = Math.max(0, Math.min(WORLD_WIDTH, hx + f * 410));
        this.beams.push({ x1: hx + f * 14, y1: hy, x2: endX, y2: hy, color: '#38bdf8', glow: '#fef08a', width: 10, life: 0.34, maxLife: 0.34 });
        let prevX = hx;
        for (const en of this.enemies) {
          if (Math.sign(en.x - hx || f) === f && Math.abs(en.x - hx) < 415 && Math.abs(en.y - this.hero.y) < 58) {
            const { dmg, isCrit } = this.rollHeroDamage(2.9 * rMult, 16);
            this.damageEnemy(en, dmg, isCrit, f * 120, -90, '#fde047');
            this.addLightning(prevX, hy, en.x, en.y - en.h * 0.5, '#38bdf8');
            prevX = en.x;
          }
        }
        break;
      }
      case 'heaven_choir': {
        sfx.playLevelUp();
        const heal = Math.round(this.stats.maxHp * 0.25 * rMult);
        this.hero.hp = Math.min(this.stats.maxHp, this.hero.hp + heal);
        const { dmg, isCrit } = this.rollHeroDamage(1.5 * rMult, 10);
        for (let i = 0; i < 4; i++) {
          this.orbitHammers.push({
            angle: (i / 4) * Math.PI * 2, dist: 30, life: 3.6, maxLife: 3.6,
            dmg, isCrit, hitTimers: new Map(),
          });
        }
        this.spawnText(hx, hy - 32, `CHOIR +${heal}`, '#fef08a', 10, false);
        break;
      }

      // ===== PYROMANCER =====
      case 'ember_bolt': {
        const { dmg, isCrit } = this.rollHeroDamage(1.24 * rMult, 10);
        this.projectiles.push({
          id: nextUid('p'), owner: 'hero', x: hx + f * 14, y: hy, vx: f * 440, vy: 0,
          radius: 8, damage: dmg, color: '#ea580c', glow: '#fde047', shape: 'fireball',
          pierce: 1, hitIds: new Set(), life: 1.25, gravity: 0, explodeRadius: 42, isCrit, trailColor: '#fb923c',
        });
        sfx.playSpell();
        break;
      }
      case 'flame_wave': {
        const { dmg, isCrit } = this.rollHeroDamage(2.1 * rMult, 10);
        this.projectiles.push({
          id: nextUid('p'), owner: 'hero', x: hx + f * 18, y: hy, vx: f * 390, vy: 0,
          radius: 15, damage: dmg, color: '#dc2626', glow: '#fde047', shape: 'blood_wave',
          pierce: 12, hitIds: new Set(), life: 1.0, gravity: 0, isCrit, trailColor: '#f97316',
        });
        sfx.playExplosion();
        break;
      }
      case 'fire_ring': {
        sfx.playExplosion();
        this.shakeMag = Math.max(this.shakeMag, 8);
        this.rings.push({ x: hx, y: hy, r: 10, maxR: 150, color: '#f97316', life: 0.42, maxLife: 0.42 });
        for (const en of this.enemies) {
          if (Math.hypot(en.x - hx, en.y - this.hero.y) < 150) {
            const { dmg, isCrit } = this.rollHeroDamage(2.25 * rMult, 12);
            this.damageEnemy(en, dmg, isCrit, (en.x >= hx ? 1 : -1) * 180, -110, '#fde047');
          }
        }
        break;
      }
      case 'phoenix_ward': {
        const heal = Math.round(this.stats.maxHp * 0.24 * rMult);
        this.hero.hp = Math.min(this.stats.maxHp, this.hero.hp + heal);
        this.hero.shield = Math.round(this.stats.maxHp * Math.min(0.6, 0.32 * rMult));
        this.hero.shieldTimer = 6.5;
        this.hero.powerBuffTimer = 6.5;
        this.rings.push({ x: hx, y: hy, r: 8, maxR: 72, color: '#fb923c', life: 0.4, maxLife: 0.4 });
        this.spawnText(hx, hy - 32, `PHOENIX +${heal}`, '#fde047', 10, false);
        sfx.playLevelUp();
        break;
      }
      case 'lava_fissure': {
        sfx.playExplosion();
        const tx = nearest ? nearest.x : hx + f * 125;
        const { dmg } = this.rollHeroDamage(1.18 * rMult);
        this.zones.push({
          id: nextUid('z'), kind: 'napalm', x: tx, radius: 118, life: 4.8, maxLife: 4.8,
          tickTimer: 0.1, dmg, color: '#ea580c', glow: '#fde047',
        });
        this.spawnText(tx, GROUND_Y - 50, 'LAVA FISSURE', '#fde047', 10, false);
        break;
      }
      case 'supernova': {
        sfx.playExplosion();
        this.shakeMag = Math.max(this.shakeMag, 12);
        this.rings.push({ x: hx, y: hy, r: 12, maxR: 185, color: '#ef4444', life: 0.52, maxLife: 0.52 });
        for (const en of this.enemies) {
          if (Math.hypot(en.x - hx, en.y - this.hero.y) < 185) {
            const { dmg, isCrit } = this.rollHeroDamage(2.8 * rMult, 16);
            this.damageEnemy(en, dmg, isCrit, (en.x >= hx ? 1 : -1) * 160, -140, '#fde047');
          }
        }
        for (let i = 0; i < 6; i++) {
          const tx = hx + f * (45 + i * 44);
          const { dmg, isCrit } = this.rollHeroDamage(1.9 * rMult);
          this.projectiles.push({
            id: nextUid('p'), owner: 'hero', x: tx, y: GROUND_Y - 245 - i * 25,
            vx: f * 40, vy: 440, radius: 11, damage: dmg, color: '#ea580c', glow: '#fde047',
            shape: 'meteor', pierce: 1, hitIds: new Set(), life: 1.5, gravity: 150, explodeRadius: 68, isCrit, trailColor: '#f97316',
          });
        }
        break;
      }
      case 'dragon_breath': {
        sfx.playExplosion();
        this.shakeMag = Math.max(this.shakeMag, 9);
        const endX = Math.max(0, Math.min(WORLD_WIDTH, hx + f * 380));
        this.beams.push({ x1: hx + f * 14, y1: hy, x2: endX, y2: hy, color: '#ea580c', glow: '#fef08a', width: 14, life: 0.36, maxLife: 0.36 });
        for (const en of this.enemies) {
          if (Math.sign(en.x - hx || f) === f && Math.abs(en.x - hx) < 385 && Math.abs(en.y - this.hero.y) < 62) {
            const { dmg, isCrit } = this.rollHeroDamage(3.2 * rMult, 18);
            this.damageEnemy(en, dmg, isCrit, f * 150, -90, '#fde047');
          }
        }
        break;
      }
      case 'inferno_pillars': {
        sfx.playExplosion();
        const center = nearest ? nearest.x : hx + f * 140;
        for (let i = 0; i < 6; i++) {
          const tx = center + (i - 2.5) * 44;
          const { dmg, isCrit } = this.rollHeroDamage(2.55 * rMult, 14);
          this.projectiles.push({
            id: nextUid('p'), owner: 'hero', x: tx - f * 25, y: GROUND_Y - 260 - i * 32,
            vx: f * 55, vy: 460, radius: 13, damage: dmg, color: '#b91c1c', glow: '#fde047',
            shape: 'meteor', pierce: 1, hitIds: new Set(), life: 1.5, gravity: 180, explodeRadius: 76, isCrit, trailColor: '#ea580c',
          });
        }
        this.shakeMag = Math.max(this.shakeMag, 10);
        break;
      }
      // ===== ADVANCED: SHADOW MONARCH (NECROMANCER) =====
      case 'monarch_slash': {
        this.slashes.push({ x: hx + f * 24, y: hy, facing: f, radius: 52, color: '#a855f7', glow: '#f0abfc', life: 0.16, maxLife: 0.16 });
        const { dmg, isCrit } = this.rollHeroDamage(1.38 * rMult, 10);
        this.projectiles.push({
          id: nextUid('p'), owner: 'hero', x: hx + f * 18, y: hy, vx: f * 480, vy: 0,
          radius: 12, damage: dmg, color: '#9333ea', glow: '#f0abfc', shape: 'monarch_crescent',
          pierce: 6, hitIds: new Set(), life: 0.9, gravity: 0, isCrit, trailColor: '#c084fc',
        });
        this.hero.hp = Math.min(this.stats.maxHp, this.hero.hp + Math.round(this.stats.maxHp * 0.015));
        sfx.playSlash();
        break;
      }
      case 'arise_army': {
        sfx.playExplosion();
        this.shakeMag = Math.max(this.shakeMag, 8);
        const spawnCount = rank >= 5 ? 6 : rank >= 4 ? 5 : rank >= 2 ? 4 : 3;
        const maxArmy = rank >= 5 ? 14 : rank >= 4 ? 12 : rank >= 3 ? 10 : rank >= 2 ? 8 : 6;
        const isUndead = (s: SummonEntity) =>
          s.kind === 'skeleton_warrior' ||
          s.kind === 'skeleton_archer' ||
          s.kind === 'skeleton_mage' ||
          s.kind === 'death_knight';
        for (let i = 0; i < spawnCount; i++) {
          while (this.summons.filter(isUndead).length >= maxArmy) {
            const idx = this.summons.findIndex(isUndead);
            if (idx >= 0) this.summons.splice(idx, 1);
            else break;
          }
          let kind: SummonEntity['kind'] = i % 3 === 1 ? 'skeleton_archer' : 'skeleton_warrior';
          if (rank >= 3 && i === 0) kind = 'death_knight';
          else if (rank >= 5 && (i === 1 || i === 2)) kind = 'skeleton_mage';
          else if (rank >= 2 && i === spawnCount - 1) kind = 'skeleton_mage';
          const isDK = kind === 'death_knight';
          const isMage = kind === 'skeleton_mage';
          const isArcher = kind === 'skeleton_archer';
          const sx = Math.max(36, Math.min(WORLD_WIDTH - 36, hx + f * (26 + i * 24)));
          this.summons.push({
            id: nextUid('sum'), kind,
            x: sx, y: GROUND_Y, vx: f * 60, vy: -155,
            w: isDK ? 32 : 24, h: isDK ? 40 : 30, facing: f,
            atk: Math.round(this.stats.atk * (isDK ? 1.5 : isMage ? 1.15 : isArcher ? 1.0 : 1.18) * rMult * 0.85),
            speed: Math.round((isDK ? 185 : isMage ? 148 : isArcher ? 155 : 210) * (rank >= 4 ? 1.2 : 1.0)),
            attackRange: isMage ? 275 : isArcher ? 270 : isDK ? 64 : 48,
            ranged: isMage || isArcher,
            attackCd: 0.18, attackAnim: 0, life: 22 + rank * 3, maxLife: 22 + rank * 3,
            runCycle: i * 1.4,
            color: isDK ? '#581c87' : '#7e22ce',
            glow: isDK ? '#fde047' : '#f0abfc',
          });
          this.rings.push({ x: sx, y: GROUND_Y - 12, r: 6, maxR: isDK ? 56 : 46, color: '#a855f7', life: 0.42, maxLife: 0.42 });
          for (let p = 0; p < 8; p++) {
            this.particles.push({
              x: sx + (Math.random() - 0.5) * 20, y: GROUND_Y - 4,
              vx: (Math.random() - 0.5) * 70, vy: -60 - Math.random() * 110,
              size: 3.5, color: p % 2 === 0 ? '#a855f7' : '#f0abfc', life: 0.48, maxLife: 0.48, gravity: 70,
            });
          }
        }
        this.spawnText(hx, hy - 44, rank >= 5 ? 'ROYAL GUARD!' : rank >= 3 ? 'ARISE KNIGHT!' : 'ARISE!', '#f0abfc', 14, true);
        break;
      }
      case 'shadow_exchange': {
        sfx.playSlash();
        const targets = [...this.enemies].sort((a, b) => Math.abs(a.x - hx) - Math.abs(b.x - hx)).slice(0, 6);
        let prevX = hx;
        let prevY = hy;
        if (targets.length === 0) {
          this.hero.dashTimer = 0.2;
          this.hero.dashVx = f * 480;
          this.slashes.push({ x: hx + f * 30, y: hy, facing: f, radius: 64, color: '#9333ea', glow: '#f0abfc', life: 0.22, maxLife: 0.22, spin: true });
        } else {
          for (const en of targets) {
            this.hero.afterimages.push({ x: prevX, y: GROUND_Y, facing: f, life: 0.36 });
            this.beams.push({ x1: prevX, y1: prevY, x2: en.x, y2: en.y - en.h * 0.5, color: '#9333ea', glow: '#f0abfc', width: 5, life: 0.26, maxLife: 0.26 });
            const { dmg, isCrit } = this.rollHeroDamage(2.25 * rMult, 20);
            this.damageEnemy(en, dmg, isCrit, f * 80, -80, '#f0abfc');
            en.poisonTimer = Math.max(en.poisonTimer, 4.0);
            en.poisonDmg = Math.max(en.poisonDmg, Math.round(this.stats.atk * 0.4 * rMult));
            prevX = en.x;
            prevY = en.y - en.h * 0.5;
          }
        }
        this.hero.invulnTimer = Math.max(this.hero.invulnTimer, 0.32);
        break;
      }
      case 'sovereign_dominion': {
        const heal = Math.round(this.stats.maxHp * 0.28);
        const mpGain = Math.round(this.stats.maxMp * 0.35);
        this.hero.hp = Math.min(this.stats.maxHp, this.hero.hp + heal);
        this.hero.mp = Math.min(this.stats.maxMp, this.hero.mp + mpGain);
        this.hero.shield = Math.round(this.stats.maxHp * Math.min(0.75, 0.42 * rMult));
        this.hero.shieldTimer = 8.0;
        this.hero.powerBuffTimer = 8.0;
        this.hero.armorBuffTimer = 8.0;
        this.hero.smokeTimer = 3.5;
        this.rings.push({ x: hx, y: hy, r: 10, maxR: 120, color: '#a855f7', life: 0.48, maxLife: 0.48 });
        this.spawnText(hx, hy - 42, 'DOMINION', '#f0abfc', 12, true);
        sfx.playLevelUp();
        break;
      }
      case 'monarch_eclipse': {
        sfx.playExplosion();
        this.shakeMag = Math.max(this.shakeMag, 12);
        while (this.summons.filter((s) => s.kind === 'bone_golem').length > 0) {
          const oldIdx = this.summons.findIndex((s) => s.kind === 'bone_golem');
          if (oldIdx >= 0) this.summons.splice(oldIdx, 1);
          else break;
        }
        const knightCount = rank >= 5 ? 2 : 1;
        for (let k = 0; k < knightCount; k++) {
          const gx = Math.max(46, Math.min(WORLD_WIDTH - 46, hx + f * (54 + k * 54)));
          this.summons.push({
            id: nextUid('sum'), kind: 'bone_golem', x: gx, y: GROUND_Y, vx: 0, vy: -185,
            w: 44, h: 54, facing: f, atk: Math.round(this.stats.atk * 2.35 * rMult),
            speed: 132, attackRange: 72, ranged: false, attackCd: 0.22, attackAnim: 0,
            life: 26 + rank * 3, maxLife: 26 + rank * 3, runCycle: 0, color: '#581c87', glow: '#f0abfc',
          });
          this.rings.push({ x: gx, y: GROUND_Y - 14, r: 10, maxR: 115, color: '#a855f7', life: 0.55, maxLife: 0.55 });
        }
        if (rank >= 3) {
          const dkX = Math.max(46, Math.min(WORLD_WIDTH - 46, hx - f * 32));
          this.summons.push({
            id: nextUid('sum'), kind: 'death_knight', x: dkX, y: GROUND_Y, vx: f * 40, vy: -160,
            w: 32, h: 40, facing: f, atk: Math.round(this.stats.atk * 1.55 * rMult),
            speed: 175, attackRange: 64, ranged: false, attackCd: 0.22, attackAnim: 0,
            life: 24 + rank * 2, maxLife: 24 + rank * 2, runCycle: 0, color: '#581c87', glow: '#fde047',
          });
        }
        if (rank >= 4) {
          for (let m = 0; m < 2; m++) {
            const mx = Math.max(36, Math.min(WORLD_WIDTH - 36, hx - f * (56 + m * 24)));
            this.summons.push({
              id: nextUid('sum'), kind: 'skeleton_mage', x: mx, y: GROUND_Y, vx: f * 30, vy: -140,
              w: 22, h: 30, facing: f, atk: Math.round(this.stats.atk * 1.1 * rMult),
              speed: 140, attackRange: 275, ranged: true, attackCd: 0.22, attackAnim: 0,
              life: 22, maxLife: 22, runCycle: m * 1.5, color: '#7e22ce', glow: '#f0abfc',
            });
          }
          const heal = Math.round(this.stats.maxHp * 0.18);
          this.hero.hp = Math.min(this.stats.maxHp, this.hero.hp + heal);
        }
        const skullCount = rank >= 5 ? 18 : rank >= 2 ? 14 : 10;
        for (let i = 0; i < skullCount; i++) {
          const ang = -Math.PI * 0.1 - (Math.PI * 0.8 * i) / (skullCount - 1);
          const { dmg, isCrit } = this.rollHeroDamage(1.65 * rMult, 16);
          this.projectiles.push({
            id: nextUid('p'), owner: 'hero', x: hx, y: hy - 14, vx: Math.cos(ang) * 280 * f, vy: Math.sin(ang) * 180,
            radius: 10, damage: dmg, color: '#581c87', glow: '#f0abfc', shape: 'shadow_skull',
            pierce: 3, hitIds: new Set(), life: 1.6, gravity: 0, isCrit, homing: true, trailColor: '#a855f7',
          });
        }
        this.spawnText(hx + f * 50, GROUND_Y - 64, knightCount > 1 ? 'ECLIPSE LEGION!' : 'SHADOW KNIGHT!', '#f0abfc', 12, true);
        break;
      }

      // ===== TIER-3 AWAKENING: ABYSSAL SOVEREIGN (EVOLVED SHADOW MONARCH) =====
      case 'abyss_rend': {
        const { dmg, isCrit } = this.rollHeroDamage(1.88 * rMult, 20);
        this.slashes.push({ x: hx + f * 26, y: hy, facing: f, radius: 56, color: '#e11d48', glow: '#fde047', life: 0.18, maxLife: 0.18 });
        this.projectiles.push({
          id: nextUid('p'), owner: 'hero', x: hx + f * 18, y: hy, vx: f * 520, vy: 0,
          radius: 14, damage: dmg, color: '#be123c', glow: '#fde047', shape: 'monarch_crescent',
          pierce: 8, hitIds: new Set(), life: 0.95, gravity: 0, isCrit, trailColor: '#fda4af',
        });
        this.hero.hp = Math.min(this.stats.maxHp, this.hero.hp + Math.round(this.stats.maxHp * 0.025));
        sfx.playSlash();
        break;
      }
      case 'legion_eternal': {
        sfx.playExplosion();
        this.shakeMag = Math.max(this.shakeMag, 10);
        const spawnCount = rank >= 5 ? 7 : rank >= 4 ? 6 : rank >= 2 ? 5 : 4;
        const maxArmy = rank >= 5 ? 18 : rank >= 4 ? 15 : rank >= 3 ? 12 : rank >= 2 ? 10 : 8;
        const isUndead = (s: SummonEntity) =>
          s.kind === 'skeleton_warrior' ||
          s.kind === 'skeleton_archer' ||
          s.kind === 'skeleton_mage' ||
          s.kind === 'death_knight';
        for (let i = 0; i < spawnCount; i++) {
          while (this.summons.filter(isUndead).length >= maxArmy) {
            const idx = this.summons.findIndex(isUndead);
            if (idx >= 0) this.summons.splice(idx, 1);
            else break;
          }
          let kind: SummonEntity['kind'] = i % 3 === 1 ? 'skeleton_archer' : 'skeleton_warrior';
          if (rank >= 4 && i < 2) kind = 'death_knight';
          else if (rank >= 3 && i === 0) kind = 'death_knight';
          else if (rank >= 3 && (i === 2 || i === 3)) kind = 'skeleton_mage';
          else if (rank >= 2 && i === spawnCount - 1) kind = 'skeleton_mage';
          const isDK = kind === 'death_knight';
          const isMage = kind === 'skeleton_mage';
          const isArcher = kind === 'skeleton_archer';
          const sx = Math.max(36, Math.min(WORLD_WIDTH - 36, hx + f * (24 + i * 22)));
          this.summons.push({
            id: nextUid('sum'), kind, x: sx, y: GROUND_Y, vx: f * 65, vy: -160,
            w: isDK ? 34 : 24, h: isDK ? 42 : 30, facing: f,
            atk: Math.round(this.stats.atk * (isDK ? 1.8 : isMage ? 1.35 : isArcher ? 1.15 : 1.32) * rMult * 0.9),
            speed: isDK ? 200 : isMage ? 158 : isArcher ? 165 : 225,
            attackRange: isMage ? 290 : isArcher ? 280 : isDK ? 68 : 50,
            ranged: isMage || isArcher, attackCd: 0.16, attackAnim: 0,
            life: 25 + rank * 3.5, maxLife: 25 + rank * 3.5, runCycle: i * 1.2,
            color: isDK ? '#9f1239' : '#be123c', glow: '#fde047',
          });
          this.rings.push({ x: sx, y: GROUND_Y - 12, r: 6, maxR: isDK ? 62 : 48, color: '#e11d48', life: 0.42, maxLife: 0.42 });
        }
        if (rank >= 5) {
          const oldIdx = this.summons.findIndex((s) => s.kind === 'bone_golem');
          if (oldIdx >= 0) this.summons.splice(oldIdx, 1);
          const gx = Math.max(46, Math.min(WORLD_WIDTH - 46, hx + f * 62));
          this.summons.push({
            id: nextUid('sum'), kind: 'bone_golem', x: gx, y: GROUND_Y, vx: 0, vy: -185,
            w: 50, h: 60, facing: f, atk: Math.round(this.stats.atk * 2.55 * rMult),
            speed: 145, attackRange: 80, ranged: false, attackCd: 0.2, attackAnim: 0,
            life: 28, maxLife: 28, runCycle: 0, color: '#581c87', glow: '#fde047', explosive: true,
          });
        }
        this.spawnText(hx, hy - 46, rank >= 5 ? 'ETERNAL LEGION!' : 'ABYSSAL RISE!', '#fde047', 13, true);
        break;
      }
      case 'void_step': {
        sfx.playSlash();
        const targets = [...this.enemies].sort((a, b) => Math.abs(a.x - hx) - Math.abs(b.x - hx)).slice(0, 8);
        let prevX = hx;
        let prevY = hy;
        if (targets.length === 0) {
          this.hero.dashTimer = 0.22;
          this.hero.dashVx = f * 520;
          this.slashes.push({ x: hx + f * 36, y: hy, facing: f, radius: 72, color: '#e11d48', glow: '#fde047', life: 0.24, maxLife: 0.24, spin: true });
        } else {
          for (const en of targets) {
            this.hero.afterimages.push({ x: prevX, y: GROUND_Y, facing: f, life: 0.42 });
            this.beams.push({ x1: prevX, y1: prevY, x2: en.x, y2: en.y - en.h * 0.5, color: '#e11d48', glow: '#fde047', width: 6, life: 0.28, maxLife: 0.28 });
            const { dmg, isCrit } = this.rollHeroDamage(2.7 * rMult, 24);
            this.damageEnemy(en, dmg, isCrit, f * 90, -90, '#fde047');
            en.poisonTimer = Math.max(en.poisonTimer, 4.5);
            en.poisonDmg = Math.max(en.poisonDmg, Math.round(this.stats.atk * 0.5 * rMult));
            prevX = en.x;
            prevY = en.y - en.h * 0.5;
          }
        }
        this.hero.invulnTimer = Math.max(this.hero.invulnTimer, 0.45);
        break;
      }
      case 'throne_domain': {
        const heal = Math.round(this.stats.maxHp * 0.36);
        const mpGain = Math.round(this.stats.maxMp * 0.42);
        this.hero.hp = Math.min(this.stats.maxHp, this.hero.hp + heal);
        this.hero.mp = Math.min(this.stats.maxMp, this.hero.mp + mpGain);
        this.hero.shield = Math.round(this.stats.maxHp * Math.min(0.95, 0.52 * rMult));
        this.hero.shieldTimer = 9.5;
        this.hero.powerBuffTimer = 9.5;
        this.hero.armorBuffTimer = 9.5;
        this.hero.smokeTimer = 3.5;
        this.rings.push({ x: hx, y: hy, r: 10, maxR: 155, color: '#e11d48', life: 0.48, maxLife: 0.48 });
        this.rings.push({ x: hx, y: hy, r: 18, maxR: 195, color: '#fde047', life: 0.58, maxLife: 0.58 });
        for (const en of this.enemies) {
          if (Math.hypot(en.x - hx, en.y - this.hero.y) <= 185) {
            const { dmg, isCrit } = this.rollHeroDamage(2.2 * rMult, 16);
            this.damageEnemy(en, dmg, isCrit, (en.x >= hx ? 1 : -1) * 140, -100, '#fde047');
          }
        }
        this.spawnText(hx, hy - 48, 'THRONE DOMAIN!', '#fde047', 12, true);
        sfx.playLevelUp();
        break;
      }
      case 'abyss_cataclysm': {
        sfx.playExplosion();
        this.shakeMag = Math.max(this.shakeMag, 14);
        while (this.summons.filter((s) => s.kind === 'bone_golem').length > 0) {
          const oldIdx = this.summons.findIndex((s) => s.kind === 'bone_golem');
          if (oldIdx >= 0) this.summons.splice(oldIdx, 1);
          else break;
        }
        const knightCount = rank >= 4 ? 2 : 1;
        for (let k = 0; k < knightCount; k++) {
          const gx = Math.max(46, Math.min(WORLD_WIDTH - 46, hx + f * (52 + k * 56)));
          this.summons.push({
            id: nextUid('sum'), kind: 'bone_golem', x: gx, y: GROUND_Y, vx: 0, vy: -190,
            w: 48, h: 58, facing: f, atk: Math.round(this.stats.atk * 2.8 * rMult),
            speed: 145, attackRange: 80, ranged: false, attackCd: 0.2, attackAnim: 0,
            life: 28 + rank * 3, maxLife: 28 + rank * 3, runCycle: 0, color: '#581c87', glow: '#fde047', explosive: true,
          });
          this.rings.push({ x: gx, y: GROUND_Y - 14, r: 10, maxR: 135, color: '#e11d48', life: 0.56, maxLife: 0.56 });
        }
        const dkCount = rank >= 5 ? 2 : rank >= 3 ? 1 : 0;
        for (let d = 0; d < dkCount; d++) {
          const dkX = Math.max(46, Math.min(WORLD_WIDTH - 46, hx - f * (28 + d * 34)));
          this.summons.push({
            id: nextUid('sum'), kind: 'death_knight', x: dkX, y: GROUND_Y, vx: f * 40, vy: -165,
            w: 34, h: 42, facing: f, atk: Math.round(this.stats.atk * 1.9 * rMult),
            speed: 195, attackRange: 68, ranged: false, attackCd: 0.2, attackAnim: 0,
            life: 26 + rank * 2, maxLife: 26 + rank * 2, runCycle: d * 1.1, color: '#9f1239', glow: '#fde047',
          });
        }
        if (rank === 3) {
          for (let m = 0; m < 2; m++) {
            const mx = Math.max(36, Math.min(WORLD_WIDTH - 36, hx - f * (62 + m * 24)));
            this.summons.push({
              id: nextUid('sum'), kind: 'skeleton_mage', x: mx, y: GROUND_Y, vx: f * 30, vy: -140,
              w: 22, h: 30, facing: f, atk: Math.round(this.stats.atk * 1.3 * rMult),
              speed: 150, attackRange: 290, ranged: true, attackCd: 0.2, attackAnim: 0,
              life: 24, maxLife: 24, runCycle: m * 1.5, color: '#be123c', glow: '#fde047',
            });
          }
        }
        const skullCount = rank >= 5 ? 24 : rank >= 3 ? 18 : rank >= 2 ? 14 : 12;
        for (let i = 0; i < skullCount; i++) {
          const ang = -Math.PI * 0.08 - (Math.PI * 0.84 * i) / (skullCount - 1);
          const { dmg, isCrit } = this.rollHeroDamage(2.15 * rMult, 20);
          this.projectiles.push({
            id: nextUid('p'), owner: 'hero', x: hx, y: hy - 16, vx: Math.cos(ang) * 310 * f, vy: Math.sin(ang) * 195,
            radius: 11, damage: dmg, color: '#9f1239', glow: '#fde047', shape: 'shadow_skull',
            pierce: 4, hitIds: new Set(), life: 1.7, gravity: 0, isCrit, homing: true, trailColor: '#fda4af',
          });
        }
        this.spawnText(hx + f * 50, GROUND_Y - 68, 'ABYSSAL CATACLYSM!', '#fde047', 13, true);
        break;
      }

      // ===== ADVANCED: DRAGON KNIGHT (WARRIOR) =====
      case 'drake_cleave': {
        this.slashes.push({ x: hx + f * 26, y: hy, facing: f, radius: 56, color: '#ef4444', glow: '#fde047', life: 0.16, maxLife: 0.16 });
        const { dmg, isCrit } = this.rollHeroDamage(1.42 * rMult, 10);
        this.projectiles.push({
          id: nextUid('p'), owner: 'hero', x: hx + f * 16, y: hy, vx: f * 490, vy: 0,
          radius: 12, damage: dmg, color: '#dc2626', glow: '#fde047', shape: 'dragon_fang',
          pierce: 6, hitIds: new Set(), life: 0.9, gravity: 0, isCrit, trailColor: '#f97316',
        });
        sfx.playSlash();
        break;
      }
      case 'inferno_bash': {
        this.hero.dashTimer = 0.24;
        this.hero.dashVx = f * 520;
        this.hero.invulnTimer = 0.3;
        sfx.playExplosion();
        this.shakeMag = Math.max(this.shakeMag, 8);
        this.rings.push({ x: hx + f * 46, y: hy, r: 8, maxR: 135, color: '#ef4444', life: 0.42, maxLife: 0.42 });
        for (const en of this.enemies) {
          if (Math.hypot(en.x - (hx + f * 46), en.y - this.hero.y) < 138) {
            const { dmg, isCrit } = this.rollHeroDamage(2.25 * rMult, 14);
            this.damageEnemy(en, dmg, isCrit, f * 165, -120, '#fde047');
            en.stunTimer = Math.max(en.stunTimer, 1.8);
          }
        }
        break;
      }
      case 'wyrm_spiral': {
        sfx.playExplosion();
        const cx = nearest ? nearest.x : hx + f * 90;
        this.zones.push({
          id: nextUid('z'), kind: 'vortex', x: cx, radius: 155, life: 4.2, maxLife: 4.2,
          tickTimer: 0.08, dmg: Math.round(this.stats.atk * 1.1 * rMult), color: '#ef4444', glow: '#fde047',
        });
        for (const dir of [-1, 1] as const) {
          const { dmg, isCrit } = this.rollHeroDamage(1.85 * rMult, 14);
          this.projectiles.push({
            id: nextUid('p'), owner: 'hero', x: cx, y: GROUND_Y - 22, vx: dir * 340, vy: -85,
            radius: 11, damage: dmg, color: '#ef4444', glow: '#fde047', shape: 'wyrm_axe',
            pierce: 8, hitIds: new Set(), life: 1.15, gravity: 220, isCrit, trailColor: '#f97316',
          });
        }
        break;
      }
      case 'dragon_scales': {
        const heal = Math.round(this.stats.maxHp * 0.34);
        this.hero.hp = Math.min(this.stats.maxHp, this.hero.hp + heal);
        this.hero.shield = Math.round(this.stats.maxHp * Math.min(0.75, 0.44 * rMult));
        this.hero.shieldTimer = 8.0;
        this.hero.armorBuffTimer = 8.5;
        this.hero.powerBuffTimer = 8.0;
        this.rings.push({ x: hx, y: hy, r: 8, maxR: 115, color: '#f59e0b', life: 0.45, maxLife: 0.45 });
        this.spawnText(hx, hy - 40, `SCALES +${heal}`, '#fde047', 11, true);
        sfx.playLevelUp();
        break;
      }
      case 'cataclysm_dive': {
        sfx.playExplosion();
        this.shakeMag = Math.max(this.shakeMag, 12);
        const cx = nearest ? nearest.x : hx + f * 120;
        this.zones.push({
          id: nextUid('z'), kind: 'napalm', x: cx, radius: 165, life: 4.5, maxLife: 4.5,
          tickTimer: 0.1, dmg: Math.round(this.stats.atk * 1.1 * rMult), color: '#dc2626', glow: '#fde047',
        });
        for (let i = 0; i < 8; i++) {
          const tx = cx + (i - 3.5) * 44;
          const { dmg, isCrit } = this.rollHeroDamage(2.1 * rMult, 16);
          this.projectiles.push({
            id: nextUid('p'), owner: 'hero', x: tx - f * 25, y: GROUND_Y - 255 - i * 24,
            vx: f * 52, vy: 465, radius: 13, damage: dmg, color: '#dc2626', glow: '#fde047',
            shape: 'drake_meteor', pierce: 1, hitIds: new Set(), life: 1.6, gravity: 180, explodeRadius: 80, isCrit, trailColor: '#f97316',
          });
        }
        break;
      }

      // ===== ADVANCED: ARCHMAGE (MAGE) =====
      case 'astral_orb': {
        for (let i = 0; i < 2; i++) {
          const { dmg, isCrit } = this.rollHeroDamage(1.05 * rMult, 12);
          this.projectiles.push({
            id: nextUid('p'), owner: 'hero', x: hx + f * 14, y: hy - 6 + i * 12,
            vx: f * 440, vy: (i === 0 ? -40 : 40), radius: 7, damage: dmg,
            color: i === 0 ? '#38bdf8' : '#fde047', glow: '#ffffff', shape: 'astral_star',
            pierce: 4, hitIds: new Set(), life: 1.35, gravity: 0, isCrit, homing: true, trailColor: '#7dd3fc',
          });
        }
        sfx.playSpell();
        break;
      }
      case 'time_freeze': {
        sfx.playExplosion();
        const rad = 225;
        this.rings.push({ x: hx, y: hy, r: 10, maxR: rad, color: '#60a5fa', life: 0.5, maxLife: 0.5 });
        this.rings.push({ x: hx, y: hy, r: 22, maxR: rad - 30, color: '#fde047', life: 0.42, maxLife: 0.42 });
        for (const en of this.enemies) {
          if (Math.hypot(en.x - hx, en.y - this.hero.y) < rad) {
            const { dmg, isCrit } = this.rollHeroDamage(2.15 * rMult, 16);
            this.damageEnemy(en, dmg, isCrit, 0, -60, '#e0f2fe');
            en.slowTimer = Math.max(en.slowTimer, 4.5);
            en.stunTimer = Math.max(en.stunTimer, 1.9);
          }
        }
        this.spawnText(hx, hy - 42, 'CHRONO FREEZE', '#bae6fd', 11, true);
        break;
      }
      case 'star_beam': {
        sfx.playExplosion();
        this.shakeMag = Math.max(this.shakeMag, 9);
        const endX = Math.max(0, Math.min(WORLD_WIDTH, hx + f * 430));
        this.beams.push({ x1: hx + f * 14, y1: hy, x2: endX, y2: hy, color: '#818cf8', glow: '#fde047', width: 18, life: 0.44, maxLife: 0.44 });
        for (const en of this.enemies) {
          if (Math.sign(en.x - hx || f) === f && Math.abs(en.x - hx) < 435 && Math.abs(en.y - this.hero.y) < 76) {
            const { dmg, isCrit } = this.rollHeroDamage(2.85 * rMult, 18);
            this.damageEnemy(en, dmg, isCrit, f * 110, -80, '#fde047');
            this.addLightning(hx, hy - 14, en.x, en.y - en.h * 0.5, '#fde047');
          }
        }
        break;
      }
      case 'celestial_ward': {
        const heal = Math.round(this.stats.maxHp * 0.24);
        const mpGain = Math.round(this.stats.maxMp * 0.45);
        this.hero.hp = Math.min(this.stats.maxHp, this.hero.hp + heal);
        this.hero.mp = Math.min(this.stats.maxMp, this.hero.mp + mpGain);
        this.hero.shield = Math.round(this.stats.maxHp * Math.min(0.75, 0.42 * rMult));
        this.hero.shieldTimer = 8.0;
        this.hero.powerBuffTimer = 8.0;
        for (let i = 0; i < 4; i++) {
          const { dmg, isCrit } = this.rollHeroDamage(1.35 * rMult, 14);
          this.orbitHammers.push({ angle: (Math.PI * 2 * i) / 4, dist: 56, life: 6.5, maxLife: 6.5, dmg, isCrit, hitTimers: new Map() });
        }
        this.rings.push({ x: hx, y: hy, r: 8, maxR: 118, color: '#c084fc', life: 0.45, maxLife: 0.45 });
        this.spawnText(hx, hy - 40, `ASTRAL +${mpGain}MP`, '#fef9c3', 11, true);
        sfx.playLevelUp();
        break;
      }
      case 'supernova_rain': {
        sfx.playExplosion();
        this.shakeMag = Math.max(this.shakeMag, 12);
        const cx = nearest ? nearest.x : hx + f * 130;
        this.zones.push({
          id: nextUid('z'), kind: 'blizzard', x: cx, radius: 170, life: 4.5, maxLife: 4.5,
          tickTimer: 0.1, dmg: Math.round(this.stats.atk * 1.1 * rMult), color: '#38bdf8', glow: '#fde047',
        });
        for (let i = 0; i < 10; i++) {
          const tx = cx + (i - 4.5) * 40;
          const { dmg, isCrit } = this.rollHeroDamage(1.85 * rMult, 18);
          this.projectiles.push({
            id: nextUid('p'), owner: 'hero', x: tx - f * 25, y: GROUND_Y - 255 - (i % 4) * 26,
            vx: f * 48, vy: 455, radius: 12, damage: dmg, color: i % 2 === 0 ? '#0ea5e9' : '#c084fc',
            glow: '#fde047', shape: 'astral_meteor', pierce: 1, hitIds: new Set(), life: 1.6, gravity: 170,
            explodeRadius: 76, isCrit, trailColor: '#fde047',
          });
        }
        break;
      }

      // ===== ADVANCED: WINDSTRIDER (ARCHER) =====
      case 'gale_arrow': {
        for (const dy of [-10, 0, 10]) {
          const { dmg, isCrit } = this.rollHeroDamage(0.92 * rMult, 14);
          this.projectiles.push({
            id: nextUid('p'), owner: 'hero', x: hx + f * 14, y: hy + dy * 0.4,
            vx: f * 580, vy: dy * 6, radius: 7, damage: dmg, color: '#10b981', glow: '#a7f3d0',
            shape: 'arrow', pierce: 3, hitIds: new Set(), life: 1.0, gravity: 0, isCrit, trailColor: '#6ee7b7',
          });
        }
        sfx.playArrow();
        break;
      }
      case 'tempest_rain': {
        sfx.playArrow();
        const cx = nearest ? nearest.x : hx + f * 130;
        for (let i = 0; i < 10; i++) {
          const tx = cx + (i - 4.5) * 32;
          const { dmg, isCrit } = this.rollHeroDamage(1.45 * rMult, 18);
          this.projectiles.push({
            id: nextUid('p'), owner: 'hero', x: tx - f * 30, y: GROUND_Y - 255 - (i % 3) * 28,
            vx: f * 65, vy: 520, radius: 8, damage: dmg, color: '#059669', glow: '#a7f3d0',
            shape: 'arrow', pierce: 3, hitIds: new Set(), life: 1.4, gravity: 180, isCrit, trailColor: '#34d399',
          });
        }
        break;
      }
      case 'sky_pierce': {
        sfx.playExplosion();
        const endX = Math.max(0, Math.min(WORLD_WIDTH, hx + f * 440));
        this.beams.push({ x1: hx + f * 12, y1: hy, x2: endX, y2: hy, color: '#06b6d4', glow: '#cffafe', width: 16, life: 0.36, maxLife: 0.36 });
        for (const en of this.enemies) {
          if (Math.sign(en.x - hx || f) === f && Math.abs(en.x - hx) < 445 && Math.abs(en.y - this.hero.y) < 68) {
            const { dmg, isCrit } = this.rollHeroDamage(2.55 * rMult, 20);
            this.damageEnemy(en, dmg, isCrit, f * 130, -60, '#a7f3d0');
            en.slowTimer = Math.max(en.slowTimer, 3.0);
          }
        }
        break;
      }
      case 'zephyr_cloak': {
        const heal = Math.round(this.stats.maxHp * 0.24);
        this.hero.hp = Math.min(this.stats.maxHp, this.hero.hp + heal);
        this.hero.shield = Math.round(this.stats.maxHp * Math.min(0.75, 0.38 * rMult));
        this.hero.shieldTimer = 8.0;
        this.hero.powerBuffTimer = 8.0;
        this.hero.smokeTimer = 3.0;
        this.rings.push({ x: hx, y: hy, r: 8, maxR: 112, color: '#34d399', life: 0.42, maxLife: 0.42 });
        this.spawnText(hx, hy - 40, 'ZEPHYR CLOAK', '#a7f3d0', 11, true);
        sfx.playLevelUp();
        break;
      }
      case 'storm_falcon': {
        sfx.playExplosion();
        const cx = nearest ? nearest.x : hx + f * 125;
        this.zones.push({
          id: nextUid('z'), kind: 'vortex', x: cx, radius: 165, life: 4.5, maxLife: 4.5,
          tickTimer: 0.08, dmg: Math.round(this.stats.atk * 1.1 * rMult), color: '#10b981', glow: '#a7f3d0',
        });
        for (let i = 0; i < 8; i++) {
          const ang = -Math.PI * 0.1 - (Math.PI * 0.8 * i) / 7;
          const { dmg, isCrit } = this.rollHeroDamage(1.6 * rMult, 20);
          this.projectiles.push({
            id: nextUid('p'), owner: 'hero', x: hx, y: hy - 14, vx: Math.cos(ang) * 320 * f, vy: Math.sin(ang) * 190,
            radius: 8, damage: dmg, color: '#10b981', glow: '#d1fae5', shape: 'feather',
            pierce: 3, hitIds: new Set(), life: 1.5, gravity: 0, isCrit, homing: true, trailColor: '#6ee7b7',
          });
        }
        break;
      }

      // ===== ADVANCED: PHANTOM BLADE (ROGUE) =====
      case 'void_cut': {
        this.slashes.push({ x: hx + f * 24, y: hy, facing: f, radius: 50, color: '#f43f5e', glow: '#fda4af', life: 0.14, maxLife: 0.14 });
        for (const dy of [-5, 5]) {
          const { dmg, isCrit } = this.rollHeroDamage(1.05 * rMult, 22);
          this.projectiles.push({
            id: nextUid('p'), owner: 'hero', x: hx + f * 16, y: hy + dy, vx: f * 520, vy: 0,
            radius: 8, damage: dmg, color: '#be123c', glow: '#fda4af', shape: 'knife',
            pierce: 4, hitIds: new Set(), life: 0.72, gravity: 0, isCrit, trailColor: '#f43f5e',
          });
        }
        sfx.playSlash();
        break;
      }
      case 'phantom_flurry': {
        sfx.playSlash();
        for (let i = 0; i < 7; i++) {
          const { dmg, isCrit } = this.rollHeroDamage(1.25 * rMult, 24);
          this.projectiles.push({
            id: nextUid('p'), owner: 'hero', x: hx + f * 14, y: hy + (i - 3) * 7,
            vx: f * 540, vy: (i - 3) * 42, radius: 8, damage: dmg, color: '#e11d48', glow: '#fecdd3',
            shape: 'knife', pierce: 3, hitIds: new Set(), life: 0.85, gravity: 0, isCrit,
            poisonDmg: Math.round(this.stats.atk * 0.45 * rMult), trailColor: '#f43f5e',
          });
        }
        break;
      }
      case 'night_blink': {
        sfx.playSlash();
        const targets = [...this.enemies].sort((a, b) => Math.abs(a.x - hx) - Math.abs(b.x - hx)).slice(0, 7);
        let prevX = hx;
        let prevY = hy;
        if (targets.length === 0) {
          this.hero.dashTimer = 0.2;
          this.hero.dashVx = f * 520;
          this.slashes.push({ x: hx + f * 28, y: hy, facing: f, radius: 60, color: '#f43f5e', glow: '#fda4af', life: 0.2, maxLife: 0.2, spin: true });
        } else {
          for (const en of targets) {
            this.hero.afterimages.push({ x: prevX, y: GROUND_Y, facing: f, life: 0.34 });
            this.beams.push({ x1: prevX, y1: prevY, x2: en.x, y2: en.y - en.h * 0.5, color: '#be123c', glow: '#fda4af', width: 5, life: 0.24, maxLife: 0.24 });
            const { dmg, isCrit } = this.rollHeroDamage(2.4 * rMult, 28);
            this.damageEnemy(en, dmg, isCrit, f * 70, -70, '#fda4af');
            prevX = en.x;
            prevY = en.y - en.h * 0.5;
          }
        }
        this.hero.invulnTimer = Math.max(this.hero.invulnTimer, 0.35);
        break;
      }
      case 'blood_shroud': {
        const heal = Math.round(this.stats.maxHp * 0.28);
        this.hero.hp = Math.min(this.stats.maxHp, this.hero.hp + heal);
        this.hero.shield = Math.round(this.stats.maxHp * Math.min(0.75, 0.38 * rMult));
        this.hero.shieldTimer = 7.5;
        this.hero.powerBuffTimer = 8.0;
        this.hero.smokeTimer = 3.8;
        this.rings.push({ x: hx, y: hy, r: 8, maxR: 112, color: '#f43f5e', life: 0.44, maxLife: 0.44 });
        this.spawnText(hx, hy - 40, 'BLOOD SHROUD', '#fda4af', 11, true);
        sfx.playLevelUp();
        break;
      }
      case 'death_mark': {
        sfx.playExplosion();
        this.shakeMag = Math.max(this.shakeMag, 10);
        const rad = 240;
        this.rings.push({ x: hx, y: hy, r: 10, maxR: rad, color: '#be123c', life: 0.46, maxLife: 0.46 });
        for (const en of this.enemies) {
          if (Math.hypot(en.x - hx, en.y - this.hero.y) < rad) {
            const { dmg, isCrit } = this.rollHeroDamage(3.4 * rMult, 30);
            this.damageEnemy(en, dmg, isCrit, Math.sign(en.x - hx || f) * 140, -110, '#fda4af');
            this.slashes.push({ x: en.x, y: en.y - en.h * 0.5, facing: f, radius: 38, color: '#f43f5e', glow: '#fecdd3', life: 0.2, maxLife: 0.2, spin: true });
          }
        }
        break;
      }

      // ===== ADVANCED: SERAPHIM (PALADIN) =====
      case 'dawn_smite': {
        this.slashes.push({ x: hx + f * 26, y: hy, facing: f, radius: 54, color: '#eab308', glow: '#fef9c3', life: 0.16, maxLife: 0.16 });
        const { dmg, isCrit } = this.rollHeroDamage(1.36 * rMult, 12);
        this.projectiles.push({
          id: nextUid('p'), owner: 'hero', x: hx + f * 16, y: hy, vx: f * 480, vy: 0,
          radius: 11, damage: dmg, color: '#facc15', glow: '#fef9c3', shape: 'holy_wave',
          pierce: 6, hitIds: new Set(), life: 0.92, gravity: 0, isCrit, trailColor: '#fef08a',
        });
        sfx.playSlash();
        break;
      }
      case 'angelic_hammers': {
        sfx.playSpell();
        for (let i = 0; i < 5; i++) {
          const { dmg, isCrit } = this.rollHeroDamage(1.65 * rMult, 14);
          this.orbitHammers.push({ angle: (Math.PI * 2 * i) / 5, dist: 62, life: 7.5, maxLife: 7.5, dmg, isCrit, hitTimers: new Map() });
        }
        this.rings.push({ x: hx, y: hy, r: 10, maxR: 100, color: '#facc15', life: 0.36, maxLife: 0.36 });
        break;
      }
      case 'sanctuary_nova': {
        sfx.playExplosion();
        const cx = nearest ? nearest.x : hx + f * 80;
        this.zones.push({
          id: nextUid('z'), kind: 'consecrate', x: cx, radius: 155, life: 5.0, maxLife: 5.0,
          tickTimer: 0.1, dmg: Math.round(this.stats.atk * 1.05 * rMult), color: '#eab308', glow: '#fef9c3',
        });
        this.hero.hp = Math.min(this.stats.maxHp, this.hero.hp + Math.round(this.stats.maxHp * 0.16));
        break;
      }
      case 'halo_aegis': {
        const heal = Math.round(this.stats.maxHp * 0.38);
        const mpGain = Math.round(this.stats.maxMp * 0.3);
        this.hero.hp = Math.min(this.stats.maxHp, this.hero.hp + heal);
        this.hero.mp = Math.min(this.stats.maxMp, this.hero.mp + mpGain);
        this.hero.shield = Math.round(this.stats.maxHp * Math.min(0.85, 0.52 * rMult));
        this.hero.shieldTimer = 8.5;
        this.hero.armorBuffTimer = 9.0;
        this.hero.powerBuffTimer = 8.0;
        this.rings.push({ x: hx, y: hy, r: 10, maxR: 125, color: '#facc15', life: 0.48, maxLife: 0.48 });
        this.spawnText(hx, hy - 42, 'HALO AEGIS', '#fef9c3', 11, true);
        sfx.playLevelUp();
        break;
      }
      case 'heaven_decree': {
        sfx.playExplosion();
        this.shakeMag = Math.max(this.shakeMag, 11);
        const cx = nearest ? nearest.x : hx + f * 120;
        for (let i = 0; i < 7; i++) {
          const tx = cx + (i - 3) * 52;
          this.beams.push({ x1: tx, y1: GROUND_Y - 260, x2: tx, y2: GROUND_Y, color: '#facc15', glow: '#ffffff', width: 20, life: 0.52, maxLife: 0.52 });
          this.rings.push({ x: tx, y: GROUND_Y - 6, r: 8, maxR: 62, color: '#fef08a', life: 0.4, maxLife: 0.4 });
          for (const en of this.enemies) {
            if (Math.abs(en.x - tx) < 48) {
              const { dmg, isCrit } = this.rollHeroDamage(2.35 * rMult, 16);
              this.damageEnemy(en, dmg, isCrit, 0, -100, '#fef9c3');
              en.stunTimer = Math.max(en.stunTimer, 1.3);
            }
          }
        }
        break;
      }

      // ===== ADVANCED: BLOODLORD (BERSERKER) =====
      case 'reaver_rend': {
        this.slashes.push({ x: hx + f * 26, y: hy, facing: f, radius: 56, color: '#dc2626', glow: '#fca5a5', life: 0.16, maxLife: 0.16 });
        const { dmg, isCrit } = this.rollHeroDamage(1.48 * rMult, 14);
        this.projectiles.push({
          id: nextUid('p'), owner: 'hero', x: hx + f * 16, y: hy, vx: f * 470, vy: 0,
          radius: 12, damage: dmg, color: '#991b1b', glow: '#fca5a5', shape: 'blood_wave',
          pierce: 7, hitIds: new Set(), life: 0.88, gravity: 0, isCrit, trailColor: '#ef4444',
        });
        this.hero.hp = Math.min(this.stats.maxHp, this.hero.hp + Math.round(this.stats.maxHp * 0.025));
        sfx.playSlash();
        break;
      }
      case 'crimson_spin': {
        sfx.playSlash();
        this.shakeMag = Math.max(this.shakeMag, 8);
        this.slashes.push({ x: hx, y: hy, facing: f, radius: 95, color: '#dc2626', glow: '#fca5a5', life: 0.3, maxLife: 0.3, spin: true });
        for (const en of this.enemies) {
          if (Math.hypot(en.x - hx, en.y - this.hero.y) < 120) {
            const { dmg, isCrit } = this.rollHeroDamage(2.45 * rMult, 18);
            this.damageEnemy(en, dmg, isCrit, Math.sign(en.x - hx || f) * 150, -90, '#fca5a5');
            this.hero.hp = Math.min(this.stats.maxHp, this.hero.hp + Math.round(this.stats.maxHp * 0.02));
          }
        }
        break;
      }
      case 'artery_pull': {
        sfx.playExplosion();
        const cx = nearest ? nearest.x : hx + f * 110;
        this.zones.push({
          id: nextUid('z'), kind: 'vortex', x: cx, radius: 170, life: 4.4, maxLife: 4.4,
          tickTimer: 0.08, dmg: Math.round(this.stats.atk * 1.15 * rMult), color: '#dc2626', glow: '#fecaca',
        });
        this.hero.hp = Math.min(this.stats.maxHp, this.hero.hp + Math.round(this.stats.maxHp * 0.14));
        break;
      }
      case 'undying_rage': {
        const heal = Math.round(this.stats.maxHp * 0.38);
        this.hero.hp = Math.min(this.stats.maxHp, this.hero.hp + heal);
        this.hero.shield = Math.round(this.stats.maxHp * Math.min(0.75, 0.4 * rMult));
        this.hero.shieldTimer = 8.0;
        this.hero.powerBuffTimer = 9.0;
        this.rings.push({ x: hx, y: hy, r: 8, maxR: 120, color: '#ef4444', life: 0.46, maxLife: 0.46 });
        this.spawnText(hx, hy - 42, 'UNDYING RAGE', '#fca5a5', 11, true);
        sfx.playLevelUp();
        break;
      }
      case 'scarlet_apocalypse': {
        sfx.playExplosion();
        this.shakeMag = Math.max(this.shakeMag, 12);
        for (const dir of [-1, 1] as const) {
          const { dmg, isCrit } = this.rollHeroDamage(2.4 * rMult, 18);
          this.projectiles.push({
            id: nextUid('p'), owner: 'hero', x: hx + dir * 16, y: hy, vx: dir * 480, vy: 0,
            radius: 15, damage: dmg, color: '#991b1b', glow: '#fca5a5', shape: 'blood_wave',
            pierce: 12, hitIds: new Set(), life: 1.1, gravity: 0, isCrit, trailColor: '#dc2626',
          });
        }
        for (let i = 0; i < 7; i++) {
          const { dmg, isCrit } = this.rollHeroDamage(2.0 * rMult, 16);
          this.projectiles.push({
            id: nextUid('p'), owner: 'hero', x: hx, y: hy - 14, vx: (i - 3) * 110, vy: -220 - (i % 2) * 50,
            radius: 10, damage: dmg, color: '#dc2626', glow: '#fde047', shape: 'wyrm_axe',
            pierce: 6, hitIds: new Set(), life: 1.5, gravity: 320, isCrit, trailColor: '#ef4444',
          });
        }
        break;
      }

      // ===== ADVANCED: CYBER MECH (GUNNER) =====
      case 'rail_burst': {
        for (let i = 0; i < 4; i++) {
          const { dmg, isCrit } = this.rollHeroDamage(0.8 * rMult, 12);
          this.projectiles.push({
            id: nextUid('p'), owner: 'hero', x: hx + f * (14 + i * 7), y: hy + ((i % 2) * 6 - 3),
            vx: f * 640, vy: 0, radius: 6, damage: dmg, color: '#06b6d4', glow: '#e0f2fe',
            shape: 'bullet', pierce: 4, hitIds: new Set(), life: 0.9, gravity: 0, isCrit, trailColor: '#67e8f9',
          });
        }
        sfx.playHit(true);
        break;
      }
      case 'plasma_salvo': {
        sfx.playExplosion();
        for (let i = 0; i < 5; i++) {
          const { dmg, isCrit } = this.rollHeroDamage(1.85 * rMult, 14);
          this.projectiles.push({
            id: nextUid('p'), owner: 'hero', x: hx + f * 14, y: hy - 8,
            vx: f * (210 + i * 65), vy: -190 - i * 18, radius: 9, damage: dmg,
            color: '#0891b2', glow: '#67e8f9', shape: 'grenade', pierce: 1, hitIds: new Set(),
            life: 1.4, gravity: 430, explodeRadius: 72, isCrit, trailColor: '#22d3ee',
          });
        }
        break;
      }
      case 'ion_laser': {
        sfx.playExplosion();
        this.shakeMag = Math.max(this.shakeMag, 9);
        const endX = Math.max(0, Math.min(WORLD_WIDTH, hx + f * 440));
        this.beams.push({ x1: hx + f * 14, y1: hy, x2: endX, y2: hy, color: '#06b6d4', glow: '#e0f2fe', width: 20, life: 0.42, maxLife: 0.42 });
        for (const en of this.enemies) {
          if (Math.sign(en.x - hx || f) === f && Math.abs(en.x - hx) < 445 && Math.abs(en.y - this.hero.y) < 76) {
            const { dmg, isCrit } = this.rollHeroDamage(2.75 * rMult, 18);
            this.damageEnemy(en, dmg, isCrit, f * 130, -80, '#a5f3fc');
            en.stunTimer = Math.max(en.stunTimer, 1.4);
          }
        }
        break;
      }
      case 'nano_barrier': {
        const heal = Math.round(this.stats.maxHp * 0.28);
        const mpGain = Math.round(this.stats.maxMp * 0.35);
        this.hero.hp = Math.min(this.stats.maxHp, this.hero.hp + heal);
        this.hero.mp = Math.min(this.stats.maxMp, this.hero.mp + mpGain);
        this.hero.shield = Math.round(this.stats.maxHp * Math.min(0.8, 0.46 * rMult));
        this.hero.shieldTimer = 8.5;
        this.hero.powerBuffTimer = 8.5;
        this.rings.push({ x: hx, y: hy, r: 8, maxR: 118, color: '#22d3ee', life: 0.44, maxLife: 0.44 });
        this.spawnText(hx, hy - 40, 'NANO BARRIER', '#a5f3fc', 11, true);
        sfx.playLevelUp();
        break;
      }
      case 'orbital_nuke': {
        sfx.playExplosion();
        this.shakeMag = Math.max(this.shakeMag, 12);
        const cx = nearest ? nearest.x : hx + f * 130;
        this.zones.push({
          id: nextUid('z'), kind: 'napalm', x: cx, radius: 175, life: 4.6, maxLife: 4.6,
          tickTimer: 0.1, dmg: Math.round(this.stats.atk * 1.15 * rMult), color: '#06b6d4', glow: '#fef08a',
        });
        for (let i = 0; i < 7; i++) {
          const tx = cx + (i - 3) * 48;
          const { dmg, isCrit } = this.rollHeroDamage(2.25 * rMult, 16);
          this.projectiles.push({
            id: nextUid('p'), owner: 'hero', x: tx, y: GROUND_Y - 260 - i * 24,
            vx: 0, vy: 500, radius: 12, damage: dmg, color: '#0284c7', glow: '#fef08a',
            shape: 'shell', pierce: 1, hitIds: new Set(), life: 1.5, gravity: 180, explodeRadius: 82, isCrit, trailColor: '#67e8f9',
          });
        }
        break;
      }

      // ===== ADVANCED: ARCHDRUID (DRUID) =====
      case 'gaia_thorn': {
        for (const dy of [-8, 0, 8]) {
          const { dmg, isCrit } = this.rollHeroDamage(0.95 * rMult, 12);
          this.projectiles.push({
            id: nextUid('p'), owner: 'hero', x: hx + f * 14, y: hy + dy * 0.5,
            vx: f * 500, vy: dy * 4, radius: 7, damage: dmg, color: '#059669', glow: '#6ee7b7',
            shape: 'thorn', pierce: 4, hitIds: new Set(), life: 1.0, gravity: 0, isCrit,
            poisonDmg: Math.round(this.stats.atk * 0.35 * rMult), trailColor: '#34d399',
          });
        }
        sfx.playArrow();
        break;
      }
      case 'pack_alpha': {
        sfx.playExplosion();
        const spawnCount = rank >= 5 ? 6 : rank >= 4 ? 5 : rank >= 2 ? 4 : 3;
        const cap = rank >= 5 ? 12 : rank >= 4 ? 11 : rank >= 3 ? 9 : rank >= 2 ? 7 : 5;
        const alphaCount = rank >= 5 ? 3 : rank >= 3 ? 2 : rank >= 2 ? 1 : 0;
        const isWolf = (s: SummonEntity) => s.kind === 'spirit_wolf' || s.kind === 'alpha_wolf';
        for (let i = 0; i < spawnCount; i++) {
          while (this.summons.filter(isWolf).length >= cap) {
            const idx = this.summons.findIndex(isWolf);
            if (idx >= 0) this.summons.splice(idx, 1);
            else break;
          }
          const isAlpha = i < alphaCount;
          const sx = Math.max(36, Math.min(WORLD_WIDTH - 36, hx + f * (28 + i * 24)));
          this.summons.push({
            id: nextUid('sum'), kind: isAlpha ? 'alpha_wolf' : 'spirit_wolf', x: sx, y: GROUND_Y, vx: f * 90, vy: -150,
            w: isAlpha ? 36 : 28, h: isAlpha ? 26 : 20, facing: f,
            atk: Math.round(this.stats.atk * (isAlpha ? 1.65 : 1.35) * rMult * 0.85),
            speed: isAlpha ? 295 : 235, attackRange: isAlpha ? 56 : 44, ranged: false,
            attackCd: 0.16, attackAnim: 0, life: 22 + rank * 3, maxLife: 22 + rank * 3,
            runCycle: i * 1.3, color: isAlpha ? '#047857' : '#059669', glow: isAlpha ? '#fde047' : '#a7f3d0',
            hitCounter: 0,
          });
          this.rings.push({ x: sx, y: GROUND_Y - 10, r: 6, maxR: isAlpha ? 58 : 46, color: isAlpha ? '#fde047' : '#10b981', life: 0.4, maxLife: 0.4 });
        }
        if (rank >= 4) {
          this.hero.shield = Math.max(this.hero.shield, Math.round(this.stats.maxHp * 0.18));
          this.hero.shieldTimer = Math.max(this.hero.shieldTimer, 6.5);
        }
        if (rank >= 5) {
          for (const en of this.enemies) {
            if (Math.abs(en.x - hx) < 185) {
              const { dmg, isCrit } = this.rollHeroDamage(1.85 * rMult, 12);
              this.damageEnemy(en, dmg, isCrit, (en.x >= hx ? 1 : -1) * 110, -100, '#6ee7b7');
            }
          }
        }
        this.spawnText(hx, hy - 42, rank >= 5 ? 'DIRE ALPHA PACK!' : 'ALPHA PACK!', '#6ee7b7', 12, true);
        break;
      }
      case 'world_roots': {
        sfx.playSpell();
        const cx = nearest ? nearest.x : hx + f * 95;
        this.zones.push({
          id: nextUid('z'), kind: 'poison', x: cx, radius: 170, life: 5.2, maxLife: 5.2,
          tickTimer: 0.1, dmg: Math.round(this.stats.atk * 1.05 * rMult), color: '#15803d', glow: '#86efac',
        });
        this.zones.push({
          id: nextUid('z'), kind: 'consecrate', x: cx, radius: 145, life: 4.5, maxLife: 4.5,
          tickTimer: 0.25, dmg: Math.round(this.stats.atk * 0.7 * rMult), color: '#10b981', glow: '#6ee7b7',
        });
        break;
      }
      case 'verdant_bloom': {
        const heal = Math.round(this.stats.maxHp * 0.36);
        const mpGain = Math.round(this.stats.maxMp * 0.32);
        this.hero.hp = Math.min(this.stats.maxHp, this.hero.hp + heal);
        this.hero.mp = Math.min(this.stats.maxMp, this.hero.mp + mpGain);
        this.hero.shield = Math.round(this.stats.maxHp * Math.min(0.75, 0.44 * rMult));
        this.hero.shieldTimer = 8.5;
        this.hero.powerBuffTimer = 8.5;
        this.rings.push({ x: hx, y: hy, r: 8, maxR: 122, color: '#34d399', life: 0.46, maxLife: 0.46 });
        this.spawnText(hx, hy - 42, 'VERDANT BLOOM', '#a7f3d0', 11, true);
        sfx.playLevelUp();
        break;
      }
      case 'ancient_colossus': {
        sfx.playExplosion();
        this.shakeMag = Math.max(this.shakeMag, 12);
        while (this.summons.filter((s) => s.kind === 'bone_golem').length > 0) {
          const oldIdx = this.summons.findIndex((s) => s.kind === 'bone_golem');
          if (oldIdx >= 0) this.summons.splice(oldIdx, 1);
          else break;
        }
        const colossusCount = rank >= 4 ? 2 : 1;
        for (let c = 0; c < colossusCount; c++) {
          const gx = Math.max(46, Math.min(WORLD_WIDTH - 46, hx + f * (54 + c * 52)));
          this.summons.push({
            id: nextUid('sum'), kind: 'bone_golem', x: gx, y: GROUND_Y, vx: 0, vy: -180,
            w: 46, h: 56, facing: f, atk: Math.round(this.stats.atk * 2.25 * rMult),
            speed: 130, attackRange: 72, ranged: false, attackCd: 0.22, attackAnim: 0,
            life: 26 + rank * 3, maxLife: 26 + rank * 3, runCycle: 0, color: '#059669', glow: '#6ee7b7',
            explosive: true,
          });
        }
        if (rank >= 3) {
          for (let wi = 0; wi < 2; wi++) {
            const wx = Math.max(36, Math.min(WORLD_WIDTH - 36, hx - f * (28 + wi * 28)));
            this.summons.push({
              id: nextUid('sum'), kind: 'alpha_wolf', x: wx, y: GROUND_Y, vx: f * 85, vy: -145,
              w: 36, h: 26, facing: f, atk: Math.round(this.stats.atk * 1.45 * rMult),
              speed: 285, attackRange: 56, ranged: false, attackCd: 0.16, attackAnim: 0,
              life: 22, maxLife: 22, runCycle: wi * 1.3, color: '#047857', glow: '#fde047',
              hitCounter: 0,
            });
          }
        }
        if (rank >= 5) {
          const heal = Math.round(this.stats.maxHp * 0.25);
          this.hero.hp = Math.min(this.stats.maxHp, this.hero.hp + heal);
          this.spawnText(hx, hy - 50, `BLOSSOM +${heal}`, '#6ee7b7', 11, true);
        }
        const cx = nearest ? nearest.x : hx + f * 120;
        const boulderCount = rank >= 4 ? 12 : rank >= 2 ? 9 : 6;
        for (let i = 0; i < boulderCount; i++) {
          const tx = cx + (i - (boulderCount - 1) / 2) * 42;
          const { dmg, isCrit } = this.rollHeroDamage(2.0 * rMult, 14);
          this.projectiles.push({
            id: nextUid('p'), owner: 'hero', x: tx, y: GROUND_Y - 250 - (i % 6) * 24,
            vx: 0, vy: 430, radius: 13, damage: dmg, color: '#047857', glow: '#fde047',
            shape: 'boulder', pierce: 1, hitIds: new Set(), life: 1.6, gravity: 240, explodeRadius: 72, isCrit, trailColor: '#34d399',
          });
        }
        break;
      }

      // ===== ADVANCED: ASURA (MONK) =====
      case 'asura_fist': {
        this.slashes.push({ x: hx + f * 22, y: hy, facing: f, radius: 46, color: '#0891b2', glow: '#fde047', life: 0.14, maxLife: 0.14 });
        const { dmg, isCrit } = this.rollHeroDamage(1.36 * rMult, 16);
        this.projectiles.push({
          id: nextUid('p'), owner: 'hero', x: hx + f * 16, y: hy, vx: f * 520, vy: 0,
          radius: 10, damage: dmg, color: '#06b6d4', glow: '#fde047', shape: 'wave',
          pierce: 6, hitIds: new Set(), life: 0.78, gravity: 0, isCrit, trailColor: '#67e8f9',
        });
        sfx.playSlash();
        break;
      }
      case 'six_arm_flurry': {
        this.hero.dashTimer = 0.22;
        this.hero.dashVx = f * 520;
        this.hero.invulnTimer = 0.28;
        sfx.playSlash();
        this.slashes.push({ x: hx + f * 38, y: hy, facing: f, radius: 74, color: '#22d3ee', glow: '#fde047', life: 0.24, maxLife: 0.24, spin: true });
        for (const en of this.enemies) {
          if (Math.hypot(en.x - (hx + f * 48), en.y - this.hero.y) < 145) {
            const { dmg, isCrit } = this.rollHeroDamage(2.25 * rMult, 18);
            this.damageEnemy(en, dmg, isCrit, f * 150, -90, '#fde047');
          }
        }
        break;
      }
      case 'thunder_palm': {
        sfx.playExplosion();
        const targets = [...this.enemies].sort((a, b) => Math.abs(a.x - hx) - Math.abs(b.x - hx)).slice(0, 7);
        let prevX = hx;
        let prevY = hy;
        for (const en of targets) {
          this.addLightning(prevX, prevY, en.x, en.y - en.h * 0.5, '#fde047');
          const { dmg, isCrit } = this.rollHeroDamage(2.35 * rMult, 18);
          this.damageEnemy(en, dmg, isCrit, f * 90, -80, '#a5f3fc');
          en.stunTimer = Math.max(en.stunTimer, 1.2);
          prevX = en.x;
          prevY = en.y - en.h * 0.5;
        }
        break;
      }
      case 'nirvana_seal': {
        const heal = Math.round(this.stats.maxHp * 0.3);
        const mpGain = Math.round(this.stats.maxMp * 0.35);
        this.hero.hp = Math.min(this.stats.maxHp, this.hero.hp + heal);
        this.hero.mp = Math.min(this.stats.maxMp, this.hero.mp + mpGain);
        this.hero.shield = Math.round(this.stats.maxHp * Math.min(0.8, 0.44 * rMult));
        this.hero.shieldTimer = 8.5;
        this.hero.armorBuffTimer = 8.5;
        this.hero.powerBuffTimer = 8.5;
        this.rings.push({ x: hx, y: hy, r: 8, maxR: 120, color: '#22d3ee', life: 0.46, maxLife: 0.46 });
        this.spawnText(hx, hy - 42, 'NIRVANA SEAL', '#fef08a', 11, true);
        sfx.playLevelUp();
        break;
      }
      case 'lotus_cataclysm': {
        sfx.playExplosion();
        this.shakeMag = Math.max(this.shakeMag, 11);
        const cx = nearest ? nearest.x : hx + f * 120;
        this.zones.push({
          id: nextUid('z'), kind: 'vortex', x: cx, radius: 170, life: 4.5, maxLife: 4.5,
          tickTimer: 0.08, dmg: Math.round(this.stats.atk * 1.1 * rMult), color: '#06b6d4', glow: '#fde047',
        });
        for (const dir of [-1, 1] as const) {
          const endX = Math.max(0, Math.min(WORLD_WIDTH, hx + dir * 380));
          this.beams.push({ x1: hx, y1: hy, x2: endX, y2: hy, color: '#0891b2', glow: '#fde047', width: 18, life: 0.44, maxLife: 0.44 });
        }
        break;
      }

      // ===== ADVANCED: ASTRAL VALKYRIE (VALKYRIE) =====
      case 'star_lance': {
        for (const dy of [-6, 6]) {
          const { dmg, isCrit } = this.rollHeroDamage(1.08 * rMult, 14);
          this.projectiles.push({
            id: nextUid('p'), owner: 'hero', x: hx + f * 14, y: hy + dy,
            vx: f * 560, vy: 0, radius: 8, damage: dmg, color: '#a855f7', glow: '#fef08a',
            shape: 'javelin', pierce: 4, hitIds: new Set(), life: 0.96, gravity: 0, isCrit, trailColor: '#c084fc',
          });
        }
        sfx.playArrow();
        break;
      }
      case 'valkyrie_dive': {
        this.hero.dashTimer = 0.24;
        this.hero.dashVx = f * 540;
        this.hero.invulnTimer = 0.32;
        sfx.playExplosion();
        this.rings.push({ x: hx + f * 48, y: hy, r: 8, maxR: 138, color: '#a855f7', life: 0.42, maxLife: 0.42 });
        for (const en of this.enemies) {
          if (Math.hypot(en.x - (hx + f * 48), en.y - this.hero.y) < 140) {
            const { dmg, isCrit } = this.rollHeroDamage(2.2 * rMult, 16);
            this.damageEnemy(en, dmg, isCrit, f * 160, -110, '#fef08a');
            en.stunTimer = Math.max(en.stunTimer, 1.6);
          }
        }
        break;
      }
      case 'bifrost_spears': {
        sfx.playExplosion();
        const cx = nearest ? nearest.x : hx + f * 125;
        for (let i = 0; i < 8; i++) {
          const tx = cx + (i - 3.5) * 38;
          const { dmg, isCrit } = this.rollHeroDamage(1.85 * rMult, 18);
          this.projectiles.push({
            id: nextUid('p'), owner: 'hero', x: tx - f * 20, y: GROUND_Y - 255 - (i % 3) * 26,
            vx: f * 48, vy: 490, radius: 9, damage: dmg, color: '#eab308', glow: '#e9d5ff',
            shape: 'javelin', pierce: 2, hitIds: new Set(), life: 1.5, gravity: 180, explodeRadius: 68, isCrit, trailColor: '#a855f7',
          });
        }
        break;
      }
      case 'wings_of_dawn': {
        const heal = Math.round(this.stats.maxHp * 0.32);
        const mpGain = Math.round(this.stats.maxMp * 0.3);
        this.hero.hp = Math.min(this.stats.maxHp, this.hero.hp + heal);
        this.hero.mp = Math.min(this.stats.maxMp, this.hero.mp + mpGain);
        this.hero.shield = Math.round(this.stats.maxHp * Math.min(0.8, 0.45 * rMult));
        this.hero.shieldTimer = 8.5;
        this.hero.armorBuffTimer = 8.5;
        this.hero.powerBuffTimer = 8.5;
        this.rings.push({ x: hx, y: hy, r: 8, maxR: 122, color: '#facc15', life: 0.46, maxLife: 0.46 });
        this.spawnText(hx, hy - 42, 'DAWN WINGS', '#fef08a', 11, true);
        sfx.playLevelUp();
        break;
      }
      case 'ragnarok_storm': {
        sfx.playExplosion();
        this.shakeMag = Math.max(this.shakeMag, 12);
        for (const en of this.enemies) {
          this.addLightning(en.x, GROUND_Y - 250, en.x, en.y - en.h * 0.5, '#fde047');
          this.addLightning(en.x + 8, GROUND_Y - 250, en.x, en.y - en.h * 0.5, '#c084fc');
          const { dmg, isCrit } = this.rollHeroDamage(2.9 * rMult, 20);
          this.damageEnemy(en, dmg, isCrit, 0, -110, '#fef08a');
          en.stunTimer = Math.max(en.stunTimer, 1.5);
        }
        break;
      }

      // ===== ADVANCED: SOLAR SOVEREIGN (PYROMANCER) =====
      case 'sun_bolt': {
        for (const dy of [-6, 6]) {
          const { dmg, isCrit } = this.rollHeroDamage(1.12 * rMult, 14);
          this.projectiles.push({
            id: nextUid('p'), owner: 'hero', x: hx + f * 14, y: hy + dy,
            vx: f * 490, vy: 0, radius: 9, damage: dmg, color: '#f97316', glow: '#fef08a',
            shape: 'fireball', pierce: 3, hitIds: new Set(), life: 1.0, gravity: 0, explodeRadius: 54, isCrit, trailColor: '#fde047',
          });
        }
        sfx.playSpell();
        break;
      }
      case 'solar_eruption': {
        sfx.playExplosion();
        const cx = nearest ? nearest.x : hx + f * 110;
        this.zones.push({
          id: nextUid('z'), kind: 'napalm', x: cx, radius: 170, life: 4.8, maxLife: 4.8,
          tickTimer: 0.08, dmg: Math.round(this.stats.atk * 1.18 * rMult), color: '#ea580c', glow: '#fef08a',
        });
        for (let i = 0; i < 4; i++) {
          const { dmg, isCrit } = this.rollHeroDamage(1.9 * rMult, 16);
          this.projectiles.push({
            id: nextUid('p'), owner: 'hero', x: hx + f * 14, y: hy - 8,
            vx: f * (240 + i * 75), vy: -160 - i * 20, radius: 10, damage: dmg,
            color: '#f97316', glow: '#fef08a', shape: 'fireball', pierce: 1, hitIds: new Set(),
            life: 1.35, gravity: 380, explodeRadius: 72, isCrit, trailColor: '#fde047',
          });
        }
        break;
      }
      case 'magma_lance': {
        sfx.playExplosion();
        this.shakeMag = Math.max(this.shakeMag, 10);
        const endX = Math.max(0, Math.min(WORLD_WIDTH, hx + f * 440));
        this.beams.push({ x1: hx + f * 14, y1: hy, x2: endX, y2: hy, color: '#f97316', glow: '#ffffff', width: 20, life: 0.44, maxLife: 0.44 });
        for (const en of this.enemies) {
          if (Math.sign(en.x - hx || f) === f && Math.abs(en.x - hx) < 445 && Math.abs(en.y - this.hero.y) < 78) {
            const { dmg, isCrit } = this.rollHeroDamage(2.9 * rMult, 20);
            this.damageEnemy(en, dmg, isCrit, f * 110, -90, '#fef08a');
          }
        }
        break;
      }
      case 'corona_shield': {
        const heal = Math.round(this.stats.maxHp * 0.25);
        const mpGain = Math.round(this.stats.maxMp * 0.42);
        this.hero.hp = Math.min(this.stats.maxHp, this.hero.hp + heal);
        this.hero.mp = Math.min(this.stats.maxMp, this.hero.mp + mpGain);
        this.hero.shield = Math.round(this.stats.maxHp * Math.min(0.78, 0.44 * rMult));
        this.hero.shieldTimer = 8.5;
        this.hero.powerBuffTimer = 9.0;
        this.rings.push({ x: hx, y: hy, r: 8, maxR: 120, color: '#fb923c', life: 0.46, maxLife: 0.46 });
        this.spawnText(hx, hy - 42, 'CORONA SHIELD', '#fef08a', 11, true);
        sfx.playLevelUp();
        break;
      }
      case 'superstar_collapse': {
        sfx.playExplosion();
        this.shakeMag = Math.max(this.shakeMag, 13);
        const cx = nearest ? nearest.x : hx + f * 130;
        this.zones.push({
          id: nextUid('z'), kind: 'napalm', x: cx, radius: 190, life: 5.0, maxLife: 5.0,
          tickTimer: 0.1, dmg: Math.round(this.stats.atk * 1.2 * rMult), color: '#ea580c', glow: '#fef08a',
        });
        for (let i = 0; i < 12; i++) {
          const tx = cx + (i - 5.5) * 38;
          const { dmg, isCrit } = this.rollHeroDamage(2.0 * rMult, 20);
          this.projectiles.push({
            id: nextUid('p'), owner: 'hero', x: tx - f * 20, y: GROUND_Y - 255 - (i % 4) * 24,
            vx: f * 48, vy: 470, radius: 13, damage: dmg, color: i % 2 === 0 ? '#f97316' : '#dc2626',
            glow: '#fef08a', shape: 'drake_meteor', pierce: 1, hitIds: new Set(), life: 1.6, gravity: 180,
            explodeRadius: 82, isCrit, trailColor: '#fde047',
          });
        }
        break;
      }
    }

    // === UNIQUE THEME-SPECIFIC RANK MILESTONE EFFECTS (R2–R5!) ===
    const rankTheme = getSkillUpgradeTheme(skill);
    if (rank >= 2 && skill.manaCost > 0 && rankTheme !== 'summon') {
      if (rankTheme === 'shield') {
        // Shield/Guard skills scale barrier, add thorns reflect, regen & bastion invuln
        this.hero.shield = Math.max(this.hero.shield, Math.round(this.hero.shield * 1.15));
        this.hero.shieldTimer = Math.max(this.hero.shieldTimer, 5.5 + rank * 0.9);
        if (rank >= 3) {
          this.hero.armorBuffTimer = Math.max(this.hero.armorBuffTimer, 6.0);
          const rad = rank >= 5 ? 165 : 120;
          this.rings.push({ x: hx, y: hy, r: 8, maxR: rad, color: skill.accent, life: 0.38, maxLife: 0.38 });
          for (const en of this.enemies) {
            if (Math.hypot(en.x - hx, en.y - this.hero.y) <= rad) {
              const { dmg: tDmg, isCrit: tCrit } = this.rollHeroDamage(rank >= 5 ? 2.1 : 1.35, 8);
              this.damageEnemy(en, tDmg, tCrit, (en.x >= hx ? 1 : -1) * 115, -90, skill.glow);
            }
          }
        }
        if (rank >= 4) {
          this.hero.hp = Math.min(this.stats.maxHp, this.hero.hp + Math.round(this.stats.maxHp * 0.14));
          this.hero.mp = Math.min(this.stats.maxMp, this.hero.mp + Math.round(this.stats.maxMp * 0.12));
        }
        if (rank >= 5) {
          this.hero.invulnTimer = Math.max(this.hero.invulnTimer, 0.8);
          this.hero.powerBuffTimer = Math.max(this.hero.powerBuffTimer, 6.5);
          this.rings.push({ x: hx, y: hy, r: 16, maxR: 205, color: '#fde047', life: 0.48, maxLife: 0.48 });
          this.spawnText(hx, hy - 56, 'BASTION R5!', '#fde047', 11, true);
        }
      } else if (rankTheme === 'heal') {
        // Heal/Support skills grant vital surge, overheal barrier, purifying pushback & sanctuary aura
        const hPct = rank >= 5 ? 0.22 : 0.12;
        const mPct = rank >= 5 ? 0.25 : 0.15;
        this.hero.hp = Math.min(this.stats.maxHp, this.hero.hp + Math.round(this.stats.maxHp * hPct));
        this.hero.mp = Math.min(this.stats.maxMp, this.hero.mp + Math.round(this.stats.maxMp * mPct));
        if (rank >= 3) {
          this.hero.shield = Math.max(this.hero.shield, Math.round(this.stats.maxHp * 0.2));
          this.hero.shieldTimer = Math.max(this.hero.shieldTimer, 6.5);
        }
        if (rank >= 4) {
          this.rings.push({ x: hx, y: hy, r: 10, maxR: 150, color: '#86efac', life: 0.42, maxLife: 0.42 });
          for (const en of this.enemies) {
            if (Math.hypot(en.x - hx, en.y - this.hero.y) <= 150) {
              en.vx += (en.x >= hx ? 1 : -1) * 165;
              en.slowTimer = Math.max(en.slowTimer, 2.8);
            }
          }
        }
        if (rank >= 5) {
          this.hero.powerBuffTimer = Math.max(this.hero.powerBuffTimer, 7.0);
          this.hero.armorBuffTimer = Math.max(this.hero.armorBuffTimer, 7.0);
          this.spawnText(hx, hy - 56, 'SANCTUARY R5!', '#86efac', 11, true);
        }
      } else if (rankTheme === 'lightning') {
        // Lightning/Beam skills chain extra arcs across foes & shock-stun targets
        const arcTargets = [...this.enemies]
          .filter((en) => en.hp > 0)
          .sort((a, b) => Math.abs(a.x - hx) - Math.abs(b.x - hx))
          .slice(0, rank >= 5 ? 3 : rank >= 4 ? 2 : 1);
        for (const t of arcTargets) {
          this.beams.push({ x1: hx + f * 10, y1: hy, x2: t.x, y2: t.y - t.h * 0.5, color: skill.accent, glow: '#fef08a', width: rank >= 4 ? 6 : 4, life: 0.28, maxLife: 0.28 });
          const { dmg: bDmg, isCrit: bCrit } = this.rollHeroDamage(rank >= 5 ? 1.45 : 0.95, 14);
          this.damageEnemy(t, bDmg, bCrit, (t.x >= hx ? 1 : -1) * 60, -50, '#fef08a');
          if (rank >= 3) t.stunTimer = Math.max(t.stunTimer, rank >= 5 ? 1.2 : 0.85);
        }
        if (rank >= 5) {
          this.hero.powerBuffTimer = Math.max(this.hero.powerBuffTimer, 5.0);
          this.spawnText(hx, hy - 56, 'TEMPEST R5!', '#fde047', 11, true);
        }
      } else if (rankTheme === 'projectile') {
        // Projectile skills add angled fan volleys, extra pierce & explosive tips at R5
        const extraShots = rank >= 5 ? 3 : rank >= 4 ? 2 : 1;
        for (let ei = 0; ei < extraShots; ei++) {
          const spread = (ei - (extraShots - 1) / 2) * (rank >= 4 ? 16 : 10);
          const { dmg: eDmg, isCrit: eCrit } = this.rollHeroDamage(rank >= 5 ? 1.25 : 0.8, 10);
          this.projectiles.push({
            id: nextUid('p'), owner: 'hero', x: hx + f * 12, y: hy + spread * 0.4,
            vx: f * (rank >= 3 ? 580 : 490), vy: spread * 3.5, radius: rank >= 5 ? 8 : 6, damage: eDmg,
            color: skill.accent, glow: skill.glow, shape: 'orb',
            pierce: rank >= 3 ? 4 : 2, hitIds: new Set(), life: 1.05, gravity: 0, isCrit: eCrit,
            trailColor: skill.glow, explodeRadius: rank >= 5 ? 48 : undefined,
          });
        }
      } else if (rankTheme === 'aoe_storm') {
        // AoE/Storm skills expand blasts, rain extra elemental shards & pull enemies in
        const center = nearest ? nearest.x : hx + f * 120;
        if (rank >= 2) {
          this.rings.push({ x: center, y: GROUND_Y - 10, r: 10, maxR: rank >= 5 ? 180 : 128, color: skill.accent, life: 0.44, maxLife: 0.44 });
        }
        if (rank >= 3) {
          const shardCnt = rank >= 5 ? 6 : 3;
          for (let si = 0; si < shardCnt; si++) {
            const tx = center + (si - (shardCnt - 1) / 2) * 34;
            const { dmg: sDmg, isCrit: sCrit } = this.rollHeroDamage(rank >= 5 ? 1.4 : 0.95, 10);
            this.projectiles.push({
              id: nextUid('p'), owner: 'hero', x: tx, y: GROUND_Y - 230 - (si % 3) * 28,
              vx: 0, vy: 460, radius: 9, damage: sDmg, color: skill.accent, glow: skill.glow,
              shape: 'meteor', pierce: 1, hitIds: new Set(), life: 1.4, gravity: 180,
              explodeRadius: rank >= 5 ? 68 : 48, isCrit: sCrit, trailColor: skill.glow,
            });
          }
        }
        if (rank >= 4) {
          for (const en of this.enemies) {
            if (Math.abs(en.x - center) < 190) {
              en.vx += Math.sign(center - en.x) * 140;
              en.slowTimer = Math.max(en.slowTimer, 2.8);
            }
          }
        }
        if (rank >= 5) {
          this.rings.push({ x: center, y: GROUND_Y - 10, r: 18, maxR: 215, color: '#fde047', life: 0.52, maxLife: 0.52 });
          this.spawnText(center, GROUND_Y - 62, 'CATACLYSM R5!', '#fde047', 11, true);
        }
      } else if (rankTheme === 'dash_mobility') {
        // Mobility/Dash skills leave afterimage echo slashes, hazard trails & phantom dodge
        this.hero.afterimages.push({ x: hx, y: GROUND_Y, facing: f, life: 0.4 });
        this.slashes.push({ x: hx, y: hy, facing: f, radius: rank >= 5 ? 68 : 46, color: skill.accent, glow: skill.glow, life: 0.22, maxLife: 0.22, spin: rank >= 5 });
        if (rank >= 3) {
          this.zones.push({
            id: nextUid('z'), kind: 'poison', x: hx, radius: rank >= 5 ? 95 : 70, life: 3.2, maxLife: 3.2,
            tickTimer: 0.15, dmg: Math.round(this.stats.atk * 0.55 * rMult), color: skill.accent, glow: skill.glow,
          });
        }
        if (rank >= 4) {
          this.hero.invulnTimer = Math.max(this.hero.invulnTimer, 0.45);
          for (const en of this.enemies) {
            if (Math.abs(en.x - hx) < 95) en.stunTimer = Math.max(en.stunTimer, 0.7);
          }
        }
        if (rank >= 5) {
          this.slashes.push({ x: hx + f * 38, y: hy, facing: -f as 1 | -1, radius: 64, color: '#fde047', glow: skill.glow, life: 0.24, maxLife: 0.24 });
          this.spawnText(hx, hy - 54, 'EXECUTION R5!', '#fde047', 11, true);
        }
      } else {
        // Melee/Spin skills add echo blade arc, lifesteal cleave, shockwave fissure & bloodlust execute
        this.slashes.push({ x: hx + f * 24, y: hy, facing: f, radius: rank >= 5 ? 78 : 54, color: skill.accent, glow: skill.glow, life: 0.2, maxLife: 0.2, spin: rank >= 5 });
        if (rank >= 3) {
          const hitNearby = this.enemies.filter((en) => Math.abs(en.x - hx) < 115 && en.hp > 0);
          if (hitNearby.length > 0) {
            const heal = Math.round(this.stats.maxHp * Math.min(0.16, hitNearby.length * 0.04));
            this.hero.hp = Math.min(this.stats.maxHp, this.hero.hp + heal);
            for (const en of hitNearby) {
              en.poisonTimer = Math.max(en.poisonTimer, 2.5);
              en.poisonDmg = Math.max(en.poisonDmg, Math.round(this.stats.atk * 0.25 * rMult));
            }
          }
        }
        if (rank >= 4) {
          const { dmg: wDmg, isCrit: wCrit } = this.rollHeroDamage(rank >= 5 ? 1.85 : 1.15, 10);
          this.projectiles.push({
            id: nextUid('p'), owner: 'hero', x: hx + f * 20, y: GROUND_Y - 14,
            vx: f * 410, vy: 0, radius: 12, damage: wDmg, color: skill.accent, glow: '#fde047',
            shape: 'scythe_wave', pierce: 6, hitIds: new Set(), life: 0.72, gravity: 0, isCrit: wCrit, trailColor: skill.glow,
          });
        }
        if (rank >= 5) {
          this.hero.powerBuffTimer = Math.max(this.hero.powerBuffTimer, 5.5);
          for (const en of this.enemies) {
            if (Math.abs(en.x - hx) < 130 && en.hp < en.maxHp * 0.4) {
              const { dmg: exDmg } = this.rollHeroDamage(1.6, 25);
              this.damageEnemy(en, exDmg, true, f * 120, -90, '#fde047');
            }
          }
          this.spawnText(hx, hy - 54, 'BLOODLUST R5!', '#fde047', 11, true);
        }
      }
    }

    // Universal Skill Combo / Fusion: ANY two distinct active skills (manaCost > 0) can fuse!
    if (skill.manaCost > 0 && this.fusionCooldown <= 0 && !this.fusionReady) {
      if (
        this.fusionPrimedSkillId &&
        this.fusionPrimedTimer > 0 &&
        this.fusionPrimedSkillId !== skill.id
      ) {
        const adv = getActiveAdvancedClass(this.save);
        const classSkills = adv ? adv.skills : CLASS_META[this.save.heroClass].skills;
        const firstSkill = classSkills.find((s) => s.id === this.fusionPrimedSkillId);
        if (firstSkill) {
          const fusion = resolveSkillFusion(this.save.heroClass, firstSkill, skill, this.save.advancedClass);
          this.fusionReady = fusion;
          this.fusionReadyTimer = 6.5;
          this.fusionPrimedSkillId = null;
          this.fusionPrimedTimer = 0;
          const label = fusion.isSignature
            ? `EX FUSION: ${fusion.shortName.toUpperCase()}!`
            : `FUSION: ${fusion.shortName.toUpperCase()}!`;
          this.spawnText(this.hero.x, this.hero.y - 54, label, fusion.glow, 12, true);
          this.rings.push({ x: this.hero.x, y: this.hero.y - 16, r: 8, maxR: 78, color: fusion.accent, life: 0.48, maxLife: 0.48 });
          if (fusion.secondAccent) {
            this.rings.push({ x: this.hero.x, y: this.hero.y - 16, r: 16, maxR: 92, color: fusion.secondAccent, life: 0.42, maxLife: 0.42 });
          }
          sfx.playLevelUp();
          this.emitHud();
        }
      } else if (this.fusionPrimedSkillId !== skill.id) {
        this.fusionPrimedSkillId = skill.id;
        this.fusionPrimedTimer = 5.0;
        this.spawnText(this.hero.x, this.hero.y - 44, 'COMBO LINK!', '#fde047', 10, false);
        this.emitHud();
      } else {
        // Re-casting same skill refreshes combo window
        this.fusionPrimedTimer = 5.0;
      }
    }
  }

  public triggerFusionSkill() {
    if (this.mode !== 'battle' || this.paused || !this.fusionReady) return;
    const fusion = this.fusionReady;
    const r1 = Math.max(1, this.save.skillRanks?.[fusion.firstSkillId] ?? 1);
    const r2 = Math.max(1, this.save.skillRanks?.[fusion.secondSkillId] ?? 1);
    const rAvg = (r1 + r2) * 0.5;
    const fMult = getSkillRankMultiplier(rAvg) * (fusion.isSignature ? 1.45 : 1.22);

    const hx = this.hero.x;
    const hy = this.hero.y - 16;
    const nearest = this.findNearestEnemy(480);
    if (nearest && !this.inputLeft && !this.inputRight) {
      this.hero.facing = nearest.x >= hx ? 1 : -1;
    }
    const f = this.hero.facing;

    this.hero.attackAnim = 0.35;
    this.hero.invulnTimer = Math.max(this.hero.invulnTimer, 0.55);
    this.shakeMag = Math.max(this.shakeMag, 12);
    this.hitstopTimer = Math.max(this.hitstopTimer, 0.045);

    this.rings.push({ x: hx, y: hy, r: 10, maxR: 165, color: fusion.accent, life: 0.55, maxLife: 0.55 });
    for (let i = 0; i < 20; i++) {
      const ang = (Math.PI * 2 * i) / 20;
      this.particles.push({
        x: hx,
        y: hy,
        vx: Math.cos(ang) * (130 + Math.random() * 140),
        vy: Math.sin(ang) * (90 + Math.random() * 110) - 40,
        size: 3.5 + Math.random() * 3.5,
        color: i % 2 === 0 ? fusion.accent : fusion.glow,
        life: 0.45 + Math.random() * 0.25,
        maxLife: 0.7,
        gravity: 160,
      });
    }

    switch (fusion.id) {
      case 'fusion_tempest_shatter': {
        sfx.playExplosion();
        const radius = 250;
        for (const en of this.enemies) {
          if (Math.hypot(en.x - hx, en.y - this.hero.y) < radius) {
            const { dmg, isCrit } = this.rollHeroDamage(2.55 * fMult, 20);
            this.damageEnemy(en, dmg, isCrit, (en.x >= hx ? 1 : -1) * 90, -100, '#bae6fd');
            en.slowTimer = Math.max(en.slowTimer, 3.8);
            en.stunTimer = Math.max(en.stunTimer, 1.3);
            this.addLightning(hx, hy - 18, en.x, en.y - en.h * 0.5, '#22d3ee');
          }
        }
        const zDmg = Math.round(this.stats.atk * 0.9 * fMult);
        this.zones.push({
          id: nextUid('z'), kind: 'blizzard', x: nearest ? nearest.x : hx + f * 90, radius: 145,
          life: 4.5, maxLife: 4.5, tickTimer: 0.1, dmg: zDmg, color: '#22d3ee', glow: '#e0f2fe',
        });
        break;
      }
      case 'fusion_titan_maelstrom': {
        sfx.playExplosion();
        this.hero.armorBuffTimer = Math.max(this.hero.armorBuffTimer, 8.0);
        this.hero.shield = Math.max(this.hero.shield, Math.round(this.stats.maxHp * 0.35));
        this.hero.shieldTimer = Math.max(this.hero.shieldTimer, 7.0);
        for (const en of this.enemies) {
          if (Math.hypot(en.x - hx, en.y - this.hero.y) < 175) {
            const { dmg, isCrit } = this.rollHeroDamage(2.2 * fMult, 16);
            this.damageEnemy(en, dmg, isCrit, (en.x >= hx ? 1 : -1) * 180, -120, '#fde047');
            en.stunTimer = Math.max(en.stunTimer, 1.8);
          }
        }
        for (const dir of [-1, 1] as const) {
          const { dmg, isCrit } = this.rollHeroDamage(2.7 * fMult, 18);
          this.projectiles.push({
            id: nextUid('p'), owner: 'hero', x: hx + dir * 18, y: hy, vx: dir * 480, vy: 0,
            radius: 16, damage: dmg, color: '#f59e0b', glow: '#fef08a', shape: 'blade_wave',
            pierce: 14, hitIds: new Set(), life: 1.25, gravity: 0, isCrit, trailColor: '#fde047',
          });
        }
        break;
      }
      case 'fusion_phantom_barrage': {
        sfx.playArrow();
        const center = nearest ? nearest.x : hx + f * 150;
        for (let i = 0; i < 14; i++) {
          const tx = center + (Math.random() - 0.5) * 260;
          const { dmg, isCrit } = this.rollHeroDamage(1.38 * fMult, 16);
          this.projectiles.push({
            id: nextUid('p'), owner: 'hero', x: tx - f * 35, y: GROUND_Y - 220 - Math.random() * 110,
            vx: f * (110 + Math.random() * 140), vy: 340 + Math.random() * 120, radius: 6, damage: dmg,
            color: i % 2 === 0 ? '#4ade80' : '#facc15', glow: '#dcfce7', shape: 'arrow',
            pierce: 3, hitIds: new Set(), life: 1.6, gravity: 90, isCrit, homing: true, trailColor: '#86efac',
          });
        }
        break;
      }
      case 'fusion_crimson_eclipse': {
        sfx.playSlash();
        const targets = [...this.enemies].sort((a, b) => Math.abs(a.x - hx) - Math.abs(b.x - hx)).slice(0, 8);
        let prevX = hx;
        let prevY = hy;
        if (targets.length === 0) {
          this.slashes.push({ x: hx + f * 36, y: hy, facing: f, radius: 74, color: '#e11d48', glow: '#fecdd3', life: 0.25, maxLife: 0.25, spin: true });
        } else {
          for (const en of targets) {
            this.hero.afterimages.push({ x: prevX, y: GROUND_Y, facing: f, life: 0.35 });
            this.beams.push({ x1: prevX, y1: prevY, x2: en.x, y2: en.y - en.h * 0.5, color: '#e11d48', glow: '#fecdd3', width: 5, life: 0.28, maxLife: 0.28 });
            const { dmg, isCrit } = this.rollHeroDamage(2.45 * fMult, 24);
            this.damageEnemy(en, dmg, isCrit, f * 70, -85, '#fecdd3');
            en.poisonTimer = Math.max(en.poisonTimer, 4.5);
            en.poisonDmg = Math.max(en.poisonDmg, Math.round(this.stats.atk * 0.45 * fMult));
            this.slashes.push({ x: en.x, y: en.y - en.h * 0.5, facing: f, radius: 42, color: '#e11d48', glow: '#fecdd3', life: 0.22, maxLife: 0.22, spin: true });
            prevX = en.x;
            prevY = en.y - en.h * 0.5;
          }
          const last = targets[targets.length - 1];
          this.zones.push({
            id: nextUid('z'), kind: 'poison', x: last.x, radius: 110, life: 3.8, maxLife: 3.8,
            tickTimer: 0.1, dmg: Math.round(this.stats.atk * 0.72 * fMult), color: '#e11d48', glow: '#fda4af',
          });
        }
        break;
      }
      case 'fusion_seraph_judgment': {
        sfx.playExplosion();
        const heal = Math.round(this.stats.maxHp * 0.32);
        this.hero.hp = Math.min(this.stats.maxHp, this.hero.hp + heal);
        for (const dir of [-1, 1] as const) {
          const endX = Math.max(0, Math.min(WORLD_WIDTH, hx + dir * 360));
          this.beams.push({ x1: hx, y1: hy, x2: endX, y2: hy, color: '#facc15', glow: '#fef9c3', width: 15, life: 0.42, maxLife: 0.42 });
        }
        for (const en of this.enemies) {
          if (Math.abs(en.x - hx) < 365 && Math.abs(en.y - this.hero.y) < 88) {
            const { dmg, isCrit } = this.rollHeroDamage(2.45 * fMult, 18);
            this.damageEnemy(en, dmg, isCrit, (en.x >= hx ? 1 : -1) * 120, -100, '#fef9c3');
          }
        }
        this.zones.push({
          id: nextUid('z'), kind: 'consecrate', x: hx, radius: 140, life: 5.0, maxLife: 5.0,
          tickTimer: 0.1, dmg: Math.round(this.stats.atk * 0.85 * fMult), heal: Math.round(this.stats.maxHp * 0.05), color: '#facc15', glow: '#fef9c3',
        });
        for (let i = 0; i < 6; i++) {
          const { dmg, isCrit } = this.rollHeroDamage(1.35 * fMult, 14);
          this.orbitHammers.push({
            angle: (Math.PI * 2 * i) / 6, dist: 58, life: 6.5, maxLife: 6.5, dmg, isCrit, hitTimers: new Map(),
          });
        }
        break;
      }
      case 'fusion_army_damned': {
        sfx.playExplosion();
        const heal = Math.round(this.stats.maxHp * 0.28);
        const mpGain = Math.round(this.stats.maxMp * 0.35);
        this.hero.hp = Math.min(this.stats.maxHp, this.hero.hp + heal);
        this.hero.mp = Math.min(this.stats.maxMp, this.hero.mp + mpGain);
        for (const en of this.enemies) {
          if (Math.hypot(en.x - hx, en.y - this.hero.y) < 210) {
            const { dmg, isCrit } = this.rollHeroDamage(2.25 * fMult, 18);
            this.damageEnemy(en, dmg, isCrit, (en.x >= hx ? 1 : -1) * 110, -100, '#99f6e4');
          }
        }
        for (let i = 0; i < 4; i++) {
          while (this.summons.length >= 9) this.summons.shift();
          const isArcher = i % 2 === 1;
          const sx = Math.max(36, Math.min(WORLD_WIDTH - 36, hx + f * (24 + i * 28)));
          this.summons.push({
            id: nextUid('sum'),
            kind: isArcher ? 'skeleton_archer' : 'skeleton_warrior',
            x: sx,
            y: GROUND_Y,
            vx: f * 45,
            vy: -150,
            w: 22,
            h: 28,
            facing: f,
            atk: Math.round(this.stats.atk * (isArcher ? 0.95 : 1.15) * fMult * 0.72),
            speed: isArcher ? 140 : 185,
            attackRange: isArcher ? 255 : 46,
            ranged: isArcher,
            attackCd: 0.2,
            attackAnim: 0,
            life: 24,
            maxLife: 24,
            runCycle: Math.random() * 6,
            color: '#0f766e',
            glow: '#99f6e4',
          });
          this.rings.push({ x: sx, y: GROUND_Y - 12, r: 5, maxR: 40, color: '#2dd4bf', life: 0.38, maxLife: 0.38 });
        }
        break;
      }
      case 'fusion_carnage_cataclysm': {
        sfx.playExplosion();
        const heal = Math.round(this.stats.maxHp * 0.28);
        this.hero.hp = Math.min(this.stats.maxHp, this.hero.hp + heal);
        const cx = nearest ? nearest.x : hx + f * 95;
        this.zones.push({
          id: nextUid('z'), kind: 'vortex', x: cx, radius: 175, life: 4.5, maxLife: 4.5,
          tickTimer: 0.08, dmg: Math.round(this.stats.atk * 1.1 * fMult), color: '#dc2626', glow: '#fca5a5',
        });
        for (const en of this.enemies) {
          if (Math.hypot(en.x - cx, en.y - GROUND_Y) < 190) {
            const { dmg, isCrit } = this.rollHeroDamage(2.5 * fMult, 18);
            this.damageEnemy(en, dmg, isCrit, Math.sign(cx - en.x) * 140, -135, '#fca5a5');
          }
        }
        for (const dir of [-1, 1] as const) {
          const { dmg, isCrit } = this.rollHeroDamage(1.85 * fMult, 16);
          this.projectiles.push({
            id: nextUid('p'), owner: 'hero', x: cx, y: GROUND_Y - 22, vx: dir * 320, vy: -90,
            radius: 11, damage: dmg, color: '#dc2626', glow: '#fde047', shape: 'axe',
            pierce: 10, hitIds: new Set(), life: 1.15, gravity: 240, isCrit, trailColor: '#ef4444',
          });
        }
        break;
      }
      case 'fusion_orbital_annihilation': {
        sfx.playExplosion();
        const base = nearest ? nearest.x : hx + f * 150;
        for (const off of [-68, 68]) {
          const bx = Math.max(24, Math.min(WORLD_WIDTH - 24, base + off));
          this.beams.push({ x1: bx, y1: 0, x2: bx, y2: GROUND_Y, color: '#38bdf8', glow: '#fde047', width: 20, life: 0.48, maxLife: 0.48 });
          this.rings.push({ x: bx, y: GROUND_Y - 12, r: 8, maxR: 110, color: '#38bdf8', life: 0.45, maxLife: 0.45 });
        }
        for (let i = 0; i < 8; i++) {
          const tx = base + (i - 3.5) * 44;
          const { dmg, isCrit } = this.rollHeroDamage(1.75 * fMult, 16);
          this.projectiles.push({
            id: nextUid('p'), owner: 'hero', x: tx, y: GROUND_Y - 240 - i * 22, vx: 0, vy: 450,
            radius: 9, damage: dmg, color: '#38bdf8', glow: '#fde047', shape: 'shell',
            pierce: 1, hitIds: new Set(), life: 1.4, gravity: 150, explodeRadius: 72, isCrit, trailColor: '#7dd3fc',
          });
        }
        break;
      }
      case 'fusion_primal_stampede': {
        sfx.playLevelUp();
        const heal = Math.round(this.stats.maxHp * 0.34);
        this.hero.hp = Math.min(this.stats.maxHp, this.hero.hp + heal);
        for (let i = 0; i < 2; i++) {
          while (this.summons.filter((s) => s.kind === 'spirit_wolf').length >= 4) {
            const idx = this.summons.findIndex((s) => s.kind === 'spirit_wolf');
            if (idx >= 0) this.summons.splice(idx, 1);
            else break;
          }
          const wx = Math.max(36, Math.min(WORLD_WIDTH - 36, hx + f * (34 + i * 38)));
          this.summons.push({
            id: nextUid('sum'), kind: 'spirit_wolf', x: wx, y: GROUND_Y, vx: f * 120, vy: -155,
            w: 32, h: 22, facing: f, atk: Math.round(this.stats.atk * 1.45 * fMult * 0.72),
            speed: 250, attackRange: 48, ranged: false, attackCd: 0.15, attackAnim: 0,
            life: 24, maxLife: 24, runCycle: i * 1.8, color: '#059669', glow: '#bbf7d0',
          });
          this.rings.push({ x: wx, y: GROUND_Y - 10, r: 6, maxR: 56, color: '#10b981', life: 0.42, maxLife: 0.42 });
        }
        for (let i = 0; i < 8; i++) {
          const ang = -Math.PI * 0.1 - (Math.PI * 0.8 * i) / 7;
          const { dmg, isCrit } = this.rollHeroDamage(1.55 * fMult, 14);
          this.projectiles.push({
            id: nextUid('p'), owner: 'hero', x: hx, y: hy, vx: Math.cos(ang) * 340 * f, vy: Math.sin(ang) * 180,
            radius: 7, damage: dmg, color: '#10b981', glow: '#bbf7d0', shape: 'thorn',
            pierce: 4, hitIds: new Set(), life: 1.2, gravity: 100, isCrit, slowDur: 2.5, trailColor: '#6ee7b7',
          });
        }
        break;
      }
      case 'fusion_astral_dragon': {
        sfx.playExplosion();
        this.hero.shield = Math.max(this.hero.shield, Math.round(this.stats.maxHp * 0.38));
        this.hero.shieldTimer = Math.max(this.hero.shieldTimer, 7.0);
        const endX = Math.max(0, Math.min(WORLD_WIDTH, hx + f * 440));
        this.beams.push({ x1: hx + f * 14, y1: hy, x2: endX, y2: hy, color: '#06b6d4', glow: '#fef08a', width: 22, life: 0.48, maxLife: 0.48 });
        for (const en of this.enemies) {
          if (Math.sign(en.x - hx || f) === f && Math.abs(en.x - hx) < 445 && Math.abs(en.y - this.hero.y) < 76) {
            const { dmg, isCrit } = this.rollHeroDamage(3.2 * fMult, 22);
            this.damageEnemy(en, dmg, isCrit, f * 190, -120, '#fef08a');
            en.stunTimer = Math.max(en.stunTimer, 2.0);
          }
        }
        break;
      }
      case 'fusion_valhalla_ascension': {
        sfx.playLevelUp();
        this.hero.shield = Math.max(this.hero.shield, Math.round(this.stats.maxHp * 0.42));
        this.hero.shieldTimer = Math.max(this.hero.shieldTimer, 7.5);
        this.hero.armorBuffTimer = Math.max(this.hero.armorBuffTimer, 7.5);
        const center = nearest ? nearest.x : hx + f * 140;
        for (let i = 0; i < 10; i++) {
          const tx = center + (i - 4.5) * 34;
          const isSpear = i % 2 === 0;
          const { dmg, isCrit } = this.rollHeroDamage((isSpear ? 1.75 : 1.45) * fMult, 16);
          this.projectiles.push({
            id: nextUid('p'), owner: 'hero', x: tx, y: GROUND_Y - 235 - (i % 4) * 30,
            vx: f * 40, vy: 430, radius: isSpear ? 9 : 7, damage: dmg,
            color: '#eab308', glow: '#fef9c3', shape: isSpear ? 'javelin' : 'feather',
            pierce: 4, hitIds: new Set(), life: 1.5, gravity: 80, isCrit, homing: !isSpear, trailColor: '#fde047',
          });
        }
        break;
      }
      case 'fusion_solar_cataclysm': {
        sfx.playExplosion();
        const center = nearest ? nearest.x : hx + f * 120;
        this.zones.push({
          id: nextUid('z'), kind: 'napalm', x: center, radius: 175, life: 4.8, maxLife: 4.8,
          tickTimer: 0.1, dmg: Math.round(this.stats.atk * 1.15 * fMult), color: '#ea580c', glow: '#fef08a',
        });
        for (const en of this.enemies) {
          if (Math.hypot(en.x - hx, en.y - this.hero.y) < 220) {
            const { dmg, isCrit } = this.rollHeroDamage(2.55 * fMult, 20);
            this.damageEnemy(en, dmg, isCrit, (en.x >= hx ? 1 : -1) * 165, -135, '#fef08a');
          }
        }
        for (let i = 0; i < 8; i++) {
          const tx = center + (i - 3.5) * 48;
          const { dmg, isCrit } = this.rollHeroDamage(1.85 * fMult, 16);
          this.projectiles.push({
            id: nextUid('p'), owner: 'hero', x: tx - f * 30, y: GROUND_Y - 255 - i * 24,
            vx: f * 60, vy: 470, radius: 13, damage: dmg, color: '#ea580c', glow: '#fef08a',
            shape: 'meteor', pierce: 1, hitIds: new Set(), life: 1.6, gravity: 180, explodeRadius: 82, isCrit, trailColor: '#f97316',
          });
        }
        break;
      }
      case 'fusion_monarch_legion': {
        sfx.playExplosion();
        const heal = Math.round(this.stats.maxHp * 0.35);
        this.hero.hp = Math.min(this.stats.maxHp, this.hero.hp + heal);
        for (let i = 0; i < 4; i++) {
          while (this.summons.length >= 9) this.summons.shift();
          const isArcher = i % 2 === 1;
          const sx = Math.max(36, Math.min(WORLD_WIDTH - 36, hx + f * (24 + i * 28)));
          this.summons.push({
            id: nextUid('sum'), kind: isArcher ? 'skeleton_archer' : 'skeleton_warrior',
            x: sx, y: GROUND_Y, vx: f * 65, vy: -165,
            w: 24, h: 30, facing: f, atk: Math.round(this.stats.atk * 1.45 * fMult * 0.72),
            speed: isArcher ? 160 : 215, attackRange: isArcher ? 270 : 50, ranged: isArcher,
            attackCd: 0.16, attackAnim: 0, life: 26, maxLife: 26, runCycle: i,
            color: '#6b21a8', glow: '#f0abfc',
          });
          this.rings.push({ x: sx, y: GROUND_Y - 12, r: 6, maxR: 54, color: '#a855f7', life: 0.45, maxLife: 0.45 });
        }
        const targets = [...this.enemies].sort((a, b) => Math.abs(a.x - hx) - Math.abs(b.x - hx)).slice(0, 8);
        let prevX = hx;
        for (const en of targets) {
          this.beams.push({ x1: prevX, y1: hy, x2: en.x, y2: en.y - en.h * 0.5, color: '#a855f7', glow: '#f0abfc', width: 6, life: 0.34, maxLife: 0.34 });
          const { dmg, isCrit } = this.rollHeroDamage(2.7 * fMult, 24);
          this.damageEnemy(en, dmg, isCrit, f * 90, -100, '#f0abfc');
          prevX = en.x;
        }
        break;
      }
      case 'fusion_abyssal_eclipse': {
        sfx.playExplosion();
        const heal = Math.round(this.stats.maxHp * 0.45);
        this.hero.hp = Math.min(this.stats.maxHp, this.hero.hp + heal);
        for (let i = 0; i < 4; i++) {
          while (this.summons.length >= 16) this.summons.shift();
          const kind: SummonEntity['kind'] = i < 2 ? 'death_knight' : 'skeleton_mage';
          const sx = Math.max(36, Math.min(WORLD_WIDTH - 36, hx + f * (24 + i * 28)));
          this.summons.push({
            id: nextUid('sum'), kind,
            x: sx, y: GROUND_Y, vx: f * 70, vy: -170,
            w: kind === 'death_knight' ? 34 : 24, h: kind === 'death_knight' ? 42 : 30,
            facing: f, atk: Math.round(this.stats.atk * 1.9 * fMult * 0.8),
            speed: 205, attackRange: kind === 'death_knight' ? 68 : 285, ranged: kind === 'skeleton_mage',
            attackCd: 0.14, attackAnim: 0, life: 28, maxLife: 28, runCycle: i,
            color: '#9f1239', glow: '#fde047',
          });
          this.rings.push({ x: sx, y: GROUND_Y - 12, r: 8, maxR: 64, color: '#e11d48', life: 0.45, maxLife: 0.45 });
        }
        const targets = [...this.enemies].sort((a, b) => Math.abs(a.x - hx) - Math.abs(b.x - hx)).slice(0, 10);
        let prevX = hx;
        for (const en of targets) {
          this.beams.push({ x1: prevX, y1: hy, x2: en.x, y2: en.y - en.h * 0.5, color: '#e11d48', glow: '#fde047', width: 7, life: 0.38, maxLife: 0.38 });
          const { dmg, isCrit } = this.rollHeroDamage(3.3 * fMult, 28);
          this.damageEnemy(en, dmg, isCrit, f * 100, -110, '#fde047');
          prevX = en.x;
        }
        this.rings.push({ x: hx, y: hy, r: 16, maxR: 220, color: '#fde047', life: 0.52, maxLife: 0.52 });
        break;
      }
      case 'fusion_crimson_wyrmstorm': {
        sfx.playExplosion();
        const cx = nearest ? nearest.x : hx + f * 120;
        this.zones.push({
          id: nextUid('z'), kind: 'vortex', x: cx, radius: 195, life: 4.8, maxLife: 4.8,
          tickTimer: 0.08, dmg: Math.round(this.stats.atk * 1.25 * fMult), color: '#dc2626', glow: '#fde047',
        });
        for (const dir of [-1, 1] as const) {
          const { dmg, isCrit } = this.rollHeroDamage(2.6 * fMult, 18);
          this.projectiles.push({
            id: nextUid('p'), owner: 'hero', x: hx + dir * 18, y: hy, vx: dir * 500, vy: 0,
            radius: 15, damage: dmg, color: '#ef4444', glow: '#fde047', shape: 'blade_wave',
            pierce: 14, hitIds: new Set(), life: 1.25, gravity: 0, isCrit, trailColor: '#f97316',
          });
        }
        for (let i = 0; i < 8; i++) {
          const tx = cx + (i - 3.5) * 44;
          const { dmg, isCrit } = this.rollHeroDamage(2.0 * fMult, 16);
          this.projectiles.push({
            id: nextUid('p'), owner: 'hero', x: tx - f * 25, y: GROUND_Y - 255 - i * 24,
            vx: f * 58, vy: 470, radius: 13, damage: dmg, color: '#dc2626', glow: '#fde047',
            shape: 'meteor', pierce: 1, hitIds: new Set(), life: 1.6, gravity: 180, explodeRadius: 84, isCrit, trailColor: '#f97316',
          });
        }
        break;
      }
      case 'fusion_cosmic_singularity': {
        sfx.playExplosion();
        for (const en of this.enemies) {
          en.slowTimer = Math.max(en.slowTimer, 5.0);
          en.stunTimer = Math.max(en.stunTimer, 2.2);
        }
        for (const dir of [-1, 1] as const) {
          const endX = Math.max(0, Math.min(WORLD_WIDTH, hx + dir * 420));
          this.beams.push({ x1: hx, y1: hy, x2: endX, y2: hy, color: '#38bdf8', glow: '#fde047', width: 22, life: 0.5, maxLife: 0.5 });
        }
        const cx = nearest ? nearest.x : hx + f * 120;
        for (let i = 0; i < 10; i++) {
          const tx = cx + (i - 4.5) * 44;
          const { dmg, isCrit } = this.rollHeroDamage(2.1 * fMult, 22);
          this.projectiles.push({
            id: nextUid('p'), owner: 'hero', x: tx, y: GROUND_Y - 250 - (i % 4) * 26,
            vx: f * 35, vy: 455, radius: 12, damage: dmg, color: i % 2 === 0 ? '#38bdf8' : '#c084fc',
            glow: '#fde047', shape: 'meteor', pierce: 1, hitIds: new Set(), life: 1.6, gravity: 170,
            explodeRadius: 78, isCrit, trailColor: '#fde047',
          });
        }
        break;
      }
      case 'fusion_hurricane_volley': {
        sfx.playExplosion();
        const cx = nearest ? nearest.x : hx + f * 120;
        this.zones.push({
          id: nextUid('z'), kind: 'vortex', x: cx, radius: 195, life: 4.8, maxLife: 4.8,
          tickTimer: 0.08, dmg: Math.round(this.stats.atk * 1.2 * fMult), color: '#10b981', glow: '#a7f3d0',
        });
        for (const dir of [-1, 1] as const) {
          this.beams.push({ x1: hx, y1: hy, x2: Math.max(0, Math.min(WORLD_WIDTH, hx + dir * 420)), y2: hy, color: '#06b6d4', glow: '#cffafe', width: 20, life: 0.44, maxLife: 0.44 });
        }
        for (let i = 0; i < 14; i++) {
          const tx = cx + (i - 6.5) * 30;
          const { dmg, isCrit } = this.rollHeroDamage(1.65 * fMult, 20);
          this.projectiles.push({
            id: nextUid('p'), owner: 'hero', x: tx, y: GROUND_Y - 255 - (i % 4) * 22,
            vx: f * 55, vy: 530, radius: 8, damage: dmg, color: '#10b981', glow: '#a7f3d0',
            shape: 'arrow', pierce: 4, hitIds: new Set(), life: 1.4, gravity: 180, isCrit, trailColor: '#6ee7b7',
          });
        }
        break;
      }
      case 'fusion_eclipse_execution': {
        sfx.playSlash();
        const targets = [...this.enemies].sort((a, b) => Math.abs(a.x - hx) - Math.abs(b.x - hx)).slice(0, 9);
        let prevX = hx;
        for (const en of targets) {
          this.beams.push({ x1: prevX, y1: hy, x2: en.x, y2: en.y - en.h * 0.5, color: '#be123c', glow: '#fda4af', width: 6, life: 0.34, maxLife: 0.34 });
          const { dmg, isCrit } = this.rollHeroDamage(2.9 * fMult, 32);
          this.damageEnemy(en, dmg, isCrit, f * 90, -90, '#fda4af');
          prevX = en.x;
        }
        for (let i = 0; i < 10; i++) {
          const { dmg, isCrit } = this.rollHeroDamage(1.35 * fMult, 25);
          this.projectiles.push({
            id: nextUid('p'), owner: 'hero', x: hx + f * 12, y: hy + (i - 4.5) * 6,
            vx: f * 560, vy: (i - 4.5) * 36, radius: 8, damage: dmg, color: '#f43f5e', glow: '#fecdd3',
            shape: 'knife', pierce: 4, hitIds: new Set(), life: 0.85, gravity: 0, isCrit,
            poisonDmg: Math.round(this.stats.atk * 0.55 * fMult), trailColor: '#be123c',
          });
        }
        break;
      }
      case 'fusion_divine_judgment': {
        sfx.playExplosion();
        const cx = nearest ? nearest.x : hx + f * 90;
        this.zones.push({
          id: nextUid('z'), kind: 'consecrate', x: cx, radius: 195, life: 5.2, maxLife: 5.2,
          tickTimer: 0.08, dmg: Math.round(this.stats.atk * 1.2 * fMult), color: '#facc15', glow: '#fef9c3',
        });
        for (let i = 0; i < 6; i++) {
          const { dmg, isCrit } = this.rollHeroDamage(1.85 * fMult, 16);
          this.orbitHammers.push({ angle: (Math.PI * 2 * i) / 6, dist: 68, life: 8.0, maxLife: 8.0, dmg, isCrit, hitTimers: new Map() });
        }
        for (let i = 0; i < 8; i++) {
          const tx = cx + (i - 3.5) * 48;
          this.beams.push({ x1: tx, y1: GROUND_Y - 260, x2: tx, y2: GROUND_Y, color: '#facc15', glow: '#ffffff', width: 20, life: 0.5, maxLife: 0.5 });
        }
        break;
      }
      case 'fusion_blood_moon_cleave': {
        sfx.playExplosion();
        const cx = nearest ? nearest.x : hx + f * 120;
        this.zones.push({
          id: nextUid('z'), kind: 'vortex', x: cx, radius: 205, life: 4.8, maxLife: 4.8,
          tickTimer: 0.08, dmg: Math.round(this.stats.atk * 1.3 * fMult), color: '#dc2626', glow: '#fca5a5',
        });
        for (const dir of [-1, 1] as const) {
          const { dmg, isCrit } = this.rollHeroDamage(2.85 * fMult, 20);
          this.projectiles.push({
            id: nextUid('p'), owner: 'hero', x: hx + dir * 16, y: hy, vx: dir * 500, vy: 0,
            radius: 16, damage: dmg, color: '#991b1b', glow: '#fca5a5', shape: 'blood_wave',
            pierce: 14, hitIds: new Set(), life: 1.2, gravity: 0, isCrit, trailColor: '#dc2626',
          });
        }
        this.hero.hp = Math.min(this.stats.maxHp, this.hero.hp + Math.round(this.stats.maxHp * 0.35));
        break;
      }
      case 'fusion_hyperion_barrage': {
        sfx.playExplosion();
        const cx = nearest ? nearest.x : hx + f * 125;
        this.zones.push({
          id: nextUid('z'), kind: 'napalm', x: cx, radius: 195, life: 5.0, maxLife: 5.0,
          tickTimer: 0.08, dmg: Math.round(this.stats.atk * 1.25 * fMult), color: '#06b6d4', glow: '#fde047',
        });
        for (const dir of [-1, 1] as const) {
          this.beams.push({ x1: hx, y1: hy, x2: Math.max(0, Math.min(WORLD_WIDTH, hx + dir * 420)), y2: hy, color: '#06b6d4', glow: '#e0f2fe', width: 22, life: 0.48, maxLife: 0.48 });
        }
        for (let i = 0; i < 8; i++) {
          const tx = cx + (i - 3.5) * 44;
          const { dmg, isCrit } = this.rollHeroDamage(2.35 * fMult, 18);
          this.projectiles.push({
            id: nextUid('p'), owner: 'hero', x: tx, y: GROUND_Y - 260 - i * 22,
            vx: 0, vy: 510, radius: 12, damage: dmg, color: '#0284c7', glow: '#fef08a',
            shape: 'shell', pierce: 1, hitIds: new Set(), life: 1.5, gravity: 180, explodeRadius: 84, isCrit, trailColor: '#67e8f9',
          });
        }
        break;
      }
      case 'fusion_primal_awakening': {
        sfx.playExplosion();
        for (let i = 0; i < 4; i++) {
          while (this.summons.length >= 10) this.summons.shift();
          const sx = Math.max(36, Math.min(WORLD_WIDTH - 36, hx + f * (24 + i * 24)));
          this.summons.push({
            id: nextUid('sum'), kind: 'spirit_wolf', x: sx, y: GROUND_Y, vx: f * 95, vy: -160,
            w: 28, h: 20, facing: f, atk: Math.round(this.stats.atk * 1.5 * fMult),
            speed: 240, attackRange: 46, ranged: false, attackCd: 0.16, attackAnim: 0,
            life: 24, maxLife: 24, runCycle: i * 1.2, color: '#059669', glow: '#fde047',
          });
        }
        this.hero.hp = Math.min(this.stats.maxHp, this.hero.hp + Math.round(this.stats.maxHp * 0.3));
        const cx = nearest ? nearest.x : hx + f * 120;
        for (let i = 0; i < 8; i++) {
          const tx = cx + (i - 3.5) * 42;
          const { dmg, isCrit } = this.rollHeroDamage(2.15 * fMult, 16);
          this.projectiles.push({
            id: nextUid('p'), owner: 'hero', x: tx, y: GROUND_Y - 250 - i * 22,
            vx: 0, vy: 440, radius: 13, damage: dmg, color: '#10b981', glow: '#fde047',
            shape: 'boulder', pierce: 1, hitIds: new Set(), life: 1.6, gravity: 230, explodeRadius: 76, isCrit, trailColor: '#6ee7b7',
          });
        }
        break;
      }
      case 'fusion_thousand_buddha': {
        sfx.playExplosion();
        const cx = nearest ? nearest.x : hx + f * 115;
        this.zones.push({
          id: nextUid('z'), kind: 'vortex', x: cx, radius: 200, life: 4.8, maxLife: 4.8,
          tickTimer: 0.08, dmg: Math.round(this.stats.atk * 1.2 * fMult), color: '#22d3ee', glow: '#fde047',
        });
        for (const dir of [-1, 1] as const) {
          this.beams.push({ x1: hx, y1: hy, x2: Math.max(0, Math.min(WORLD_WIDTH, hx + dir * 400)), y2: hy, color: '#0891b2', glow: '#fde047', width: 20, life: 0.48, maxLife: 0.48 });
        }
        for (let i = 0; i < 8; i++) {
          const tx = cx + (i - 3.5) * 44;
          this.addLightning(tx, GROUND_Y - 250, tx, GROUND_Y, '#fde047');
        }
        break;
      }
      case 'fusion_bifrost_descent': {
        sfx.playExplosion();
        const cx = nearest ? nearest.x : hx + f * 120;
        for (const dir of [-1, 1] as const) {
          this.beams.push({ x1: hx, y1: hy, x2: Math.max(0, Math.min(WORLD_WIDTH, hx + dir * 420)), y2: hy, color: '#a855f7', glow: '#fde047', width: 20, life: 0.48, maxLife: 0.48 });
        }
        for (let i = 0; i < 10; i++) {
          const tx = cx + (i - 4.5) * 38;
          const { dmg, isCrit } = this.rollHeroDamage(2.0 * fMult, 20);
          this.projectiles.push({
            id: nextUid('p'), owner: 'hero', x: tx, y: GROUND_Y - 255 - (i % 4) * 24,
            vx: f * 45, vy: 500, radius: 9, damage: dmg, color: '#a855f7', glow: '#fde047',
            shape: 'javelin', pierce: 2, hitIds: new Set(), life: 1.5, gravity: 180, explodeRadius: 72, isCrit, trailColor: '#fef08a',
          });
        }
        for (const en of this.enemies) {
          this.addLightning(en.x, GROUND_Y - 250, en.x, en.y - en.h * 0.5, '#fde047');
        }
        break;
      }
      case 'fusion_helios_nova': {
        sfx.playExplosion();
        const cx = nearest ? nearest.x : hx + f * 120;
        this.zones.push({
          id: nextUid('z'), kind: 'napalm', x: cx, radius: 210, life: 5.2, maxLife: 5.2,
          tickTimer: 0.08, dmg: Math.round(this.stats.atk * 1.3 * fMult), color: '#ea580c', glow: '#fef08a',
        });
        for (const dir of [-1, 1] as const) {
          this.beams.push({ x1: hx, y1: hy, x2: Math.max(0, Math.min(WORLD_WIDTH, hx + dir * 430)), y2: hy, color: '#f97316', glow: '#ffffff', width: 22, life: 0.5, maxLife: 0.5 });
        }
        for (let i = 0; i < 12; i++) {
          const tx = cx + (i - 5.5) * 40;
          const { dmg, isCrit } = this.rollHeroDamage(2.15 * fMult, 22);
          this.projectiles.push({
            id: nextUid('p'), owner: 'hero', x: tx, y: GROUND_Y - 255 - (i % 4) * 24,
            vx: f * 48, vy: 480, radius: 13, damage: dmg, color: i % 2 === 0 ? '#f97316' : '#dc2626',
            glow: '#fef08a', shape: 'drake_meteor', pierce: 1, hitIds: new Set(), life: 1.6, gravity: 180,
            explodeRadius: 84, isCrit, trailColor: '#fde047',
          });
        }
        break;
      }
      default: {
        // Universal Dynamic Dual-Effect Fusion: trigger empowered versions of BOTH combined skills!
        sfx.playExplosion();
        const adv = getActiveAdvancedClass(this.save);
        const classSkills = adv ? adv.skills : CLASS_META[this.save.heroClass].skills;
        const skA = classSkills.find((s) => s.id === fusion.firstSkillId);
        const skB = classSkills.find((s) => s.id === fusion.secondSkillId);
        if (skA && skB) {
          this.rings.push({ x: hx, y: hy, r: 14, maxR: 195, color: skB.glow, life: 0.48, maxLife: 0.48 });
          this.executeFusionComponent(skA, skB.glow, fMult, hx, hy, f, nearest);
          this.executeFusionComponent(skB, skA.glow, fMult, hx, hy, f, nearest);
        }
        break;
      }
    }

    this.bannerText = `${fusion.name.toUpperCase()}!`;
    this.bannerTimer = 1.6;
    this.spawnText(hx, hy - 48, fusion.name.toUpperCase(), fusion.glow, 13, true);
    this.combo += 5;
    this.comboTimer = 3.2;

    this.fusionReady = null;
    this.fusionReadyTimer = 0;
    this.fusionPrimedSkillId = null;
    this.fusionPrimedTimer = 0;
    this.fusionCooldown = 4.0;
    this.emitHud();
  }

  private executeFusionComponent(
    sk: SkillDef,
    partnerGlow: string,
    fMult: number,
    hx: number,
    hy: number,
    f: 1 | -1,
    nearest: EnemyEntity | null
  ) {
    const tag = sk.effectTag.toLowerCase();
    const id = sk.id.toLowerCase();
    const cx = nearest ? nearest.x : hx + f * 120;

    // Summon skills spawn empowered dual-tinted allies!
    if (tag.includes('summon') || tag.includes('boss ally') || id.includes('wolf') || id.includes('skeleton') || id.includes('golem')) {
      const isWolf = id.includes('wolf') || this.save.heroClass === 'druid';
      const isGolem = tag.includes('boss ally') || id.includes('golem');
      if (isGolem) {
        const oldIdx = this.summons.findIndex((s) => s.kind === 'bone_golem');
        if (oldIdx >= 0) this.summons.splice(oldIdx, 1);
        const gx = Math.max(46, Math.min(WORLD_WIDTH - 46, hx + f * 52));
        this.summons.push({
          id: nextUid('sum'), kind: 'bone_golem', x: gx, y: GROUND_Y, vx: 0, vy: -175,
          w: 42, h: 52, facing: f, atk: Math.round(this.stats.atk * 1.95 * fMult),
          speed: 122, attackRange: 68, ranged: false, attackCd: 0.25, attackAnim: 0,
          life: 24, maxLife: 24, runCycle: 0, color: sk.accent, glow: partnerGlow,
        });
        this.rings.push({ x: gx, y: GROUND_Y - 14, r: 8, maxR: 84, color: sk.accent, life: 0.45, maxLife: 0.45 });
      } else {
        for (let i = 0; i < 2; i++) {
          while (this.summons.length >= 9) this.summons.shift();
          const sx = Math.max(36, Math.min(WORLD_WIDTH - 36, hx + f * (28 + i * 32)));
          this.summons.push({
            id: nextUid('sum'),
            kind: isWolf ? 'spirit_wolf' : i % 2 === 1 ? 'skeleton_archer' : 'skeleton_warrior',
            x: sx, y: GROUND_Y, vx: f * 85, vy: -145,
            w: isWolf ? 32 : 22, h: isWolf ? 22 : 28, facing: f,
            atk: Math.round(this.stats.atk * 1.1 * fMult * 0.78),
            speed: isWolf ? 245 : i % 2 === 1 ? 140 : 185,
            attackRange: isWolf ? 46 : i % 2 === 1 ? 245 : 44,
            ranged: !isWolf && i % 2 === 1,
            attackCd: 0.2, attackAnim: 0, life: 22, maxLife: 22, runCycle: i,
            color: sk.accent, glow: partnerGlow,
          });
          this.rings.push({ x: sx, y: GROUND_Y - 10, r: 5, maxR: 44, color: sk.accent, life: 0.36, maxLife: 0.36 });
        }
      }
      return;
    }

    // Beam / Arc Lightning skills
    if (tag.includes('beam') || tag.includes('arc')) {
      const endX = Math.max(0, Math.min(WORLD_WIDTH, hx + f * 410));
      this.beams.push({ x1: hx + f * 12, y1: hy, x2: endX, y2: hy, color: sk.accent, glow: partnerGlow, width: 16, life: 0.42, maxLife: 0.42 });
      for (const en of this.enemies) {
        if (Math.sign(en.x - hx || f) === f && Math.abs(en.x - hx) < 415 && Math.abs(en.y - this.hero.y) < 74) {
          const { dmg, isCrit } = this.rollHeroDamage(2.05 * fMult, 16);
          this.damageEnemy(en, dmg, isCrit, f * 130, -90, partnerGlow);
          if (tag.includes('arc')) {
            this.addLightning(hx, hy - 14, en.x, en.y - en.h * 0.5, sk.accent);
          }
        }
      }
      return;
    }

    // Pull Vortex zones
    if (tag.includes('zone pull') || id.includes('vortex') || id.includes('cyclone')) {
      this.zones.push({
        id: nextUid('z'), kind: 'vortex', x: cx, radius: 155, life: 4.0, maxLife: 4.0,
        tickTimer: 0.08, dmg: Math.round(this.stats.atk * 0.85 * fMult), color: sk.accent, glow: partnerGlow,
      });
      return;
    }

    // Rain / Meteor / Storm / Artillery / Homing barrages
    if (
      tag.includes('rain') ||
      tag.includes('storm') ||
      tag.includes('meteor') ||
      tag.includes('artillery') ||
      tag.includes('skull') ||
      tag.includes('aoe fire') ||
      tag.includes('homing')
    ) {
      const shape = id.includes('arrow') || id.includes('rain')
        ? 'arrow'
        : id.includes('hammer')
        ? 'hammer'
        : id.includes('skull') || id.includes('harvest')
        ? 'skull'
        : id.includes('feather')
        ? 'feather'
        : id.includes('barrage')
        ? 'shell'
        : id.includes('bone')
        ? 'bone_spear'
        : 'meteor';
      const count = 8;
      for (let i = 0; i < count; i++) {
        const tx = cx + (i - (count - 1) / 2) * 42;
        const { dmg, isCrit } = this.rollHeroDamage(1.35 * fMult, 14);
        this.projectiles.push({
          id: nextUid('p'), owner: 'hero', x: tx - f * 25, y: GROUND_Y - 235 - (i % 3) * 28,
          vx: f * 48, vy: 420, radius: shape === 'meteor' ? 11 : 7, damage: dmg,
          color: sk.accent, glow: partnerGlow, shape, pierce: shape === 'meteor' ? 1 : 3,
          hitIds: new Set(), life: 1.5, gravity: 130, explodeRadius: shape === 'meteor' || shape === 'shell' ? 68 : undefined,
          isCrit, homing: tag.includes('homing') || shape === 'skull', trailColor: sk.accent,
        });
      }
      return;
    }

    // Ground Zones (DoT, Fire, Poison, Consecrate, Trap, Heal, Banner)
    if (tag.includes('zone') || id.includes('consecrat') || id.includes('fissure') || id.includes('blizzard')) {
      const isHeal = tag.includes('heal') || tag.includes('buff');
      const kind = tag.includes('fire') || id.includes('fissure') || id.includes('napalm')
        ? 'napalm'
        : id.includes('poison') || id.includes('entangle')
        ? 'poison'
        : id.includes('blizzard')
        ? 'blizzard'
        : id.includes('banner')
        ? 'banner'
        : id.includes('trap')
        ? 'trap'
        : 'consecrate';
      this.zones.push({
        id: nextUid('z'), kind, x: isHeal ? hx : cx, radius: 138, life: 4.4, maxLife: 4.4,
        tickTimer: 0.1, dmg: Math.round(this.stats.atk * 0.78 * fMult),
        heal: isHeal ? Math.round(this.stats.maxHp * 0.05) : undefined,
        color: sk.accent, glow: partnerGlow,
      });
      return;
    }

    // Buff / Barrier / Heal / Shield / Cloak / Orbit
    if (
      tag.includes('barrier') ||
      tag.includes('shield') ||
      tag.includes('heal') ||
      tag.includes('shd') ||
      tag.includes('def') ||
      tag.includes('fury') ||
      tag.includes('buff') ||
      tag.includes('cloak') ||
      tag.includes('mp gain') ||
      tag.includes('orbit') ||
      tag.includes('lifesteal')
    ) {
      const heal = Math.round(this.stats.maxHp * 0.22);
      const mpGain = Math.round(this.stats.maxMp * 0.24);
      this.hero.hp = Math.min(this.stats.maxHp, this.hero.hp + heal);
      this.hero.mp = Math.min(this.stats.maxMp, this.hero.mp + mpGain);
      this.hero.shield = Math.max(this.hero.shield, Math.round(this.stats.maxHp * 0.34));
      this.hero.shieldTimer = Math.max(this.hero.shieldTimer, 7.0);
      this.hero.powerBuffTimer = Math.max(this.hero.powerBuffTimer, 6.5);
      this.hero.armorBuffTimer = Math.max(this.hero.armorBuffTimer, 6.5);
      if (tag.includes('cloak')) this.hero.smokeTimer = Math.max(this.hero.smokeTimer, 4.0);
      if (tag.includes('orbit')) {
        for (let i = 0; i < 4; i++) {
          const { dmg, isCrit } = this.rollHeroDamage(1.15 * fMult, 12);
          this.orbitHammers.push({ angle: (Math.PI * 2 * i) / 4, dist: 54, life: 5.5, maxLife: 5.5, dmg, isCrit, hitTimers: new Map() });
        }
      }
      this.rings.push({ x: hx, y: hy, r: 8, maxR: 112, color: sk.accent, life: 0.42, maxLife: 0.42 });
      this.spawnText(hx, hy - 34, `+${heal} HP`, partnerGlow, 10, false);
      return;
    }

    // Dash / Blink / Rush / Spin / Frenzy / Leap
    if (
      tag.includes('blink') ||
      tag.includes('rush') ||
      tag.includes('dash') ||
      tag.includes('evade') ||
      tag.includes('leap') ||
      tag.includes('crash') ||
      tag.includes('dive') ||
      tag.includes('frenzy') ||
      tag.includes('spin aoe') ||
      tag.includes('cyclone') ||
      tag.includes('execute')
    ) {
      const targets = [...this.enemies].sort((a, b) => Math.abs(a.x - hx) - Math.abs(b.x - hx)).slice(0, 5);
      this.slashes.push({ x: hx + f * 24, y: hy, facing: f, radius: 78, color: sk.accent, glow: partnerGlow, life: 0.24, maxLife: 0.24, spin: true });
      let prevX = hx;
      for (const en of targets) {
        this.hero.afterimages.push({ x: prevX, y: GROUND_Y, facing: f, life: 0.3 });
        this.beams.push({ x1: prevX, y1: hy, x2: en.x, y2: en.y - en.h * 0.5, color: sk.accent, glow: partnerGlow, width: 4, life: 0.22, maxLife: 0.22 });
        const { dmg, isCrit } = this.rollHeroDamage(1.85 * fMult, 18);
        this.damageEnemy(en, dmg, isCrit, f * 95, -90, partnerGlow);
        prevX = en.x;
      }
      if (targets.length === 0) {
        this.hero.dashTimer = 0.2;
        this.hero.dashVx = f * 440;
      }
      return;
    }

    // Burst / AoE / Freeze / Stun / Quake / Explode / Knockback / Hex
    if (
      tag.includes('freeze') ||
      tag.includes('stun') ||
      tag.includes('quake') ||
      tag.includes('explode') ||
      tag.includes('hex') ||
      tag.includes('knockback') ||
      tag.includes('mega') ||
      tag.includes('blast')
    ) {
      const rad = 185;
      this.rings.push({ x: hx, y: hy, r: 10, maxR: rad, color: sk.accent, life: 0.44, maxLife: 0.44 });
      for (const en of this.enemies) {
        if (Math.hypot(en.x - hx, en.y - this.hero.y) < rad) {
          const { dmg, isCrit } = this.rollHeroDamage(1.9 * fMult, 16);
          this.damageEnemy(en, dmg, isCrit, (en.x >= hx ? 1 : -1) * 145, -110, partnerGlow);
          if (tag.includes('freeze')) en.slowTimer = Math.max(en.slowTimer, 3.2);
          if (tag.includes('stun') || tag.includes('quake') || tag.includes('blast')) {
            en.stunTimer = Math.max(en.stunTimer, 1.4);
          }
        }
      }
      return;
    }

    // Default: Empowered dual-direction Piercing Projectile Wave
    const shape = id.includes('arrow') || id.includes('volley') || id.includes('snipe')
      ? 'arrow'
      : id.includes('knife') || id.includes('knives')
      ? 'knife'
      : id.includes('bone')
      ? 'bone_spear'
      : id.includes('axe')
      ? 'axe'
      : id.includes('scythe')
      ? 'scythe_wave'
      : id.includes('ice')
      ? 'ice_shard'
      : id.includes('lance') || id.includes('throw')
      ? 'javelin'
      : id.includes('shot') || id.includes('bullet')
      ? 'bullet'
      : id.includes('holy') || id.includes('chi')
      ? 'holy_wave'
      : 'blade_wave';
    for (const dir of [-1, 1] as const) {
      const { dmg, isCrit } = this.rollHeroDamage(1.85 * fMult, 16);
      this.projectiles.push({
        id: nextUid('p'), owner: 'hero', x: hx + dir * 16, y: hy, vx: dir * 480, vy: 0,
        radius: 12, damage: dmg, color: sk.accent, glow: partnerGlow, shape,
        pierce: 12, hitIds: new Set(), life: 1.2, gravity: 0, isCrit, trailColor: partnerGlow,
      });
    }
  }

  private addLightning(x1: number, y1: number, x2: number, y2: number, color: string) {
    const pts: { x: number; y: number }[] = [{ x: x1, y: y1 }];
    const segs = 6;
    for (let i = 1; i < segs; i++) {
      const t = i / segs;
      pts.push({
        x: x1 + (x2 - x1) * t + (Math.random() - 0.5) * 22,
        y: y1 + (y2 - y1) * t + (Math.random() - 0.5) * 22,
      });
    }
    pts.push({ x: x2, y: y2 });
    this.lightnings.push({ points: pts, color, life: 0.18, maxLife: 0.18 });
  }

  private findNearestEnemy(maxDist: number): EnemyEntity | null {
    let best: EnemyEntity | null = null;
    let bestD = maxDist;
    for (const en of this.enemies) {
      const d = Math.abs(en.x - this.hero.x);
      if (d < bestD) {
        bestD = d;
        best = en;
      }
    }
    return best;
  }

  private damageEnemy(
    en: EnemyEntity,
    dmg: number,
    isCrit: boolean,
    kbX: number,
    kbY: number,
    tint?: string
  ) {
    if (en.hp <= 0 || (en.revivingTimer ?? 0) > 0) return;
    // Active Guard Shield (Demon Guard / Royal Dreadknight) halves incoming dmg!
    const shielded = (en.shieldTimer ?? 0) > 0;
    const finalDmg = shielded ? Math.max(1, Math.round(dmg * 0.48)) : dmg;
    en.hp -= finalDmg;
    en.flashTimer = 0.09;
    const kbMult = en.isBoss ? 0.18 : shielded ? 0.35 : 1;
    en.vx += kbX * kbMult;
    en.vy = Math.min(en.vy, kbY * kbMult);

    this.combo += 1;
    this.comboTimer = 2.8;

    const color = shielded ? '#cbd5e1' : tint ?? (isCrit ? '#facc15' : '#f8fafc');
    this.spawnText(
      en.x + (Math.random() - 0.5) * 18,
      en.y - en.h - 4,
      shielded ? `BLOCK -${finalDmg}` : `-${finalDmg.toLocaleString()}`,
      color,
      isCrit && !shielded ? 15 : 10,
      isCrit && !shielded
    );

    sfx.playHit(isCrit && !shielded);
    if (isCrit && !shielded) {
      this.shakeMag = Math.max(this.shakeMag, 4.5);
      this.hitstopTimer = Math.max(this.hitstopTimer, 0.022);
    }

    for (let i = 0; i < (isCrit ? 8 : 4); i++) {
      this.particles.push({
        x: en.x,
        y: en.y - en.h * 0.55,
        vx: (Math.random() - 0.5) * 170 + kbX * 0.4,
        vy: -50 - Math.random() * 140,
        size: isCrit ? 4 : 3,
        color: shielded ? '#94a3b8' : isCrit ? '#fde047' : en.defective ? '#e879f9' : '#f43f5e',
        life: 0.25 + Math.random() * 0.18,
        maxLife: 0.43,
        gravity: 340,
      });
    }

    if (en.hp <= 0) {
      // Undead signature mechanic: Skeletons & Necromancers collapse and REVIVE 1x!
      const isSkeletonReviver =
        en.archetype === 'skeleton_warrior' ||
        en.archetype === 'skeleton_archer' ||
        en.archetype === 'necromancer';
      if (isSkeletonReviver && !en.resurrected && !en.isMajorBoss) {
        en.resurrected = true;
        en.revivingTimer = 1.65;
        en.hp = 1;
        en.vx = 0;
        en.vy = 0;
        en.stunTimer = 1.65;
        this.spawnText(en.x, en.y - en.h - 10, 'REVIVING...', '#c084fc', 10, false);
        this.rings.push({ x: en.x, y: en.y - 6, r: 6, maxR: 34, color: '#a855f7', life: 0.45, maxLife: 0.45 });
        for (let i = 0; i < 10; i++) {
          this.particles.push({
            x: en.x + (Math.random() - 0.5) * 18,
            y: en.y - 10,
            vx: (Math.random() - 0.5) * 140,
            vy: -40 - Math.random() * 90,
            size: 3.5,
            color: i % 2 === 0 ? '#e2e8f0' : '#c084fc',
            life: 0.4,
            maxLife: 0.4,
            gravity: 320,
          });
        }
        return;
      }
      this.onEnemyKilled(en);
    }
  }

  private onEnemyKilled(en: EnemyEntity) {
    this.stageKills += 1;
    this.save.totalKills += 1;
    if (en.defective) {
      this.stageDefective += 1;
      this.save.defectiveKills += 1;
    }
    if (en.isBoss) {
      this.save.bossKills += 1;
      this.shakeMag = Math.max(this.shakeMag, 12);
      sfx.playExplosion();
    }

    // Grant XP (Wisdom Scroll elixir grants +50% XP)
    const xpAmt = this.stageXpElixir ? Math.round(en.xpValue * 1.5) : en.xpValue;
    this.stageXpEarned += xpAmt;
    this.gainXp(xpAmt);

    // Flying pixel loot fountain!
    const goldMult = 1 + this.stats.goldFind / 100;
    const coinCount = en.isBoss ? 8 : en.defective ? 5 : 2 + Math.floor(Math.random() * 2);
    const totalGold = Math.round(en.goldValue * goldMult);
    const perCoin = Math.max(1, Math.round(totalGold / coinCount));
    for (let i = 0; i < coinCount; i++) {
      this.lootDrops.push({
        id: nextUid('l'),
        kind: 'gold',
        x: en.x,
        y: en.y - en.h * 0.5,
        vx: (Math.random() - 0.5) * 210,
        vy: -165 - Math.random() * 140,
        amount: perCoin,
        color: '#fbbf24',
        life: 24,
        grounded: false,
      });
    }

    // Diamond drop (scarce resource!)
    const isMajorBoss = en.isBoss && getLocation(this.locationId).isMajorBoss;
    const diaChance = en.isBoss ? 1.0 : en.defective ? 0.25 : 0.04;
    if (Math.random() < diaChance) {
      const amt = isMajorBoss
        ? 4 + Math.floor(Math.random() * 3)
        : en.isBoss
        ? 2 + Math.floor(Math.random() * 2)
        : 1;
      this.lootDrops.push({
        id: nextUid('l'),
        kind: 'diamond',
        x: en.x,
        y: en.y - en.h * 0.5,
        vx: (Math.random() - 0.5) * 190,
        vy: -200 - Math.random() * 110,
        amount: amt,
        color: '#38bdf8',
        life: 24,
        grounded: false,
      });
    }

    // HP / MP recovery orbs (trimmed so Shop Potions stay vital)
    if (Math.random() < 0.12 || en.isBoss) {
      this.lootDrops.push({
        id: nextUid('l'),
        kind: Math.random() < 0.58 ? 'orb_hp' : 'orb_mp',
        x: en.x,
        y: en.y - 14,
        vx: (Math.random() - 0.5) * 140,
        vy: -180,
        amount: 1,
        color: '#4ade80',
        life: 16,
        grounded: false,
      });
    }

    // Gem drop
    const gemChance = en.isBoss ? 0.65 : en.defective ? 0.22 : 0.045;
    if (Math.random() < gemChance) {
      const tier = isMajorBoss
        ? Math.min(3, 1 + Math.floor(this.locationId / 45))
        : en.isBoss
        ? Math.min(2, 1 + Math.floor(this.locationId / 60))
        : 1;
      const gem = generateGem(tier);
      this.lootDrops.push({
        id: nextUid('l'),
        kind: 'gem',
        x: en.x,
        y: en.y - en.h * 0.5,
        vx: (Math.random() - 0.5) * 200,
        vy: -220 - Math.random() * 90,
        amount: 1,
        gem,
        color: '#a855f7',
        life: 24,
        grounded: false,
      });
    }

    // Equipment drop! (Hardcore Darkrise pacing)
    const dropChance = isMajorBoss ? 0.9 : en.isBoss ? 0.55 : en.defective ? 0.22 : 0.06;
    if (Math.random() < dropChance) {
      const loc = getLocation(this.locationId);
      const item = generateItem(
        loc.enemyLevel + DIFFICULTY_META[this.difficulty].levelOffset,
        this.difficulty,
        {
          heroClass: Math.random() < 0.35 ? this.save.heroClass : undefined,
          rarityBonus: isMajorBoss ? 0.3 : en.isBoss ? 0.18 : en.defective ? 0.1 : 0,
        }
      );
      this.lootDrops.push({
        id: nextUid('l'),
        kind: 'item',
        x: en.x,
        y: en.y - en.h * 0.5,
        vx: (Math.random() - 0.5) * 220,
        vy: -245 - Math.random() * 100,
        amount: 1,
        item,
        color: RARITY_COLOR[item.rarity],
        life: 30,
        grounded: false,
      });
      if (item.rarity === 'legendary' || item.rarity === 'unique') {
        const label = item.rarity === 'unique' ? 'MYTHIC DROP!' : 'LEGENDARY DROP!';
        this.spawnText(en.x, en.y - en.h - 24, label, RARITY_COLOR[item.rarity], 14, true);
        this.rings.push({
          x: en.x,
          y: en.y - en.h * 0.4,
          r: 8,
          maxR: 96,
          color: RARITY_COLOR[item.rarity],
          life: 0.65,
          maxLife: 0.65,
        });
        sfx.playLevelUp();
      }
    }

    // Tiered Skill Book drop! (Steep rarity curve — primary source of Skill Points!)
    const bookSource = isMajorBoss
      ? 'major_boss'
      : en.isBoss
      ? 'boss'
      : en.isMiniBoss
      ? 'mini_boss'
      : en.defective
      ? 'defective'
      : 'normal';
    const bookRarity = rollSkillBookDrop(this.difficulty, bookSource);
    if (bookRarity) {
      this.lootDrops.push({
        id: nextUid('l'),
        kind: 'book',
        x: en.x,
        y: en.y - en.h * 0.5,
        vx: (Math.random() - 0.5) * 190,
        vy: -255 - Math.random() * 90,
        amount: 1,
        bookRarity,
        color: RARITY_COLOR[bookRarity],
        life: 32,
        grounded: false,
      });
      if (bookRarity === 'rare' || bookRarity === 'epic' || bookRarity === 'legendary' || bookRarity === 'unique') {
        this.spawnText(
          en.x,
          en.y - en.h - 38,
          `${RARITY_META[bookRarity].label.toUpperCase()} BOOK!`,
          RARITY_COLOR[bookRarity],
          bookRarity === 'unique' || bookRarity === 'legendary' ? 14 : 11,
          true
        );
        this.rings.push({
          x: en.x,
          y: en.y - en.h * 0.4,
          r: 8,
          maxR: 92,
          color: RARITY_COLOR[bookRarity],
          life: 0.65,
          maxLife: 0.65,
        });
        sfx.playLevelUp();
      }
    }

    // Big death burst
    for (let i = 0; i < (en.isBoss ? 28 : 14); i++) {
      this.particles.push({
        x: en.x,
        y: en.y - en.h * 0.5,
        vx: (Math.random() - 0.5) * 240,
        vy: -60 - Math.random() * 210,
        size: 3 + Math.random() * 4,
        color: en.defective ? (i % 2 === 0 ? '#e879f9' : '#facc15') : '#ef4444',
        life: 0.45 + Math.random() * 0.3,
        maxLife: 0.75,
        gravity: 380,
      });
    }
  }

  private gainXp(amount: number) {
    this.save.xp += amount;
    while (this.save.xp >= this.save.xpToNext) {
      this.save.xp -= this.save.xpToNext;
      this.save.level += 1;
      this.save.xpToNext = Math.round(120 * Math.pow(this.save.level, 1.38));
      this.stats = computeHeroStats(this.save);
      this.hero.hp = this.stats.maxHp;
      this.hero.mp = this.stats.maxMp;
      this.spawnText(this.hero.x, this.hero.y - 44, `LEVEL ${this.save.level}!`, '#fde047', 15, true);
      this.rings.push({ x: this.hero.x, y: this.hero.y - 16, r: 10, maxR: 90, color: '#fde047', life: 0.55, maxLife: 0.55 });
      sfx.playLevelUp();
    }
  }

  private damageHero(rawDmg: number, sourceX: number) {
    if (this.hero.invulnTimer > 0) return;
    if (this.hero.smokeTimer > 0 && Math.random() < 0.55) {
      this.spawnText(this.hero.x, this.hero.y - 36, 'DODGE', '#cbd5e1', 10, false);
      return;
    }

    const effectiveArmor =
      this.stats.armor *
      (this.hero.armorBuffTimer > 0 ? 1.55 : 1) *
      (this.stageDefElixir ? 1.45 : 1);
    const mitigation = 1 - Math.min(0.75, effectiveArmor / (effectiveArmor + 140 + this.save.level * 12));
    let dmg = Math.max(1, Math.round(rawDmg * mitigation));

    if (this.hero.shield > 0) {
      const absorbed = Math.min(this.hero.shield, dmg);
      this.hero.shield -= absorbed;
      dmg -= absorbed;
    }

    if (dmg > 0) {
      this.hero.hp = Math.max(0, this.hero.hp - dmg);
      this.spawnText(this.hero.x, this.hero.y - 36, `-${dmg}`, '#f87171', 12, false);
      this.shakeMag = Math.max(this.shakeMag, 5);
      sfx.playHurt();
    } else {
      this.spawnText(this.hero.x, this.hero.y - 36, 'ABSORBED', '#c084fc', 9, false);
    }

    this.hero.flashTimer = 0.14;
    this.hero.invulnTimer = 0.42;
    const kbDir = this.hero.x >= sourceX ? 1 : -1;
    this.hero.vx = kbDir * 120;
    this.hero.vy = Math.min(this.hero.vy, -110);
    this.hero.onGround = false;

    if (this.hero.hp <= 0) {
      this.autoCollectAllLoot();
      this.mode = 'defeat';
      this.callbacks.onSaveMutated(this.save);
      this.callbacks.onStageEnd('defeat', this.buildHud());
    }
  }

  private autoCollectAllLoot() {
    for (const l of this.lootDrops) {
      this.collectLoot(l, true);
    }
    this.lootDrops = [];
  }

  private collectLoot(l: LootDrop, silent = false) {
    if (l.kind === 'gold') {
      this.save.gold += l.amount;
      this.stageLootGold += l.amount;
      if (!silent) sfx.playCoin();
    } else if (l.kind === 'diamond') {
      this.save.diamonds += l.amount;
      this.stageLootDiamonds += l.amount;
      if (!silent) sfx.playLoot();
    } else if (l.kind === 'orb_hp') {
      this.hero.hp = Math.min(this.stats.maxHp, this.hero.hp + Math.round(this.stats.maxHp * 0.12));
      if (!silent) this.spawnText(this.hero.x, this.hero.y - 34, '+HP', '#4ade80', 9, false);
    } else if (l.kind === 'orb_mp') {
      this.hero.mp = Math.min(this.stats.maxMp, this.hero.mp + Math.round(this.stats.maxMp * 0.2));
      if (!silent) this.spawnText(this.hero.x, this.hero.y - 34, '+MP', '#38bdf8', 9, false);
    } else if (l.kind === 'gem' && l.gem) {
      this.save.gems.push(l.gem);
      this.stageLootGems.push(l.gem);
      if (!silent) {
        this.spawnText(this.hero.x, this.hero.y - 40, `+GEM`, '#c084fc', 10, false);
        sfx.playLoot();
      }
    } else if (l.kind === 'book' && l.bookRarity) {
      const r = l.bookRarity;
      this.save.skillBooks = {
        ...(this.save.skillBooks ?? {}),
        [r]: (this.save.skillBooks?.[r] ?? 0) + 1,
      };
      this.stageLootBooks.push(r);
      if (!silent) {
        const meta = SKILL_BOOK_META[r];
        this.spawnText(
          this.hero.x,
          this.hero.y - 46,
          `+${meta.shortName} (+${meta.sp} SP)`,
          RARITY_COLOR[r],
          r === 'unique' || r === 'legendary' ? 12 : 10,
          r === 'unique' || r === 'legendary' || r === 'epic'
        );
        if (r === 'legendary' || r === 'unique' || r === 'epic') sfx.playLevelUp();
        else sfx.playLoot();
      }
    } else if (l.kind === 'item' && l.item) {
      if (this.save.inventory.length < 48) {
        this.save.inventory.push(l.item);
        this.stageLootItems.push(l.item);
        const isHigh = l.item.rarity === 'legendary' || l.item.rarity === 'unique';
        if (!silent) {
          this.spawnText(
            this.hero.x,
            this.hero.y - 44,
            isHigh ? `${l.item.rarity === 'unique' ? 'MYTHIC' : 'LEGENDARY'}: ${l.item.name}` : l.item.name,
            RARITY_COLOR[l.item.rarity],
            isHigh ? 11 : 9,
            isHigh
          );
          if (isHigh) sfx.playLevelUp();
          else sfx.playLoot();
        }
      } else {
        // Bag full -> auto salvage using rarity table (gold + Forge Shards)
        const rMeta = RARITY_META[l.item.rarity];
        const goldGain = Math.round(rMeta.salvageGold * (1 + l.item.level * 0.12));
        const shardGain = rMeta.salvageShards;
        this.save.gold += goldGain;
        this.save.forgeShards = (this.save.forgeShards || 0) + shardGain;
        this.stageLootGold += goldGain;
        if (!silent) {
          this.spawnText(this.hero.x, this.hero.y - 44, `BAG FULL +${goldGain}g +${shardGain}✦`, '#94a3b8', 9, false);
        }
      }
    }
  }

  private spawnText(x: number, y: number, text: string, color: string, size: number, isCrit: boolean) {
    this.damageTexts.push({
      x,
      y,
      vy: isCrit ? -92 : -68,
      text,
      color,
      size,
      isCrit,
      life: isCrit ? 0.92 : 0.72,
      maxLife: isCrit ? 0.92 : 0.72,
    });
  }

  // ---- Main Simulation Tick ----
  private update(dt: number) {
    this.animTime += dt;
    for (const c of this.clouds) {
      c.x -= c.s * dt;
      if (c.x + c.w < -40) c.x = this.viewW + 60;
    }

    if (this.paused) return;

    if (this.hitstopTimer > 0) {
      this.hitstopTimer -= dt;
      return;
    }

    this.shakeMag = Math.max(0, this.shakeMag - dt * 28);
    if (this.bannerTimer > 0) {
      this.bannerTimer -= dt;
      if (this.bannerTimer <= 0) this.bannerText = null;
    }
    if (this.comboTimer > 0) {
      this.comboTimer -= dt;
      if (this.comboTimer <= 0) this.combo = 0;
    }
    if (this.fusionPrimedTimer > 0) {
      this.fusionPrimedTimer = Math.max(0, this.fusionPrimedTimer - dt);
      if (this.fusionPrimedTimer <= 0) this.fusionPrimedSkillId = null;
    }
    if (this.fusionReadyTimer > 0) {
      this.fusionReadyTimer = Math.max(0, this.fusionReadyTimer - dt);
      if (this.fusionReadyTimer <= 0) this.fusionReady = null;
    }
    if (this.fusionCooldown > 0) {
      this.fusionCooldown = Math.max(0, this.fusionCooldown - dt);
    }

    // Idle demo preview on title screen
    if (this.mode === 'title') {
      this.camX = 160 + Math.sin(this.animTime * 0.25) * 80;
      this.hero.x = this.camX + this.viewW * 0.42;
      this.hero.runCycle += dt * 4;
      this.hudTimer += dt;
      return;
    }

    if (this.mode !== 'battle' && this.mode !== 'town') {
      this.updateParticlesAndFx(dt);
      return;
    }

    // Cooldowns & buffs
    for (let i = 0; i < 5; i++) {
      if (this.skillCooldowns[i] > 0) {
        this.skillCooldowns[i] = Math.max(0, this.skillCooldowns[i] - dt);
      }
      if (this.skillHeld[i] && this.mode === 'battle') {
        this.tryCastSkill(i);
      }
    }

    this.hero.mp = Math.min(this.stats.maxMp, this.hero.mp + this.stats.mpRegen * dt);
    if (this.hero.shieldTimer > 0) {
      this.hero.shieldTimer -= dt;
      if (this.hero.shieldTimer <= 0) this.hero.shield = 0;
    }
    if (this.hero.powerBuffTimer > 0) this.hero.powerBuffTimer -= dt;
    if (this.hero.armorBuffTimer > 0) this.hero.armorBuffTimer -= dt;
    if (this.hero.smokeTimer > 0) this.hero.smokeTimer -= dt;
    if (this.hero.invulnTimer > 0) this.hero.invulnTimer -= dt;
    if (this.hero.flashTimer > 0) this.hero.flashTimer -= dt;
    if (this.hero.attackAnim > 0) this.hero.attackAnim -= dt;

    // Whirlwind ongoing spin
    if (this.hero.whirlTimer > 0) {
      this.hero.whirlTimer -= dt;
      this.hero.whirlTick -= dt;
      if (this.hero.whirlTick <= 0) {
        this.hero.whirlTick = 0.2;
        this.slashes.push({
          x: this.hero.x, y: this.hero.y - 16, facing: this.hero.facing,
          radius: 56, color: this.hero.whirlColor || '#fb923c', glow: this.hero.whirlGlow || '#fef08a', life: 0.16, maxLife: 0.16, spin: true,
        });
        sfx.playSlash();
        for (const en of this.enemies) {
          if (Math.hypot(en.x - this.hero.x, en.y - this.hero.y) < 76) {
            const { dmg, isCrit } = this.rollHeroDamage(1.02 * (this.hero.whirlMult || 1));
            this.damageEnemy(en, dmg, isCrit, (en.x >= this.hero.x ? 1 : -1) * 70, -60, this.hero.whirlGlow || '#fef08a');
          }
        }
      }
    }

    // Rogue Death Blossom / Monk Flurry teleporting frenzy
    if (this.hero.blossomTimer > 0) {
      this.hero.blossomTimer -= dt;
      this.hero.blossomTick -= dt;
      if (this.hero.blossomTick <= 0) {
        this.hero.blossomTick = 0.18;
        const target = this.enemies[Math.floor(Math.random() * this.enemies.length)];
        if (target) {
          this.hero.afterimages.push({ x: this.hero.x, y: this.hero.y, facing: this.hero.facing, life: 0.28 });
          this.hero.x = Math.max(40, Math.min(WORLD_WIDTH - 40, target.x + (Math.random() < 0.5 ? -26 : 26)));
          this.hero.facing = target.x >= this.hero.x ? 1 : -1;
          this.slashes.push({
            x: target.x, y: target.y - target.h * 0.5, facing: this.hero.facing,
            radius: 44, color: this.hero.blossomColor || '#fb7185', glow: this.hero.blossomGlow || '#fef08a', life: 0.16, maxLife: 0.16,
          });
          const { dmg, isCrit } = this.rollHeroDamage(1.65 * (this.hero.blossomMult || 1), 30);
          this.damageEnemy(target, dmg, isCrit, this.hero.facing * 60, -90, this.hero.blossomGlow || '#fda4af');
          sfx.playSlash();
        }
      }
    }

    // Hero movement physics (slope-following + water wading + crate platform tops!)
    const prevHeroY = this.hero.y;
    const heroWater = this.getWaterAt(this.hero.x);
    const groundHere = this.getGroundY(this.hero.x);
    const waterSlow = heroWater && this.hero.y >= groundHere - 6 ? 0.84 : 1;
    const maxSpeed = 205 * this.stats.moveSpeed * waterSlow;

    if (this.hero.dashTimer > 0) {
      this.hero.dashTimer -= dt;
      this.hero.vx = this.hero.dashVx;
      this.hero.afterimages.push({ x: this.hero.x, y: this.hero.y, facing: this.hero.facing, life: 0.22 });
    } else {
      let move = 0;
      if (this.inputLeft) move -= 1;
      if (this.inputRight) move += 1;
      if (move !== 0) {
        this.hero.vx += (move * maxSpeed - this.hero.vx) * Math.min(1, dt * 16);
        this.hero.facing = move > 0 ? 1 : -1;
        this.hero.runCycle += dt * 11 * this.stats.moveSpeed * waterSlow;
      } else {
        this.hero.vx *= Math.pow(0.001, dt);
        if (Math.abs(this.hero.vx) < 4) this.hero.vx = 0;
      }
    }

    if (this.crateSwingCd > 0) this.crateSwingCd -= dt;
    if (this.hero.attackAnim > 0 && this.crateSwingCd <= 0 && this.mode === 'battle') {
      let hitAnyCrate = false;
      for (const c of this.crates) {
        if (c.broken) continue;
        if (Math.abs(c.x - this.hero.x) < 62 && Math.abs(c.y - this.hero.y) < 48) {
          this.damageCrate(c, Math.max(12, Math.round(this.stats.atk * 0.8)));
          hitAnyCrate = true;
        }
      }
      if (hitAnyCrate) this.crateSwingCd = 0.24;
    }

    // Check landing surface: unbroken crate top or sloped ground
    let surfaceY = this.getGroundY(this.hero.x);
    if (this.mode === 'battle' && this.hero.vy >= 0) {
      for (const c of this.crates) {
        if (c.broken) continue;
        const topY = c.y - c.h;
        if (Math.abs(this.hero.x - c.x) < c.w * 0.55 + 8 && prevHeroY <= topY + 6 && topY < surfaceY) {
          surfaceY = topY;
        }
      }
    }

    if (this.hero.y < surfaceY - 1 || this.hero.vy < 0) {
      this.hero.onGround = false;
    }
    if (!this.hero.onGround) {
      this.hero.coyoteTimer = Math.max(0, this.hero.coyoteTimer - dt);
      this.hero.vy += GRAVITY * dt * (this.inputJumpHeld && this.hero.vy < 0 ? 0.85 : 1);
    }

    this.hero.x += this.hero.vx * dt;
    this.hero.y += this.hero.vy * dt;

    if (this.hero.y < 36) {
      this.hero.y = 36;
      if (this.hero.vy < 0) this.hero.vy = 0;
    }

    const maxX = this.mode === 'town' ? 760 : WORLD_WIDTH - 28;
    this.hero.x = Math.max(28, Math.min(maxX, this.hero.x));

    // Recompute surface at new X so uphill climbing feels instantaneous & smooth!
    let nextSurfaceY = this.getGroundY(this.hero.x);
    if (this.mode === 'battle' && this.hero.vy >= 0) {
      for (const c of this.crates) {
        if (c.broken) continue;
        const topY = c.y - c.h;
        if (Math.abs(this.hero.x - c.x) < c.w * 0.55 + 8 && prevHeroY <= topY + 8 && topY < nextSurfaceY) {
          nextSurfaceY = topY;
        }
      }
    }

    // Stick gently to downhill slopes when already grounded
    if (this.hero.onGround && this.hero.vy >= 0 && Math.abs(this.hero.y - nextSurfaceY) <= 14) {
      this.hero.y = nextSurfaceY;
    }

    const nowWater = this.getWaterAt(this.hero.x);
    if (this.hero.y >= nextSurfaceY) {
      if (!this.hero.onGround && this.hero.vy > 180) {
        if (nowWater) {
          this.spawnWaterSplash(this.hero.x, nowWater.surfaceY, 9);
        } else {
          for (let i = 0; i < 4; i++) {
            this.particles.push({
              x: this.hero.x + (Math.random() - 0.5) * 14, y: nextSurfaceY,
              vx: (Math.random() - 0.5) * 60, vy: -20 - Math.random() * 25,
              size: 3, color: '#94a3b8', life: 0.2, maxLife: 0.2, gravity: 80,
            });
          }
        }
      }
      this.hero.y = nextSurfaceY;
      this.hero.vy = 0;
      this.hero.onGround = true;
      this.hero.jumpsLeft = 2;
      this.hero.coyoteTimer = 0.1;
    }

    // Water wading splash particles
    const inWaterNow = Boolean(nowWater && this.hero.y >= nextSurfaceY - 4);
    if (inWaterNow !== this.heroInWater && nowWater) {
      this.spawnWaterSplash(this.hero.x, nowWater.surfaceY, 7);
    }
    this.heroInWater = inWaterNow;
    if (inWaterNow && nowWater && Math.abs(this.hero.vx) > 25) {
      this.heroWaterTick -= dt;
      if (this.heroWaterTick <= 0) {
        this.heroWaterTick = 0.18;
        this.spawnWaterSplash(this.hero.x, nowWater.surfaceY, 3);
      }
    }

    for (let i = this.hero.afterimages.length - 1; i >= 0; i--) {
      this.hero.afterimages[i].life -= dt;
      if (this.hero.afterimages[i].life <= 0) this.hero.afterimages.splice(i, 1);
    }

    // Camera smoothly follows hero
    const desiredCam = this.hero.x - this.viewW * (this.hero.facing === 1 ? 0.4 : 0.6);
    const maxCam = Math.max(0, (this.mode === 'town' ? 790 : WORLD_WIDTH) - this.viewW);
    const clampedCam = Math.max(0, Math.min(maxCam, desiredCam));
    this.camX += (clampedCam - this.camX) * Math.min(1, dt * 6.5);

    if (this.mode === 'battle') {
      this.updateBattle(dt);
    }

    this.updateParticlesAndFx(dt);

    this.hudTimer += dt;
    if (this.hudTimer >= 0.06) {
      this.hudTimer = 0;
      this.emitHud();
    }
  }

  private updateBattle(dt: number) {
    // Portal spawning cadence
    if (this.waveSpawnsLeft > 0) {
      this.portalSpawnTimer -= dt;
      if (this.portalSpawnTimer <= 0 && this.portals.length < 3) {
        this.spawnPortal();
        this.portalSpawnTimer = 3.6 + Math.random() * 2.2;
      }
    }

    // Update active portals
    for (let i = this.portals.length - 1; i >= 0; i--) {
      const p = this.portals[i];
      p.life += dt;
      p.spawnTimer -= dt;
      if (p.spawnTimer <= 0 && p.spawnsLeft > 0) {
        p.spawnsLeft -= 1;
        p.spawnTimer = 0.85;
        this.spawnEnemy(p.x + (Math.random() - 0.5) * 18, false);
      }
      if (p.life >= p.maxLife && p.spawnsLeft <= 0) {
        this.portals.splice(i, 1);
      }
    }

    // Update crates flash timers
    for (const c of this.crates) {
      if (c.flashTimer > 0) c.flashTimer -= dt;
    }

    // Update enemies (with unique archetype attacks + skeleton resurrection!)
    for (let i = this.enemies.length - 1; i >= 0; i--) {
      const en = this.enemies[i];
      if (en.hp <= 0 && (en.revivingTimer ?? 0) <= 0) {
        this.enemies.splice(i, 1);
        continue;
      }

      if (en.trailHp > en.hp) {
        en.trailHp = Math.max(en.hp, en.trailHp - en.maxHp * dt * 1.1);
      }
      if (en.flashTimer > 0) en.flashTimer -= dt;
      if (en.stunTimer > 0) en.stunTimer -= dt;
      if (en.slowTimer > 0) en.slowTimer -= dt;
      if (en.attackCd > 0) en.attackCd -= dt;
      if (en.attackTimer > 0) en.attackTimer -= dt;
      if (en.specialCd > 0) en.specialCd -= dt;
      if ((en.shieldTimer ?? 0) > 0) en.shieldTimer = Math.max(0, (en.shieldTimer ?? 0) - dt);
      if ((en.telegraphTimer ?? 0) > 0) en.telegraphTimer = Math.max(0, (en.telegraphTimer ?? 0) - dt);

      // Reviving bone-pile state (Skeletons / Necromancer revive 1x!)
      if ((en.revivingTimer ?? 0) > 0) {
        en.revivingTimer = Math.max(0, (en.revivingTimer ?? 0) - dt);
        en.y = this.getGroundY(en.x);
        if (Math.random() < 0.22) {
          this.particles.push({
            x: en.x + (Math.random() - 0.5) * 20,
            y: en.y - 4,
            vx: (Math.random() - 0.5) * 25,
            vy: -45 - Math.random() * 35,
            size: 2.5,
            color: '#c084fc',
            life: 0.35,
            maxLife: 0.35,
            gravity: -20,
          });
        }
        if (en.revivingTimer <= 0) {
          en.hp = Math.round(en.maxHp * (en.isBoss ? 0.36 : 0.48));
          en.trailHp = en.hp;
          en.stunTimer = 0.25;
          this.rings.push({ x: en.x, y: en.y - 8, r: 6, maxR: 44, color: '#c084fc', life: 0.38, maxLife: 0.38 });
          this.spawnText(en.x, en.y - en.h - 10, 'RISE!', '#e9d5ff', 11, true);
          sfx.playPortal();
        }
        continue;
      }

      if (en.poisonTimer > 0) {
        en.poisonTimer -= dt;
        en.poisonTick -= dt;
        if (en.poisonTick <= 0) {
          en.poisonTick = 0.55;
          this.damageEnemy(en, en.poisonDmg, false, 0, 0, '#84cc16');
          if (en.hp <= 0 && (en.revivingTimer ?? 0) <= 0) {
            this.enemies.splice(i, 1);
            continue;
          }
        }
      }

      const dx = this.hero.x - en.x;
      const dist = Math.abs(dx);
      const enWater = this.getWaterAt(en.x);
      const waterDrag = enWater ? 0.86 : 1;
      if ((en.chargeTimer ?? 0) <= 0) {
        en.facing = dx >= 0 ? 1 : -1;
      }
      const spdMult = (en.slowTimer > 0 ? 0.5 : 1) * waterDrag;
      const enGround = this.getGroundY(en.x);

      if (en.stunTimer <= 0) {
        // Active charge dash (Brute / Dreadknight / Halberd lunge)
        if ((en.chargeTimer ?? 0) > 0) {
          en.chargeTimer = Math.max(0, (en.chargeTimer ?? 0) - dt);
          const dir = en.chargeDir ?? en.facing;
          en.vx = dir * en.speed * 2.85;
          en.runCycle += dt * 18;
          if (dist < en.attackRange + 12 && Math.abs(this.hero.y - en.y) < en.h + 22 && en.attackCd <= 0) {
            en.attackCd = 0.75;
            this.damageHero(Math.round(en.atk * 1.25), en.x);
          }
          if (en.chargeTimer <= 0) {
            this.rings.push({ x: en.x, y: enGround - 4, r: 8, maxR: en.isBoss ? 84 : 58, color: en.faction === 'kingdom' ? '#fbbf24' : '#fb923c', life: 0.3, maxLife: 0.3 });
            this.shakeMag = Math.max(this.shakeMag, 3.5);
          }
        } else if (en.specialCd <= 0 && dist < 340) {
          // ==== SIGNATURE UNIQUE ENEMY ABILITIES ====
          const baseSpecCd = en.isBoss ? 3.2 : 4.4 + Math.random() * 1.8;
          if (en.archetype === 'skeleton_archer') {
            // 3-arrow bone fan volley!
            en.specialCd = baseSpecCd;
            en.telegraphTimer = 0.25;
            for (const angleDeg of [-14, 0, 14]) {
              const rad = (angleDeg * Math.PI) / 180;
              const spd = 270;
              this.projectiles.push({
                id: nextUid('ep'), owner: 'enemy', x: en.x, y: en.y - en.h * 0.6,
                vx: en.facing * Math.cos(rad) * spd, vy: Math.sin(rad) * spd - 45,
                radius: 4.5, damage: Math.round(en.atk * 0.8), color: '#e2e8f0', glow: '#38bdf8',
                shape: 'bone_spear', pierce: 1, hitIds: new Set(), life: 2.0, gravity: 70,
              });
            }
            this.spawnText(en.x, en.y - en.h - 10, 'VOLLEY!', '#cbd5e1', 8, false);
          } else if (en.archetype === 'necromancer') {
            // Dark summon + heal undead allies
            en.specialCd = baseSpecCd + 1.8;
            if (this.enemies.length < 18) {
              this.spawnEnemy(en.x + en.facing * 42, 'normal', 'skeleton_warrior');
              this.spawnText(en.x, en.y - en.h - 10, 'ARISE!', '#c084fc', 9, false);
            }
            for (const ally of this.enemies) {
              if (ally.faction === 'undead' && ally.hp > 0 && ally.hp < ally.maxHp && Math.abs(ally.x - en.x) < 150) {
                ally.hp = Math.min(ally.maxHp, ally.hp + Math.round(ally.maxHp * 0.14));
              }
            }
            this.rings.push({ x: en.x, y: en.y - 8, r: 8, maxR: 72, color: '#a855f7', life: 0.4, maxLife: 0.4 });
          } else if (en.archetype === 'goblin_shaman') {
            // Arcing toxic glob + heals nearby goblins
            en.specialCd = baseSpecCd;
            this.projectiles.push({
              id: nextUid('ep'), owner: 'enemy', x: en.x, y: en.y - en.h * 0.65,
              vx: en.facing * Math.min(240, Math.max(110, dist * 1.15)), vy: -220,
              radius: 6, damage: Math.round(en.atk * 0.9), color: '#84cc16', glow: '#fef08a',
              shape: 'grenade', pierce: 1, hitIds: new Set(), life: 2.2, gravity: 480, explodeRadius: 34,
            });
            for (const ally of this.enemies) {
              if (ally.faction === 'goblins' && ally.hp > 0 && ally.hp < ally.maxHp && Math.abs(ally.x - en.x) < 130) {
                ally.hp = Math.min(ally.maxHp, ally.hp + Math.round(ally.maxHp * 0.15));
                this.spawnText(ally.x, ally.y - ally.h - 6, '+HEAL', '#4ade80', 8, false);
              }
            }
          } else if (en.archetype === 'goblin_brute' || en.archetype === 'royal_halberd') {
            // Enraged charge / sweeping pike dash!
            en.specialCd = baseSpecCd;
            en.chargeTimer = 0.42;
            en.chargeDir = en.facing;
            en.telegraphTimer = 0.25;
            this.spawnText(en.x, en.y - en.h - 10, en.archetype === 'goblin_brute' ? 'CHARGE!' : 'LUNGE!', '#fbbf24', 8, false);
          } else if (en.archetype === 'goblin_scout' && en.y >= enGround - 2) {
            // Ambush leap lunge toward hero!
            en.specialCd = baseSpecCd * 0.85;
            en.vy = -310;
            en.vx = en.facing * 240;
          } else if (en.archetype === 'imp_fiend') {
            // High hop + fast fire spit
            en.specialCd = baseSpecCd * 0.8;
            if (en.y >= enGround - 2) en.vy = -300;
            const aimY = this.hero.y - 16 - (en.y - en.h * 0.5);
            const len = Math.hypot(dx, aimY) || 1;
            this.projectiles.push({
              id: nextUid('ep'), owner: 'enemy', x: en.x, y: en.y - en.h * 0.55,
              vx: (dx / len) * 245, vy: (aimY / len) * 245, radius: 5, damage: Math.round(en.atk * 0.85),
              color: '#f97316', glow: '#fde047', shape: 'fireball', pierce: 1, hitIds: new Set(), life: 1.8, gravity: 0,
            });
          } else if (en.archetype === 'demon_guard' || en.archetype === 'royal_dreadknight') {
            // Guard Shield (50% dmg reduction!) + shockwave slam
            en.specialCd = baseSpecCd + 1.0;
            en.shieldTimer = 2.2;
            this.rings.push({ x: en.x, y: en.y - 6, r: 8, maxR: en.isBoss ? 92 : 66, color: en.archetype === 'demon_guard' ? '#f43f5e' : '#fbbf24', life: 0.36, maxLife: 0.36 });
            this.spawnText(en.x, en.y - en.h - 10, 'GUARD!', '#fde047', 9, false);
            if (dist < (en.isBoss ? 92 : 66) && Math.abs(this.hero.y - en.y) < 36) {
              this.damageHero(Math.round(en.atk * 0.9), en.x);
            }
          } else if (en.archetype === 'demon_warlord') {
            // Hellfire meteor spread!
            en.specialCd = baseSpecCd;
            this.rings.push({ x: en.x, y: en.y - 6, r: 8, maxR: 88, color: '#ef4444', life: 0.4, maxLife: 0.4 });
            for (const vxOff of [-145, 0, 145]) {
              this.projectiles.push({
                id: nextUid('ep'), owner: 'enemy', x: en.x, y: en.y - en.h * 0.7,
                vx: en.facing * 90 + vxOff, vy: -245, radius: 6, damage: Math.round(en.atk * 0.9),
                color: '#dc2626', glow: '#fef08a', shape: 'fireball', pierce: 1, hitIds: new Set(), life: 2.1, gravity: 430,
              });
            }
            this.spawnText(en.x, en.y - en.h - 10, 'HELLFIRE!', '#fb7185', 9, false);
          } else if (en.archetype === 'royal_crossbow') {
            // Piercing triple bolt burst
            en.specialCd = baseSpecCd;
            for (let b = -1; b <= 1; b++) {
              this.projectiles.push({
                id: nextUid('ep'), owner: 'enemy', x: en.x, y: en.y - en.h * 0.55 + b * 7,
                vx: en.facing * 310, vy: b * 18, radius: 4, damage: Math.round(en.atk * 0.72),
                color: '#fde68a', glow: '#f59e0b', shape: 'arrow', pierce: 1, hitIds: new Set(), life: 1.9, gravity: 0,
              });
            }
            this.spawnText(en.x, en.y - en.h - 10, 'BURST!', '#fde68a', 8, false);
          } else {
            en.specialCd = baseSpecCd;
          }

          // Extra Mini-Boss / Boss pulse ring if close
          if (en.isMiniBoss && dist < 110 && en.specialCd >= baseSpecCd) {
            this.rings.push({ x: en.x, y: en.y - 6, r: 10, maxR: 96, color: '#facc15', life: 0.36, maxLife: 0.36 });
          }
        }

        if ((en.chargeTimer ?? 0) <= 0) {
          if (en.ranged) {
            if (dist > en.attackRange * 0.92) {
              en.vx += (en.facing * en.speed * spdMult - en.vx) * Math.min(1, dt * 6);
              en.runCycle += dt * 7;
            } else if (dist < 105) {
              en.vx += (-en.facing * en.speed * 0.55 * spdMult - en.vx) * Math.min(1, dt * 5);
              en.runCycle += dt * 5;
            } else {
              en.vx *= Math.pow(0.01, dt);
            }

            if (dist <= en.attackRange && en.attackCd <= 0) {
              en.attackCd = en.isBoss ? 1.5 : 2.1 + Math.random() * 0.8;
              en.attackTimer = 0.25;
              const aimY = this.hero.y - 16 - (en.y - en.h * 0.5);
              const aimLen = Math.hypot(dx, aimY) || 1;
              const pSpd = en.archetype === 'skeleton_archer' || en.archetype === 'royal_crossbow' ? 290 : 210;
              this.projectiles.push({
                id: nextUid('ep'),
                owner: 'enemy',
                x: en.x,
                y: en.y - en.h * 0.55,
                vx: (dx / aimLen) * pSpd,
                vy: (aimY / aimLen) * pSpd - 12,
                radius: 5,
                damage: en.atk,
                color: en.faction === 'undead' ? '#e2e8f0' : en.faction === 'goblins' ? '#fb923c' : '#f43f5e',
                glow: en.faction === 'undead' ? '#38bdf8' : '#fde047',
                shape: en.archetype === 'skeleton_archer' || en.archetype === 'royal_crossbow' ? 'arrow' : 'fireball',
                pierce: 1,
                hitIds: new Set(),
                life: 2.2,
                gravity: en.archetype === 'skeleton_archer' ? 35 : 0,
              });
            }
          } else {
            if (dist > en.attackRange * 0.72) {
              en.vx += (en.facing * en.speed * spdMult - en.vx) * Math.min(1, dt * 6);
              en.runCycle += dt * 8 * spdMult;
            } else {
              en.vx *= Math.pow(0.01, dt);
              if (en.attackCd <= 0 && Math.abs(this.hero.y - en.y) < en.h + 18) {
                en.attackCd = en.isBoss ? 1.05 : 1.3;
                en.attackTimer = 0.25;
                this.damageHero(en.atk, en.x);
              }
            }
          }
        }

        en.jumpCd -= dt;
        if (en.jumpCd <= 0 && en.y >= enGround - 2 && (en.archetype === 'imp_fiend' || en.archetype === 'goblin_scout')) {
          en.vy = -290;
          en.jumpCd = 2.6 + Math.random() * 2.4;
        }
      } else {
        en.vx *= Math.pow(0.01, dt);
      }

      en.vy += GRAVITY * dt;
      en.x += en.vx * dt;
      en.y += en.vy * dt;
      en.x = Math.max(24, Math.min(WORLD_WIDTH - 24, en.x));
      const newEnGround = this.getGroundY(en.x);
      if (en.y >= newEnGround) {
        en.y = newEnGround;
        en.vy = 0;
      }
    }

    // Update projectiles
    for (let i = this.projectiles.length - 1; i >= 0; i--) {
      const p = this.projectiles[i];
      p.life -= dt;
      if (p.homing && p.owner === 'hero' && this.enemies.length > 0) {
        let best: EnemyEntity | null = null;
        let bestD = 320;
        for (const en of this.enemies) {
          const d = Math.hypot(en.x - p.x, en.y - en.h * 0.5 - p.y);
          if (d < bestD) { bestD = d; best = en; }
        }
        if (best) {
          const dx = best.x - p.x;
          const dy = best.y - best.h * 0.5 - p.y;
          const len = Math.hypot(dx, dy) || 1;
          p.vx += ((dx / len) * 440 - p.vx) * Math.min(1, dt * 8);
          p.vy += ((dy / len) * 440 - p.vy) * Math.min(1, dt * 8);
        }
      }
      p.vy += p.gravity * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;

      if (p.trailColor && Math.random() < 0.65) {
        this.particles.push({
          x: p.x + (Math.random() - 0.5) * 4,
          y: p.y + (Math.random() - 0.5) * 4,
          vx: -p.vx * 0.08 + (Math.random() - 0.5) * 20,
          vy: -p.vy * 0.08 + (Math.random() - 0.5) * 20,
          size: p.radius >= 10 ? 3.5 : 2.5,
          color: p.trailColor,
          life: 0.2,
          maxLife: 0.2,
          gravity: 20,
        });
      }

      let remove = p.life <= 0 || p.x < 0 || p.x > WORLD_WIDTH;

      // Ground impact for falling projectiles / grenades / shells / hammers / skulls
      const hitsGround =
        p.shape === 'meteor' ||
        p.shape === 'drake_meteor' ||
        p.shape === 'astral_meteor' ||
        p.shape === 'hammer' ||
        p.shape === 'shell' ||
        p.shape === 'skull' ||
        p.shape === 'shadow_skull' ||
        p.shape === 'grenade' ||
        p.shape === 'boulder' ||
        ((p.shape === 'arrow' || p.shape === 'bone_spear' || p.shape === 'javelin') && p.vy > 180);
      const pGround = this.getGroundY(p.x);
      if (p.y >= pGround && hitsGround) {
        if (p.explodeRadius) {
          this.explodeAt(p.x, pGround - 8, p.explodeRadius, p.damage, Boolean(p.isCrit), p.color, p.stunDur);
        }
        remove = true;
      }

      if (!remove && p.owner === 'hero') {
        // Hero projectiles can smash wooden/iron/relic crates!
        for (const c of this.crates) {
          if (c.broken || p.hitIds.has(c.id)) continue;
          if (Math.abs(p.x - c.x) < c.w * 0.55 + p.radius && p.y > c.y - c.h - p.radius && p.y < c.y + p.radius) {
            p.hitIds.add(c.id);
            this.damageCrate(c, p.damage);
            if (p.pierce <= 1) {
              remove = true;
              break;
            }
          }
        }
      }

      if (!remove && p.owner === 'hero') {
        for (const en of this.enemies) {
          if (en.hp <= 0 || (en.revivingTimer ?? 0) > 0 || p.hitIds.has(en.id)) continue;
          const hit = Math.abs(p.x - en.x) < en.w * 0.55 + p.radius && p.y > en.y - en.h - p.radius && p.y < en.y + p.radius;
          if (hit) {
            p.hitIds.add(en.id);
            if (p.explodeRadius) {
              this.explodeAt(p.x, p.y, p.explodeRadius, p.damage, Boolean(p.isCrit), p.color, p.stunDur);
              remove = true;
              break;
            }
            const kb = p.shape === 'wave' || p.shape === 'holy_wave' || p.shape === 'blood_wave' ? Math.sign(p.vx || 1) * 200 : Math.sign(p.vx || 1) * 58;
            this.damageEnemy(en, p.damage, Boolean(p.isCrit), kb, -55);
            if (p.poisonDmg) {
              en.poisonTimer = 4.0;
              en.poisonDmg = p.poisonDmg;
              en.poisonTick = 0.4;
            }
            if (p.slowDur) en.slowTimer = Math.max(en.slowTimer, p.slowDur);
            if (p.stunDur) en.stunTimer = Math.max(en.stunTimer, p.stunDur);
            p.pierce -= 1;
            if (p.pierce <= 0) {
              remove = true;
              break;
            }
          }
        }
      } else if (!remove && p.owner === 'enemy') {
        const hitHero =
          Math.abs(p.x - this.hero.x) < this.hero.w * 0.5 + p.radius &&
          p.y > this.hero.y - this.hero.h &&
          p.y < this.hero.y;
        if (hitHero) {
          this.damageHero(p.damage, p.x);
          remove = true;
        }
      }

      if (remove) this.projectiles.splice(i, 1);
    }

    // Update persistent ground zones (Consecration, Blizzard, Poison Cloud, Banner, Trap, Vortex, Napalm, Smoke, Reticle)
    for (let i = this.zones.length - 1; i >= 0; i--) {
      const z = this.zones[i];
      z.life -= dt;
      z.tickTimer -= dt;
      if (z.tickTimer <= 0) {
        if (z.kind === 'consecrate') {
          z.tickTimer = 0.55;
          if (Math.abs(this.hero.x - z.x) < z.radius && z.heal) {
            this.hero.hp = Math.min(this.stats.maxHp, this.hero.hp + z.heal);
            this.spawnText(this.hero.x, this.hero.y - 34, `+${z.heal}`, '#4ade80', 8, false);
          }
          for (const en of this.enemies) {
            if (Math.abs(en.x - z.x) < z.radius) {
              this.damageEnemy(en, z.dmg, false, 0, -25, '#fef08a');
            }
          }
        } else if (z.kind === 'blizzard') {
          z.tickTimer = 0.42;
          this.particles.push({
            x: z.x + (Math.random() - 0.5) * z.radius * 1.8, y: GROUND_Y - 120 - Math.random() * 40,
            vx: -35, vy: 220, size: 3.5, color: '#cffafe', life: 0.6, maxLife: 0.6, gravity: 0,
          });
          for (const en of this.enemies) {
            if (Math.abs(en.x - z.x) < z.radius) {
              this.damageEnemy(en, z.dmg, false, 0, -10, '#67e8f9');
              en.slowTimer = Math.max(en.slowTimer, 2.0);
            }
          }
        } else if (z.kind === 'poison') {
          z.tickTimer = 0.5;
          for (const en of this.enemies) {
            if (Math.abs(en.x - z.x) < z.radius) {
              this.damageEnemy(en, z.dmg, false, 0, 0, '#bef264');
              en.poisonTimer = 3.0;
              en.poisonDmg = Math.max(en.poisonDmg, Math.round(z.dmg * 0.6));
              en.poisonTick = 0.5;
            }
          }
        } else if (z.kind === 'banner') {
          z.tickTimer = 0.9;
          if (Math.abs(this.hero.x - z.x) < z.radius && z.heal) {
            this.hero.hp = Math.min(this.stats.maxHp, this.hero.hp + z.heal);
            this.spawnText(this.hero.x, this.hero.y - 34, `+${z.heal}`, '#fde047', 8, false);
          }
        } else if (z.kind === 'trap') {
          z.tickTimer = 0.35;
          let sprung = false;
          for (const en of this.enemies) {
            if (Math.abs(en.x - z.x) < z.radius) {
              this.damageEnemy(en, z.dmg, true, 0, -80, '#fde047');
              en.stunTimer = Math.max(en.stunTimer, 1.5);
              sprung = true;
            }
          }
          if (sprung) z.life = Math.min(z.life, 0.35);
        } else if (z.kind === 'vortex') {
          z.tickTimer = 0.36;
          let hit = false;
          for (const en of this.enemies) {
            if (Math.abs(en.x - z.x) < z.radius) {
              const pull = Math.sign(z.x - en.x) * 95;
              this.damageEnemy(en, z.dmg, false, pull, -30, '#fda4af');
              hit = true;
            }
          }
          if (hit && z.heal) {
            this.hero.hp = Math.min(this.stats.maxHp, this.hero.hp + z.heal);
          }
        } else if (z.kind === 'napalm') {
          z.tickTimer = 0.42;
          this.particles.push({
            x: z.x + (Math.random() - 0.5) * z.radius * 1.7, y: GROUND_Y - 6,
            vx: (Math.random() - 0.5) * 30, vy: -80 - Math.random() * 50,
            size: 4, color: Math.random() < 0.5 ? '#f97316' : '#fde047', life: 0.35, maxLife: 0.35, gravity: -30,
          });
          for (const en of this.enemies) {
            if (Math.abs(en.x - z.x) < z.radius) {
              this.damageEnemy(en, z.dmg, false, 0, -15, '#fdba74');
            }
          }
        }
      }
      if (z.life <= 0) this.zones.splice(i, 1);
    }

    // Update orbiting Paladin blessed hammers
    for (let i = this.orbitHammers.length - 1; i >= 0; i--) {
      const h = this.orbitHammers[i];
      h.life -= dt;
      h.angle += dt * 7.5;
      h.dist += dt * 36;
      const hxPos = this.hero.x + Math.cos(h.angle) * h.dist;
      const hyPos = this.hero.y - 18 + Math.sin(h.angle) * h.dist * 0.52;
      for (const en of this.enemies) {
        if (en.hp <= 0) continue;
        const lastHit = h.hitTimers.get(en.id) ?? -1;
        if (lastHit > 0) {
          h.hitTimers.set(en.id, lastHit - dt);
          continue;
        }
        if (Math.hypot(hxPos - en.x, hyPos - (en.y - en.h * 0.5)) < en.w * 0.6 + 14) {
          h.hitTimers.set(en.id, 0.35);
          this.damageEnemy(en, h.dmg, h.isCrit, Math.sign(en.x - this.hero.x || 1) * 70, -60, '#fef08a');
        }
      }
      if (h.life <= 0) this.orbitHammers.splice(i, 1);
    }

    // Update allied summons (Necromancer Skeletons & Bone Golem, Druid Spirit Wolf)
    for (let i = this.summons.length - 1; i >= 0; i--) {
      const s = this.summons[i];
      s.life -= dt;
      if (s.life <= 0) {
        for (let p = 0; p < 6; p++) {
          this.particles.push({
            x: s.x + (Math.random() - 0.5) * 18, y: s.y - s.h * 0.5,
            vx: (Math.random() - 0.5) * 55, vy: -40 - Math.random() * 55,
            size: 3, color: s.glow, life: 0.35, maxLife: 0.35, gravity: 40,
          });
        }
        this.summons.splice(i, 1);
        continue;
      }
      if (s.attackCd > 0) s.attackCd -= dt;
      if (s.attackAnim > 0) s.attackAnim -= dt;

      // Pick nearest living enemy
      let target: EnemyEntity | null = null;
      let bestDist = 620;
      for (const en of this.enemies) {
        if (en.hp <= 0) continue;
        const d = Math.abs(en.x - s.x);
        if (d < bestDist) {
          bestDist = d;
          target = en;
        }
      }

      if (target) {
        const dx = target.x - s.x;
        const dist = Math.abs(dx);
        s.facing = dx >= 0 ? 1 : -1;
        if (s.stationary) {
          s.vx = 0;
          if (dist <= s.attackRange && s.attackCd <= 0) {
            s.attackCd = s.explosive ? 0.52 : 0.68;
            s.attackAnim = 0.2;
            const aimY = target.y - target.h * 0.5 - (s.y - s.h * 0.72);
            const len = Math.hypot(dx, aimY) || 1;
            this.projectiles.push({
              id: nextUid('sp'), owner: 'hero', x: s.x + s.facing * 10, y: s.y - s.h * 0.72,
              vx: (dx / len) * 460, vy: (aimY / len) * 460, radius: s.explosive ? 6 : 5,
              damage: s.atk, color: s.color, glow: s.glow, shape: 'orb',
              pierce: s.explosive ? 2 : 1, hitIds: new Set(), life: 1.1, gravity: 0,
              homing: true, explodeRadius: s.explosive ? 42 : undefined, trailColor: s.glow,
            });
          }
        } else if (s.ranged) {
          if (dist > s.attackRange * 0.88) {
            s.vx += (s.facing * s.speed - s.vx) * Math.min(1, dt * 8);
            s.runCycle += dt * 9;
          } else if (dist < 90) {
            s.vx += (-s.facing * s.speed * 0.6 - s.vx) * Math.min(1, dt * 6);
            s.runCycle += dt * 6;
          } else {
            s.vx *= Math.pow(0.01, dt);
          }
          if (dist <= s.attackRange && s.attackCd <= 0) {
            s.attackCd = s.kind === 'skeleton_mage' ? 1.18 : 1.05;
            s.attackAnim = 0.22;
            const aimY = target.y - target.h * 0.5 - (s.y - s.h * 0.6);
            const len = Math.hypot(dx, aimY) || 1;
            if (s.kind === 'skeleton_mage') {
              this.projectiles.push({
                id: nextUid('sp'), owner: 'hero', x: s.x + s.facing * 10, y: s.y - s.h * 0.65,
                vx: (dx / len) * 360, vy: (aimY / len) * 360, radius: 7,
                damage: s.atk, color: s.color, glow: s.glow, shape: 'orb',
                pierce: 3, hitIds: new Set(), life: 1.35, gravity: 0,
                explodeRadius: 38, trailColor: s.glow,
              });
              target.slowTimer = Math.max(target.slowTimer, 1.4);
            } else {
              this.projectiles.push({
                id: nextUid('sp'), owner: 'hero', x: s.x + s.facing * 10, y: s.y - s.h * 0.6,
                vx: (dx / len) * 390, vy: (aimY / len) * 390, radius: 5,
                damage: s.atk, color: '#2dd4bf', glow: '#f1f5f9', shape: 'bone_spear',
                pierce: 2, hitIds: new Set(), life: 1.25, gravity: 0, trailColor: '#5eead4',
              });
            }
          }
        } else {
          if (dist > s.attackRange * 0.78) {
            s.vx += (s.facing * s.speed - s.vx) * Math.min(1, dt * 9);
            s.runCycle += dt * (s.kind === 'spirit_wolf' || s.kind === 'alpha_wolf' ? 14 : s.kind === 'shadow_decoy' ? 13 : 9);
          } else {
            s.vx *= Math.pow(0.01, dt);
            if (s.attackCd <= 0) {
              s.attackCd =
                s.kind === 'bone_golem'
                  ? 1.25
                  : s.kind === 'death_knight'
                  ? 0.92
                  : s.kind === 'alpha_wolf'
                  ? 0.56
                  : s.kind === 'shadow_decoy'
                  ? 0.54
                  : s.kind === 'spirit_wolf'
                  ? 0.65
                  : 0.85;
              s.attackAnim = 0.24;
              if (s.kind === 'bone_golem') {
                const rad = s.explosive ? 105 : 88;
                this.rings.push({ x: s.x + s.facing * 18, y: GROUND_Y - 6, r: 8, maxR: rad, color: s.glow, life: 0.34, maxLife: 0.34 });
                this.shakeMag = Math.max(this.shakeMag, 4);
                for (const en of this.enemies) {
                  if (en.hp > 0 && Math.abs(en.x - s.x) < rad) {
                    this.damageEnemy(en, s.atk, false, s.facing * 130, -110, '#99f6e4');
                    en.stunTimer = Math.max(en.stunTimer, 0.75);
                    if (s.explosive) en.slowTimer = Math.max(en.slowTimer, 2.0);
                  }
                }
              } else if (s.kind === 'death_knight') {
                this.slashes.push({
                  x: s.x + s.facing * 18, y: s.y - s.h * 0.5, facing: s.facing,
                  radius: 40, color: s.color, glow: s.glow, life: 0.18, maxLife: 0.18,
                });
                for (const en of this.enemies) {
                  if (en.hp > 0 && Math.abs(en.x - (s.x + s.facing * 18)) < 68) {
                    const isCrit = Math.random() < 0.28;
                    this.damageEnemy(en, isCrit ? Math.round(s.atk * 1.55) : s.atk, isCrit, s.facing * 95, -75, s.glow);
                    en.stunTimer = Math.max(en.stunTimer, 0.45);
                  }
                }
              } else if (s.kind === 'alpha_wolf') {
                this.slashes.push({
                  x: s.x + s.facing * 16, y: s.y - s.h * 0.5, facing: s.facing,
                  radius: 34, color: s.color, glow: '#fde047', life: 0.15, maxLife: 0.15,
                });
                const isCrit = Math.random() < 0.36;
                this.damageEnemy(target, isCrit ? Math.round(s.atk * 1.65) : s.atk, isCrit, s.facing * 85, -55, '#fde047');
                s.hitCounter = (s.hitCounter ?? 0) + 1;
                if (s.hitCounter % 3 === 0) {
                  const healAmt = Math.round(this.stats.maxHp * 0.04);
                  this.hero.hp = Math.min(this.stats.maxHp, this.hero.hp + healAmt);
                  this.rings.push({ x: s.x, y: s.y - 14, r: 4, maxR: 40, color: '#4ade80', life: 0.28, maxLife: 0.28 });
                }
              } else {
                this.slashes.push({
                  x: s.x + s.facing * 14, y: s.y - s.h * 0.5, facing: s.facing,
                  radius: 26, color: s.color, glow: s.glow, life: 0.14, maxLife: 0.14,
                });
                const isCrit = Math.random() < (s.kind === 'shadow_decoy' ? 0.3 : 0.18);
                this.damageEnemy(target, isCrit ? Math.round(s.atk * 1.5) : s.atk, isCrit, s.facing * 65, -45, s.glow);
                if (s.kind === 'shadow_decoy' && s.explosive) {
                  target.poisonTimer = Math.max(target.poisonTimer, 3.0);
                  target.poisonDmg = Math.max(target.poisonDmg, Math.round(s.atk * 0.3));
                }
              }
            }
          }
        }
      } else {
        // Patrol near hero when no enemies are alive (turrets stay planted!)
        if (s.stationary) {
          s.vx = 0;
        } else {
          const desiredX = this.hero.x - this.hero.facing * (34 + (i % 3) * 26);
          const dx = desiredX - s.x;
          if (Math.abs(dx) > 18) {
            s.facing = dx >= 0 ? 1 : -1;
            s.vx += (s.facing * s.speed * 0.85 - s.vx) * Math.min(1, dt * 6);
            s.runCycle += dt * 7;
          } else {
            s.vx *= Math.pow(0.01, dt);
            s.facing = this.hero.facing;
          }
        }
      }

      s.vy += GRAVITY * dt;
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      s.x = Math.max(24, Math.min(WORLD_WIDTH - 24, s.x));
      const sGround = this.getGroundY(s.x);
      if (s.y >= sGround) {
        s.y = sGround;
        s.vy = 0;
      }
    }

    // Update bouncing loot drops with magnetic pull!
    for (let i = this.lootDrops.length - 1; i >= 0; i--) {
      const l = this.lootDrops[i];
      l.life -= dt;
      if (!l.grounded) {
        l.vy += 680 * dt;
        l.x += l.vx * dt;
        l.y += l.vy * dt;
        const lGround = this.getGroundY(l.x) - 5;
        if (l.y >= lGround) {
          l.y = lGround;
          if (Math.abs(l.vy) > 95) {
            l.vy = -l.vy * 0.42;
            l.vx *= 0.62;
          } else {
            l.vy = 0;
            l.vx = 0;
            l.grounded = true;
          }
        }
      }

      const dx = this.hero.x - l.x;
      const dy = this.hero.y - 14 - l.y;
      const dist = Math.hypot(dx, dy);
      if (dist < 110) {
        l.grounded = false;
        l.x += (dx / Math.max(1, dist)) * 340 * dt;
        l.y += (dy / Math.max(1, dist)) * 340 * dt;
      }
      if (dist < 22 || l.life <= 0) {
        this.collectLoot(l);
        this.lootDrops.splice(i, 1);
      }
    }

    // Wave progression & Stage Victory!
    if (this.waveSpawnsLeft <= 0 && this.portals.length === 0 && this.enemies.length === 0) {
      this.waveClearDelay += dt;
      if (this.waveClearDelay >= 1.1) {
        this.waveClearDelay = 0;
        if (this.wave < this.totalWaves) {
          this.startWave(this.wave + 1);
        } else {
          this.autoCollectAllLoot();
          const curUnlocked = this.save.unlockedLocation[this.difficulty];
          if (this.locationId >= curUnlocked && curUnlocked < 100) {
            this.save.unlockedLocation[this.difficulty] = Math.min(100, this.locationId + 1);
          }
          this.save.clearedCount[this.difficulty] = Math.max(
            this.save.clearedCount[this.difficulty],
            this.locationId
          );
          // Stage bonus chest rewards
          const loc = getLocation(this.locationId);
          const diff = DIFFICULTY_META[this.difficulty];
          const bonusGold = Math.round((55 + loc.enemyLevel * 14) * diff.lootMult);
          const bonusDia = loc.isMajorBoss ? 6 : loc.isBossStage ? 3 : 1;
          this.save.gold += bonusGold;
          this.save.diamonds += bonusDia;
          this.stageLootGold += bonusGold;
          this.stageLootDiamonds += bonusDia;
          this.mode = 'victory';
          sfx.playLevelUp();
          this.callbacks.onSaveMutated(this.save);
          this.callbacks.onStageEnd('victory', this.buildHud());
        }
      }
    }
  }

  private explodeAt(x: number, y: number, r: number, dmg: number, isCrit: boolean, color: string, stunDur?: number) {
    this.rings.push({ x, y, r: 8, maxR: r, color, life: 0.34, maxLife: 0.34 });
    this.shakeMag = Math.max(this.shakeMag, 6.5);
    sfx.playExplosion();
    for (let i = 0; i < 14; i++) {
      this.particles.push({
        x, y,
        vx: (Math.random() - 0.5) * 240,
        vy: -50 - Math.random() * 190,
        size: 3 + Math.random() * 4,
        color: i % 2 === 0 ? '#fef08a' : color,
        life: 0.38,
        maxLife: 0.38,
        gravity: 340,
      });
    }
    for (const en of this.enemies) {
      if (Math.hypot(en.x - x, en.y - en.h * 0.5 - y) <= r + en.w * 0.4) {
        this.damageEnemy(en, dmg, isCrit, (en.x >= x ? 1 : -1) * 120, -140);
        if (stunDur) en.stunTimer = Math.max(en.stunTimer, stunDur);
      }
    }
    for (const c of this.crates) {
      if (!c.broken && Math.hypot(c.x - x, c.y - c.h * 0.5 - y) <= r + c.w * 0.5) {
        this.damageCrate(c, dmg);
      }
    }
  }

  private updateParticlesAndFx(dt: number) {
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const pt = this.particles[i];
      pt.life -= dt;
      pt.vy += pt.gravity * dt;
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      if (pt.life <= 0) this.particles.splice(i, 1);
    }
    for (let i = this.damageTexts.length - 1; i >= 0; i--) {
      const t = this.damageTexts[i];
      t.life -= dt;
      t.y += t.vy * dt;
      t.vy += 120 * dt;
      if (t.life <= 0) this.damageTexts.splice(i, 1);
    }
    for (let i = this.slashes.length - 1; i >= 0; i--) {
      this.slashes[i].life -= dt;
      if (this.slashes[i].life <= 0) this.slashes.splice(i, 1);
    }
    for (let i = this.lightnings.length - 1; i >= 0; i--) {
      this.lightnings[i].life -= dt;
      if (this.lightnings[i].life <= 0) this.lightnings.splice(i, 1);
    }
    for (let i = this.rings.length - 1; i >= 0; i--) {
      const rg = this.rings[i];
      rg.life -= dt;
      const p = 1 - Math.max(0, rg.life / rg.maxLife);
      rg.r = rg.maxR * p;
      if (rg.life <= 0) this.rings.splice(i, 1);
    }
    for (let i = this.beams.length - 1; i >= 0; i--) {
      this.beams[i].life -= dt;
      if (this.beams[i].life <= 0) this.beams.splice(i, 1);
    }
  }

  private buildHud(): HudSnapshot {
    const loc = getLocation(this.locationId);
    const bossEntity = this.enemies.find((e) => e.isBoss) || null;
    const buffs: HudSnapshot['buffs'] = [];
    if (this.hero.shieldTimer > 0 && this.hero.shield > 0) {
      buffs.push({ id: 'shield', label: `SHD ${this.hero.shield}`, remaining: this.hero.shieldTimer, color: '#c084fc' });
    }
    if (this.hero.powerBuffTimer > 0) {
      buffs.push({ id: 'pwr', label: '+ATK', remaining: this.hero.powerBuffTimer, color: '#fbbf24' });
    }
    if (this.hero.armorBuffTimer > 0) {
      buffs.push({ id: 'arm', label: '+ARM', remaining: this.hero.armorBuffTimer, color: '#4ade80' });
    }
    if (this.hero.smokeTimer > 0) {
      buffs.push({ id: 'smk', label: 'CLOAK', remaining: this.hero.smokeTimer, color: '#94a3b8' });
    }
    if (this.summons.length > 0) {
      const longest = Math.max(...this.summons.map((s) => s.life));
      buffs.push({ id: 'summons', label: `ALLY x${this.summons.length}`, remaining: longest, color: '#2dd4bf' });
    }
    if (this.stageAtkElixir) {
      buffs.push({ id: 'elx_atk', label: 'FURY +35%', remaining: 99, color: '#fb7185' });
    }
    if (this.stageDefElixir) {
      buffs.push({ id: 'elx_def', label: 'AEGIS +45%', remaining: 99, color: '#38bdf8' });
    }
    if (this.stageCritElixir) {
      buffs.push({ id: 'elx_crit', label: 'CRIT +18%', remaining: 99, color: '#facc15' });
    }
    if (this.stageXpElixir) {
      buffs.push({ id: 'elx_xp', label: 'XP +50%', remaining: 99, color: '#c084fc' });
    }

    const portalSpawns = this.portals.reduce((acc, p) => acc + p.spawnsLeft, 0);
    return {
      hp: Math.ceil(this.hero.hp),
      maxHp: this.stats.maxHp,
      shield: Math.ceil(this.hero.shield),
      mp: Math.floor(this.hero.mp),
      maxMp: this.stats.maxMp,
      xp: this.save.xp,
      xpToNext: this.save.xpToNext,
      level: this.save.level,
      skillPoints: this.save.skillPoints ?? 0,
      equippedSkillIds: getEquippedSkills(this.save).map((s) => s.id),
      gold: this.save.gold,
      diamonds: this.save.diamonds,
      hpPotions: this.save.hpPotions,
      mpPotions: this.save.mpPotions,
      wave: this.wave,
      totalWaves: this.totalWaves,
      enemiesAlive: this.enemies.length,
      enemiesRemaining: this.enemies.length + this.waveSpawnsLeft + portalSpawns,
      portalsActive: this.portals.length,
      locationId: loc.id,
      locationName: loc.name,
      biome: this.biome,
      difficulty: this.difficulty,
      currentTownId: getTown(this.save.currentTownId).id,
      skillCooldowns: [...this.skillCooldowns],
      skillMaxCooldowns: getEquippedSkills(this.save).map((s, i) =>
        i === 0
          ? s.cooldown / this.stats.attackSpeed
          : getSkillRankCooldown(s.cooldown, Math.max(1, this.save.skillRanks?.[s.id] ?? 1))
      ),
      fusionReady: this.fusionReady
        ? {
            name: this.fusionReady.name,
            shortName: this.fusionReady.shortName,
            accent: this.fusionReady.accent,
            glow: this.fusionReady.glow,
            icon: this.fusionReady.icon,
            remaining: this.fusionReadyTimer,
            maxDuration: 6.5,
            isSignature: this.fusionReady.isSignature,
            secondIcon: this.fusionReady.secondIcon,
            secondAccent: this.fusionReady.secondAccent,
          }
        : null,
      fusionPrimedSkillId:
        this.fusionPrimedSkillId && this.fusionPrimedTimer > 0 && !this.fusionReady && this.fusionCooldown <= 0
          ? this.fusionPrimedSkillId
          : null,
      fusionNextSkillId: (() => {
        if (!this.fusionPrimedSkillId || this.fusionPrimedTimer <= 0 || this.fusionReady || this.fusionCooldown > 0) {
          return null;
        }
        const adv = getActiveAdvancedClass(this.save);
        const sig = adv ? adv.signatureFusion : SKILL_FUSIONS[this.save.heroClass];
        if (this.fusionPrimedSkillId === sig.firstSkillId) return sig.secondSkillId;
        if (this.fusionPrimedSkillId === sig.secondSkillId) return sig.firstSkillId;
        return null;
      })(),
      fusionStepTimer: this.fusionPrimedTimer,
      advancedClass: getActiveAdvancedClass(this.save)?.id,
      buffs,
      boss: bossEntity
        ? { name: bossEntity.name, hp: Math.max(0, Math.ceil(bossEntity.hp)), maxHp: bossEntity.maxHp, trailHp: bossEntity.trailHp, defective: bossEntity.defective }
        : null,
      stageLootGold: this.stageLootGold,
      stageLootDiamonds: this.stageLootDiamonds,
      stageLootItems: this.stageLootItems,
      stageLootGems: this.stageLootGems,
      stageLootBooks: [...this.stageLootBooks],
      stageXpEarned: this.stageXpEarned,
      stageKills: this.stageKills,
      stageDefective: this.stageDefective,
      combo: this.combo,
      paused: this.paused,
      bannerText: this.bannerText,
    };
  }

  private emitHud() {
    this.callbacks.onHudUpdate(this.buildHud());
  }

  // ---- Crisp Pixel Art Renderer ----
  private render() {
    const ctx = this.ctx;
    const cw = this.canvas.width;
    const ch = this.canvas.height;
    ctx.save();
    ctx.imageSmoothingEnabled = false;

    const scaleX = cw / this.viewW;
    const scaleY = ch / this.viewH;
    ctx.scale(scaleX, scaleY);

    const shakeX = this.shakeMag > 0 ? (Math.random() - 0.5) * this.shakeMag * 2 : 0;
    const shakeY = this.shakeMag > 0 ? (Math.random() - 0.5) * this.shakeMag * 2 : 0;

    this.renderBackground(ctx);

    ctx.save();
    ctx.translate(Math.round(-this.camX + shakeX), Math.round(shakeY));

    this.renderWorldProps(ctx);
    this.renderGround(ctx);

    if (this.mode === 'town') {
      this.renderTownBuildings(ctx);
    }

    if (this.mode === 'battle') {
      this.renderCrates(ctx);
    }

    this.renderPortals(ctx);
    this.renderGroundZones(ctx);
    this.renderLoot(ctx);
    this.renderEnemies(ctx);
    this.renderSummons(ctx);
    this.renderHero(ctx);

    if (this.mode === 'battle') {
      this.renderWater(ctx);
    }

    this.renderSlashesAndRings(ctx);
    this.renderOrbitHammers(ctx);
    this.renderProjectiles(ctx);
    this.renderBeams(ctx);
    this.renderLightnings(ctx);
    this.renderParticles(ctx);
    this.renderDamageTexts(ctx);

    ctx.restore();
    ctx.restore();
  }

  private renderBackground(ctx: CanvasRenderingContext2D) {
    const b = BIOME_META[this.biome];
    const grad = ctx.createLinearGradient(0, 0, 0, GROUND_Y);
    grad.addColorStop(0, b.skyTop);
    grad.addColorStop(1, b.skyBottom);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, this.viewW, this.viewH);

    // Moon / celestial disc
    const mx = this.viewW * 0.78 - this.camX * 0.04;
    const my = 72;
    ctx.fillStyle = b.moonColor;
    ctx.globalAlpha = 0.16;
    ctx.beginPath();
    ctx.arc(mx, my, 46, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 0.85;
    ctx.beginPath();
    ctx.arc(mx, my, 24, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;

    // Chunky pixel clouds
    ctx.fillStyle = this.biome === 'graveyard' ? '#4a4e8c' : this.biome === 'abyssal_rift' ? '#581c28' : '#264440';
    ctx.globalAlpha = 0.55;
    for (const c of this.clouds) {
      const cx = Math.round(c.x);
      const cy = Math.round(c.y);
      ctx.fillRect(cx, cy, c.w, c.h);
      ctx.fillRect(cx + 8, cy - 6, c.w - 16, 8);
    }
    ctx.globalAlpha = 1;

    // Distant mountain / tree silhouette parallax
    const farOff = -(this.camX * 0.18) % 140;
    ctx.fillStyle = this.biome === 'graveyard' ? '#1e2144' : this.biome === 'abyssal_rift' ? '#2c0d14' : '#132824';
    for (let x = farOff - 140; x < this.viewW + 140; x += 140) {
      ctx.fillRect(x + 18, 128, 14, GROUND_Y - 128);
      ctx.beginPath();
      ctx.moveTo(x - 10, 195);
      ctx.lineTo(x + 25, 118);
      ctx.lineTo(x + 60, 195);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(x + 60, 215);
      ctx.lineTo(x + 95, 142);
      ctx.lineTo(x + 130, 215);
      ctx.fill();
    }

    // Drifting mystical fog (matches cyan mist in Screenshot 1!)
    const fogGrad = ctx.createRadialGradient(
      85 + Math.sin(this.animTime * 0.5) * 20,
      GROUND_Y - 60,
      10,
      85,
      GROUND_Y - 60,
      140
    );
    fogGrad.addColorStop(0, b.fogColor);
    fogGrad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = fogGrad;
    ctx.fillRect(0, GROUND_Y - 190, this.viewW, 190);
  }

  private renderWorldProps(ctx: CanvasRenderingContext2D) {
    const b = BIOME_META[this.biome];
    for (let x = 40; x < WORLD_WIDTH; x += 110) {
      if (x < this.camX - 100 || x > this.camX + this.viewW + 100) continue;
      if (this.getWaterAt(x)) continue;
      const gy = Math.round(this.getGroundY(x));

      if (this.biome === 'graveyard') {
        ctx.fillStyle = '#252845';
        for (let fx = x - 45; fx < x + 65; fx += 14) {
          const fgy = Math.round(this.getGroundY(fx));
          ctx.fillRect(fx, fgy - 58, 3, 58);
          ctx.fillRect(fx - 1, fgy - 62, 5, 4);
        }
        ctx.fillRect(x - 45, gy - 46, 110, 3);
        ctx.fillRect(x - 45, gy - 18, 110, 3);
        ctx.fillStyle = '#475569';
        ctx.fillRect(x + 10, gy - 28, 18, 28);
        ctx.fillRect(x + 13, gy - 32, 12, 4);
        ctx.fillStyle = '#64748b';
        ctx.fillRect(x + 12, gy - 24, 14, 4);
      } else if (this.biome === 'mossy_ruins') {
        ctx.fillStyle = '#2d3336';
        ctx.fillRect(x, gy - 82, 16, 82);
        ctx.fillStyle = '#4d7c2b';
        ctx.fillRect(x - 2, gy - 84, 20, 6);
        ctx.fillStyle = '#ff9e2c';
        ctx.fillRect(x + 20, gy - 52, 6, 8);
        const lg = ctx.createRadialGradient(x + 23, gy - 48, 2, x + 23, gy - 48, 26);
        lg.addColorStop(0, 'rgba(255, 165, 40, 0.35)');
        lg.addColorStop(1, 'rgba(255, 165, 40, 0)');
        ctx.fillStyle = lg;
        ctx.fillRect(x - 3, gy - 74, 52, 52);
      } else if (this.biome === 'goblin_stronghold') {
        ctx.fillStyle = '#4e2e1b';
        ctx.fillRect(x, gy - 68, 12, 68);
        ctx.fillRect(x + 14, gy - 56, 12, 56);
        ctx.fillStyle = b.accentLight;
        ctx.fillRect(x + 3, gy - 74, 6, 7);
      } else if (this.biome === 'obsidian_citadel') {
        ctx.fillStyle = '#1e2433';
        ctx.fillRect(x, gy - 104, 22, 104);
        ctx.fillStyle = '#be123c';
        ctx.fillRect(x + 5, gy - 82, 12, 34);
      } else {
        ctx.fillStyle = '#2a0f18';
        ctx.fillRect(x, gy - 94, 18, 94);
        ctx.fillStyle = '#f43f5e';
        ctx.fillRect(x + 6, gy - 86, 4, 60);
      }
    }
  }

  private renderGround(ctx: CanvasRenderingContext2D) {
    const b = BIOME_META[this.biome];
    const startX = Math.max(0, Math.floor(this.camX / 24) * 24 - 24);
    const endX = Math.min(WORLD_WIDTH, this.camX + this.viewW + 48);

    // Sloped terrain columns (uphill, downhill, plateaus, water beds!)
    for (let x = startX; x < endX; x += 24) {
      const gy = Math.round(this.getGroundY(x + 12));
      const inWater = Boolean(this.getWaterAt(x + 12));
      const bottom = this.viewH + 60;

      // Deep earth body
      ctx.fillStyle = b.groundDark;
      ctx.fillRect(x, gy, 24, bottom - gy);

      // Top cap (mud/sand under water, grass/moss on dry ground)
      ctx.fillStyle = inWater ? '#334155' : b.grass;
      ctx.fillRect(x, gy, 24, 6);
      ctx.fillStyle = inWater ? '#1e293b' : b.grassDark;
      ctx.fillRect(x + ((x / 24) % 2 === 0 ? 4 : 12), gy + 4, 8, 5);

      // Beveled stone/earth bricks following elevation
      for (let row = 0; row < 6; row++) {
        const by = gy + 8 + row * 18;
        if (by > bottom) break;
        const bx = x + (row % 2 === 1 ? 8 : 0);
        ctx.fillStyle = b.groundMain;
        ctx.fillRect(bx + 1, by + 1, 22, 16);
        ctx.fillStyle = b.groundTop;
        ctx.fillRect(bx + 2, by + 1, 20, 3);
      }
    }
  }

  private renderWater(ctx: CanvasRenderingContext2D) {
    const waterColor =
      this.biome === 'abyssal_rift'
        ? 'rgba(225, 29, 72, 0.42)'
        : this.biome === 'graveyard'
        ? 'rgba(14, 116, 144, 0.46)'
        : this.biome === 'obsidian_citadel'
        ? 'rgba(109, 40, 217, 0.44)'
        : 'rgba(14, 165, 233, 0.42)';
    const foamColor =
      this.biome === 'abyssal_rift' ? '#fda4af' : '#bae6fd';

    for (const w of this.waterPools) {
      if (w.x2 < this.camX - 24 || w.x1 > this.camX + this.viewW + 24) continue;
      // Translucent water basin overlapping feet/ankles
      ctx.fillStyle = waterColor;
      ctx.fillRect(w.x1, w.surfaceY, w.x2 - w.x1, w.depth + 22);

      // Animated pixel surface ripples
      ctx.fillStyle = foamColor;
      for (let rx = w.x1; rx < w.x2 - 8; rx += 16) {
        const wave = Math.round(Math.sin(this.animTime * 4 + rx * 0.08) * 1.8);
        ctx.fillRect(rx, w.surfaceY + wave, 12, 2.5);
      }
      ctx.fillStyle = 'rgba(255,255,255,0.22)';
      for (let rx = w.x1 + 8; rx < w.x2 - 14; rx += 26) {
        const shimmer = Math.sin(this.animTime * 3 + rx * 0.12) * 3;
        ctx.fillRect(rx + shimmer, w.surfaceY + 7, 10, 2);
      }
    }
  }

  private renderCrates(ctx: CanvasRenderingContext2D) {
    for (const c of this.crates) {
      if (c.broken) continue;
      if (c.x < this.camX - 40 || c.x > this.camX + this.viewW + 40) continue;
      const lx = Math.round(c.x - c.w * 0.5);
      const ly = Math.round(c.y - c.h);

      // Shadow
      ctx.fillStyle = 'rgba(0,0,0,0.38)';
      ctx.beginPath();
      ctx.ellipse(c.x, c.y + 1, c.w * 0.55, 4, 0, 0, Math.PI * 2);
      ctx.fill();

      // Crate body & trim
      const body = c.kind === 'relic' ? '#a16207' : c.kind === 'iron' ? '#475569' : '#78350f';
      const trim = c.kind === 'relic' ? '#facc15' : c.kind === 'iron' ? '#94a3b8' : '#b45309';
      const plank = c.kind === 'relic' ? '#fde047' : c.kind === 'iron' ? '#64748b' : '#92400e';

      ctx.fillStyle = c.flashTimer > 0 ? '#ffffff' : body;
      ctx.fillRect(lx, ly, c.w, c.h);
      ctx.fillStyle = c.flashTimer > 0 ? '#fef08a' : plank;
      ctx.fillRect(lx + 3, ly + 3, c.w - 6, c.h - 6);
      // Cross brace
      ctx.fillStyle = c.flashTimer > 0 ? '#ffffff' : trim;
      ctx.fillRect(lx, ly, c.w, 3);
      ctx.fillRect(lx, ly + c.h - 3, c.w, 3);
      ctx.fillRect(lx, ly, 3, c.h);
      ctx.fillRect(lx + c.w - 3, ly, 3, c.h);
      ctx.fillRect(lx + 3, ly + Math.floor(c.h * 0.45), c.w - 6, 3);

      // Golden gem clasp for Relic crates
      if (c.kind === 'relic') {
        const pulse = Math.sin(this.animTime * 6) > 0 ? '#fef08a' : '#38bdf8';
        ctx.fillStyle = pulse;
        ctx.fillRect(c.x - 3, c.y - Math.floor(c.h * 0.55) - 2, 6, 5);
      }

      // Tiny HP bar only once damaged
      if (c.hp < c.maxHp) {
        const bw = c.w;
        ctx.fillStyle = '#09090f';
        ctx.fillRect(lx, ly - 6, bw, 4);
        ctx.fillStyle = '#fbbf24';
        ctx.fillRect(lx + 1, ly - 5, Math.max(0, ((c.hp / c.maxHp) * (bw - 2))), 2);
      }
    }
  }

  private renderTownBuildings(ctx: CanvasRenderingContext2D) {
    const town = getTown(this.save.currentTownId);
    const claimable = getTownClaimableQuestCount(town.id, this.save);

    // Find nearest building so player always sees which facility Enter opens
    let nearestIdx = 0;
    let bestDist = Infinity;
    for (let i = 0; i < town.buildings.length; i++) {
      const b = town.buildings[i];
      const d = Math.abs(this.hero.x - (b.x + b.w * 0.5));
      if (d < bestDist) {
        bestDist = d;
        nearestIdx = i;
      }
    }

    for (let i = 0; i < town.buildings.length; i++) {
      const s = town.buildings[i];
      const cx = s.x + s.w * 0.5;
      const isNearest = i === nearestIdx && bestDist < 120;

      // Ground plinth
      ctx.fillStyle = '#111622';
      ctx.fillRect(s.x - 4, GROUND_Y - 4, s.w + 8, 6);

      // Main wall body + side trim
      ctx.fillStyle = s.body;
      ctx.fillRect(s.x, GROUND_Y - s.h, s.w, s.h);
      ctx.fillStyle = 'rgba(255,255,255,0.06)';
      ctx.fillRect(s.x, GROUND_Y - s.h, 5, s.h);
      ctx.fillStyle = 'rgba(0,0,0,0.22)';
      ctx.fillRect(s.x + s.w - 5, GROUND_Y - s.h, 5, s.h);

      // Sloped / tiered pixel roof
      ctx.fillStyle = s.roof;
      ctx.fillRect(s.x - 6, GROUND_Y - s.h - 12, s.w + 12, 14);
      ctx.fillRect(s.x - 1, GROUND_Y - s.h - 18, s.w + 2, 7);
      ctx.fillStyle = town.accent;
      ctx.fillRect(s.x - 6, GROUND_Y - s.h - 2, s.w + 12, 3);

      // Doorway
      ctx.fillStyle = '#090c14';
      ctx.fillRect(cx - 12, GROUND_Y - 34, 24, 34);
      ctx.fillStyle = isNearest ? town.glow : '#475569';
      ctx.fillRect(cx - 13, GROUND_Y - 35, 26, 2);

      // Subtle unique facility emblem above doorway
      if (s.station === 'smith') {
        // Anvil glow chimney + warm ember
        ctx.fillStyle = '#334155';
        ctx.fillRect(s.x + 12, GROUND_Y - s.h - 28, 12, 14);
        ctx.fillStyle = '#fb923c';
        ctx.fillRect(s.x + 15, GROUND_Y - s.h - 32 - Math.floor((this.animTime * 8) % 4), 5, 5);
      } else if (s.station === 'gems') {
        // Floating crystal spire
        const bob = Math.sin(this.animTime * 4) * 3;
        ctx.fillStyle = '#e879f9';
        ctx.beginPath();
        ctx.moveTo(cx, GROUND_Y - s.h - 36 + bob);
        ctx.lineTo(cx + 7, GROUND_Y - s.h - 26 + bob);
        ctx.lineTo(cx, GROUND_Y - s.h - 18 + bob);
        ctx.lineTo(cx - 7, GROUND_Y - s.h - 26 + bob);
        ctx.closePath();
        ctx.fill();
      } else if (s.station === 'classes') {
        // Golden awakening crown banner
        ctx.fillStyle = '#facc15';
        ctx.fillRect(cx - 8, GROUND_Y - 52, 16, 4);
        ctx.fillRect(cx - 8, GROUND_Y - 58, 4, 6);
        ctx.fillRect(cx - 2, GROUND_Y - 60, 4, 8);
        ctx.fillRect(cx + 4, GROUND_Y - 58, 4, 6);
      }

      // Warm lantern glow
      ctx.fillStyle = '#fde047';
      ctx.fillRect(s.x + 10, GROUND_Y - 40, 7, 7);
      ctx.fillRect(s.x + s.w - 17, GROUND_Y - 40, 7, 7);
      ctx.fillStyle = 'rgba(253,224,71,0.16)';
      ctx.beginPath();
      ctx.arc(s.x + 13.5, GROUND_Y - 36.5, 11, 0, Math.PI * 2);
      ctx.arc(s.x + s.w - 13.5, GROUND_Y - 36.5, 11, 0, Math.PI * 2);
      ctx.fill();

      // NPC pixel sprite standing in front of Quest Hall
      if (s.station === 'quests') {
        const nx = cx + 22;
        const bob = Math.sin(this.animTime * 3) * 1.2;
        // Shadow
        ctx.fillStyle = 'rgba(0,0,0,0.45)';
        ctx.beginPath();
        ctx.ellipse(nx, GROUND_Y, 9, 3, 0, 0, Math.PI * 2);
        ctx.fill();
        // Cloak / robe
        ctx.fillStyle = town.accent;
        ctx.fillRect(nx - 6, GROUND_Y - 22 + bob, 12, 20);
        // Sash
        ctx.fillStyle = town.glow;
        ctx.fillRect(nx - 2, GROUND_Y - 20 + bob, 4, 16);
        // Head
        ctx.fillStyle = '#fde68a';
        ctx.fillRect(nx - 5, GROUND_Y - 31 + bob, 10, 9);
        // Eyes
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(nx - 3, GROUND_Y - 27 + bob, 2, 2);
        ctx.fillRect(nx + 1, GROUND_Y - 27 + bob, 2, 2);
        // Hood / hat
        ctx.fillStyle = s.roof;
        ctx.fillRect(nx - 6, GROUND_Y - 35 + bob, 12, 5);
        // Overhead pulsing Quest Badge (! for claimable, ? for active stories)
        const qPulse = Math.sin(this.animTime * 6) * 2.5;
        ctx.fillStyle = claimable > 0 ? '#facc15' : '#38bdf8';
        ctx.font = 'bold 13px Silkscreen, monospace';
        ctx.textAlign = 'center';
        ctx.fillText(claimable > 0 ? '!' : '?', nx, GROUND_Y - 41 + qPulse);
      }

      // Glowing Battle Portal inside the Battle Arch
      if (s.station === 'map') {
        const pulse = Math.sin(this.animTime * 5) * 3.5;
        ctx.fillStyle = 'rgba(251,191,36,0.22)';
        ctx.beginPath();
        ctx.ellipse(cx, GROUND_Y - 34, 16 + pulse * 0.4, 28 + pulse * 0.5, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#fbbf24';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.ellipse(cx, GROUND_Y - 34, 16 + pulse * 0.4, 28 + pulse * 0.5, 0, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Pixel sign plate
      ctx.fillStyle = isNearest ? town.glow : '#f8fafc';
      ctx.font = 'bold 9px Silkscreen, monospace';
      ctx.textAlign = 'center';
      ctx.fillText(s.label, cx, GROUND_Y - s.h - 23);

      // Subtle floating chevron above the nearest building
      if (isNearest) {
        const chev = Math.sin(this.animTime * 7) * 2;
        ctx.fillStyle = '#fde047';
        ctx.font = 'bold 8px Silkscreen, monospace';
        ctx.fillText('▼', cx, GROUND_Y - s.h - 33 + chev);
      }
    }
  }

  private renderPortals(ctx: CanvasRenderingContext2D) {
    for (const p of this.portals) {
      const pulse = Math.sin(this.animTime * 11) * 4;
      const alpha = Math.min(1, p.life * 3, (p.maxLife - p.life) * 2.5);
      ctx.save();
      ctx.globalAlpha = Math.max(0, alpha);
      ctx.translate(p.x, p.y);
      ctx.fillStyle = '#09090f';
      ctx.beginPath();
      ctx.ellipse(0, 0, 18 + pulse * 0.4, 34 + pulse * 0.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = p.color;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.ellipse(0, 0, 21 + pulse * 0.4, 37 + pulse * 0.5, 0, 0, Math.PI * 2);
      ctx.stroke();
      // Orbiting pixel sparks
      for (let k = 0; k < 6; k++) {
        const ang = this.animTime * 5 + (k / 6) * Math.PI * 2;
        ctx.fillStyle = '#fef08a';
        ctx.fillRect(Math.cos(ang) * 24 - 2, Math.sin(ang) * 40 - 2, 4, 4);
      }
      ctx.restore();
    }
  }

  private renderLoot(ctx: CanvasRenderingContext2D) {
    for (const l of this.lootDrops) {
      const bob = l.grounded ? Math.sin(this.animTime * 6 + l.x) * 2 : 0;
      const lx = Math.round(l.x);
      const ly = Math.round(l.y + bob);

      if (l.kind === 'item') {
        // Vertical rarity light beam!
        ctx.fillStyle = l.color;
        ctx.globalAlpha = 0.28;
        ctx.fillRect(lx - 4, ly - 52, 8, 52);
        ctx.globalAlpha = 1;
        ctx.fillRect(lx - 6, ly - 8, 12, 10);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(lx - 2, ly - 5, 4, 4);
      } else if (l.kind === 'book' && l.bookRarity) {
        // Glowing pixel Skill Book with vertical rarity beam
        ctx.fillStyle = l.color;
        ctx.globalAlpha = 0.28;
        ctx.fillRect(lx - 4, ly - 58, 8, 58);
        ctx.globalAlpha = 1;
        ctx.fillStyle = l.color;
        ctx.fillRect(lx - 6, ly - 10, 12, 12);
        ctx.fillStyle = '#fef3c7';
        ctx.fillRect(lx - 4, ly - 8, 8, 8);
        ctx.fillStyle = l.color;
        ctx.fillRect(lx - 1, ly - 9, 2, 10);
      } else if (l.kind === 'gem') {
        ctx.fillStyle = '#c084fc';
        ctx.beginPath();
        ctx.moveTo(lx, ly - 7);
        ctx.lineTo(lx + 6, ly);
        ctx.lineTo(lx, ly + 7);
        ctx.lineTo(lx - 6, ly);
        ctx.fill();
        ctx.fillStyle = '#f3e8ff';
        ctx.fillRect(lx - 1, ly - 4, 2, 3);
      } else if (l.kind === 'diamond') {
        ctx.fillStyle = '#38bdf8';
        ctx.beginPath();
        ctx.moveTo(lx, ly - 6);
        ctx.lineTo(lx + 5, ly);
        ctx.lineTo(lx, ly + 6);
        ctx.lineTo(lx - 5, ly);
        ctx.fill();
      } else if (l.kind === 'orb_hp') {
        ctx.fillStyle = '#ef4444';
        ctx.beginPath();
        ctx.arc(lx, ly - 2, 5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#fecaca';
        ctx.fillRect(lx - 2, ly - 4, 2, 2);
      } else if (l.kind === 'orb_mp') {
        ctx.fillStyle = '#0ea5e9';
        ctx.beginPath();
        ctx.arc(lx, ly - 2, 5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#bae6fd';
        ctx.fillRect(lx - 2, ly - 4, 2, 2);
      } else {
        // Bouncy Gold Coin
        ctx.fillStyle = '#f59e0b';
        ctx.fillRect(lx - 4, ly - 4, 8, 8);
        ctx.fillStyle = '#fef08a';
        ctx.fillRect(lx - 2, ly - 2, 4, 4);
      }
    }
  }

  private renderEnemies(ctx: CanvasRenderingContext2D) {
    for (const en of this.enemies) {
      const sprite = getEnemySprite(en.archetype);
      const bob = Math.abs(Math.sin(en.runCycle)) * (en.isBoss ? 4 : 2.5);
      const dw = sprite.width * en.scale;
      const dh = sprite.height * en.scale;

      // Ground shadow (aligned to terrain slope!)
      const enGroundY = this.getGroundY(en.x);
      ctx.fillStyle = 'rgba(0,0,0,0.42)';
      ctx.beginPath();
      ctx.ellipse(en.x, enGroundY + 1, dw * 0.34, 4, 0, 0, Math.PI * 2);
      ctx.fill();

      // Mini-Boss pulsing golden ground ring + Boss aura
      if (en.isBoss) {
        ctx.save();
        ctx.strokeStyle = en.isMiniBoss ? '#facc15' : '#f43f5e';
        ctx.lineWidth = 2;
        ctx.globalAlpha = 0.55 + Math.sin(this.animTime * 6) * 0.25;
        ctx.beginPath();
        ctx.ellipse(en.x, enGroundY, dw * 0.45, 7, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      // Skeleton Reviving Bone Pile State!
      if ((en.revivingTimer ?? 0) > 0) {
        const rattle = Math.sin(this.animTime * 32) * 1.5;
        const pct = Math.max(0, Math.min(1, 1 - (en.revivingTimer ?? 0) / 1.65));
        ctx.fillStyle = 'rgba(168,85,247,0.32)';
        ctx.beginPath();
        ctx.ellipse(en.x, enGroundY - 3, 18 + pct * 6, 7, 0, 0, Math.PI * 2);
        ctx.fill();
        // Scattered pixel bones + skull
        ctx.fillStyle = '#e2e8f0';
        ctx.fillRect(en.x - 10 + rattle, enGroundY - 6, 8, 3);
        ctx.fillRect(en.x + 2 - rattle, enGroundY - 5, 9, 3);
        ctx.fillRect(en.x - 4, enGroundY - 12 + rattle * 0.5, 8, 7);
        ctx.fillStyle = '#a855f7';
        ctx.fillRect(en.x - 2, enGroundY - 10 + rattle * 0.5, 2, 2);
        ctx.fillRect(en.x + 1, enGroundY - 10 + rattle * 0.5, 2, 2);
        // Rising progress bar
        ctx.fillStyle = '#09090f';
        ctx.fillRect(en.x - 14, enGroundY - 22, 28, 4);
        ctx.fillStyle = '#c084fc';
        ctx.fillRect(en.x - 13, enGroundY - 21, 26 * pct, 2);
        continue;
      }

      // Defective glitch aura
      if (en.defective) {
        ctx.fillStyle = Math.sin(this.animTime * 22 + en.x) > 0 ? 'rgba(232, 121, 249, 0.35)' : 'rgba(250, 204, 21, 0.3)';
        ctx.fillRect(en.x - dw * 0.44, en.y - dh - bob, dw * 0.88, dh);
      }

      ctx.save();
      ctx.translate(Math.round(en.x), Math.round(en.y - bob));
      ctx.scale(en.facing === 1 ? -1 : 1, 1);
      ctx.drawImage(sprite, -dw / 2, -dh, dw, dh);
      if (en.flashTimer > 0 || ((en.telegraphTimer ?? 0) > 0 && Math.sin(this.animTime * 36) > 0)) {
        ctx.globalCompositeOperation = 'source-atop';
        ctx.fillStyle = (en.telegraphTimer ?? 0) > 0 ? 'rgba(251,191,36,0.75)' : 'rgba(255,255,255,0.85)';
        ctx.fillRect(-dw / 2, -dh, dw, dh);
      }
      ctx.restore();

      // Active Guard Shield ring (Demon Guard / Dreadknight)
      if ((en.shieldTimer ?? 0) > 0) {
        ctx.save();
        ctx.strokeStyle = en.faction === 'kingdom' ? '#fde047' : '#fb7185';
        ctx.lineWidth = 2.5;
        ctx.globalAlpha = 0.72;
        ctx.beginPath();
        ctx.arc(en.x, en.y - dh * 0.5, dw * 0.48, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      // Slow/Stun indicators
      if (en.stunTimer > 0) {
        ctx.fillStyle = '#fde047';
        ctx.fillRect(en.x - 6, en.y - dh - 14, 3, 3);
        ctx.fillRect(en.x + 3, en.y - dh - 14, 3, 3);
      } else if (en.slowTimer > 0) {
        ctx.fillStyle = 'rgba(103,232,249,0.28)';
        ctx.fillRect(en.x - dw * 0.35, en.y - dh, dw * 0.7, dh);
      }

      // Juicy health bar with trailing damage bar (just like screenshots!)
      if (!en.isBoss) {
        const bw = en.defective ? 34 : 26;
        const bx = Math.round(en.x - bw / 2);
        const by = Math.round(en.y - dh - 9);
        ctx.fillStyle = '#09090f';
        ctx.fillRect(bx - 1, by - 1, bw + 2, 5);
        // Trailing white/gold bar
        ctx.fillStyle = '#fef08a';
        ctx.fillRect(bx, by, Math.max(0, (en.trailHp / en.maxHp) * bw), 3);
        // Actual HP bar
        ctx.fillStyle = en.defective ? '#d946ef' : '#ef4444';
        ctx.fillRect(bx, by, Math.max(0, (en.hp / en.maxHp) * bw), 3);
        if (en.defective) {
          ctx.fillStyle = '#f0abfc';
          ctx.font = 'bold 6px Silkscreen, monospace';
          ctx.textAlign = 'center';
          ctx.fillText('DEF', en.x, by - 2);
        }
      }
    }
  }

  private renderHero(ctx: CanvasRenderingContext2D) {
    const adv = getActiveAdvancedClass(this.save);
    const sprite = getHeroSprite(this.save.heroClass, adv?.id);
    const scale = adv ? 2.45 : 2.25;
    const dw = sprite.width * scale;
    const dh = sprite.height * scale;

    // Permanent Evolved Sovereign Aura behind hero
    if (adv) {
      ctx.save();
      const pulse = 0.28 + Math.sin(this.animTime * 4.5) * 0.1;
      ctx.globalAlpha = pulse;
      const grd = ctx.createRadialGradient(
        this.hero.x,
        this.hero.y - 20,
        4,
        this.hero.x,
        this.hero.y - 20,
        30
      );
      grd.addColorStop(0, adv.glow);
      grd.addColorStop(0.55, adv.accent);
      grd.addColorStop(1, 'transparent');
      ctx.fillStyle = grd;
      ctx.beginPath();
      ctx.arc(this.hero.x, this.hero.y - 20, 30, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Afterimages
    for (const img of this.hero.afterimages) {
      ctx.save();
      ctx.globalAlpha = img.life * 1.4;
      ctx.translate(Math.round(img.x), Math.round(img.y));
      ctx.scale(img.facing, 1);
      ctx.drawImage(sprite, -dw / 2, -dh, dw, dh);
      ctx.restore();
    }

    // Ground shadow (aligned to terrain!)
    const heroGroundY = this.getGroundY(this.hero.x);
    ctx.fillStyle = 'rgba(0,0,0,0.45)';
    ctx.beginPath();
    ctx.ellipse(this.hero.x, heroGroundY + 1, 16, 4.5, 0, 0, Math.PI * 2);
    ctx.fill();

    const moving = Math.abs(this.hero.vx) > 12;
    const bob = this.hero.onGround && moving ? Math.abs(Math.sin(this.hero.runCycle)) * 4 : Math.sin(this.animTime * 4) * 1.2;
    const tilt = this.hero.attackAnim > 0 ? this.hero.facing * 0.14 : moving ? this.hero.facing * 0.06 : 0;

    ctx.save();
    ctx.translate(Math.round(this.hero.x), Math.round(this.hero.y - bob));
    if (this.hero.smokeTimer > 0) ctx.globalAlpha = 0.58;
    ctx.rotate(tilt);
    ctx.scale(this.hero.facing, 1);
    ctx.drawImage(sprite, -dw / 2, -dh, dw, dh);
    if (this.hero.flashTimer > 0) {
      ctx.globalCompositeOperation = 'source-atop';
      ctx.fillStyle = 'rgba(255,255,255,0.85)';
      ctx.fillRect(-dw / 2, -dh, dw, dh);
    }
    ctx.restore();

    // Class-unique Power Buff Aura (distinct silhouettes for the 3 Advanced Classes!)
    if (this.hero.powerBuffTimer > 0) {
      ctx.save();
      if (adv?.id === 'abyssal_sovereign') {
        for (let i = 0; i < 8; i++) {
          const ang = this.animTime * 5.2 + (i * Math.PI) / 4;
          const px = this.hero.x + Math.cos(ang) * 26;
          const py = this.hero.y - 20 + Math.sin(ang * 1.5) * 16;
          ctx.save();
          ctx.translate(px, py);
          ctx.rotate(Math.PI / 4 + this.animTime * 4);
          ctx.fillStyle = i % 2 === 0 ? '#e11d48' : '#fde047';
          ctx.globalAlpha = 0.88;
          ctx.fillRect(-3, -3, 6, 6);
          ctx.fillStyle = '#090512';
          ctx.fillRect(-1.2, -1.2, 2.4, 2.4);
          ctx.restore();
        }
      } else if (adv?.id === 'shadow_monarch') {
        for (let i = 0; i < 6; i++) {
          const ang = this.animTime * 4.5 + (i * Math.PI) / 3;
          const px = this.hero.x + Math.cos(ang) * 22;
          const py = this.hero.y - 19 + Math.sin(ang * 1.5) * 14;
          ctx.save();
          ctx.translate(px, py);
          ctx.rotate(Math.PI / 4 + this.animTime * 3);
          ctx.fillStyle = i % 2 === 0 ? '#a855f7' : '#f0abfc';
          ctx.globalAlpha = 0.78;
          ctx.fillRect(-2.5, -2.5, 5, 5);
          ctx.fillStyle = '#09090f';
          ctx.fillRect(-1, -1, 2, 2);
          ctx.restore();
        }
      } else if (adv?.id === 'dragon_knight') {
        for (let i = 0; i < 6; i++) {
          const phase = (this.animTime * 2.4 + i * 0.45) % 1;
          const px = this.hero.x + Math.sin(i * 2.1 + this.animTime * 6) * 19;
          const py = this.hero.y - 4 - phase * 38;
          ctx.globalAlpha = (1 - phase) * 0.88;
          ctx.fillStyle = i % 2 === 0 ? '#ef4444' : '#fde047';
          ctx.fillRect(px - 2, py - 3, 4, 6);
        }
      } else if (adv?.id === 'archmage') {
        for (let i = 0; i < 5; i++) {
          const ang = this.animTime * 3.8 + (i * Math.PI * 2) / 5;
          const px = this.hero.x + Math.cos(ang) * 24;
          const py = this.hero.y - 20 + Math.sin(ang) * 11;
          ctx.save();
          ctx.translate(px, py);
          ctx.rotate(this.animTime * 6 + i);
          ctx.globalAlpha = 0.9;
          ctx.fillStyle = i % 2 === 0 ? '#38bdf8' : '#fde047';
          ctx.fillRect(-4, -1, 8, 2);
          ctx.fillRect(-1, -4, 2, 8);
          ctx.restore();
        }
      } else if (adv) {
        // Distinct orbiting glowing runes for all 9 newly awakened advanced classes
        for (let i = 0; i < 6; i++) {
          const ang = this.animTime * 4.2 + (i * Math.PI) / 3;
          const px = this.hero.x + Math.cos(ang) * 23;
          const py = this.hero.y - 19 + Math.sin(ang * 1.4) * 13;
          ctx.save();
          ctx.translate(px, py);
          ctx.rotate(this.animTime * 5 + i);
          ctx.globalAlpha = 0.85;
          ctx.fillStyle = i % 2 === 0 ? adv.accent : adv.glow;
          ctx.fillRect(-2.5, -2.5, 5, 5);
          ctx.restore();
        }
      } else {
        const auraColor: Record<HeroClass, string> = {
          mage: '#c084fc', warrior: '#fbbf24', archer: '#4ade80', rogue: '#fb7185',
          paladin: '#fde047', necromancer: '#2dd4bf', berserker: '#ef4444', gunner: '#38bdf8',
          druid: '#34d399', monk: '#22d3ee', valkyrie: '#fef08a', pyromancer: '#f97316',
        };
        ctx.globalAlpha = 0.55;
        ctx.fillStyle = auraColor[this.save.heroClass];
        for (let i = 0; i < 4; i++) {
          const ang = this.animTime * 4 + (i * Math.PI) / 2;
          const px = this.hero.x + Math.cos(ang) * 18;
          const py = this.hero.y - 18 + Math.sin(ang * 1.4) * 12;
          ctx.fillRect(px - 1.5, py - 1.5, 3, 3);
        }
      }
      ctx.restore();
    }

    // Class-unique Shield Barrier (distinct evolved barriers for the 3 Advanced Classes!)
    if (this.hero.shield > 0) {
      const pulse = Math.sin(this.animTime * 8) * 1.5;
      const cx = this.hero.x;
      const cy = this.hero.y - 18;
      ctx.save();
      const cls = this.save.heroClass;
      if (adv?.id === 'abyssal_sovereign') {
        // Rotating crimson-gold sovereign double hexagram barrier
        ctx.strokeStyle = '#e11d48';
        ctx.lineWidth = 3;
        for (let off = 0; off < 2; off++) {
          ctx.beginPath();
          for (let i = 0; i <= 4; i++) {
            const a = this.animTime * (off === 0 ? 3.0 : -2.2) + off * (Math.PI / 4) + (i / 4) * Math.PI * 2;
            const r = 30 + pulse;
            const vx = cx + Math.cos(a) * r;
            const vy = cy + Math.sin(a) * r;
            if (i === 0) ctx.moveTo(vx, vy);
            else ctx.lineTo(vx, vy);
          }
          ctx.stroke();
        }
        ctx.fillStyle = '#fde047';
        for (let i = 0; i < 6; i++) {
          const a = this.animTime * 3.0 + (i / 6) * Math.PI * 2;
          ctx.fillRect(cx + Math.cos(a) * (30 + pulse) - 2.5, cy + Math.sin(a) * (30 + pulse) - 2.5, 5, 5);
        }
      } else if (adv?.id === 'shadow_monarch') {
        // Rotating royal violet diamond hexagram + glowing magenta corner runes
        ctx.strokeStyle = '#a855f7';
        ctx.lineWidth = 2.6;
        for (let off = 0; off < 2; off++) {
          ctx.beginPath();
          for (let i = 0; i <= 4; i++) {
            const a = this.animTime * (off === 0 ? 2.4 : -1.8) + off * (Math.PI / 4) + (i / 4) * Math.PI * 2;
            const r = 27 + pulse;
            const vx = cx + Math.cos(a) * r;
            const vy = cy + Math.sin(a) * r;
            if (i === 0) ctx.moveTo(vx, vy);
            else ctx.lineTo(vx, vy);
          }
          ctx.stroke();
        }
        ctx.fillStyle = '#f0abfc';
        for (let i = 0; i < 4; i++) {
          const a = this.animTime * 2.4 + (i / 4) * Math.PI * 2;
          ctx.fillRect(cx + Math.cos(a) * (27 + pulse) - 2, cy + Math.sin(a) * (27 + pulse) - 2, 4, 4);
        }
      } else if (adv?.id === 'dragon_knight') {
        // Jagged crimson-gold dragon-scale octagon shield
        ctx.strokeStyle = '#ef4444';
        ctx.lineWidth = 3;
        ctx.beginPath();
        for (let i = 0; i <= 8; i++) {
          const a = this.animTime * 2.2 + (i / 8) * Math.PI * 2;
          const r = 26 + (i % 2 === 0 ? 3 : -2) + pulse;
          const vx = cx + Math.cos(a) * r;
          const vy = cy + Math.sin(a) * r;
          if (i === 0) ctx.moveTo(vx, vy);
          else ctx.lineTo(vx, vy);
        }
        ctx.stroke();
        ctx.strokeStyle = '#fde047';
        ctx.lineWidth = 1.6;
        ctx.setLineDash([6, 4]);
        ctx.beginPath();
        ctx.arc(cx, cy, 22 + pulse * 0.6, -this.animTime * 3, -this.animTime * 3 + Math.PI * 2);
        ctx.stroke();
      } else if (adv?.id === 'archmage') {
        // Counter-rotating celestial sapphire & gold astrolabe rings
        ctx.strokeStyle = '#38bdf8';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.ellipse(cx, cy, 29 + pulse, 15 + pulse * 0.4, Math.sin(this.animTime * 2) * 0.35 + 0.5, 0, Math.PI * 2);
        ctx.stroke();
        ctx.strokeStyle = '#fde047';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.ellipse(cx, cy, 29 + pulse, 15 + pulse * 0.4, -Math.sin(this.animTime * 2) * 0.35 - 0.5, 0, Math.PI * 2);
        ctx.stroke();
        ctx.fillStyle = '#fef9c3';
        for (let i = 0; i < 4; i++) {
          const a = this.animTime * 3.4 + (i * Math.PI) / 2;
          ctx.fillRect(cx + Math.cos(a) * 26 - 2, cy + Math.sin(a) * 26 - 2, 4, 4);
        }
      } else if (adv) {
        // Evolved double-ring crest barrier using the advanced class's accent & glow palette
        ctx.strokeStyle = adv.accent;
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.arc(cx, cy, 25 + pulse, 0, Math.PI * 2);
        ctx.stroke();
        ctx.strokeStyle = adv.glow;
        ctx.lineWidth = 1.6;
        ctx.setLineDash([7, 4]);
        ctx.beginPath();
        ctx.arc(cx, cy, 29 - pulse * 0.5, this.animTime * 3.2, this.animTime * 3.2 + Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.fillStyle = adv.glow;
        for (let i = 0; i < 4; i++) {
          const a = -this.animTime * 2.6 + (i * Math.PI) / 2;
          ctx.fillRect(cx + Math.cos(a) * 25 - 2, cy + Math.sin(a) * 25 - 2, 4, 4);
        }
      } else if (cls === 'paladin' || cls === 'valkyrie') {
        ctx.strokeStyle = cls === 'valkyrie' ? '#fef08a' : '#facc15';
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.arc(cx, cy, 23 + pulse, 0, Math.PI * 2);
        ctx.stroke();
        if (cls === 'valkyrie') {
          ctx.beginPath();
          ctx.arc(cx - 8, cy, 20, Math.PI * 0.7, Math.PI * 1.3);
          ctx.stroke();
          ctx.beginPath();
          ctx.arc(cx + 8, cy, 20, -Math.PI * 0.3, Math.PI * 0.3);
          ctx.stroke();
        }
      } else if (cls === 'pyromancer') {
        ctx.strokeStyle = '#f97316';
        ctx.lineWidth = 2.5;
        ctx.setLineDash([7, 4]);
        ctx.beginPath();
        ctx.arc(cx, cy, 23 + pulse, this.animTime * 4, this.animTime * 4 + Math.PI * 2);
        ctx.stroke();
      } else if (cls === 'druid' || cls === 'necromancer') {
        ctx.strokeStyle = cls === 'druid' ? '#34d399' : '#2dd4bf';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        for (let i = 0; i <= 6; i++) {
          const a = this.animTime * 1.8 + (i / 6) * Math.PI * 2;
          const r = 24 + pulse;
          const vx = cx + Math.cos(a) * r;
          const vy = cy + Math.sin(a) * r;
          if (i === 0) ctx.moveTo(vx, vy);
          else ctx.lineTo(vx, vy);
        }
        ctx.stroke();
      } else if (cls === 'monk') {
        ctx.strokeStyle = '#22d3ee';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.arc(cx, cy, 22 + pulse, 0, Math.PI * 2);
        ctx.stroke();
        ctx.strokeStyle = '#fef08a';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.arc(cx, cy, 26 - pulse * 0.5, this.animTime * 3, this.animTime * 3 + Math.PI * 1.2);
        ctx.stroke();
      } else if (cls === 'berserker') {
        ctx.strokeStyle = '#ef4444';
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.arc(cx, cy, 23 + pulse * 1.6, 0, Math.PI * 2);
        ctx.stroke();
      } else {
        ctx.strokeStyle = cls === 'mage' ? 'rgba(192, 132, 252, 0.9)' : 'rgba(56, 189, 248, 0.9)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(cx, cy, 22 + pulse, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();
    }
  }

  private renderSlashesAndRings(ctx: CanvasRenderingContext2D) {
    for (const s of this.slashes) {
      const alpha = s.life / s.maxLife;
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.translate(s.x, s.y);
      ctx.strokeStyle = s.glow;
      ctx.lineWidth = 6;
      ctx.beginPath();
      if (s.spin) {
        ctx.arc(0, 0, s.radius, this.animTime * 18, this.animTime * 18 + Math.PI * 1.45);
      } else {
        const start = s.facing === 1 ? -1.1 : Math.PI - 1.1;
        ctx.arc(0, 0, s.radius, start, start + 2.2);
      }
      ctx.stroke();
      ctx.strokeStyle = s.color;
      ctx.lineWidth = 3;
      ctx.stroke();
      ctx.restore();
    }

    for (const rg of this.rings) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, rg.life / rg.maxLife);
      ctx.strokeStyle = rg.color;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(rg.x, rg.y, rg.r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
  }

  private renderGroundZones(ctx: CanvasRenderingContext2D) {
    for (const z of this.zones) {
      const alpha = Math.min(1, z.life * 2.5);
      const gy = this.getGroundY(z.x);
      ctx.save();
      ctx.globalAlpha = Math.max(0, alpha);

      if (z.kind === 'consecrate') {
        ctx.fillStyle = z.color;
        ctx.globalAlpha = alpha * 0.22;
        ctx.beginPath();
        ctx.ellipse(z.x, gy, z.radius, 12, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = alpha;
        ctx.strokeStyle = z.color;
        ctx.lineWidth = 2.5;
        ctx.stroke();
        // Rising rune pillars using zone color/glow (golden for Paladin, emerald for Druid!)
        ctx.globalAlpha = alpha * 0.5;
        ctx.fillStyle = z.glow;
        for (let k = -2; k <= 2; k++) {
          const rx = z.x + k * (z.radius * 0.36);
          const h = 16 + Math.sin(this.animTime * 8 + k) * 6;
          ctx.fillRect(rx - 2, this.getGroundY(rx) - h, 4, h);
        }
      } else if (z.kind === 'blizzard') {
        ctx.fillStyle = z.color;
        ctx.globalAlpha = alpha * 0.24;
        ctx.beginPath();
        ctx.ellipse(z.x, gy, z.radius, 14, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = alpha * 0.85;
        ctx.strokeStyle = z.glow;
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.fillStyle = z.glow;
        for (let k = -3; k <= 3; k++) {
          const sx = z.x + k * (z.radius * 0.26);
          const h = 13 + (Math.abs(k) % 2) * 7 + Math.sin(this.animTime * 7 + k) * 4;
          ctx.fillRect(sx - 2, this.getGroundY(sx) - h, 4, h);
        }
      } else if (z.kind === 'poison' || z.kind === 'smoke') {
        ctx.fillStyle = z.kind === 'poison' ? 'rgba(132, 204, 22, 0.26)' : 'rgba(100, 116, 139, 0.32)';
        for (let k = -2; k <= 2; k++) {
          const cx = z.x + k * (z.radius * 0.32);
          const bob = Math.sin(this.animTime * 3 + k) * 4;
          ctx.beginPath();
          ctx.arc(cx, this.getGroundY(cx) - 18 + bob, 22 + (k % 2 === 0 ? 5 : 0), 0, Math.PI * 2);
          ctx.fill();
        }
      } else if (z.kind === 'banner') {
        ctx.fillStyle = 'rgba(245, 158, 11, 0.14)';
        ctx.beginPath();
        ctx.ellipse(z.x, gy, z.radius, 11, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#78350f';
        ctx.fillRect(z.x - 2, gy - 58, 4, 58);
        ctx.fillStyle = '#dc2626';
        ctx.fillRect(z.x + 2, gy - 54, 22 + Math.sin(this.animTime * 9) * 3, 18);
        ctx.fillStyle = '#fde047';
        ctx.fillRect(z.x + 8, gy - 48, 8, 6);
      } else if (z.kind === 'trap') {
        ctx.fillStyle = '#475569';
        ctx.fillRect(z.x - 16, gy - 6, 32, 6);
        ctx.fillStyle = Math.sin(this.animTime * 16) > 0 ? '#ef4444' : '#fde047';
        ctx.fillRect(z.x - 3, gy - 8, 6, 4);
      } else if (z.kind === 'vortex') {
        ctx.strokeStyle = z.color;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.ellipse(z.x, gy - 8, z.radius * (0.65 + Math.sin(this.animTime * 14) * 0.15), 14, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.strokeStyle = z.glow;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.ellipse(z.x, gy - 18, z.radius * 0.45, 9, 0, this.animTime * 10, this.animTime * 10 + Math.PI * 1.4);
        ctx.stroke();
      } else if (z.kind === 'napalm') {
        ctx.fillStyle = z.color;
        ctx.globalAlpha = alpha * 0.34;
        ctx.fillRect(z.x - z.radius, gy - 10, z.radius * 2, 12);
        ctx.globalAlpha = alpha;
        for (let k = -4; k <= 4; k++) {
          const fx = z.x + k * (z.radius * 0.22);
          const fh = 10 + Math.abs(Math.sin(this.animTime * 14 + k * 2)) * 18;
          ctx.fillStyle = k % 2 === 0 ? z.glow : z.color;
          ctx.fillRect(fx - 4, this.getGroundY(fx) - fh, 8, fh);
        }
      } else if (z.kind === 'reticle') {
        ctx.strokeStyle = Math.sin(this.animTime * 22) > 0 ? '#ef4444' : '#fde047';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.ellipse(z.x, gy - 2, z.radius * 0.7, 10, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.globalAlpha = 0.2;
        ctx.fillStyle = '#ef4444';
        ctx.fillRect(z.x - 2, gy - 220, 4, 220);
      }
      ctx.restore();
    }
  }

  private renderSummons(ctx: CanvasRenderingContext2D) {
    for (const s of this.summons) {
      const bob = Math.abs(Math.sin(s.runCycle)) * (s.kind === 'bone_golem' ? 3 : 2);
      ctx.save();
      ctx.translate(Math.round(s.x), Math.round(s.y - bob));

      // Friendly ground aura ring matching summon palette (Shadow Monarch = royal violet, Archdruid = emerald!)
      const isShadowSummon = s.color === '#581c87' || s.color === '#7e22ce';
      const isForestColossus = s.color === '#059669';
      ctx.fillStyle =
        isShadowSummon
          ? 'rgba(168,85,247,0.34)'
          : isForestColossus || s.kind === 'spirit_wolf'
          ? 'rgba(16,185,129,0.28)'
          : 'rgba(45,212,191,0.26)';
      ctx.beginPath();
      ctx.ellipse(0, bob + 1, s.w * 0.65, 4.5, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.save();
      ctx.scale(s.facing, 1);
      if (s.kind === 'bone_golem') {
        if (isShadowSummon) {
          // Towering Obsidian & Royal Violet Shadow Knight boss ally
          ctx.fillStyle = '#2e1065';
          ctx.fillRect(-16, -42, 32, 28);
          ctx.fillStyle = '#581c87';
          ctx.fillRect(-14, -40, 28, 22);
          ctx.fillStyle = '#a855f7';
          ctx.fillRect(-10, -36, 20, 4);
          ctx.fillRect(-8, -28, 16, 4);
          // Horned Sovereign Helmet
          ctx.fillStyle = '#1e1b4b';
          ctx.fillRect(-11, -56, 22, 16);
          ctx.fillStyle = '#c084fc';
          ctx.fillRect(-13, -62, 4, 9);
          ctx.fillRect(9, -62, 4, 9);
          ctx.fillStyle = '#f0abfc';
          ctx.fillRect(-6, -50, 4, 4);
          ctx.fillRect(2, -50, 4, 4);
          // Shadow Greatsword & Shield arm
          const swing = s.attackAnim > 0 ? 12 : 0;
          ctx.fillStyle = '#a855f7';
          ctx.fillRect(14 + swing, -46, 5, 34);
          ctx.fillStyle = '#f0abfc';
          ctx.fillRect(16 + swing, -44, 2, 26);
          ctx.fillStyle = '#3b0764';
          ctx.fillRect(-24, -34, 10, 18);
          ctx.fillStyle = '#4c1d95';
          ctx.fillRect(-11, -14, 8, 14);
          ctx.fillRect(3, -14, 8, 14);
        } else if (isForestColossus) {
          // Towering mossy emerald & bark Elder Colossus ally for Archdruid
          ctx.fillStyle = '#451a03';
          ctx.fillRect(-16, -42, 32, 28);
          ctx.fillStyle = '#78350f';
          ctx.fillRect(-14, -40, 28, 22);
          ctx.fillStyle = '#10b981';
          ctx.fillRect(-16, -44, 32, 7);
          ctx.fillRect(-12, -32, 24, 4);
          // Leafy antler crown head
          ctx.fillStyle = '#065f46';
          ctx.fillRect(-10, -56, 20, 16);
          ctx.fillStyle = '#34d399';
          ctx.fillRect(-14, -62, 6, 8);
          ctx.fillRect(8, -62, 6, 8);
          ctx.fillStyle = '#fde047';
          ctx.fillRect(-6, -50, 4, 4);
          ctx.fillRect(2, -50, 4, 4);
          const swing = s.attackAnim > 0 ? 10 : 0;
          ctx.fillStyle = '#047857';
          ctx.fillRect(14 + swing, -36, 12, 18);
          ctx.fillRect(-24, -34, 10, 16);
          ctx.fillStyle = '#78350f';
          ctx.fillRect(-11, -14, 8, 14);
          ctx.fillRect(3, -14, 8, 14);
        } else {
          // Towering pixel-art Bone Golem juggernaut
          ctx.fillStyle = '#0f766e';
          ctx.fillRect(-16, -42, 32, 28);
          ctx.fillStyle = '#e2e8f0';
          ctx.fillRect(-14, -40, 28, 22);
          ctx.fillStyle = '#0d9488';
          ctx.fillRect(-10, -34, 20, 4);
          ctx.fillRect(-10, -26, 20, 4);
          ctx.fillStyle = '#f8fafc';
          ctx.fillRect(-10, -54, 20, 14);
          ctx.fillStyle = '#2dd4bf';
          ctx.fillRect(-6, -49, 4, 4);
          ctx.fillRect(2, -49, 4, 4);
          const swing = s.attackAnim > 0 ? 10 : 0;
          ctx.fillStyle = '#94a3b8';
          ctx.fillRect(14 + swing, -34, 12, 16);
          ctx.fillRect(-24, -32, 10, 14);
          ctx.fillStyle = '#cbd5e1';
          ctx.fillRect(-11, -14, 8, 14);
          ctx.fillRect(3, -14, 8, 14);
        }
      } else if (s.kind === 'alpha_wolf') {
        // Larger crowned Dire Alpha Spirit Wolf
        ctx.fillStyle = '#064e3b';
        ctx.fillRect(-17, -18, 30, 13);
        ctx.fillStyle = '#10b981';
        ctx.fillRect(-14, -15, 24, 8);
        ctx.fillStyle = '#fde047';
        ctx.fillRect(-6, -21, 14, 4);
        ctx.fillStyle = '#34d399';
        ctx.fillRect(10, -23, 14, 12);
        ctx.fillRect(20, -18, 6, 6);
        ctx.fillRect(10, -28, 4, 5);
        ctx.fillRect(16, -28, 4, 5);
        ctx.fillStyle = '#fef08a';
        ctx.fillRect(18, -20, 3, 3);
        ctx.fillStyle = '#6ee7b7';
        ctx.fillRect(-23, -20, 7, 5);
        ctx.fillStyle = '#059669';
        ctx.fillRect(-13, -5, 5, 5);
        ctx.fillRect(8, -5, 5, 5);
      } else if (s.kind === 'spirit_wolf') {
        // Glowing emerald spirit wolf
        ctx.fillStyle = '#059669';
        ctx.fillRect(-14, -14, 24, 10);
        ctx.fillStyle = '#34d399';
        ctx.fillRect(-12, -12, 20, 6);
        ctx.fillStyle = '#6ee7b7';
        ctx.fillRect(8, -18, 11, 10);
        ctx.fillRect(16, -14, 5, 5);
        ctx.fillRect(8, -22, 3, 4);
        ctx.fillRect(13, -22, 3, 4);
        ctx.fillStyle = '#fef08a';
        ctx.fillRect(14, -16, 2, 2);
        ctx.fillStyle = '#a7f3d0';
        ctx.fillRect(-19, -16, 6, 4);
        ctx.fillStyle = '#10b981';
        ctx.fillRect(-10, -4, 4, 4);
        ctx.fillRect(6, -4, 4, 4);
      } else if (s.kind === 'death_knight') {
        // Armored horned Death Knight vanguard
        ctx.fillStyle = isShadowSummon ? '#2e1065' : '#1e293b';
        ctx.fillRect(-11, -28, 22, 18);
        ctx.fillStyle = s.color;
        ctx.fillRect(-9, -26, 18, 14);
        ctx.fillStyle = '#334155';
        ctx.fillRect(-8, -39, 16, 12);
        ctx.fillStyle = s.glow;
        ctx.fillRect(-10, -44, 3, 7);
        ctx.fillRect(7, -44, 3, 7);
        ctx.fillRect(-4, -34, 3, 3);
        ctx.fillRect(2, -34, 3, 3);
        const swing = s.attackAnim > 0 ? 10 : 0;
        ctx.fillStyle = s.glow;
        ctx.fillRect(10 + swing, -34, 4, 24);
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(-8, -10, 6, 10);
        ctx.fillRect(2, -10, 6, 10);
      } else if (s.kind === 'skeleton_mage') {
        // Floating hooded Bone Mage with soul orb staff
        ctx.fillStyle = isShadowSummon ? '#4c1d95' : '#0369a1';
        ctx.fillRect(-8, -26, 16, 20);
        ctx.fillStyle = '#f8fafc';
        ctx.fillRect(-6, -34, 12, 9);
        ctx.fillStyle = s.glow;
        ctx.fillRect(-3, -30, 2.5, 2.5);
        ctx.fillRect(1.5, -30, 2.5, 2.5);
        ctx.fillStyle = '#78350f';
        ctx.fillRect(9, -30, 3, 24);
        ctx.fillStyle = s.glow;
        ctx.fillRect(8, -34, 5, 5);
      } else if (s.kind === 'gun_turret') {
        // Clockwork brass & plasma Auto-Turret
        ctx.fillStyle = '#334155';
        ctx.fillRect(-10, -8, 20, 8);
        ctx.fillStyle = s.color;
        ctx.fillRect(-8, -20, 16, 13);
        ctx.fillStyle = '#1e293b';
        ctx.fillRect(6, -17, 11, 5);
        ctx.fillStyle = s.glow;
        ctx.fillRect(15, -16, 3, 3);
        ctx.fillRect(-3, -24, 6, 4);
      } else if (s.kind === 'shadow_decoy') {
        // Translucent violet phantom ninja decoy
        ctx.globalAlpha = 0.72;
        ctx.fillStyle = '#4c1d95';
        ctx.fillRect(-7, -20, 14, 14);
        ctx.fillStyle = '#581c87';
        ctx.fillRect(-6, -30, 12, 10);
        ctx.fillStyle = '#f5d0fe';
        ctx.fillRect(1, -26, 4, 2);
        const swing = s.attackAnim > 0 ? 8 : 0;
        ctx.fillStyle = '#c084fc';
        ctx.fillRect(7 + swing, -20, 9, 2.5);
        ctx.fillStyle = '#3b0764';
        ctx.fillRect(-6, -6, 4, 6);
        ctx.fillRect(2, -6, 4, 6);
      } else {
        // Allied Skeleton Warrior / Archer (Shadow Monarch soldiers glow royal violet-obsidian!)
        const sprite = getEnemySprite(s.kind);
        ctx.globalAlpha = 0.94;
        ctx.drawImage(sprite, -sprite.width * 1.15, -sprite.height * 2.15, sprite.width * 2.3, sprite.height * 2.3);
        ctx.globalAlpha = isShadowSummon ? 0.56 : 0.32;
        ctx.fillStyle = isShadowSummon ? '#6b21a8' : '#2dd4bf';
        ctx.fillRect(-10, -24, 20, 22);
        if (isShadowSummon) {
          ctx.globalAlpha = 0.9;
          ctx.fillStyle = '#f0abfc';
          ctx.fillRect(-3, -25, 2.5, 2.5);
          ctx.fillRect(2, -25, 2.5, 2.5);
        }
      }
      ctx.restore();

      // Tiny duration bar above summon
      const barW = s.kind === 'bone_golem' ? 36 : 22;
      const pct = Math.max(0, s.life / s.maxLife);
      ctx.fillStyle = 'rgba(0,0,0,0.65)';
      ctx.fillRect(-barW / 2, -s.h - 10, barW, 4);
      ctx.fillStyle = s.glow;
      ctx.fillRect(-barW / 2 + 1, -s.h - 9, Math.max(0, (barW - 2) * pct), 2);
      ctx.restore();
    }
  }

  private renderOrbitHammers(ctx: CanvasRenderingContext2D) {
    const isArchmage = getActiveAdvancedClass(this.save)?.id === 'archmage';
    for (const h of this.orbitHammers) {
      const hxPos = this.hero.x + Math.cos(h.angle) * h.dist;
      const hyPos = this.hero.y - 18 + Math.sin(h.angle) * h.dist * 0.52;
      ctx.save();
      ctx.translate(Math.round(hxPos), Math.round(hyPos));
      if (isArchmage) {
        // Spinning sapphire & gold cosmic 4-point star for Archmage's Astral Aegis
        ctx.rotate(this.animTime * 8 + h.angle);
        ctx.fillStyle = '#38bdf8';
        ctx.beginPath();
        ctx.arc(0, 0, 7, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#fde047';
        ctx.fillRect(-10, -2, 20, 4);
        ctx.fillRect(-2, -10, 4, 20);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(-3, -3, 6, 6);
      } else {
        ctx.rotate(this.animTime * 16 + h.angle);
        ctx.fillStyle = '#92400e';
        ctx.fillRect(-2, -10, 4, 20);
        ctx.fillStyle = '#facc15';
        ctx.fillRect(-8, -11, 16, 8);
        ctx.fillStyle = '#fef9c3';
        ctx.fillRect(-6, -10, 12, 3);
      }
      ctx.restore();
    }
  }

  private renderBeams(ctx: CanvasRenderingContext2D) {
    for (const b of this.beams) {
      const alpha = Math.max(0, b.life / b.maxLife);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.lineCap = 'round';
      ctx.strokeStyle = b.color;
      ctx.lineWidth = b.width * (0.6 + alpha * 0.5);
      ctx.beginPath();
      ctx.moveTo(b.x1, b.y1);
      ctx.lineTo(b.x2, b.y2);
      ctx.stroke();
      ctx.strokeStyle = b.glow;
      ctx.lineWidth = Math.max(2, b.width * 0.42);
      ctx.stroke();
      ctx.restore();
    }
  }

  private renderProjectiles(ctx: CanvasRenderingContext2D) {
    for (const p of this.projectiles) {
      ctx.save();
      ctx.translate(Math.round(p.x), Math.round(p.y));
      const ang = Math.atan2(p.vy, p.vx);
      ctx.rotate(ang);

      if (p.shape === 'arrow') {
        ctx.fillStyle = p.color;
        ctx.fillRect(-10, -1, 18, 2);
        ctx.fillStyle = p.glow;
        ctx.fillRect(6, -3, 5, 6);
      } else if (p.shape === 'bone_spear') {
        ctx.fillStyle = p.glow;
        ctx.fillRect(-18, -2, 30, 4);
        ctx.fillStyle = p.color;
        ctx.fillRect(-14, -1.5, 24, 3);
        ctx.beginPath();
        ctx.moveTo(14, 0);
        ctx.lineTo(6, -5);
        ctx.lineTo(6, 5);
        ctx.fill();
      } else if (p.shape === 'ice_shard') {
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.moveTo(11, 0);
        ctx.lineTo(-4, -5);
        ctx.lineTo(-10, 0);
        ctx.lineTo(-4, 5);
        ctx.fill();
        ctx.fillStyle = p.glow;
        ctx.fillRect(-4, -1, 10, 2);
      } else if (p.shape === 'thorn') {
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.moveTo(10, 0);
        ctx.lineTo(-6, -4);
        ctx.lineTo(-3, 0);
        ctx.lineTo(-6, 4);
        ctx.fill();
        ctx.fillStyle = p.glow;
        ctx.fillRect(-2, -1, 8, 2);
      } else if (p.shape === 'boulder') {
        ctx.rotate(this.animTime * 9);
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(0, 0, p.radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#57534e';
        ctx.fillRect(-8, -8, 10, 7);
        ctx.fillStyle = p.glow;
        ctx.fillRect(-4, -6, 6, 4);
      } else if (p.shape === 'javelin') {
        ctx.fillStyle = p.glow;
        ctx.fillRect(-18, -1.5, 32, 3);
        ctx.fillStyle = p.color;
        ctx.fillRect(-14, -1, 24, 2);
        ctx.beginPath();
        ctx.moveTo(16, 0);
        ctx.lineTo(8, -4.5);
        ctx.lineTo(8, 4.5);
        ctx.fill();
      } else if (p.shape === 'feather') {
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.moveTo(10, 0);
        ctx.lineTo(-2, -4);
        ctx.lineTo(-9, 0);
        ctx.lineTo(-2, 4);
        ctx.fill();
        ctx.fillStyle = p.glow;
        ctx.fillRect(-4, -1, 10, 2);
      } else if (p.shape === 'bullet') {
        ctx.fillStyle = p.color;
        ctx.fillRect(-7, -2, 12, 4);
        ctx.fillStyle = p.glow;
        ctx.fillRect(3, -1.5, 5, 3);
      } else if (p.shape === 'grenade') {
        ctx.rotate(this.animTime * 14);
        ctx.fillStyle = '#334155';
        ctx.beginPath();
        ctx.arc(0, 0, 6.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = Math.sin(this.animTime * 28) > 0 ? '#ef4444' : '#fde047';
        ctx.fillRect(-2, -2, 4, 4);
      } else if (p.shape === 'shell') {
        ctx.fillStyle = '#ef4444';
        ctx.fillRect(-10, -4, 16, 8);
        ctx.fillStyle = '#fde047';
        ctx.fillRect(5, -3, 6, 6);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(-14, -2, 5, 4);
      } else if (p.shape === 'hammer') {
        ctx.rotate(this.animTime * 18);
        ctx.fillStyle = '#92400e';
        ctx.fillRect(-2, -10, 4, 20);
        ctx.fillStyle = p.color;
        ctx.fillRect(-9, -11, 18, 9);
        ctx.fillStyle = p.glow;
        ctx.fillRect(-7, -9, 14, 3);
      } else if (p.shape === 'axe') {
        ctx.rotate(this.animTime * 20);
        ctx.fillStyle = '#78350f';
        ctx.fillRect(-2, -9, 4, 18);
        ctx.fillStyle = p.color;
        ctx.fillRect(-8, -8, 16, 7);
        ctx.fillStyle = p.glow;
        ctx.fillRect(-8, -8, 3, 7);
        ctx.fillRect(5, -8, 3, 7);
      } else if (p.shape === 'scythe_wave') {
        ctx.strokeStyle = p.color;
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.arc(-4, 0, 14, -1.1, 1.1);
        ctx.stroke();
        ctx.strokeStyle = p.glow;
        ctx.lineWidth = 2;
        ctx.stroke();
      } else if (p.shape === 'blade_wave') {
        ctx.strokeStyle = p.color;
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.arc(-6, 0, 16, -1.0, 1.0);
        ctx.stroke();
        ctx.strokeStyle = p.glow;
        ctx.lineWidth = 2.5;
        ctx.stroke();
      } else if (p.shape === 'holy_wave') {
        ctx.fillStyle = p.color;
        ctx.fillRect(-6, -24, 12, 48);
        ctx.fillStyle = p.glow;
        ctx.fillRect(-3, -20, 6, 40);
        ctx.fillRect(-10, -4, 20, 8);
      } else if (p.shape === 'blood_wave') {
        ctx.fillStyle = p.color;
        ctx.fillRect(-10, -24, 20, 48);
        ctx.fillStyle = p.glow;
        ctx.fillRect(-4, -20, 8, 40);
      } else if (p.shape === 'skull') {
        ctx.rotate(-ang);
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(0, -1, 10, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = p.glow;
        ctx.beginPath();
        ctx.arc(0, 0, 7, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#09090f';
        ctx.fillRect(-3, -2, 2.5, 2.5);
        ctx.fillRect(1, -2, 2.5, 2.5);
      } else if (p.shape === 'soul_orb') {
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(0, 0, p.radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = p.glow;
        ctx.fillRect(-9, -2, 8, 4);
        ctx.beginPath();
        ctx.arc(2, 0, p.radius * 0.55, 0, Math.PI * 2);
        ctx.fill();
      } else if (p.shape === 'knife') {
        ctx.rotate(this.animTime * 22);
        ctx.fillStyle = p.glow;
        ctx.fillRect(-7, -2, 14, 4);
      } else if (p.shape === 'wave') {
        ctx.fillStyle = p.color;
        ctx.fillRect(-8, -22, 16, 44);
        ctx.fillStyle = p.glow;
        ctx.fillRect(-4, -18, 8, 36);
      } else if (p.shape === 'meteor') {
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(0, 0, p.radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = p.glow;
        ctx.beginPath();
        ctx.arc(3, 0, p.radius * 0.55, 0, Math.PI * 2);
        ctx.fill();
      } else if (p.shape === 'monarch_crescent') {
        // Twin dark sovereign crescent wave with luminous magenta edge
        ctx.strokeStyle = '#09090f';
        ctx.lineWidth = 7;
        ctx.beginPath();
        ctx.arc(-6, 0, 17, -1.2, 1.2);
        ctx.stroke();
        ctx.strokeStyle = p.color;
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.arc(-4, 0, 17, -1.15, 1.15);
        ctx.stroke();
        ctx.strokeStyle = p.glow;
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.arc(-2, 0, 14, -1.0, 1.0);
        ctx.stroke();
      } else if (p.shape === 'shadow_skull') {
        // Crowned violet sovereign skull
        ctx.rotate(-ang);
        ctx.fillStyle = '#1e1b4b';
        ctx.beginPath();
        ctx.arc(0, 0, 11, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = p.color;
        ctx.fillRect(-6, -14, 3, 6);
        ctx.fillRect(-1.5, -17, 3, 9);
        ctx.fillRect(3, -14, 3, 6);
        ctx.fillStyle = p.glow;
        ctx.fillRect(-4.5, -3, 3.2, 3.2);
        ctx.fillRect(1.5, -3, 3.2, 3.2);
        ctx.strokeStyle = p.glow;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(0, 0, 11, 0, Math.PI * 2);
        ctx.stroke();
      } else if (p.shape === 'dragon_fang') {
        // Roaring molten crimson-gold fang wave
        ctx.strokeStyle = p.color;
        ctx.lineWidth = 7;
        ctx.beginPath();
        ctx.arc(-8, 0, 19, -1.05, 1.05);
        ctx.stroke();
        ctx.strokeStyle = p.glow;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(-5, 0, 17, -0.85, 0.85);
        ctx.stroke();
        ctx.fillStyle = p.glow;
        ctx.fillRect(8, -10, 6, 4);
        ctx.fillRect(10, -2, 7, 4);
        ctx.fillRect(8, 6, 6, 4);
      } else if (p.shape === 'wyrm_axe') {
        // Spinning molten twin-blade dragon halberd
        ctx.rotate(this.animTime * 22);
        ctx.fillStyle = '#7f1d1d';
        ctx.fillRect(-2, -12, 4, 24);
        ctx.fillStyle = p.color;
        ctx.fillRect(-11, -9, 22, 9);
        ctx.fillStyle = p.glow;
        ctx.fillRect(-11, -9, 4, 9);
        ctx.fillRect(7, -9, 4, 9);
        ctx.fillRect(-3, -6, 6, 4);
      } else if (p.shape === 'drake_meteor') {
        // Horned blazing dragonfire meteor
        ctx.fillStyle = '#7f1d1d';
        ctx.beginPath();
        ctx.arc(0, 0, p.radius + 3, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(0, 0, p.radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = p.glow;
        ctx.fillRect(-14, -4, 12, 8);
        ctx.beginPath();
        ctx.arc(3, 0, p.radius * 0.55, 0, Math.PI * 2);
        ctx.fill();
      } else if (p.shape === 'astral_star') {
        // Ringed cosmic 4-point star orb
        ctx.rotate(this.animTime * 10);
        ctx.strokeStyle = p.color;
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.ellipse(0, 0, 12, 5, 0.4, 0, Math.PI * 2);
        ctx.stroke();
        ctx.fillStyle = '#fde047';
        ctx.fillRect(-8, -1.8, 16, 3.6);
        ctx.fillRect(-1.8, -8, 3.6, 16);
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(0, 0, 3.5, 0, Math.PI * 2);
        ctx.fill();
      } else if (p.shape === 'astral_meteor') {
        // Shooting-star comet with elongated celestial tail
        ctx.fillStyle = p.color;
        ctx.fillRect(-20, -4, 18, 8);
        ctx.fillStyle = p.glow;
        ctx.fillRect(-14, -2, 12, 4);
        ctx.beginPath();
        ctx.arc(2, 0, p.radius * 0.9, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(-2, -9, 4, 18);
        ctx.fillRect(-7, -2, 18, 4);
      } else {
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(0, 0, p.radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = p.glow;
        ctx.beginPath();
        ctx.arc(0, 0, p.radius * 0.5, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  }

  private renderLightnings(ctx: CanvasRenderingContext2D) {
    for (const lb of this.lightnings) {
      ctx.save();
      ctx.globalAlpha = lb.life / lb.maxLife;
      ctx.strokeStyle = lb.color;
      ctx.lineWidth = 4;
      ctx.beginPath();
      lb.points.forEach((pt, idx) => {
        if (idx === 0) ctx.moveTo(pt.x, pt.y);
        else ctx.lineTo(pt.x, pt.y);
      });
      ctx.stroke();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.restore();
    }
  }

  private renderParticles(ctx: CanvasRenderingContext2D) {
    for (const pt of this.particles) {
      ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
      ctx.fillStyle = pt.color;
      ctx.fillRect(Math.round(pt.x), Math.round(pt.y), pt.size, pt.size);
    }
    ctx.globalAlpha = 1;
  }

  private renderDamageTexts(ctx: CanvasRenderingContext2D) {
    ctx.textAlign = 'center';
    for (const t of this.damageTexts) {
      const alpha = Math.min(1, (t.life / t.maxLife) * 1.4);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.font = `700 ${t.size}px Silkscreen, monospace`;
      ctx.fillStyle = '#09090f';
      ctx.fillText(t.text, Math.round(t.x) + 1.5, Math.round(t.y) + 1.5);
      ctx.fillStyle = t.color;
      ctx.fillText(t.text, Math.round(t.x), Math.round(t.y));
      ctx.restore();
    }
  }
}

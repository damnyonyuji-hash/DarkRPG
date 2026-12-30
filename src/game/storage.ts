import {
  ADVANCED_CLASSES,
  CLASS_META,
  HERO_CLASSES,
  STORY_QUESTS,
  TOWNS,
  getDefaultEquippedSkills,
  getDefaultSkillRanks,
} from './constants';
import { createStarterSave } from './loot';
import { AdvancedClassId, CharacterSave, HeroClass, TownId } from './types';

const STORAGE_KEY = 'darkrise_pixel_rpg_save_v1';

export interface SaveRoot {
  activeClass: HeroClass;
  characters: Record<HeroClass, CharacterSave>;
  muted: boolean;
}

function normalizeCharacterSave(cls: HeroClass, existing: Partial<CharacterSave> | undefined): CharacterSave {
  const starter = createStarterSave(cls);
  if (!existing) return starter;
  const merged = { ...starter, ...existing };
  const baseValidIds = new Set(CLASS_META[cls].skills.map((s) => s.id));
  const advForClass = Object.values(ADVANCED_CLASSES).filter((a) => a.baseClass === cls);
  const advValidIds = new Set(advForClass.flatMap((a) => a.skills.map((s) => s.id)));
  const defaultRanks = getDefaultSkillRanks(cls);
  const rawRanks = existing.skillRanks && typeof existing.skillRanks === 'object' ? existing.skillRanks : {};
  const skillRanks: Record<string, number> = { ...defaultRanks };
  // Initialize all Advanced Class skills independently at rank 1 (never inherit base class rank)
  for (const advSkillId of advValidIds) {
    skillRanks[advSkillId] = 1;
  }
  for (const [k, v] of Object.entries(rawRanks)) {
    if ((baseValidIds.has(k) || advValidIds.has(k)) && typeof v === 'number' && Number.isFinite(v)) {
      const minR = advValidIds.has(k) ? 1 : 0;
      skillRanks[k] = Math.max(minR, Math.min(5, Math.floor(v)));
    }
  }
  // Ensure starter 5 skills are at least rank 1 if no ranks were saved before
  if (!existing.skillRanks) {
    for (const s of CLASS_META[cls].skills) {
      if (s.slotIndex >= 0) skillRanks[s.id] = Math.max(1, skillRanks[s.id] || 0);
    }
  }
  if (cls === 'necromancer' && !(skillRanks['raise_skeletons'] > 0)) {
    skillRanks['raise_skeletons'] = 1;
  }

  const defaultEquipped = getDefaultEquippedSkills(cls);
  const equippedSkills =
    Array.isArray(existing.equippedSkills) && existing.equippedSkills.length === 5
      ? existing.equippedSkills.map((id, i) =>
          baseValidIds.has(id) && (skillRanks[id] ?? 0) > 0 ? id : defaultEquipped[i]
        )
      : defaultEquipped;

  const skillPoints =
    typeof existing.skillPoints === 'number' && Number.isFinite(existing.skillPoints)
      ? Math.max(0, Math.floor(existing.skillPoints))
      : 0;

  const forgeShards =
    typeof existing.forgeShards === 'number' && Number.isFinite(existing.forgeShards)
      ? Math.max(0, Math.floor(existing.forgeShards))
      : 0;

  const advId = existing.advancedClass as AdvancedClassId | undefined;
  const advancedClass =
    advId &&
    ADVANCED_CLASSES[advId] &&
    ADVANCED_CLASSES[advId].baseClass === cls &&
    (merged.level || 1) >= ADVANCED_CLASSES[advId].reqLevel
      ? advId
      : undefined;

  const rawUnlockedAdv = Array.isArray(existing.unlockedAdvanced) ? existing.unlockedAdvanced : [];
  const unlockedAdvSet = new Set<AdvancedClassId>();
  for (const id of rawUnlockedAdv) {
    const meta = ADVANCED_CLASSES[id as AdvancedClassId];
    if (meta && meta.baseClass === cls) unlockedAdvSet.add(id as AdvancedClassId);
  }
  if (advancedClass) unlockedAdvSet.add(advancedClass);
  const unlockedAdvanced = Array.from(unlockedAdvSet);

  const validTownIds = new Set<TownId>(TOWNS.map((t) => t.id));
  const currentTownId: TownId =
    existing.currentTownId && validTownIds.has(existing.currentTownId)
      ? existing.currentTownId
      : 'oakhaven';
  const validQuestIds = new Set(STORY_QUESTS.map((q) => q.id));
  const acceptedQuests = Array.isArray(existing.acceptedQuests)
    ? existing.acceptedQuests.filter((id) => validQuestIds.has(id))
    : ['q_oak_1'];
  const claimedQuests = Array.isArray(existing.claimedQuests)
    ? existing.claimedQuests.filter((id) => validQuestIds.has(id))
    : [];

  const rawBuffs = existing.nextBattleBuffs && typeof existing.nextBattleBuffs === 'object' ? existing.nextBattleBuffs : {};
  const nextBattleBuffs = {
    atk: Boolean(rawBuffs.atk),
    def: Boolean(rawBuffs.def),
    crit: Boolean(rawBuffs.crit),
    xp: Boolean(rawBuffs.xp),
  };
  const shopRefreshSeed =
    typeof existing.shopRefreshSeed === 'number' && Number.isFinite(existing.shopRefreshSeed)
      ? Math.max(0, Math.floor(existing.shopRefreshSeed))
      : 0;
  const shopBoughtKeys = Array.isArray(existing.shopBoughtKeys)
    ? existing.shopBoughtKeys.filter((k): k is string => typeof k === 'string')
    : [];
  const shopStockTier =
    typeof existing.shopStockTier === 'number' && Number.isFinite(existing.shopStockTier)
      ? Math.max(1, Math.floor(existing.shopStockTier))
      : 1;

  const rawBooks = existing.skillBooks && typeof existing.skillBooks === 'object' ? existing.skillBooks : {};
  const skillBooks: Record<string, number> = {
    common: Math.max(0, Math.floor(Number(rawBooks.common) || 0)),
    uncommon: Math.max(0, Math.floor(Number(rawBooks.uncommon) || 0)),
    rare: Math.max(0, Math.floor(Number(rawBooks.rare) || 0)),
    epic: Math.max(0, Math.floor(Number(rawBooks.epic) || 0)),
    legendary: Math.max(0, Math.floor(Number(rawBooks.legendary) || 0)),
    unique: Math.max(0, Math.floor(Number(rawBooks.unique) || 0)),
  };

  return {
    ...merged,
    forgeShards,
    skillPoints,
    skillRanks,
    equippedSkills,
    advancedClass,
    unlockedAdvanced,
    currentTownId,
    acceptedQuests,
    claimedQuests,
    nextBattleBuffs,
    shopRefreshSeed,
    shopBoughtKeys,
    shopStockTier,
    skillBooks,
  };
}

export function loadSaveRoot(): SaveRoot {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<SaveRoot>;
      if (parsed && parsed.characters) {
        const chars = {} as Record<HeroClass, CharacterSave>;
        for (const c of HERO_CLASSES) {
          chars[c] = normalizeCharacterSave(c, parsed.characters[c]);
        }
        return {
          activeClass:
            parsed.activeClass && HERO_CLASSES.includes(parsed.activeClass)
              ? parsed.activeClass
              : 'mage',
          characters: chars,
          muted: Boolean(parsed.muted),
        };
      }
    }
  } catch {
    // ignore storage errors
  }

  const chars = {} as Record<HeroClass, CharacterSave>;
  for (const c of HERO_CLASSES) {
    chars[c] = createStarterSave(c);
  }
  return {
    activeClass: 'mage',
    characters: chars,
    muted: false,
  };
}

export function createFreshSaveRoot(activeClass: HeroClass = 'mage', muted = false): SaveRoot {
  const chars = {} as Record<HeroClass, CharacterSave>;
  for (const c of HERO_CLASSES) {
    chars[c] = createStarterSave(c);
  }
  return {
    activeClass,
    characters: chars,
    muted,
  };
}

export function persistSaveRoot(root: SaveRoot): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(root));
  } catch {
    // ignore quota errors
  }
}

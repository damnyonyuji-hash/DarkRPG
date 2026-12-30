import { useEffect, useMemo, useState } from 'react';
import {
  Backpack,
  Crown,
  Gem as GemIcon,
  Hammer,
  Lock,
  Map,
  RefreshCw,
  ScrollText,
  Shield,
  Skull,
  Sparkles,
  Store,
  Swords,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import {
  ADVANCED_CLASSES,
  BIOME_META,
  CLASS_META,
  DIFFICULTY_META,
  EQUIP_SLOTS,
  GEM_META,
  GEM_TIER_NAMES,
  HERO_CLASSES,
  LOCATIONS,
  RARITY_META,
  RARITY_ORDER,
  SKILL_BOOK_META,
  SLOT_LABELS,
  STORY_QUESTS,
  TOWNS,
  formatStatValue,
  gemStatValue,
  getActiveAdvancedClass,
  getAdvancedClassForBase,
  getQuestProgress,
  getTown,
  getTownClaimableQuestCount,
  getTownForBiome,
  isTownUnlocked,
  STAT_LABELS,
} from '../game/constants';
import {
  computeHeroStats,
  craftGearCost,
  enhanceDiamondCost,
  enhanceGoldCost,
  enhanceShardCost,
  enhanceSuccessChance,
  generateAffixes,
  generateGem,
  generateItem,
  generateShopGearOffers,
  getEnhancedValue,
  getGearSetBonus,
  getShopStockTier,
  itemPowerScore,
  nextUid,
  reforgeGoldCost,
  reforgeShardCost,
  rollWeightedRarity,
  ShopGearOffer,
} from '../game/loot';
import { sfx } from '../game/audio';
import { getHeroPortraitDataUrl } from '../game/sprites';
import {
  BiomeId,
  CharacterSave,
  Difficulty,
  EquipSlot,
  EquipmentItem,
  Gem,
  GemType,
  HeroClass,
  OverlayPanel,
  Rarity,
  StoryQuestDef,
  TownId,
  TownStationId,
} from '../game/types';
import { EquipSlotBadge, SkillIconSvg } from './SkillIcon';
import { SkillTreePanel } from './SkillTreePanel';

interface RpgPanelsProps {
  panel: OverlayPanel;
  save: CharacterSave;
  onClose: () => void;
  onUpdateSave: (updater: (prev: CharacterSave) => CharacterSave) => void;
  onSwitchClass: (cls: HeroClass) => void;
  onDeploy: (locId: number, diff: Difficulty) => void;
  onTravelTown?: (townId: TownId) => void;
}

export function RpgPanels({
  panel,
  save,
  onClose,
  onUpdateSave,
  onSwitchClass,
  onDeploy,
  onTravelTown,
}: RpgPanelsProps) {
  const [selectedItemId, setSelectedItemId] = useState<string | null>(null);
  const [selectedSlotFilter, setSelectedSlotFilter] = useState<EquipSlot | 'all' | 'upgrades'>('all');
  const [bagSort, setBagSort] = useState<'best' | 'rarity' | 'level'>('best');
  const [selectedBiome, setSelectedBiome] = useState<BiomeId>('mossy_ruins');
  const [questTownId, setQuestTownId] = useState<TownId>(() => getTown(save.currentTownId).id);
  const [mapDiff, setMapDiff] = useState<Difficulty>(save.difficulty);
  const [toast, setToast] = useState<{ msg: string; color: string } | null>(null);
  const [smithTab, setSmithTab] = useState<'enhance' | 'reforge' | 'craft' | 'salvage'>('enhance');
  const [craftSlot, setCraftSlot] = useState<EquipSlot>('weapon');
  const [confirmSalvageId, setConfirmSalvageId] = useState<string | null>(null);
  const [shopTab, setShopTab] = useState<'all' | 'gear' | 'elixirs' | 'books' | 'supplies' | 'crates'>('all');
  const [lastShopPull, setLastShopPull] = useState<{ kind: 'item'; itemId: string } | { kind: 'gem'; gem: Gem } | null>(null);
  const [socketModalGem, setSocketModalGem] = useState<{ itemId: string; socketIdx: number } | null>(null);

  const stats = useMemo(() => computeHeroStats(save), [save]);
  const setBonus = useMemo(() => getGearSetBonus(save), [save]);
  const shopGearOffers = useMemo(() => generateShopGearOffers(save), [save]);
  const shopTier = useMemo(() => getShopStockTier(save), [save]);
  const shards = save.forgeShards ?? 0;

  useEffect(() => {
    if (panel === 'quests') {
      setQuestTownId(getTown(save.currentTownId).id);
    } else if (panel === 'map') {
      setSelectedBiome(getTown(save.currentTownId).biome);
    }
  }, [panel, save.currentTownId]);

  const flashToast = (msg: string, color = '#fde047') => {
    setToast({ msg, color });
    setTimeout(() => setToast((t) => (t?.msg === msg ? null : t)), 2100);
  };

  if (panel === 'none') return null;

  const allItems: { item: EquipmentItem; equipped: boolean }[] = [
    ...EQUIP_SLOTS.map((sl) => (save.equipped[sl] ? { item: save.equipped[sl]!, equipped: true } : null)).filter(
      (x): x is { item: EquipmentItem; equipped: boolean } => x !== null
    ),
    ...save.inventory.map((item) => ({ item, equipped: false })),
  ];

  const findItem = (id: string | null) => allItems.find((e) => e.item.id === id) ?? allItems[0] ?? null;
  const currentEntry = findItem(selectedItemId);

  const equipItem = (item: EquipmentItem) => {
    onUpdateSave((prev) => {
      const invIdx = prev.inventory.findIndex((i) => i.id === item.id);
      if (invIdx === -1) return prev;
      const newInv = [...prev.inventory];
      const [picked] = newInv.splice(invIdx, 1);
      const oldEq = prev.equipped[picked.slot];
      if (oldEq) newInv.push(oldEq);
      return {
        ...prev,
        equipped: { ...prev.equipped, [picked.slot]: picked },
        inventory: newInv,
      };
    });
    sfx.playLoot();
    flashToast(`Equipped ${item.name}`, RARITY_META[item.rarity].color);
  };

  const unequipSlot = (slot: EquipSlot) => {
    onUpdateSave((prev) => {
      const old = prev.equipped[slot];
      if (!old) return prev;
      const nextEq = { ...prev.equipped };
      delete nextEq[slot];
      return { ...prev, equipped: nextEq, inventory: [...prev.inventory, old] };
    });
  };

  const salvageItem = (item: EquipmentItem, isEquipped?: boolean) => {
    const isProtected = Boolean(isEquipped) || item.rarity === 'legendary' || item.rarity === 'unique';
    if (isProtected && confirmSalvageId !== item.id) {
      setConfirmSalvageId(item.id);
      flashToast(`Tap again to salvage ${RARITY_META[item.rarity].label} item`, '#fb7185');
      return;
    }
    const meta = RARITY_META[item.rarity];
    const goldGain = Math.round(meta.salvageGold * (1 + item.level * 0.14) + item.enhance * 20);
    const diaGain = meta.salvageDiamonds;
    const shardGain = meta.salvageShards + Math.floor(item.enhance * 0.5);
    onUpdateSave((prev) => {
      const returnedGems: Gem[] = [];
      item.sockets.forEach((g) => {
        if (g) returnedGems.push(g);
      });
      const isEq = prev.equipped[item.slot]?.id === item.id;
      const nextEq = { ...prev.equipped };
      if (isEq) delete nextEq[item.slot];
      return {
        ...prev,
        gold: prev.gold + goldGain,
        diamonds: prev.diamonds + diaGain,
        forgeShards: (prev.forgeShards ?? 0) + shardGain,
        equipped: nextEq,
        inventory: prev.inventory.filter((i) => i.id !== item.id),
        gems: [...prev.gems, ...returnedGems],
      };
    });
    setConfirmSalvageId(null);
    setSelectedItemId(null);
    sfx.playCoin();
    flashToast(
      `Salvaged +${goldGain}g +${shardGain}✦${diaGain > 0 ? ` +${diaGain}◆` : ''}`,
      '#fde047'
    );
  };

  const bulkSalvage = (maxRarityIdx: number) => {
    const matching = save.inventory.filter((it) => RARITY_ORDER.indexOf(it.rarity) <= maxRarityIdx);
    if (matching.length === 0) {
      flashToast('No matching items in bag', '#94a3b8');
      return;
    }
    let totalG = 0;
    let totalD = 0;
    let totalS = 0;
    for (const it of matching) {
      const meta = RARITY_META[it.rarity];
      totalG += Math.round(meta.salvageGold * (1 + it.level * 0.14) + it.enhance * 20);
      totalD += meta.salvageDiamonds;
      totalS += meta.salvageShards + Math.floor(it.enhance * 0.5);
    }
    const ids = new Set(matching.map((m) => m.id));
    onUpdateSave((prev) => {
      const kept: EquipmentItem[] = [];
      const returnedGems: Gem[] = [];
      for (const it of prev.inventory) {
        if (ids.has(it.id)) {
          it.sockets.forEach((g) => {
            if (g) returnedGems.push(g);
          });
        } else {
          kept.push(it);
        }
      }
      return {
        ...prev,
        gold: prev.gold + totalG,
        diamonds: prev.diamonds + totalD,
        forgeShards: (prev.forgeShards ?? 0) + totalS,
        inventory: kept,
        gems: [...prev.gems, ...returnedGems],
      };
    });
    setConfirmSalvageId(null);
    sfx.playCoin();
    flashToast(
      `Salvaged ${matching.length} (+${totalG}g +${totalS}✦${totalD > 0 ? ` +${totalD}◆` : ''})`,
      '#fde047'
    );
  };

  const drillSocket = (item: EquipmentItem) => {
    if (item.sockets.length >= item.maxSockets) {
      flashToast('Max sockets reached', '#94a3b8');
      return;
    }
    const goldCost = 180 + item.level * 28;
    const diaCost = 8;
    const useDrill = save.socketDrills > 0;
    if (!useDrill && (save.gold < goldCost || save.diamonds < diaCost)) {
      flashToast(`Need 1 Drill or ${goldCost}g + ${diaCost}◆`, '#fb7185');
      return;
    }
    onUpdateSave((prev) => {
      const updated = (it: EquipmentItem): EquipmentItem => ({
        ...it,
        sockets: [...it.sockets, null],
      });
      const nextEq = { ...prev.equipped };
      for (const sl of EQUIP_SLOTS) {
        if (nextEq[sl]?.id === item.id) nextEq[sl] = updated(nextEq[sl]!);
      }
      const nextInv = prev.inventory.map((it) => (it.id === item.id ? updated(it) : it));
      return {
        ...prev,
        socketDrills: useDrill ? prev.socketDrills - 1 : prev.socketDrills,
        gold: useDrill ? prev.gold : prev.gold - goldCost,
        diamonds: useDrill ? prev.diamonds : prev.diamonds - diaCost,
        equipped: nextEq,
        inventory: nextInv,
      };
    });
    sfx.playSmith(true);
    flashToast('Socket opened!', '#c084fc');
  };

  const insertGem = (itemId: string, socketIdx: number, gem: Gem) => {
    onUpdateSave((prev) => {
      const gemIdx = prev.gems.findIndex((g) => g.id === gem.id);
      if (gemIdx === -1) return prev;
      const newGems = [...prev.gems];
      newGems.splice(gemIdx, 1);

      const apply = (it: EquipmentItem): EquipmentItem => {
        const nextSockets = [...it.sockets];
        const existing = nextSockets[socketIdx];
        if (existing) newGems.push(existing);
        nextSockets[socketIdx] = gem;
        return { ...it, sockets: nextSockets };
      };
      const nextEq = { ...prev.equipped };
      for (const sl of EQUIP_SLOTS) {
        if (nextEq[sl]?.id === itemId) nextEq[sl] = apply(nextEq[sl]!);
      }
      const nextInv = prev.inventory.map((it) => (it.id === itemId ? apply(it) : it));
      return { ...prev, equipped: nextEq, inventory: nextInv, gems: newGems };
    });
    setSocketModalGem(null);
    sfx.playLoot();
    flashToast(`Socketed ${GEM_TIER_NAMES[gem.tier - 1]} ${GEM_META[gem.type].name}`, GEM_META[gem.type].color);
  };

  const removeGem = (itemId: string, socketIdx: number) => {
    onUpdateSave((prev) => {
      const popped: Gem[] = [];
      const apply = (it: EquipmentItem): EquipmentItem => {
        const nextSockets = [...it.sockets];
        const g = nextSockets[socketIdx];
        if (g) popped.push(g);
        nextSockets[socketIdx] = null;
        return { ...it, sockets: nextSockets };
      };
      const nextEq = { ...prev.equipped };
      for (const sl of EQUIP_SLOTS) {
        if (nextEq[sl]?.id === itemId) nextEq[sl] = apply(nextEq[sl]!);
      }
      const nextInv = prev.inventory.map((it) => (it.id === itemId ? apply(it) : it));
      return { ...prev, equipped: nextEq, inventory: nextInv, gems: [...prev.gems, ...popped] };
    });
    sfx.playCoin();
  };

  const handleEnhance = (item: EquipmentItem) => {
    if (item.enhance >= 15) {
      flashToast('Already max +15!', '#fbbf24');
      return;
    }
    const goldCost = enhanceGoldCost(item);
    const shardCost = enhanceShardCost(item);
    const diaCost = enhanceDiamondCost(item);
    if (save.gold < goldCost) {
      flashToast(`Need ${goldCost}g`, '#fb7185');
      return;
    }
    if (shards < shardCost) {
      flashToast(`Need ${shardCost}✦ Shards`, '#fb7185');
      return;
    }
    if (save.diamonds < diaCost) {
      flashToast(`Need ${diaCost}◆ Diamonds`, '#fb7185');
      return;
    }
    const chance = enhanceSuccessChance(item.enhance, item.enhancePity);
    const success = Math.random() * 100 < chance;
    const dropped = !success && item.enhance >= 7 && Math.random() < 0.35;
    onUpdateSave((prev) => {
      const apply = (it: EquipmentItem): EquipmentItem => {
        if (success) return { ...it, enhance: it.enhance + 1, enhancePity: 0 };
        const nextEnh = dropped ? Math.max(6, it.enhance - 1) : it.enhance;
        return { ...it, enhance: nextEnh, enhancePity: Math.min(5, it.enhancePity + 1) };
      };
      const nextEq = { ...prev.equipped };
      for (const sl of EQUIP_SLOTS) {
        if (nextEq[sl]?.id === item.id) nextEq[sl] = apply(nextEq[sl]!);
      }
      const nextInv = prev.inventory.map((it) => (it.id === item.id ? apply(it) : it));
      return {
        ...prev,
        gold: prev.gold - goldCost,
        forgeShards: Math.max(0, (prev.forgeShards ?? 0) - shardCost),
        diamonds: prev.diamonds - diaCost,
        equipped: nextEq,
        inventory: nextInv,
      };
    });
    sfx.playSmith(success);
    if (success) {
      flashToast(`Enhanced to +${item.enhance + 1}!`, '#4ade80');
    } else if (dropped) {
      flashToast(`Failed! Dropped to +${Math.max(6, item.enhance - 1)} (+4% pity)`, '#f87171');
    } else {
      flashToast('Failed (+4% pity, max +20%)', '#f87171');
    }
  };

  const handleReforge = (item: EquipmentItem) => {
    const goldCost = reforgeGoldCost(item);
    const shardCost = reforgeShardCost(item);
    if (save.gold < goldCost) {
      flashToast(`Need ${goldCost}g`, '#fb7185');
      return;
    }
    if (shards < shardCost) {
      flashToast(`Need ${shardCost}✦ Shards`, '#fb7185');
      return;
    }
    // Atomic save update: deduct gold & shards and reroll affixes in one call
    onUpdateSave((prev) => {
      const reroll = (it: EquipmentItem): EquipmentItem => ({
        ...it,
        affixes: generateAffixes(it.level, it.rarity, it.baseStat.stat),
      });
      const nextEq = { ...prev.equipped };
      for (const sl of EQUIP_SLOTS) {
        if (nextEq[sl]?.id === item.id) nextEq[sl] = reroll(nextEq[sl]!);
      }
      const nextInv = prev.inventory.map((it) => (it.id === item.id ? reroll(it) : it));
      return {
        ...prev,
        gold: prev.gold - goldCost,
        forgeShards: Math.max(0, (prev.forgeShards ?? 0) - shardCost),
        equipped: nextEq,
        inventory: nextInv,
      };
    });
    sfx.playSmith(true);
    flashToast('Reforged bonus stats!', '#38bdf8');
  };

  const handleCraft = (tier: 'standard' | 'masterwork') => {
    if (save.inventory.length >= 48) {
      flashToast('Bag full (48/48)! Salvage first.', '#fb7185');
      return;
    }
    const cost = craftGearCost(save.level, tier);
    if (save.gold < cost.gold) return flashToast(`Need ${cost.gold}g`, '#fb7185');
    if (shards < cost.shards) return flashToast(`Need ${cost.shards}✦ Shards`, '#fb7185');
    if (save.diamonds < cost.diamonds) return flashToast(`Need ${cost.diamonds}◆`, '#fb7185');

    const rarity =
      tier === 'standard'
        ? rollWeightedRarity({
            common: 50,
            uncommon: 32,
            rare: 14,
            epic: 3.5,
            legendary: 0.45,
            unique: 0.05,
          })
        : rollWeightedRarity({
            common: 0,
            uncommon: 28,
            rare: 44,
            epic: 22,
            legendary: 5.2,
            unique: 0.8,
          });
    const crafted = generateItem(save.level, save.difficulty, {
      slot: craftSlot,
      rarity,
      heroClass: save.heroClass,
    });
    onUpdateSave((prev) => ({
      ...prev,
      gold: prev.gold - cost.gold,
      forgeShards: Math.max(0, (prev.forgeShards ?? 0) - cost.shards),
      diamonds: prev.diamonds - cost.diamonds,
      inventory: [...prev.inventory, crafted],
    }));
    setSelectedItemId(crafted.id);
    if (rarity === 'legendary' || rarity === 'unique') sfx.playLevelUp();
    else sfx.playSmith(true);
    flashToast(`Crafted ${RARITY_META[rarity].label} ${crafted.name}!`, RARITY_META[rarity].color);
  };

  const combineGems = (type: GemType, tier: number) => {
    if (tier >= 5) return;
    onUpdateSave((prev) => {
      const matching = prev.gems.filter((g) => g.type === type && g.tier === tier);
      if (matching.length < 3) return prev;
      const removeIds = new Set(matching.slice(0, 3).map((g) => g.id));
      const newGem: Gem = { id: nextUid('gem'), type, tier: tier + 1 };
      return {
        ...prev,
        gems: [...prev.gems.filter((g) => !removeIds.has(g.id)), newGem],
      };
    });
    sfx.playLevelUp();
    flashToast(`Combined -> ${GEM_TIER_NAMES[tier]} ${GEM_META[type].name}!`, GEM_META[type].color);
  };

  const buyShopGear = (offer: ShopGearOffer) => {
    const bought = new Set(save.shopBoughtKeys ?? []);
    if (bought.has(offer.key)) return flashToast('Already sold!', '#94a3b8');
    if (save.inventory.length >= 48) return flashToast('Bag full (48/48)! Salvage first.', '#fb7185');
    const hasFunds = offer.currency === 'gold' ? save.gold >= offer.cost : save.diamonds >= offer.cost;
    if (!hasFunds) {
      return flashToast(`Need ${offer.cost}${offer.currency === 'gold' ? 'g' : '◆'}`, '#fb7185');
    }
    const newItem: EquipmentItem = { ...offer.item, id: nextUid('eq') };
    onUpdateSave((p) => {
      const prevBought = p.shopBoughtKeys ?? [];
      if (prevBought.includes(offer.key) || p.inventory.length >= 48) return p;
      if (offer.currency === 'gold' && p.gold < offer.cost) return p;
      if (offer.currency === 'diamonds' && p.diamonds < offer.cost) return p;
      return {
        ...p,
        gold: offer.currency === 'gold' ? p.gold - offer.cost : p.gold,
        diamonds: offer.currency === 'diamonds' ? p.diamonds - offer.cost : p.diamonds,
        inventory: [...p.inventory, newItem],
        shopBoughtKeys: [...prevBought, offer.key],
      };
    });
    setLastShopPull({ kind: 'item', itemId: newItem.id });
    setSelectedItemId(newItem.id);
    if (newItem.rarity === 'legendary' || newItem.rarity === 'unique' || newItem.rarity === 'epic') {
      sfx.playLevelUp();
    } else {
      sfx.playLoot();
    }
    flashToast(`Bought ${newItem.name}! Tap Equip above.`, RARITY_META[newItem.rarity].color);
  };

  const restockShop = () => {
    const cost = 380 + shopTier * 95;
    if (save.gold < cost) return flashToast(`Need ${cost}g to restock`, '#fb7185');
    onUpdateSave((p) => {
      if (p.gold < cost) return p;
      return {
        ...p,
        gold: p.gold - cost,
        shopRefreshSeed: (p.shopRefreshSeed ?? 0) + 1,
        shopBoughtKeys: [],
      };
    });
    sfx.playCoin();
    flashToast('New merchant stock arrived!', '#fbbf24');
  };

  const buyElixir = (kind: 'atk' | 'def' | 'crit' | 'xp', cost: number, label: string, color: string) => {
    if (save.nextBattleBuffs?.[kind]) return flashToast(`${label} already active for next stage!`, color);
    if (save.gold < cost) return flashToast(`Need ${cost}g`, '#fb7185');
    onUpdateSave((p) => {
      if (p.gold < cost || p.nextBattleBuffs?.[kind]) return p;
      return {
        ...p,
        gold: p.gold - cost,
        nextBattleBuffs: { ...(p.nextBattleBuffs ?? {}), [kind]: true },
      };
    });
    sfx.playSpell();
    flashToast(`${label} active for next stage!`, color);
  };

  const buySkillBook = (rarity: Rarity) => {
    const b = SKILL_BOOK_META[rarity];
    const affordable = b.currency === 'gold' ? save.gold >= b.shopCost : save.diamonds >= b.shopCost;
    if (!affordable) {
      return flashToast(`Need ${b.shopCost}${b.currency === 'gold' ? 'g' : '◆'}`, '#fb7185');
    }
    onUpdateSave((p) => {
      if (b.currency === 'gold' && p.gold < b.shopCost) return p;
      if (b.currency === 'diamonds' && p.diamonds < b.shopCost) return p;
      return {
        ...p,
        gold: b.currency === 'gold' ? p.gold - b.shopCost : p.gold,
        diamonds: b.currency === 'diamonds' ? p.diamonds - b.shopCost : p.diamonds,
        skillBooks: {
          ...(p.skillBooks ?? {}),
          [rarity]: (p.skillBooks?.[rarity] ?? 0) + 1,
        },
      };
    });
    if (rarity === 'legendary' || rarity === 'unique' || rarity === 'epic') sfx.playLevelUp();
    else sfx.playLoot();
    flashToast(`Bought ${b.name} (+${b.sp} SP)! Read in Skill Tree.`, RARITY_META[rarity].color);
  };

  const buyMysteryBook = () => {
    const cost = 1150;
    if (save.gold < cost) return flashToast(`Need ${cost}g`, '#fb7185');
    const r = rollWeightedRarity({
      common: 58,
      uncommon: 29,
      rare: 9.5,
      epic: 2.8,
      legendary: 0.6,
      unique: 0.1,
    });
    const b = SKILL_BOOK_META[r];
    onUpdateSave((p) => {
      if (p.gold < cost) return p;
      return {
        ...p,
        gold: p.gold - cost,
        skillBooks: { ...(p.skillBooks ?? {}), [r]: (p.skillBooks?.[r] ?? 0) + 1 },
      };
    });
    if (r === 'legendary' || r === 'unique' || r === 'epic') sfx.playLevelUp();
    else sfx.playLoot();
    flashToast(`Pulled ${b.name} (+${b.sp} SP)!`, RARITY_META[r].color);
  };

  const buyShop = (
    kind: 'hp' | 'hp_pack' | 'mp' | 'shards' | 'drill' | 'gem' | 'crate_adv' | 'crate_gilded' | 'crate_relic'
  ) => {
    const bagFull = save.inventory.length >= 48;
    if (kind === 'hp') {
      if (save.gold < 180) return flashToast('Need 180g', '#fb7185');
      onUpdateSave((p) => (p.gold < 180 ? p : { ...p, gold: p.gold - 180, hpPotions: p.hpPotions + 2 }));
      sfx.playCoin();
      flashToast('+2 HP Potions (50% heal)', '#4ade80');
    } else if (kind === 'hp_pack') {
      if (save.gold < 390) return flashToast('Need 390g', '#fb7185');
      onUpdateSave((p) => (p.gold < 390 ? p : { ...p, gold: p.gold - 390, hpPotions: p.hpPotions + 5 }));
      sfx.playCoin();
      flashToast('+5 HP Potions!', '#4ade80');
    } else if (kind === 'mp') {
      if (save.gold < 150) return flashToast('Need 150g', '#fb7185');
      onUpdateSave((p) => (p.gold < 150 ? p : { ...p, gold: p.gold - 150, mpPotions: p.mpPotions + 2 }));
      sfx.playCoin();
      flashToast('+2 MP Potions (60% restore)', '#38bdf8');
    } else if (kind === 'shards') {
      if (save.gold < 680) return flashToast('Need 680g', '#fb7185');
      onUpdateSave((p) =>
        p.gold < 680 ? p : { ...p, gold: p.gold - 680, forgeShards: (p.forgeShards ?? 0) + 8 }
      );
      sfx.playLoot();
      flashToast('+8 Forge Shards', '#fb923c');
    } else if (kind === 'drill') {
      if (save.diamonds < 25) return flashToast('Need 25◆', '#fb7185');
      onUpdateSave((p) =>
        p.diamonds < 25 ? p : { ...p, diamonds: p.diamonds - 25, socketDrills: p.socketDrills + 1 }
      );
      sfx.playLoot();
      flashToast('+1 Socket Drill', '#c084fc');
    } else if (kind === 'gem') {
      if (save.gold < 850) return flashToast('Need 850g', '#fb7185');
      const g = generateGem(1);
      onUpdateSave((p) => (p.gold < 850 ? p : { ...p, gold: p.gold - 850, gems: [...p.gems, g] }));
      setLastShopPull({ kind: 'gem', gem: g });
      sfx.playLoot();
      flashToast(`Got ${GEM_TIER_NAMES[g.tier - 1]} ${GEM_META[g.type].name}`, GEM_META[g.type].color);
    } else if (kind === 'crate_adv' || kind === 'crate_gilded' || kind === 'crate_relic') {
      if (bagFull) return flashToast('Bag full (48/48)! Salvage first.', '#fb7185');
      const cfg =
        kind === 'crate_adv'
          ? {
              currency: 'gold' as const,
              cost: 1650,
              weights: { common: 45, uncommon: 34, rare: 16, epic: 4.2, legendary: 0.7, unique: 0.1 },
            }
          : kind === 'crate_gilded'
          ? {
              currency: 'diamonds' as const,
              cost: 42,
              weights: { common: 0, uncommon: 44, rare: 36, epic: 16, legendary: 3.5, unique: 0.5 },
            }
          : {
              currency: 'diamonds' as const,
              cost: 135,
              weights: { common: 0, uncommon: 0, rare: 42, epic: 40, legendary: 14.5, unique: 3.5 },
            };
      const hasFunds = cfg.currency === 'gold' ? save.gold >= cfg.cost : save.diamonds >= cfg.cost;
      if (!hasFunds) {
        return flashToast(`Need ${cfg.cost}${cfg.currency === 'gold' ? 'g' : '◆'}`, '#fb7185');
      }
      const rarity = rollWeightedRarity(cfg.weights);
      const it = generateItem(save.level, save.difficulty, { rarity, heroClass: save.heroClass });
      onUpdateSave((p) => {
        if (p.inventory.length >= 48) return p;
        if (cfg.currency === 'gold' && p.gold < cfg.cost) return p;
        if (cfg.currency === 'diamonds' && p.diamonds < cfg.cost) return p;
        return {
          ...p,
          gold: cfg.currency === 'gold' ? p.gold - cfg.cost : p.gold,
          diamonds: cfg.currency === 'diamonds' ? p.diamonds - cfg.cost : p.diamonds,
          inventory: [...p.inventory, it],
        };
      });
      setLastShopPull({ kind: 'item', itemId: it.id });
      setSelectedItemId(it.id);
      if (rarity === 'legendary' || rarity === 'unique') sfx.playLevelUp();
      else sfx.playLoot();
      flashToast(`Pulled ${RARITY_META[rarity].label}: ${it.name}!`, RARITY_META[rarity].color);
    }
  };

  const titles: Record<OverlayPanel, { title: string; icon: typeof Backpack }> = {
    none: { title: '', icon: Backpack },
    inventory: { title: 'Gear & Inventory', icon: Backpack },
    skills: { title: 'Skill Tree & Loadout', icon: Sparkles },
    smith: { title: 'Blacksmith Forge', icon: Hammer },
    gems: { title: 'Gem Shrine', icon: GemIcon },
    map: { title: 'World Map & Towns', icon: Map },
    shop: { title: 'Town Merchant', icon: Store },
    classes: { title: 'Hero Classes', icon: Users },
    quests: { title: 'Town NPC & Quests', icon: ScrollText },
  };

  const acceptQuest = (q: StoryQuestDef) => {
    onUpdateSave((p) => {
      const accepted = new Set(p.acceptedQuests ?? []);
      if (accepted.has(q.id)) return p;
      accepted.add(q.id);
      return { ...p, acceptedQuests: Array.from(accepted) };
    });
    sfx.playLoot();
    flashToast(`Quest Accepted: ${q.title}`, '#38bdf8');
  };

  const claimQuest = (q: StoryQuestDef) => {
    if (getQuestProgress(q, save) < q.goalTarget) return;
    onUpdateSave((p) => {
      const claimed = new Set(p.claimedQuests ?? []);
      if (claimed.has(q.id)) return p;
      claimed.add(q.id);
      const accepted = new Set(p.acceptedQuests ?? []);
      accepted.add(q.id);
      return {
        ...p,
        gold: p.gold + q.rewardGold,
        forgeShards: (p.forgeShards ?? 0) + q.rewardShards,
        diamonds: p.diamonds + q.rewardDiamonds,
        hpPotions: p.hpPotions + (q.rewardPotions ?? 0),
        acceptedQuests: Array.from(accepted),
        claimedQuests: Array.from(claimed),
      };
    });
    sfx.playLevelUp();
    flashToast(`Claimed ${q.title}: +${q.rewardGold}g +${q.rewardShards}✦`, '#fde047');
  };

  const getItemCompareDelta = (item: EquipmentItem) => {
    const eq = save.equipped[item.slot];
    const pwr = itemPowerScore(item);
    const eqPwr = eq ? itemPowerScore(eq) : 0;
    const isNew = !eq;
    const diff = pwr - eqPwr;
    return { eq, pwr, eqPwr, isNew, diff, isUpgrade: isNew || diff > 0 };
  };

  const HeaderIcon = titles[panel].icon;

  const renderItemDetail = (item: EquipmentItem, isEquipped: boolean, mode: 'gear' | 'smith') => {
    const rMeta = RARITY_META[item.rarity];
    const eqCompare = !isEquipped ? save.equipped[item.slot] : undefined;
    const pwr = itemPowerScore(item);
    const eqPwr = eqCompare ? itemPowerScore(eqCompare) : 0;
    const diff = eqCompare ? pwr - eqPwr : pwr;
    const isUpgrade = !isEquipped && (!eqCompare || diff > 0);
    const isWorse = !isEquipped && Boolean(eqCompare) && diff < 0;

    // Preview exact total Hero stat changes if this bag item is equipped
    const previewStats =
      !isEquipped && mode === 'gear'
        ? computeHeroStats({
            ...save,
            equipped: { ...save.equipped, [item.slot]: item },
          })
        : null;
    const statDeltas = previewStats
      ? [
          { label: 'PWR', cur: stats.power, next: previewStats.power, suffix: '' },
          { label: 'ATK', cur: stats.atk, next: previewStats.atk, suffix: '' },
          { label: 'HP', cur: stats.maxHp, next: previewStats.maxHp, suffix: '' },
          { label: 'ARM', cur: stats.armor, next: previewStats.armor, suffix: '' },
          { label: 'CRIT', cur: stats.critChance, next: previewStats.critChance, suffix: '%' },
          { label: 'C.DMG', cur: stats.critDmg, next: previewStats.critDmg, suffix: '%' },
        ]
      : [];

    return (
      <div className="bg-[#121626] border-2 rounded-lg p-3 space-y-2.5" style={{ borderColor: rMeta.border }}>
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <div className="font-pixel text-xs leading-snug break-words" style={{ color: rMeta.color }}>
              {item.name} {item.enhance > 0 && <span className="text-amber-300">+{item.enhance}</span>}
            </div>
            <div className="text-[11px] text-slate-400">
              {rMeta.label} · {SLOT_LABELS[item.slot]} · Lv.{item.level}
            </div>
          </div>
          <div className="text-right shrink-0">
            <div className="font-pixel text-[11px] text-amber-200 tabular-nums">PWR {pwr}</div>
            {!isEquipped && (
              <div
                className={`text-[10px] font-bold tabular-nums ${
                  !eqCompare
                    ? 'text-sky-300'
                    : diff > 0
                    ? 'text-emerald-400'
                    : diff < 0
                    ? 'text-rose-400'
                    : 'text-slate-400'
                }`}
              >
                {!eqCompare ? 'NEW SLOT' : diff > 0 ? `▲ +${diff}` : diff < 0 ? `▼ ${diff}` : '= SAME'}
              </div>
            )}
          </div>
        </div>

        {/* Clear Comparison Verdict Banner for bag items */}
        {!isEquipped && mode === 'gear' && (
          <div
            className={`rounded-md border px-2.5 py-2 space-y-2 ${
              !eqCompare
                ? 'bg-sky-950/35 border-sky-500/50'
                : diff > 0
                ? 'bg-emerald-950/35 border-emerald-500/55'
                : diff < 0
                ? 'bg-rose-950/35 border-rose-500/50'
                : 'bg-[#0c0f1a] border-[#333b56]'
            }`}
          >
            <div className="flex items-center justify-between gap-2 text-[10px] font-pixel tabular-nums">
              <span
                className={
                  !eqCompare
                    ? 'text-sky-200'
                    : diff > 0
                    ? 'text-emerald-300'
                    : diff < 0
                    ? 'text-rose-300'
                    : 'text-slate-300'
                }
              >
                {!eqCompare
                  ? 'Empty Slot — Direct Upgrade!'
                  : diff > 0
                  ? `▲ BETTER (+${diff} PWR)`
                  : diff < 0
                  ? `▼ WORSE (${diff} PWR)`
                  : '= EQUAL POWER'}
              </span>
              {eqCompare && (
                <span className="text-slate-300 text-[9px]">
                  {eqPwr} → <span className="text-white">{pwr}</span>
                </span>
              )}
            </div>

            {/* Exact Total Hero Stat Delta Preview */}
            <div className="grid grid-cols-3 sm:grid-cols-6 gap-1 text-center tabular-nums">
              {statDeltas.map((sd) => {
                const delta = Math.round((sd.next - sd.cur) * 10) / 10;
                return (
                  <div
                    key={sd.label}
                    className={`rounded px-1 py-1 border text-[9px] ${
                      delta > 0
                        ? 'bg-emerald-950/50 border-emerald-500/40'
                        : delta < 0
                        ? 'bg-rose-950/50 border-rose-500/40'
                        : 'bg-[#0b0e18] border-[#262d42]'
                    }`}
                  >
                    <div className="text-[8px] text-slate-400">{sd.label}</div>
                    <div
                      className={`font-bold ${
                        delta > 0
                          ? 'text-emerald-300'
                          : delta < 0
                          ? 'text-rose-300'
                          : 'text-slate-400'
                      }`}
                    >
                      {delta > 0 ? `+${delta}${sd.suffix}` : delta < 0 ? `${delta}${sd.suffix}` : '—'}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Currently Equipped Mini Comparison */}
            {eqCompare && (
              <div className="flex items-center justify-between gap-2 text-[10px] bg-[#0a0d16] border border-[#2a314a] rounded px-2 py-1">
                <span className="text-slate-400 truncate">
                  Equipped:{' '}
                  <span style={{ color: RARITY_META[eqCompare.rarity].color }} className="font-semibold">
                    {eqCompare.enhance > 0 ? `+${eqCompare.enhance} ` : ''}
                    {eqCompare.name}
                  </span>
                </span>
                <span className="text-slate-300 shrink-0 tabular-nums">
                  {STAT_LABELS[eqCompare.baseStat.stat]}{' '}
                  <span className="text-white font-semibold">
                    {formatStatValue(
                      eqCompare.baseStat.stat,
                      getEnhancedValue(eqCompare.baseStat.value, eqCompare.enhance)
                    )}
                  </span>
                </span>
              </div>
            )}
          </div>
        )}

        {/* Base Stat */}
        <div className="flex justify-between text-xs bg-[#0c0f1a] border border-[#2a3047] rounded px-2.5 py-1.5">
          <span className="text-slate-300">{STAT_LABELS[item.baseStat.stat]}</span>
          <span className="font-bold text-white tabular-nums">
            {formatStatValue(item.baseStat.stat, getEnhancedValue(item.baseStat.value, item.enhance))}
          </span>
        </div>

        {/* Bonus Affixes */}
        <div className="space-y-1">
          {item.affixes.map((af, idx) => (
            <div key={idx} className="flex justify-between text-[11px] text-sky-200 px-1">
              <span>{STAT_LABELS[af.stat]}</span>
              <span className="tabular-nums font-semibold">{formatStatValue(af.stat, af.value)}</span>
            </div>
          ))}
        </div>

        {/* Gem Sockets */}
        <div className="pt-1 border-t border-[#262b40]">
          <div className="flex items-center justify-between text-[10px] text-slate-400 mb-1.5">
            <span>Sockets ({item.sockets.length}/{item.maxSockets})</span>
            {item.sockets.length < item.maxSockets && (
              <button
                onClick={() => drillSocket(item)}
                className="text-purple-300 hover:text-purple-200 font-pixel text-[9px] underline"
              >
                + Open Slot ({save.socketDrills > 0 ? '1 Drill' : `${180 + item.level * 28}g+8◆`})
              </button>
            )}
          </div>
          <div className="flex gap-2">
            {item.sockets.map((g, sIdx) => (
              <button
                key={sIdx}
                onClick={() =>
                  g ? removeGem(item.id, sIdx) : setSocketModalGem({ itemId: item.id, socketIdx: sIdx })
                }
                className="flex-1 h-10 rounded border border-dashed border-[#4d5678] bg-[#0b0e18] flex items-center justify-center gap-1 text-[10px] hover:border-purple-400"
              >
                {g ? (
                  <>
                    <span
                      className="w-3 h-3 rotate-45 inline-block border border-white/60"
                      style={{ backgroundColor: GEM_META[g.type].color }}
                    />
                    <span className="font-semibold" style={{ color: GEM_META[g.type].glow }}>
                      T{g.tier}
                    </span>
                  </>
                ) : (
                  <span className="text-slate-500">+ Gem</span>
                )}
              </button>
            ))}
          </div>
        </div>

        {/* Actions */}
        {mode === 'gear' ? (
          <div className="flex gap-2 pt-1">
            {isEquipped ? (
              <button
                onClick={() => unequipSlot(item.slot)}
                className="rpg-btn-stone flex-1 h-10 rounded font-pixel text-[10px] text-slate-100"
              >
                Unequip
              </button>
            ) : (
              <button
                onClick={() => equipItem(item)}
                className={`flex-1 h-10 rounded border-2 font-pixel text-[10px] text-white active:scale-95 ${
                  isUpgrade
                    ? 'bg-gradient-to-b from-emerald-500 to-emerald-800 border-emerald-300 shadow-[0_0_12px_rgba(16,185,129,0.35)]'
                    : isWorse
                    ? 'bg-gradient-to-b from-slate-600 to-slate-800 border-slate-400'
                    : 'bg-gradient-to-b from-amber-600 to-amber-800 border-amber-400'
                }`}
              >
                {!eqCompare
                  ? 'Equip (NEW)'
                  : diff > 0
                  ? `Equip (▲ +${diff})`
                  : diff < 0
                  ? `Equip (▼ ${diff})`
                  : 'Equip (=)'}
              </button>
            )}
            <button
              onClick={() => salvageItem(item, isEquipped)}
              className={`rpg-btn-stone px-3 h-10 rounded flex items-center gap-1 text-[10px] font-pixel ${
                confirmSalvageId === item.id ? 'text-rose-200 ring-2 ring-rose-400' : 'text-rose-300'
              }`}
            >
              <Trash2 size={13} /> {confirmSalvageId === item.id ? 'Confirm?' : 'Salvage'}
            </button>
          </div>
        ) : (
          <div className="space-y-2 pt-1">
            {smithTab === 'enhance' && (() => {
              const gCost = enhanceGoldCost(item);
              const sCost = enhanceShardCost(item);
              const dCost = enhanceDiamondCost(item);
              const costParts = [
                `${gCost}g`,
                sCost > 0 ? `${sCost}✦` : '',
                dCost > 0 ? `${dCost}◆` : '',
              ].filter(Boolean).join(' + ');
              return (
                <>
                  <div className="flex justify-between text-[11px] text-slate-300 tabular-nums">
                    <span>Success Rate</span>
                    <span className="text-amber-300 font-bold">
                      {enhanceSuccessChance(item.enhance, item.enhancePity)}%
                      {item.enhancePity > 0 ? ` (pity +${Math.min(20, item.enhancePity * 4)}%)` : ''}
                    </span>
                  </div>
                  {item.enhance >= 7 && item.enhance < 15 && (
                    <div className="text-[10px] text-rose-300 bg-rose-950/40 border border-rose-500/40 rounded px-2 py-1">
                      Risk: 35% chance to drop 1 level on fail (min +6)
                    </div>
                  )}
                  <button
                    onClick={() => handleEnhance(item)}
                    disabled={item.enhance >= 15}
                    className="w-full h-11 rounded bg-gradient-to-b from-amber-500 to-amber-700 border-2 border-amber-300 font-pixel text-[10px] text-white disabled:opacity-40 active:scale-95"
                  >
                    {item.enhance >= 15 ? 'MAX +15' : `Enhance +${item.enhance + 1} (${costParts})`}
                  </button>
                </>
              );
            })()}
            {smithTab === 'reforge' && (
              <button
                onClick={() => handleReforge(item)}
                className="w-full h-11 rounded bg-gradient-to-b from-sky-600 to-sky-800 border-2 border-sky-300 font-pixel text-[10px] text-white flex items-center justify-center gap-1.5 active:scale-95"
              >
                <RefreshCw size={14} /> Reforge ({reforgeGoldCost(item)}g + {reforgeShardCost(item)}✦)
              </button>
            )}
            {smithTab === 'salvage' && (
              <button
                onClick={() => salvageItem(item, isEquipped)}
                className={`w-full h-11 rounded bg-gradient-to-b from-rose-600 to-rose-800 border-2 font-pixel text-[10px] text-white active:scale-95 ${
                  confirmSalvageId === item.id ? 'border-yellow-300 ring-2 ring-rose-400' : 'border-rose-300'
                }`}
              >
                {confirmSalvageId === item.id
                  ? `Confirm Salvage ${rMeta.label}?`
                  : `Salvage (+${Math.round(rMeta.salvageGold * (1 + item.level * 0.14) + item.enhance * 20)}g +${rMeta.salvageShards + Math.floor(item.enhance * 0.5)}✦${
                      rMeta.salvageDiamonds > 0 ? ` +${rMeta.salvageDiamonds}◆` : ''
                    })`}
              </button>
            )}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="fixed inset-0 z-40 flex items-end sm:items-center justify-center bg-black/70 backdrop-blur-sm safe-top safe-bottom">
      <div className="rpg-panel w-full sm:w-[92%] max-w-3xl max-h-[88dvh] sm:max-h-[86dvh] rounded-t-2xl sm:rounded-xl flex flex-col overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-3 border-b border-[#343b55] bg-[#141826] shrink-0">
          <div className="flex items-center gap-2 min-w-0">
            <HeaderIcon size={18} className="text-[#facc15] shrink-0" />
            <h2 className="font-pixel text-xs sm:text-sm text-[#fde68a] truncate">
              {titles[panel].title}
            </h2>
          </div>
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <span className="font-pixel text-[10px] text-[#fde047] tabular-nums">
              {save.gold.toLocaleString()}g
            </span>
            <span className="font-pixel text-[10px] text-[#f0abfc] tabular-nums" title="Forge Shards">
              {shards}✦
            </span>
            <span className="font-pixel text-[10px] text-[#7dd3fc] tabular-nums">
              {save.diamonds}◆
            </span>
            <button
              onClick={onClose}
              aria-label="Close"
              className="rpg-btn-stone w-9 h-9 rounded flex items-center justify-center text-white"
            >
              <X size={18} />
            </button>
          </div>
        </div>

        {/* Toast banner */}
        {toast && (
          <div
            className="text-center font-pixel text-[10px] py-1.5 bg-[#0b0e18] border-b border-[#2e354d]"
            style={{ color: toast.color }}
          >
            {toast.msg}
          </div>
        )}

        {/* Body */}
        <div className="flex-1 overflow-y-auto rpg-scroll p-3 sm:p-4 space-y-3">
          {/* ====== INVENTORY & GEAR ====== */}
          {panel === 'inventory' && (
            <div className="space-y-3">
              {/* Hero Stats Strip */}
              <div className="grid grid-cols-4 sm:grid-cols-6 gap-1.5 text-center bg-[#0d101b] border border-[#2d334c] rounded-lg p-2 tabular-nums">
                <div>
                  <div className="text-[9px] text-slate-400">PWR</div>
                  <div className="font-pixel text-[11px] text-amber-300">{stats.power}</div>
                </div>
                <div>
                  <div className="text-[9px] text-slate-400">ATK</div>
                  <div className="font-pixel text-[11px] text-rose-300">{stats.atk}</div>
                </div>
                <div>
                  <div className="text-[9px] text-slate-400">HP</div>
                  <div className="font-pixel text-[11px] text-emerald-300">{stats.maxHp}</div>
                </div>
                <div>
                  <div className="text-[9px] text-slate-400">ARM</div>
                  <div className="font-pixel text-[11px] text-sky-300">{stats.armor}</div>
                </div>
                <div>
                  <div className="text-[9px] text-slate-400">CRIT</div>
                  <div className="font-pixel text-[11px] text-yellow-300">{stats.critChance}%</div>
                </div>
                <div>
                  <div className="text-[9px] text-slate-400">C.DMG</div>
                  <div className="font-pixel text-[11px] text-purple-300">{stats.critDmg}%</div>
                </div>
              </div>

              {/* Gear Set Resonance Strip */}
              <div className="flex flex-wrap items-center justify-between gap-2 bg-[#111524] border border-amber-500/35 rounded-lg px-2.5 py-1.5 text-[10px]">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <span className="font-pixel text-[9px] text-amber-300">
                    SET {setBonus.equippedCount}/8
                  </span>
                  {setBonus.atkPct > 0 ? (
                    <span className="text-emerald-300 font-semibold tabular-nums">
                      +{setBonus.atkPct}% ATK/HP
                      {setBonus.armorPct > 0 ? ` · +${setBonus.armorPct}% ARM` : ''}
                      {setBonus.critBonus > 0 ? ` · +${setBonus.critBonus}% CRIT` : ''}
                    </span>
                  ) : (
                    <span className="text-slate-400">Equip 2+ items for Set Bonus</span>
                  )}
                  {setBonus.rarityBonusPct > 0 && (
                    <span className="px-1.5 py-0.5 rounded bg-purple-950/70 border border-purple-400/50 text-purple-200 text-[9px] font-semibold">
                      Rarity +{setBonus.rarityBonusPct}%
                    </span>
                  )}
                </div>
                {setBonus.nextCount && setBonus.nextDesc && (
                  <span className="text-[9px] text-slate-400">
                    Next {setBonus.nextCount}/8: {setBonus.nextDesc}
                  </span>
                )}
              </div>

              {/* 8 Equipped Slots */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <span className="font-pixel text-[10px] text-slate-300">Equipped (8 Slots)</span>
                  <span className="text-[10px] text-slate-400">Drills: {save.socketDrills}</span>
                </div>
                <div className="grid grid-cols-4 gap-1.5">
                  {EQUIP_SLOTS.map((sl) => {
                    const it = save.equipped[sl];
                    const rMeta = it ? RARITY_META[it.rarity] : null;
                    const active = it && currentEntry?.item.id === it.id;
                    return (
                      <button
                        key={sl}
                        onClick={() => it && setSelectedItemId(it.id)}
                        className={`h-14 rounded-md border-2 flex flex-col items-center justify-center px-1 text-center transition-all ${
                          active ? 'scale-[1.03] ring-2 ring-amber-300' : ''
                        }`}
                        style={{
                          borderColor: rMeta ? rMeta.border : '#2f364f',
                          backgroundColor: rMeta ? rMeta.bg : '#0e111c',
                        }}
                      >
                        <EquipSlotBadge slot={sl} />
                        {it ? (
                          <span className="text-[9px] font-bold truncate w-full" style={{ color: rMeta!.color }}>
                            {it.enhance > 0 ? `+${it.enhance} ` : ''}
                            {it.name}
                          </span>
                        ) : (
                          <span className="text-[9px] text-slate-600">Empty</span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Selected Item Detail */}
              {currentEntry && renderItemDetail(currentEntry.item, currentEntry.equipped, 'gear')}

              {/* Bag Filter + Sort + Bulk Salvage */}
              {(() => {
                const upgradeCount = save.inventory.filter((it) => getItemCompareDelta(it).isUpgrade).length;
                const filteredBag = save.inventory
                  .filter((i) => {
                    if (selectedSlotFilter === 'all') return true;
                    if (selectedSlotFilter === 'upgrades') return getItemCompareDelta(i).isUpgrade;
                    return i.slot === selectedSlotFilter;
                  })
                  .sort((a, b) => {
                    if (bagSort === 'best') {
                      const da = getItemCompareDelta(a);
                      const db = getItemCompareDelta(b);
                      if (da.isUpgrade !== db.isUpgrade) return da.isUpgrade ? -1 : 1;
                      if (db.diff !== da.diff) return db.diff - da.diff;
                      return db.pwr - da.pwr;
                    }
                    if (bagSort === 'rarity') {
                      const ra = RARITY_ORDER.indexOf(a.rarity);
                      const rb = RARITY_ORDER.indexOf(b.rarity);
                      if (rb !== ra) return rb - ra;
                      return itemPowerScore(b) - itemPowerScore(a);
                    }
                    if (b.level !== a.level) return b.level - a.level;
                    return itemPowerScore(b) - itemPowerScore(a);
                  });

                return (
                  <>
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <div className="flex items-center gap-1 overflow-x-auto rpg-scroll pb-1">
                        <button
                          onClick={() => setSelectedSlotFilter('all')}
                          className={`px-2 py-1 rounded text-[10px] font-pixel whitespace-nowrap ${
                            selectedSlotFilter === 'all' ? 'bg-amber-600 text-white' : 'bg-[#1a1f32] text-slate-300'
                          }`}
                        >
                          All ({save.inventory.length}/48)
                        </button>
                        <button
                          onClick={() => setSelectedSlotFilter('upgrades')}
                          className={`px-2 py-1 rounded text-[10px] font-pixel whitespace-nowrap border ${
                            selectedSlotFilter === 'upgrades'
                              ? 'bg-emerald-600 border-emerald-300 text-white'
                              : upgradeCount > 0
                              ? 'bg-emerald-950/50 border-emerald-500/60 text-emerald-300'
                              : 'bg-[#1a1f32] border-transparent text-slate-400'
                          }`}
                        >
                          ▲ Upgrades ({upgradeCount})
                        </button>
                        {EQUIP_SLOTS.map((sl) => (
                          <button
                            key={sl}
                            onClick={() => setSelectedSlotFilter(sl)}
                            className={`px-2 py-1 rounded text-[10px] font-pixel whitespace-nowrap ${
                              selectedSlotFilter === sl ? 'bg-amber-600 text-white' : 'bg-[#1a1f32] text-slate-300'
                            }`}
                          >
                            {SLOT_LABELS[sl]}
                          </button>
                        ))}
                      </div>
                      <div className="flex items-center gap-1.5">
                        <div className="flex items-center bg-[#0d101b] border border-[#2d334c] rounded p-0.5 text-[9px] font-pixel">
                          {(['best', 'rarity', 'level'] as const).map((sKey) => (
                            <button
                              key={sKey}
                              onClick={() => setBagSort(sKey)}
                              className={`px-1.5 py-0.5 rounded capitalize ${
                                bagSort === sKey ? 'bg-amber-600 text-white' : 'text-slate-400'
                              }`}
                            >
                              {sKey}
                            </button>
                          ))}
                        </div>
                        <button
                          onClick={() => bulkSalvage(1)}
                          className="text-[9px] font-pixel text-rose-300 border border-rose-500/40 bg-rose-950/30 px-2 py-1 rounded whitespace-nowrap"
                        >
                          Salvage C/U
                        </button>
                      </div>
                    </div>

                    {/* Inventory Grid */}
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                      {filteredBag.map((it) => {
                        const rMeta = RARITY_META[it.rarity];
                        const active = currentEntry?.item.id === it.id;
                        const cmp = getItemCompareDelta(it);
                        return (
                          <button
                            key={it.id}
                            onClick={() => setSelectedItemId(it.id)}
                            className={`p-2 rounded border-2 text-left transition-all relative ${
                              active
                                ? 'ring-2 ring-amber-300'
                                : cmp.isUpgrade
                                ? 'ring-1 ring-emerald-400/70'
                                : ''
                            }`}
                            style={{ borderColor: rMeta.border, backgroundColor: rMeta.bg }}
                          >
                            <div className="flex justify-between items-center text-[9px] gap-1">
                              <span className="text-slate-300 truncate">{SLOT_LABELS[it.slot]}</span>
                              <span
                                className={`font-pixel text-[8px] px-1 rounded tabular-nums shrink-0 ${
                                  cmp.isNew
                                    ? 'bg-sky-500/25 text-sky-200 border border-sky-400/50'
                                    : cmp.diff > 0
                                    ? 'bg-emerald-500/25 text-emerald-300 border border-emerald-400/50'
                                    : cmp.diff < 0
                                    ? 'bg-rose-500/20 text-rose-300'
                                    : 'bg-slate-700/40 text-slate-300'
                                }`}
                              >
                                {cmp.isNew ? 'NEW' : cmp.diff > 0 ? `▲+${cmp.diff}` : cmp.diff < 0 ? `▼${cmp.diff}` : '='}
                              </span>
                            </div>
                            <div className="text-[10px] font-bold truncate mt-0.5" style={{ color: rMeta.color }}>
                              {it.enhance > 0 ? `+${it.enhance} ` : ''}
                              {it.name}
                            </div>
                            <div className="flex justify-between items-center text-[9px] mt-0.5 tabular-nums">
                              <span className="text-amber-200 font-semibold">PWR {cmp.pwr}</span>
                              <span className="text-slate-400">Lv.{it.level}</span>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                    {save.inventory.length === 0 ? (
                      <div className="text-center text-xs text-slate-500 py-4">
                        Bag is empty — clear stages to farm loot!
                      </div>
                    ) : filteredBag.length === 0 ? (
                      <div className="text-center text-xs text-slate-400 py-4">
                        No items match this filter.
                      </div>
                    ) : null}
                  </>
                );
              })()}
            </div>
          )}

          {/* ====== BLACKSMITH FORGE ====== */}
          {panel === 'smith' && (
            <div className="space-y-3">
              <div className="grid grid-cols-4 gap-1 bg-[#0d101b] p-1 rounded-lg border border-[#2d334c]">
                {(['enhance', 'reforge', 'craft', 'salvage'] as const).map((t) => (
                  <button
                    key={t}
                    onClick={() => {
                      setSmithTab(t);
                      setConfirmSalvageId(null);
                    }}
                    className={`h-9 rounded font-pixel text-[9px] sm:text-[10px] capitalize ${
                      smithTab === t ? 'bg-amber-600 text-white' : 'text-slate-400'
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>

              {smithTab === 'craft' ? (
                <div className="space-y-3">
                  <div className="text-[11px] text-slate-300 bg-[#0d101b] border border-[#2d334c] rounded-lg p-2.5">
                    Salvage unwanted gear for <span className="text-fuchsia-300 font-bold">Forge Shards (✦)</span>, then forge Lv.{save.level} gear for your hero slot.
                  </div>
                  <div>
                    <div className="font-pixel text-[10px] text-slate-300 mb-1.5">Choose Slot</div>
                    <div className="grid grid-cols-4 gap-1.5">
                      {EQUIP_SLOTS.map((sl) => (
                        <button
                          key={sl}
                          onClick={() => setCraftSlot(sl)}
                          className={`h-11 rounded border-2 flex flex-col items-center justify-center text-[9px] font-pixel ${
                            craftSlot === sl
                              ? 'bg-amber-950/50 border-amber-400 text-amber-200'
                              : 'bg-[#121626] border-[#2e354d] text-slate-300'
                          }`}
                        >
                          <EquipSlotBadge slot={sl} />
                          <span className="mt-0.5">{SLOT_LABELS[sl]}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                  {(() => {
                    const std = craftGearCost(save.level, 'standard');
                    const mst = craftGearCost(save.level, 'masterwork');
                    return (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        <div className="bg-[#121626] border-2 border-[#3b4564] rounded-lg p-3 space-y-2">
                          <div className="font-pixel text-[11px] text-sky-300">
                            Standard {SLOT_LABELS[craftSlot]}
                          </div>
                          <div className="text-[10px] text-slate-400 leading-relaxed">
                            50% Common · 32% Uncommon · 14% Rare · 3.5% Epic · 0.45% Leg · 0.05% Mythic
                          </div>
                          <button
                            onClick={() => handleCraft('standard')}
                            className="w-full h-10 rounded bg-gradient-to-b from-sky-600 to-sky-800 border-2 border-sky-300 font-pixel text-[10px] text-white active:scale-95 tabular-nums"
                          >
                            Forge ({std.gold}g + {std.shards}✦)
                          </button>
                        </div>
                        <div className="bg-[#19142b] border-2 border-amber-500/70 rounded-lg p-3 space-y-2">
                          <div className="font-pixel text-[11px] text-amber-300">
                            Masterwork {SLOT_LABELS[craftSlot]}
                          </div>
                          <div className="text-[10px] text-slate-300 leading-relaxed">
                            28% Uncommon · 44% Rare · 22% Epic · 5.2% Legendary · 0.8% Mythic
                          </div>
                          <button
                            onClick={() => handleCraft('masterwork')}
                            className="w-full h-10 rounded bg-gradient-to-b from-amber-500 to-amber-700 border-2 border-amber-300 font-pixel text-[10px] text-white active:scale-95 tabular-nums"
                          >
                            Forge ({mst.gold}g + {mst.shards}✦ + {mst.diamonds}◆)
                          </button>
                        </div>
                      </div>
                    );
                  })()}
                  {currentEntry && renderItemDetail(currentEntry.item, currentEntry.equipped, 'gear')}
                </div>
              ) : (
                <>
                  {currentEntry && renderItemDetail(currentEntry.item, currentEntry.equipped, 'smith')}
                  <div className="font-pixel text-[10px] text-slate-300">Select Item to Forge</div>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
                    {allItems.map(({ item, equipped }) => {
                      const rMeta = RARITY_META[item.rarity];
                      const active = currentEntry?.item.id === item.id;
                      return (
                        <button
                          key={item.id}
                          onClick={() => {
                            setSelectedItemId(item.id);
                            setConfirmSalvageId(null);
                          }}
                          className={`p-2 rounded border-2 text-left ${active ? 'ring-2 ring-amber-300' : ''}`}
                          style={{ borderColor: rMeta.border, backgroundColor: rMeta.bg }}
                        >
                          <div className="flex justify-between text-[9px] text-slate-300">
                            <span>{equipped ? 'EQ' : 'BAG'} · {SLOT_LABELS[item.slot]}</span>
                            <span className="text-amber-300">{item.enhance > 0 ? `+${item.enhance}` : ''}</span>
                          </div>
                          <div className="text-[10px] font-bold truncate" style={{ color: rMeta.color }}>
                            {item.name}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </>
              )}
            </div>
          )}

          {/* ====== GEM SHRINE ====== */}
          {panel === 'gems' && (
            <div className="space-y-3">
              <div className="text-xs text-slate-300">
                Combine <strong>3 identical gems</strong> of the same tier into 1 upgraded tier! Then open Gear to socket them into your armor.
              </div>
              <div className="space-y-2">
                {(['ruby', 'sapphire', 'emerald', 'topaz', 'amethyst'] as GemType[]).map((type) => {
                  const meta = GEM_META[type];
                  return (
                    <div key={type} className="bg-[#101423] border border-[#2d344e] rounded-lg p-2.5">
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-2">
                          <span
                            className="w-3.5 h-3.5 rotate-45 inline-block border border-white/70"
                            style={{ backgroundColor: meta.color }}
                          />
                          <span className="font-pixel text-[11px]" style={{ color: meta.glow }}>
                            {meta.name}
                          </span>
                          <span className="text-[10px] text-slate-400">({meta.label})</span>
                        </div>
                      </div>
                      <div className="grid grid-cols-5 gap-1.5">
                        {[1, 2, 3, 4, 5].map((tier) => {
                          const count = save.gems.filter((g) => g.type === type && g.tier === tier).length;
                          const canFuse = tier < 5 && count >= 3;
                          return (
                            <button
                              key={tier}
                              onClick={() => canFuse && combineGems(type, tier)}
                              className={`p-1.5 rounded border text-center transition-all ${
                                canFuse
                                  ? 'border-amber-400 bg-amber-950/40 active:scale-95'
                                  : 'border-[#2c334b] bg-[#0a0d16] opacity-85'
                              }`}
                            >
                              <div className="font-pixel text-[9px] text-slate-200">T{tier}</div>
                              <div className="text-[10px] font-bold tabular-nums" style={{ color: count > 0 ? meta.glow : '#475569' }}>
                                x{count}
                              </div>
                              <div className="text-[8px] text-slate-400 tabular-nums">
                                +{gemStatValue(type, tier)}
                              </div>
                              {canFuse && (
                                <div className="font-pixel text-[8px] text-amber-300 mt-0.5">FUSE</div>
                              )}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* ====== 100-LOCATION WORLD MAP ====== */}
          {panel === 'map' && (
            <div className="space-y-3">
              {/* Difficulty Selector */}
              <div className="grid grid-cols-3 gap-1.5 bg-[#0d101b] p-1 rounded-lg border border-[#2d334c]">
                {(['normal', 'hard', 'fatal'] as Difficulty[]).map((d) => {
                  const meta = DIFFICULTY_META[d];
                  return (
                    <button
                      key={d}
                      onClick={() => setMapDiff(d)}
                      className={`h-10 rounded font-pixel text-[10px] flex flex-col items-center justify-center leading-tight ${
                        mapDiff === d ? 'bg-[#262c44] border border-amber-400' : 'text-slate-400'
                      }`}
                      style={{ color: mapDiff === d ? meta.color : undefined }}
                    >
                      <span>{meta.label}</span>
                      <span className="text-[8px] text-slate-400">
                        {save.clearedCount[d]}/100
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Biome Tabs */}
              <div className="flex gap-1.5 overflow-x-auto rpg-scroll pb-1">
                {(Object.keys(BIOME_META) as BiomeId[]).map((bid) => {
                  const t = getTownForBiome(bid);
                  const tClaim = getTownClaimableQuestCount(t.id, save);
                  return (
                    <button
                      key={bid}
                      onClick={() => setSelectedBiome(bid)}
                      className={`relative px-3 py-2 rounded font-pixel text-[9px] whitespace-nowrap shrink-0 border ${
                        selectedBiome === bid
                          ? 'bg-amber-600 border-amber-300 text-white'
                          : 'bg-[#141828] border-[#313852] text-slate-300'
                      }`}
                    >
                      {BIOME_META[bid].name}
                      {tClaim > 0 && (
                        <span className="ml-1 inline-block px-1 rounded bg-amber-300 text-[#0b0e18] text-[8px]">
                          !
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Town Showcase & Fast Travel Card for Selected Biome */}
              {(() => {
                const town = getTownForBiome(selectedBiome);
                const unlocked = isTownUnlocked(town, save);
                const isHere = getTown(save.currentTownId).id === town.id;
                const claimable = getTownClaimableQuestCount(town.id, save);
                const facilityLabels: Record<TownStationId, string> = {
                  shop: 'Shop',
                  smith: 'Blacksmith',
                  gems: 'Gem Shrine',
                  classes: 'Classes',
                  quests: 'Quests',
                  map: 'Portal',
                };
                return (
                  <div
                    className="rounded-lg border-2 p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 bg-[#121626]"
                    style={{ borderColor: unlocked ? town.accent : '#333b56' }}
                  >
                    <div className="min-w-0 space-y-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-pixel text-xs" style={{ color: town.glow }}>
                          {town.name}
                        </span>
                        <span className="text-[10px] text-slate-400">{town.subtitle}</span>
                        {claimable > 0 && (
                          <span className="px-1.5 py-0.5 rounded bg-amber-400/20 border border-amber-300 font-pixel text-[8px] text-amber-200">
                            {claimable} Quest!
                          </span>
                        )}
                      </div>
                      <div className="text-[10px] text-slate-300">
                        NPC: <span className="text-white font-semibold">{town.npcName}</span> ({town.npcTitle})
                      </div>
                      <div className="flex flex-wrap gap-1 pt-0.5">
                        {town.facilities
                          .filter((f) => f !== 'map')
                          .map((f) => (
                            <span
                              key={f}
                              className="px-1.5 py-0.5 rounded bg-[#0c101b] border border-[#343c58] text-[9px] font-pixel text-slate-200"
                            >
                              {facilityLabels[f]}
                            </span>
                          ))}
                      </div>
                    </div>
                    <div className="shrink-0 flex items-center gap-2">
                      {!unlocked ? (
                        <div className="px-3 py-2 rounded bg-[#0c101b] border border-[#2f364e] font-pixel text-[9px] text-slate-400 flex items-center gap-1.5 whitespace-nowrap">
                          <Lock size={12} /> Clear Stage #{town.unlockStage}
                        </div>
                      ) : isHere ? (
                        <div className="px-3 py-2 rounded bg-emerald-950/50 border border-emerald-400/60 font-pixel text-[9px] text-emerald-300 whitespace-nowrap">
                          Current Town
                        </div>
                      ) : (
                        <button
                          onClick={() => {
                            onTravelTown?.(town.id);
                            onClose();
                          }}
                          className="h-10 px-3.5 rounded bg-gradient-to-b from-amber-500 to-amber-700 border-2 border-amber-300 font-pixel text-[10px] text-white active:scale-95 whitespace-nowrap"
                        >
                          Travel to Town
                        </button>
                      )}
                    </div>
                  </div>
                );
              })()}

              {/* 20 Locations Grid for Selected Biome */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {LOCATIONS.filter((l) => l.biome === selectedBiome).map((loc) => {
                  const unlocked = loc.id <= save.unlockedLocation[mapDiff];
                  const cleared = loc.id <= save.clearedCount[mapDiff];
                  const enemyLvl = loc.enemyLevel + DIFFICULTY_META[mapDiff].levelOffset;
                  return (
                    <button
                      key={loc.id}
                      disabled={!unlocked}
                      onClick={() => {
                        onDeploy(loc.id, mapDiff);
                        onClose();
                      }}
                      className={`p-2.5 rounded-lg border-2 text-left transition-all ${
                        unlocked
                          ? cleared
                            ? 'bg-[#15221e] border-emerald-600/80 hover:border-emerald-400 active:scale-95'
                            : 'bg-[#1e1b2c] border-amber-500/80 hover:border-amber-300 active:scale-95'
                          : 'bg-[#0d1018] border-[#222738] opacity-55'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-pixel text-[10px] text-amber-300 tabular-nums">
                          #{loc.id}
                        </span>
                        {!unlocked ? (
                          <Lock size={12} className="text-slate-500" />
                        ) : loc.isMajorBoss ? (
                          <Crown size={13} className="text-rose-400" />
                        ) : loc.isBossStage ? (
                          <Skull size={12} className="text-amber-400" />
                        ) : null}
                      </div>
                      <div className="text-[11px] font-bold text-slate-100 truncate mt-1">
                        {loc.name}
                      </div>
                      <div className="text-[9px] text-slate-400 tabular-nums mt-0.5">
                        Lv.{enemyLvl} · {loc.waves}W · {loc.faction}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* ====== TOWN NPC & STORY QUESTS ====== */}
          {panel === 'quests' && (() => {
            const activeTown = getTown(questTownId);
            const activeUnlocked = isTownUnlocked(activeTown, save);
            const isCurrentTown = getTown(save.currentTownId).id === activeTown.id;
            const accepted = new Set(save.acceptedQuests ?? []);
            const claimed = new Set(save.claimedQuests ?? []);
            const townQuests = STORY_QUESTS.filter((q) => q.townId === activeTown.id);
            const goalLabel = (q: StoryQuestDef) => {
              switch (q.goalKind) {
                case 'clear_stage':
                  return `Clear Stage #${q.goalTarget}`;
                case 'kills':
                  return `Defeat ${q.goalTarget} Monsters`;
                case 'boss_kills':
                  return `Defeat ${q.goalTarget} Bosses`;
                case 'level':
                  return `Reach Level ${q.goalTarget}`;
              }
            };

            return (
              <div className="space-y-3">
                {/* Town Tabs */}
                <div className="flex gap-1.5 overflow-x-auto rpg-scroll pb-1">
                  {TOWNS.map((t) => {
                    const tUnlock = isTownUnlocked(t, save);
                    const tClaim = getTownClaimableQuestCount(t.id, save);
                    return (
                      <button
                        key={t.id}
                        onClick={() => setQuestTownId(t.id)}
                        className={`relative px-2.5 py-2 rounded font-pixel text-[9px] whitespace-nowrap shrink-0 border flex items-center gap-1 ${
                          questTownId === t.id
                            ? 'bg-[#212740] text-white'
                            : 'bg-[#121626] border-[#2e354f] text-slate-300'
                        } ${!tUnlock ? 'opacity-55' : ''}`}
                        style={{ borderColor: questTownId === t.id ? t.accent : undefined }}
                      >
                        {!tUnlock && <Lock size={10} />}
                        <span>{t.name.split(' ')[0]}</span>
                        {tClaim > 0 && (
                          <span className="px-1 rounded bg-amber-300 text-[#0b0e18] text-[8px]">
                            {tClaim}!
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>

                {/* NPC Greeting Card */}
                <div
                  className="rounded-xl border-2 p-3.5 bg-[#121626] space-y-2"
                  style={{ borderColor: activeTown.accent }}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div
                        className="w-11 h-11 rounded-lg border-2 flex items-center justify-center shrink-0"
                        style={{ borderColor: activeTown.glow, backgroundColor: '#0b0e18' }}
                      >
                        <ScrollText size={20} style={{ color: activeTown.glow }} />
                      </div>
                      <div className="min-w-0">
                        <div className="font-pixel text-xs truncate" style={{ color: activeTown.glow }}>
                          {activeTown.npcName}
                        </div>
                        <div className="text-[10px] text-slate-400">
                          {activeTown.npcTitle} · {activeTown.name}
                        </div>
                      </div>
                    </div>
                    {activeUnlocked && !isCurrentTown && (
                      <button
                        onClick={() => {
                          onTravelTown?.(activeTown.id);
                          onClose();
                        }}
                        className="rpg-btn-stone px-2.5 h-8 rounded font-pixel text-[9px] text-amber-200 whitespace-nowrap shrink-0"
                      >
                        Visit Town
                      </button>
                    )}
                  </div>
                  <p className="text-xs italic text-slate-200 bg-[#0b0e18] border border-[#2a314a] rounded px-3 py-2 leading-relaxed">
                    "{activeTown.npcGreeting}"
                  </p>
                  {!activeUnlocked && (
                    <div className="text-[10px] text-amber-300 font-pixel">
                      Unlock this town by clearing Stage #{activeTown.unlockStage}.
                    </div>
                  )}
                </div>

                {/* Story Quests List */}
                <div className="space-y-2">
                  {townQuests.map((q) => {
                    const prog = Math.min(q.goalTarget, getQuestProgress(q, save));
                    const pct = Math.max(0, Math.min(100, (prog / Math.max(1, q.goalTarget)) * 100));
                    const isDone = claimed.has(q.id);
                    const isReady = !isDone && prog >= q.goalTarget;
                    const isAccepted = accepted.has(q.id);

                    return (
                      <div
                        key={q.id}
                        className={`rounded-lg border-2 p-3 space-y-2 ${
                          isDone
                            ? 'bg-[#0e1518] border-emerald-800/60 opacity-75'
                            : isReady
                            ? 'bg-[#1a221d] border-amber-400 shadow-[0_0_12px_rgba(251,191,36,0.2)]'
                            : 'bg-[#121626] border-[#313852]'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <div className="font-pixel text-[11px] text-amber-200">
                              {q.title}
                            </div>
                            <p className="text-[11px] text-slate-300 mt-0.5 leading-snug">
                              {q.story}
                            </p>
                          </div>
                          <span
                            className={`shrink-0 px-2 py-0.5 rounded font-pixel text-[8px] border ${
                              isDone
                                ? 'bg-emerald-950/60 border-emerald-600 text-emerald-300'
                                : isReady
                                ? 'bg-amber-400/20 border-amber-300 text-amber-200'
                                : isAccepted
                                ? 'bg-sky-950/60 border-sky-500 text-sky-300'
                                : 'bg-[#0c101b] border-[#363e5c] text-slate-400'
                            }`}
                          >
                            {isDone ? 'DONE' : isReady ? 'READY' : isAccepted ? 'ACTIVE' : 'NEW'}
                          </span>
                        </div>

                        {/* Progress Bar */}
                        <div className="space-y-1">
                          <div className="flex justify-between text-[10px] text-slate-300 tabular-nums">
                            <span>{goalLabel(q)}</span>
                            <span className="font-bold text-white">
                              {prog} / {q.goalTarget}
                            </span>
                          </div>
                          <div className="h-2.5 bg-[#090c14] border border-[#2d354f] rounded-sm overflow-hidden">
                            <div
                              className={`h-full transition-all ${
                                isDone || isReady
                                  ? 'bg-gradient-to-r from-emerald-500 to-amber-400'
                                  : 'bg-gradient-to-r from-sky-600 to-cyan-400'
                              }`}
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                        </div>

                        {/* Rewards + Action */}
                        <div className="flex items-center justify-between gap-2 flex-wrap pt-0.5">
                          <div className="flex items-center gap-2 font-pixel text-[9px] tabular-nums">
                            <span className="text-[#fde047]">+{q.rewardGold}g</span>
                            <span className="text-[#f0abfc]">+{q.rewardShards}✦</span>
                            <span className="text-[#7dd3fc]">+{q.rewardDiamonds}◆</span>
                            {q.rewardPotions ? (
                              <span className="text-rose-300">+{q.rewardPotions} HP Pot</span>
                            ) : null}
                          </div>
                          {!isDone && (
                            isReady ? (
                              <button
                                onClick={() => claimQuest(q)}
                                className="h-9 px-3.5 rounded bg-gradient-to-b from-amber-500 to-amber-700 border-2 border-amber-300 font-pixel text-[9px] text-white active:scale-95"
                              >
                                Claim Reward
                              </button>
                            ) : !isAccepted && activeUnlocked ? (
                              <button
                                onClick={() => acceptQuest(q)}
                                className="rpg-btn-stone h-8 px-3 rounded font-pixel text-[9px] text-sky-200"
                              >
                                Accept Quest
                              </button>
                            ) : null
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })()}

          {/* ====== TOWN MERCHANT ====== */}
          {panel === 'shop' && (() => {
            const bagFull = save.inventory.length >= 48;
            const boughtSet = new Set(save.shopBoughtKeys ?? []);
            const restockCost = 380 + shopTier * 95;
            const activeBuffs = save.nextBattleBuffs ?? {};
            const activeBuffCount = [activeBuffs.atk, activeBuffs.def, activeBuffs.crit, activeBuffs.xp].filter(Boolean).length;

            const elixirs = [
              {
                key: 'atk' as const,
                title: 'Fury Elixir',
                desc: '+35% ATK for entire next stage',
                cost: 480,
                color: '#fb7185',
                active: Boolean(activeBuffs.atk),
              },
              {
                key: 'def' as const,
                title: 'Aegis Tonic',
                desc: '+45% ARM & +25% Shield next stage',
                cost: 420,
                color: '#38bdf8',
                active: Boolean(activeBuffs.def),
              },
              {
                key: 'crit' as const,
                title: 'Precision Brew',
                desc: '+18% CRIT & +35% C.DMG next stage',
                cost: 460,
                color: '#facc15',
                active: Boolean(activeBuffs.crit),
              },
              {
                key: 'xp' as const,
                title: 'Wisdom Scroll',
                desc: '+50% XP earned next stage',
                cost: 390,
                color: '#c084fc',
                active: Boolean(activeBuffs.xp),
              },
            ];

            const shopItems = [
              {
                key: 'hp' as const,
                cat: 'supplies' as const,
                title: 'HP Potions x2',
                desc: 'Restores 50% Max HP each',
                owned: `Owned: ${save.hpPotions}`,
                cost: 180,
                currency: 'gold' as const,
                color: '#fb7185',
                isCrate: false,
                odds: [] as { label: string; pct: string; color: string }[],
              },
              {
                key: 'hp_pack' as const,
                cat: 'supplies' as const,
                title: 'HP Potion Pack x5',
                desc: 'Best value bundle (-13%)',
                owned: `Owned: ${save.hpPotions}`,
                cost: 390,
                currency: 'gold' as const,
                color: '#f43f5e',
                isCrate: false,
                odds: [] as { label: string; pct: string; color: string }[],
              },
              {
                key: 'mp' as const,
                cat: 'supplies' as const,
                title: 'MP Potions x2',
                desc: 'Restores 60% Max MP each',
                owned: `Owned: ${save.mpPotions}`,
                cost: 150,
                currency: 'gold' as const,
                color: '#38bdf8',
                isCrate: false,
                odds: [] as { label: string; pct: string; color: string }[],
              },
              {
                key: 'shards' as const,
                cat: 'supplies' as const,
                title: 'Forge Shards x8',
                desc: 'Enhance & reforge gear (+22%/lvl)',
                owned: `Owned: ${shards}`,
                cost: 680,
                currency: 'gold' as const,
                color: '#fb923c',
                isCrate: false,
                odds: [] as { label: string; pct: string; color: string }[],
              },
              {
                key: 'drill' as const,
                cat: 'supplies' as const,
                title: 'Socket Drill x1',
                desc: 'Open a gem slot in gear',
                owned: `Owned: ${save.socketDrills}`,
                cost: 25,
                currency: 'diamonds' as const,
                color: '#c084fc',
                isCrate: false,
                odds: [] as { label: string; pct: string; color: string }[],
              },
              {
                key: 'gem' as const,
                cat: 'supplies' as const,
                title: 'Crude Gem Pouch',
                desc: 'Random Tier 1 gem',
                owned: `Gems: ${save.gems.length}`,
                cost: 850,
                currency: 'gold' as const,
                color: '#a855f7',
                isCrate: false,
                odds: [] as { label: string; pct: string; color: string }[],
              },
              {
                key: 'crate_adv' as const,
                cat: 'crates' as const,
                title: 'Adventurer Crate',
                desc: `Lv.${save.level} random gear`,
                owned: `Bag: ${save.inventory.length}/48`,
                cost: 1650,
                currency: 'gold' as const,
                color: '#cbd5e1',
                isCrate: true,
                odds: [
                  { label: 'C', pct: '45%', color: RARITY_META.common.color },
                  { label: 'U', pct: '34%', color: RARITY_META.uncommon.color },
                  { label: 'R', pct: '16%', color: RARITY_META.rare.color },
                  { label: 'E', pct: '4.2%', color: RARITY_META.epic.color },
                  { label: 'L', pct: '0.7%', color: RARITY_META.legendary.color },
                  { label: 'M', pct: '0.1%', color: RARITY_META.unique.color },
                ],
              },
              {
                key: 'crate_gilded' as const,
                cat: 'crates' as const,
                title: 'Gilded Crate',
                desc: `Uncommon+ Lv.${save.level} gear`,
                owned: `Bag: ${save.inventory.length}/48`,
                cost: 42,
                currency: 'diamonds' as const,
                color: '#38bdf8',
                isCrate: true,
                odds: [
                  { label: 'U', pct: '44%', color: RARITY_META.uncommon.color },
                  { label: 'R', pct: '36%', color: RARITY_META.rare.color },
                  { label: 'E', pct: '16%', color: RARITY_META.epic.color },
                  { label: 'L', pct: '3.5%', color: RARITY_META.legendary.color },
                  { label: 'M', pct: '0.5%', color: RARITY_META.unique.color },
                ],
              },
              {
                key: 'crate_relic' as const,
                cat: 'crates' as const,
                title: 'Relic Vault',
                desc: `Rare+ Lv.${save.level} gear`,
                owned: `Bag: ${save.inventory.length}/48`,
                cost: 135,
                currency: 'diamonds' as const,
                color: '#fbbf24',
                isCrate: true,
                odds: [
                  { label: 'R', pct: '42%', color: RARITY_META.rare.color },
                  { label: 'E', pct: '40%', color: RARITY_META.epic.color },
                  { label: 'L', pct: '14.5%', color: RARITY_META.legendary.color },
                  { label: 'M', pct: '3.5%', color: RARITY_META.unique.color },
                ],
              },
            ];

            const showGear = shopTab === 'all' || shopTab === 'gear';
            const showElixirs = shopTab === 'all' || shopTab === 'elixirs';
            const showBooks = shopTab === 'all' || shopTab === 'books';
            const showSupplies = shopTab === 'all' || shopTab === 'supplies';
            const showCrates = shopTab === 'all' || shopTab === 'crates';
            const lastItemEntry =
              lastShopPull?.kind === 'item'
                ? allItems.find((e) => e.item.id === lastShopPull.itemId) ?? null
                : null;

            return (
              <div className="space-y-3">
                {/* Category Tabs + Bag Counter */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div className="grid grid-cols-6 gap-1 bg-[#0d101b] p-1 rounded-lg border border-[#2d334c] flex-1">
                    {([
                      { id: 'all' as const, label: 'All' },
                      { id: 'gear' as const, label: 'Gear' },
                      { id: 'elixirs' as const, label: activeBuffCount > 0 ? `Buff(${activeBuffCount})` : 'Buffs' },
                      { id: 'books' as const, label: 'Books' },
                      { id: 'supplies' as const, label: 'Items' },
                      { id: 'crates' as const, label: 'Crates' },
                    ]).map((tab) => (
                      <button
                        key={tab.id}
                        onClick={() => setShopTab(tab.id)}
                        className={`h-8 rounded font-pixel text-[8px] sm:text-[9px] truncate px-0.5 ${
                          shopTab === tab.id ? 'bg-amber-600 text-white' : 'text-slate-400'
                        }`}
                      >
                        {tab.label}
                      </button>
                    ))}
                  </div>
                  <div className="flex items-center justify-between sm:justify-end gap-2">
                    <span
                      className={`font-pixel text-[9px] px-2.5 h-8 rounded-lg border flex items-center shrink-0 tabular-nums ${
                        bagFull
                          ? 'bg-rose-950/50 border-rose-500 text-rose-300'
                          : 'bg-[#0d101b] border-[#2d334c] text-amber-200'
                      }`}
                    >
                      Bag {save.inventory.length}/48
                    </span>
                  </div>
                </div>

                {/* Last Pull Showcase (with 1-tap Equip!) */}
                {lastItemEntry && (
                  <div className="space-y-1">
                    <div className="flex items-center justify-between px-0.5">
                      <span className="font-pixel text-[9px] text-amber-300">Just Acquired</span>
                      <button
                        onClick={() => setLastShopPull(null)}
                        className="text-[10px] text-slate-400 hover:text-slate-200"
                      >
                        Dismiss
                      </button>
                    </div>
                    {renderItemDetail(lastItemEntry.item, lastItemEntry.equipped, 'gear')}
                  </div>
                )}
                {lastShopPull?.kind === 'gem' && (
                  <div className="flex items-center justify-between bg-[#131728] border border-purple-500/60 rounded-lg px-3 py-2">
                    <div className="flex items-center gap-2">
                      <span
                        className="w-3.5 h-3.5 rotate-45 inline-block border border-white/70"
                        style={{ backgroundColor: GEM_META[lastShopPull.gem.type].color }}
                      />
                      <span className="font-pixel text-[10px]" style={{ color: GEM_META[lastShopPull.gem.type].glow }}>
                        Last Pull: {GEM_TIER_NAMES[lastShopPull.gem.tier - 1]} {GEM_META[lastShopPull.gem.type].name}
                      </span>
                    </div>
                    <button
                      onClick={() => setLastShopPull(null)}
                      className="text-[10px] text-slate-400 hover:text-slate-200"
                    >
                      Dismiss
                    </button>
                  </div>
                )}

                {/* Direct Curated Class Gear Stock */}
                {showGear && (
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2 px-0.5">
                      <div>
                        <div className="font-pixel text-[10px] text-amber-300">
                          Featured Gear · Tier {shopTier}
                        </div>
                        <div className="text-[9px] text-slate-400">
                          Guaranteed upgrades scaled to Lv.{Math.max(save.level, save.unlockedLocation[save.difficulty]) + 1}
                        </div>
                      </div>
                      <button
                        onClick={restockShop}
                        disabled={save.gold < restockCost}
                        className={`flex items-center gap-1 px-2.5 h-8 rounded-lg border font-pixel text-[9px] tabular-nums ${
                          save.gold >= restockCost
                            ? 'bg-[#171c30] border-amber-500/60 text-amber-200 hover:border-amber-300'
                            : 'bg-[#0c0f19] border-[#252b40] text-slate-500'
                        }`}
                      >
                        <RefreshCw className="w-3 h-3" />
                        {restockCost}g
                      </button>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {shopGearOffers.map((offer) => {
                        const it = offer.item;
                        const rMeta = RARITY_META[it.rarity];
                        const isSold = boughtSet.has(offer.key);
                        const affordable =
                          offer.currency === 'gold' ? save.gold >= offer.cost : save.diamonds >= offer.cost;
                        const cmp = getItemCompareDelta(it);
                        const canBuy = !isSold && !bagFull && affordable;
                        return (
                          <button
                            key={offer.key}
                            onClick={() => buyShopGear(offer)}
                            className={`flex flex-col gap-1.5 p-3 rounded-xl border-2 text-left transition-all ${
                              isSold
                                ? 'bg-[#0b0e18] border-[#23283d] opacity-50'
                                : canBuy
                                ? 'bg-[#121626] hover:brightness-110 active:scale-[0.98]'
                                : 'bg-[#0d101b] opacity-75'
                            }`}
                            style={{ borderColor: isSold ? '#23283d' : rMeta.border }}
                          >
                            <div className="flex items-start justify-between gap-2 w-full">
                              <div className="flex items-center gap-2 min-w-0">
                                <div className="w-8 h-8 rounded-md bg-[#0b0e18] border border-[#2f364f] flex items-center justify-center shrink-0">
                                  <EquipSlotBadge slot={it.slot} />
                                </div>
                                <div className="min-w-0">
                                  <div className="text-[8px] font-pixel text-slate-400 tracking-wide">
                                    {offer.tag} · LV.{it.level}
                                  </div>
                                  <div className="font-pixel text-[10px] truncate" style={{ color: rMeta.color }}>
                                    {it.name}
                                  </div>
                                </div>
                              </div>
                              <span
                                className={`font-pixel text-[10px] px-2 py-1 rounded-lg border shrink-0 tabular-nums ${
                                  isSold
                                    ? 'bg-[#151929] border-slate-600 text-slate-400'
                                    : bagFull
                                    ? 'bg-rose-950/50 border-rose-500/60 text-rose-300'
                                    : affordable
                                    ? offer.currency === 'gold'
                                      ? 'bg-amber-950/50 border-amber-400/70 text-amber-200'
                                      : 'bg-sky-950/50 border-sky-400/70 text-sky-200'
                                    : 'bg-[#18131d] border-rose-500/40 text-rose-300'
                                }`}
                              >
                                {isSold ? 'SOLD' : bagFull ? 'FULL' : `${offer.cost}${offer.currency === 'gold' ? 'g' : '◆'}`}
                              </span>
                            </div>

                            <div className="flex items-center justify-between gap-2 text-[11px] bg-[#0b0e18] px-2 py-1 rounded border border-[#252c44] w-full">
                              <span className="text-slate-200 font-semibold tabular-nums">
                                {STAT_LABELS[it.baseStat.stat]} {formatStatValue(it.baseStat.stat, it.baseStat.value)}
                              </span>
                              <span
                                className={`font-pixel text-[9px] tabular-nums ${
                                  cmp.isNew
                                    ? 'text-sky-300'
                                    : cmp.diff > 0
                                    ? 'text-emerald-300'
                                    : cmp.diff < 0
                                    ? 'text-rose-300'
                                    : 'text-slate-400'
                                }`}
                              >
                                {cmp.isNew
                                  ? 'NEW SLOT'
                                  : cmp.diff > 0
                                  ? `▲ +${cmp.diff} PWR`
                                  : cmp.diff < 0
                                  ? `▼ ${cmp.diff} PWR`
                                  : '= SAME'}
                              </span>
                            </div>

                            <div className="flex flex-wrap gap-1 w-full">
                              {it.affixes.slice(0, 3).map((af, idx) => (
                                <span
                                  key={idx}
                                  className="text-[9px] px-1.5 py-0.5 rounded bg-[#0c101d] border border-[#27304d] text-sky-200 tabular-nums"
                                >
                                  {STAT_LABELS[af.stat]} {formatStatValue(af.stat, af.value)}
                                </span>
                              ))}
                              {it.affixes.length > 3 && (
                                <span className="text-[9px] text-slate-400 px-1">+{it.affixes.length - 3}</span>
                              )}
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Battle Elixirs (Next Stage Buffs) */}
                {showElixirs && (
                  <div className="space-y-2">
                    <div className="flex items-center justify-between px-0.5">
                      <span className="font-pixel text-[10px] text-emerald-300">
                        Battle Elixirs · Next Stage
                      </span>
                      <span className="text-[9px] text-slate-400">Auto-activates on deploy</span>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      {elixirs.map((ex) => {
                        const affordable = save.gold >= ex.cost;
                        return (
                          <button
                            key={ex.key}
                            onClick={() => buyElixir(ex.key, ex.cost, ex.title, ex.color)}
                            className={`flex flex-col justify-between gap-1.5 p-2.5 rounded-xl border-2 text-left transition-all ${
                              ex.active
                                ? 'bg-emerald-950/35 border-emerald-400 shadow-[0_0_12px_rgba(16,185,129,0.2)]'
                                : affordable
                                ? 'bg-[#121626] border-[#384161] hover:border-amber-400 active:scale-[0.98]'
                                : 'bg-[#0c0f19] border-[#252b40] opacity-70'
                            }`}
                          >
                            <div>
                              <div className="font-pixel text-[10px]" style={{ color: ex.color }}>
                                {ex.title}
                              </div>
                              <div className="text-[10px] text-slate-300 mt-0.5 leading-snug">{ex.desc}</div>
                            </div>
                            <div className="flex items-center justify-end">
                              <span
                                className={`font-pixel text-[9px] px-2 py-1 rounded border tabular-nums ${
                                  ex.active
                                    ? 'bg-emerald-900/60 border-emerald-400 text-emerald-200'
                                    : affordable
                                    ? 'bg-amber-950/50 border-amber-400/70 text-amber-200'
                                    : 'bg-[#18131d] border-rose-500/40 text-rose-300'
                                }`}
                              >
                                {ex.active ? 'ACTIVE' : `${ex.cost}g`}
                              </span>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Tiered Skill Books Section */}
                {showBooks && (
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2 px-0.5">
                      <div>
                        <div className="font-pixel text-[10px] text-sky-300">
                          Skill Books (Read in Skill Tree)
                        </div>
                        <div className="text-[9px] text-slate-400">
                          Skill upgrades cost 5 / 15 / 25 / 50 SP & unlock massive new effects
                        </div>
                      </div>
                    </div>

                    <button
                      onClick={buyMysteryBook}
                      className={`w-full flex flex-col gap-1.5 p-3 rounded-xl border-2 text-left transition-all ${
                        save.gold >= 1150
                          ? 'bg-gradient-to-r from-[#131a30] to-[#1e1633] border-sky-400/70 hover:brightness-110 active:scale-[0.99]'
                          : 'bg-[#0c0f19] border-[#252b40] opacity-70'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div>
                          <div className="font-pixel text-[11px] text-sky-200">Mystery Skill Tome</div>
                          <div className="text-[10px] text-slate-300">Random Skill Book (Common → Mythic)</div>
                        </div>
                        <span className="font-pixel text-[10px] px-2.5 py-1.5 rounded-lg border bg-amber-950/50 border-amber-400/70 text-amber-200 tabular-nums">
                          1150g
                        </span>
                      </div>
                      <div className="flex flex-wrap gap-1 pt-1 border-t border-[#26304c]">
                        {[
                          { label: 'C', pct: '58%', color: RARITY_META.common.color },
                          { label: 'U', pct: '29%', color: RARITY_META.uncommon.color },
                          { label: 'R', pct: '9.5%', color: RARITY_META.rare.color },
                          { label: 'E', pct: '2.8%', color: RARITY_META.epic.color },
                          { label: 'L', pct: '0.6%', color: RARITY_META.legendary.color },
                          { label: 'M', pct: '0.1%', color: RARITY_META.unique.color },
                        ].map((o) => (
                          <span
                            key={o.label}
                            className="text-[9px] font-semibold tabular-nums px-1.5 py-0.5 rounded bg-[#0a0d16] border border-[#28304a]"
                            style={{ color: o.color }}
                          >
                            {o.label} {o.pct}
                          </span>
                        ))}
                      </div>
                    </button>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {RARITY_ORDER.map((r) => {
                        const b = SKILL_BOOK_META[r];
                        const rm = RARITY_META[r];
                        const owned = Math.max(0, save.skillBooks?.[r] ?? 0);
                        const affordable =
                          b.currency === 'gold' ? save.gold >= b.shopCost : save.diamonds >= b.shopCost;
                        return (
                          <button
                            key={r}
                            onClick={() => buySkillBook(r)}
                            className={`flex items-center justify-between gap-2 p-2.5 rounded-xl border-2 text-left transition-all ${
                              affordable
                                ? 'bg-[#121626] hover:brightness-110 active:scale-[0.98]'
                                : 'bg-[#0c0f19] opacity-70'
                            }`}
                            style={{ borderColor: rm.border }}
                          >
                            <div className="min-w-0">
                              <div className="font-pixel text-[10px] truncate" style={{ color: rm.color }}>
                                {b.name}
                              </div>
                              <div className="text-[10px] text-sky-200 font-semibold tabular-nums">
                                +{b.sp} Skill Points · <span className="text-slate-400 font-normal">Owned: {owned}</span>
                              </div>
                              <div className="text-[9px] text-slate-400">{b.dropNote}</div>
                            </div>
                            <span
                              className={`font-pixel text-[10px] px-2.5 py-1.5 rounded-lg border shrink-0 tabular-nums ${
                                affordable
                                  ? b.currency === 'gold'
                                    ? 'bg-amber-950/50 border-amber-400/70 text-amber-200'
                                    : 'bg-sky-950/50 border-sky-400/70 text-sky-200'
                                  : 'bg-[#18131d] border-rose-500/40 text-rose-300'
                              }`}
                            >
                              {b.shopCost}{b.currency === 'gold' ? 'g' : '◆'}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Supplies & Crates */}
                {(showSupplies || showCrates) && (
                  <div className="space-y-2">
                    {shopTab === 'all' && (
                      <div className="font-pixel text-[10px] text-slate-300 px-0.5">
                        Supplies & Crates
                      </div>
                    )}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {shopItems
                        .filter((it) => (it.cat === 'supplies' ? showSupplies : showCrates))
                        .map((s) => {
                          const affordable =
                            s.currency === 'gold' ? save.gold >= s.cost : save.diamonds >= s.cost;
                          const blockedByBag = s.isCrate && bagFull;
                          const canBuy = affordable && !blockedByBag;
                          const priceLabel = `${s.cost}${s.currency === 'gold' ? 'g' : '◆'}`;
                          return (
                            <button
                              key={s.key}
                              onClick={() => buyShop(s.key)}
                              className={`flex flex-col justify-between gap-2 p-3 rounded-xl border-2 text-left transition-all ${
                                canBuy
                                  ? 'bg-[#121626] border-[#384161] hover:border-amber-400 active:scale-[0.98]'
                                  : 'bg-[#0c0f19] border-[#252b40] opacity-70'
                              }`}
                            >
                              <div className="flex items-start justify-between gap-2 w-full">
                                <div className="min-w-0">
                                  <div className="font-pixel text-[11px]" style={{ color: s.color }}>
                                    {s.title}
                                  </div>
                                  <div className="text-[11px] text-slate-300 mt-0.5">{s.desc}</div>
                                  <div className="text-[9px] text-slate-400 mt-0.5 tabular-nums">{s.owned}</div>
                                </div>
                                <span
                                  className={`font-pixel text-[11px] px-2.5 py-1.5 rounded-lg border shrink-0 tabular-nums ${
                                    blockedByBag
                                      ? 'bg-rose-950/50 border-rose-500/60 text-rose-300'
                                      : affordable
                                      ? s.currency === 'gold'
                                        ? 'bg-amber-950/50 border-amber-400/70 text-amber-200'
                                        : 'bg-sky-950/50 border-sky-400/70 text-sky-200'
                                      : 'bg-[#18131d] border-rose-500/40 text-rose-300'
                                  }`}
                                >
                                  {blockedByBag ? 'FULL' : priceLabel}
                                </span>
                              </div>

                              {s.odds.length > 0 && (
                                <div className="flex flex-wrap gap-1 pt-1.5 border-t border-[#242b42] w-full">
                                  {s.odds.map((o) => (
                                    <span
                                      key={o.label}
                                      className="text-[9px] font-semibold tabular-nums px-1.5 py-0.5 rounded bg-[#0a0d16] border border-[#28304a]"
                                      style={{ color: o.color }}
                                    >
                                      {o.label} {o.pct}
                                    </span>
                                  ))}
                                </div>
                              )}
                            </button>
                          );
                        })}
                    </div>
                  </div>
                )}
              </div>
            );
          })()}

          {/* ====== SKILL TREE & LOADOUT ====== */}
          {panel === 'skills' && (
            <SkillTreePanel save={save} onUpdateSave={onUpdateSave} onToast={flashToast} />
          )}

          {/* ====== CLASS SWITCHER & ADVANCED CLASS AWAKENING ====== */}
          {panel === 'classes' && (
            <div className="space-y-4">
              {/* Advanced Class Awakening Showcase (3 Evolved Classes) */}
              <div className="space-y-2.5">
                <div className="flex items-center justify-between px-0.5">
                  <span className="font-pixel text-[10px] text-[#fde68a] flex items-center gap-1.5">
                    <Crown size={13} className="text-amber-300" /> Advanced &amp; Awakening (Lv. 30+)
                  </span>
                  <span className="text-[10px] text-slate-400">12 Adv + T3 Awakening</span>
                </div>

                <div className="grid grid-cols-1 gap-2.5">
                  {[...Object.values(ADVANCED_CLASSES)]
                    .sort((a, b) => {
                      const aMatch = a.baseClass === save.heroClass ? 0 : 1;
                      const bMatch = b.baseClass === save.heroClass ? 0 : 1;
                      if (aMatch !== bMatch) return aMatch - bMatch;
                      if (a.baseClass === b.baseClass) return (a.tier ?? 2) - (b.tier ?? 2);
                      return 0;
                    })
                    .map((adv) => {
                    const isBaseSelected = save.heroClass === adv.baseClass;
                    const isAwakened = isBaseSelected && getActiveAdvancedClass(save)?.id === adv.id;
                    const isAlreadyUnlocked =
                      isBaseSelected &&
                      Boolean(
                        save.unlockedAdvanced?.includes(adv.id) ||
                          save.advancedClass === adv.id ||
                          (adv.id === 'shadow_monarch' && save.advancedClass === 'abyssal_sovereign')
                      );
                    const reqAdvId = adv.requiresAdvancedId;
                    const reqAdvMet =
                      !reqAdvId ||
                      isAlreadyUnlocked ||
                      (isBaseSelected &&
                        Boolean(
                          save.advancedClass === reqAdvId ||
                            save.unlockedAdvanced?.includes(reqAdvId)
                        ));
                    const levelMet = save.level >= adv.reqLevel;
                    const canAfford = save.gold >= adv.goldCost;
                    const lvlPct = Math.min(100, Math.round((save.level / adv.reqLevel) * 100));

                    return (
                      <div
                        key={adv.id}
                        className="rounded-xl p-3 border-2 bg-gradient-to-br from-[#141428] via-[#17192e] to-[#0f111f] space-y-2.5"
                        style={{
                          borderColor: isAwakened ? adv.glow : `${adv.accent}99`,
                          boxShadow: isAwakened ? `0 0 18px ${adv.accent}55` : undefined,
                        }}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2 min-w-0">
                            <div className="w-10 h-10 rounded-lg bg-[#0b0e18] border border-slate-600 overflow-hidden shrink-0">
                              <img
                                src={getHeroPortraitDataUrl(adv.baseClass)}
                                alt={CLASS_META[adv.baseClass].name}
                                className="w-full h-full pixelated"
                              />
                            </div>
                            <span className="font-pixel text-xs text-amber-300 shrink-0">→</span>
                            <div
                              className="w-12 h-12 rounded-lg bg-[#0b0e18] border-2 overflow-hidden shrink-0"
                              style={{ borderColor: adv.glow, boxShadow: `0 0 10px ${adv.accent}88` }}
                            >
                              <img
                                src={getHeroPortraitDataUrl(adv.baseClass, adv.id)}
                                alt={adv.name}
                                className="w-full h-full pixelated"
                              />
                            </div>
                            <div className="min-w-0">
                              <div className="flex items-center gap-1.5 flex-wrap">
                                <span className="font-pixel text-xs text-white truncate" style={{ color: adv.glow }}>
                                  {adv.name}
                                </span>
                                {adv.tier === 3 && (
                                  <span className="px-1.5 py-0.5 rounded bg-rose-950/80 border border-amber-400 font-pixel text-[7px] text-amber-200">
                                    T3 AWAKENING
                                  </span>
                                )}
                                {isAwakened && (
                                  <span className="px-1.5 py-0.5 rounded bg-emerald-500/20 border border-emerald-400 font-pixel text-[7px] text-emerald-200">
                                    ACTIVE
                                  </span>
                                )}
                              </div>
                              <div className="text-[10px] text-slate-300 truncate">
                                {adv.requiresAdvancedId
                                  ? `${ADVANCED_CLASSES[adv.requiresAdvancedId].name} → ${adv.title}`
                                  : `${CLASS_META[adv.baseClass].name} · ${adv.title}`}
                              </div>
                            </div>
                          </div>

                          <div className="shrink-0 text-right space-y-1">
                            <span className="inline-block px-1.5 py-0.5 rounded bg-[#0c0f1b] border border-slate-600 font-pixel text-[8px] text-amber-200 tabular-nums">
                              Lv.{adv.reqLevel}
                            </span>
                            {!isAwakened && !isAlreadyUnlocked && (
                              <div className={`font-pixel text-[8px] tabular-nums ${canAfford ? 'text-emerald-300' : 'text-rose-300'}`}>
                                {adv.goldCost.toLocaleString()}g
                              </div>
                            )}
                            {!isAwakened && isAlreadyUnlocked && (
                              <div className="font-pixel text-[8px] text-sky-300">UNLOCKED</div>
                            )}
                          </div>
                        </div>

                        <p className="text-[10px] text-slate-300 leading-snug">{adv.desc}</p>

                        {/* Stat boost chips */}
                        <div className="flex flex-wrap gap-1 font-pixel text-[8px] tabular-nums">
                          <span className="px-1.5 py-0.5 rounded bg-rose-950/70 border border-rose-500/50 text-rose-200">
                            +{Math.round((adv.statMult.atk - 1) * 100)}% ATK
                          </span>
                          <span className="px-1.5 py-0.5 rounded bg-emerald-950/70 border border-emerald-500/50 text-emerald-200">
                            +{Math.round((adv.statMult.hp - 1) * 100)}% HP
                          </span>
                          <span className="px-1.5 py-0.5 rounded bg-sky-950/70 border border-sky-500/50 text-sky-200">
                            +{Math.round((adv.statMult.mp - 1) * 100)}% MP
                          </span>
                          <span className="px-1.5 py-0.5 rounded bg-amber-950/70 border border-amber-500/50 text-amber-200">
                            +{adv.statMult.critChance}% CRIT
                          </span>
                        </div>

                        {/* 5 Transformed Skills Preview */}
                        <div className="grid grid-cols-5 gap-1">
                          {adv.skills.map((sk) => (
                            <div
                              key={sk.id}
                              className="flex flex-col items-center gap-0.5 bg-[#0b0e18]/80 border border-[#2a314d] rounded-lg p-1"
                              title={`${sk.name}: ${sk.desc}`}
                            >
                              <div
                                className="w-7 h-7 rounded-full bg-[#151a2c] border flex items-center justify-center"
                                style={{ borderColor: sk.accent }}
                              >
                                <div className="scale-75 pointer-events-none">
                                  <SkillIconSvg icon={sk.icon} color={sk.glow} />
                                </div>
                              </div>
                              <span className="font-pixel text-[6px] text-slate-200 truncate max-w-full leading-none">
                                {sk.shortName}
                              </span>
                            </div>
                          ))}
                        </div>

                        {/* Action Button */}
                        {!isBaseSelected ? (
                          <button
                            onClick={() => {
                              onSwitchClass(adv.baseClass);
                              flashToast(`Switched to ${CLASS_META[adv.baseClass].name}`, '#fde047');
                            }}
                            className="rpg-btn-stone w-full h-9 rounded-lg font-pixel text-[9px] text-amber-200"
                          >
                            Switch to {CLASS_META[adv.baseClass].name} to Awaken
                          </button>
                        ) : isAwakened ? (
                          <button
                            onClick={() => {
                              onUpdateSave((prev) => ({ ...prev, advancedClass: undefined }));
                              sfx.playSpell();
                              flashToast(`Returned to ${CLASS_META[adv.baseClass].name}`, '#cbd5e1');
                            }}
                            className="rpg-btn-stone w-full h-9 rounded-lg font-pixel text-[9px] text-slate-200"
                          >
                            Revert to {CLASS_META[adv.baseClass].name} (Free)
                          </button>
                        ) : isAlreadyUnlocked ? (
                          <button
                            onClick={() => {
                              onUpdateSave((prev) => {
                                const nextRanks = { ...(prev.skillRanks ?? {}) };
                                for (const s of adv.skills) {
                                  if (typeof nextRanks[s.id] !== 'number' || !Number.isFinite(nextRanks[s.id]) || nextRanks[s.id] < 1) {
                                    nextRanks[s.id] = 1;
                                  }
                                }
                                return {
                                  ...prev,
                                  advancedClass: adv.id,
                                  skillRanks: nextRanks,
                                };
                              });
                              sfx.playLevelUp();
                              flashToast(`SWITCHED TO ${adv.name.toUpperCase()}!`, adv.glow);
                            }}
                            className="w-full h-10 rounded-lg font-pixel text-[10px] text-white border-2 active:scale-95 transition-transform flex items-center justify-center gap-1.5"
                            style={{
                              background: `linear-gradient(180deg, ${adv.accent}, #1e1b4b)`,
                              borderColor: adv.glow,
                            }}
                          >
                            <Crown size={14} /> Switch to {adv.name} (Free)
                          </button>
                        ) : !reqAdvMet && reqAdvId ? (
                          <div className="flex items-center justify-center gap-1.5 h-9 rounded-lg bg-[#0c0f1b] border border-rose-500/40 font-pixel text-[8px] text-rose-200">
                            <Lock size={10} className="text-rose-300" /> Awaken {ADVANCED_CLASSES[reqAdvId].name} First
                          </div>
                        ) : !levelMet ? (
                          <div className="space-y-1">
                            <div className="flex justify-between font-pixel text-[8px] text-slate-300 tabular-nums">
                              <span className="flex items-center gap-1">
                                <Lock size={10} className="text-amber-300" /> Requires Lv.{adv.reqLevel}
                              </span>
                              <span>
                                {save.level}/{adv.reqLevel}
                              </span>
                            </div>
                            <div className="h-2 rounded-full bg-[#090b12] border border-[#2d334d] overflow-hidden">
                              <div
                                className="h-full transition-all"
                                style={{ width: `${lvlPct}%`, backgroundColor: adv.accent }}
                              />
                            </div>
                          </div>
                        ) : (
                          <button
                            onClick={() => {
                              if (!canAfford) {
                                flashToast(`Need ${adv.goldCost.toLocaleString()}g`, '#fb7185');
                                return;
                              }
                              onUpdateSave((prev) => {
                                const nextRanks = { ...(prev.skillRanks ?? {}) };
                                for (const s of adv.skills) {
                                  if (typeof nextRanks[s.id] !== 'number' || !Number.isFinite(nextRanks[s.id]) || nextRanks[s.id] < 1) {
                                    nextRanks[s.id] = 1;
                                  }
                                }
                                const nextUnlocked = Array.from(
                                  new Set([...(prev.unlockedAdvanced ?? []), adv.id])
                                );
                                return {
                                  ...prev,
                                  gold: prev.gold - adv.goldCost,
                                  advancedClass: adv.id,
                                  unlockedAdvanced: nextUnlocked,
                                  skillRanks: nextRanks,
                                };
                              });
                              sfx.playLevelUp();
                              flashToast(`AWAKENED: ${adv.name.toUpperCase()}!`, adv.glow);
                            }}
                            className="w-full h-10 rounded-lg font-pixel text-[10px] text-white border-2 active:scale-95 transition-transform flex items-center justify-center gap-1.5"
                            style={{
                              background: canAfford
                                ? `linear-gradient(180deg, ${adv.accent}, #1e1b4b)`
                                : '#1e293b',
                              borderColor: canAfford ? adv.glow : '#475569',
                              opacity: canAfford ? 1 : 0.7,
                            }}
                          >
                            <Crown size={14} /> Awaken {adv.name} · {adv.goldCost.toLocaleString()}g
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Base 12 Hero Classes Grid */}
              <div className="space-y-2">
                <div className="font-pixel text-[10px] text-slate-300 px-0.5">All Base Classes (12)</div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {HERO_CLASSES.map((cid) => {
                    const meta = CLASS_META[cid];
                    const isActive = save.heroClass === cid;
                    const activeAdv = isActive ? getActiveAdvancedClass(save) : null;
                    const hasAdv = getAdvancedClassForBase(cid);
                    return (
                      <button
                        key={cid}
                        onClick={() => {
                          onSwitchClass(cid);
                          onClose();
                        }}
                        className={`p-3 rounded-lg border-2 text-left transition-all ${
                          isActive ? 'bg-[#221d38] border-amber-400' : 'bg-[#121626] border-[#313852] hover:border-slate-400'
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <div
                            className="w-12 h-12 rounded bg-[#0c0e17] border overflow-hidden shrink-0"
                            style={{ borderColor: activeAdv ? activeAdv.glow : '#d9770699' }}
                          >
                            <img
                              src={getHeroPortraitDataUrl(cid, activeAdv?.id)}
                              alt={activeAdv ? activeAdv.name : meta.name}
                              className="w-full h-full pixelated"
                            />
                          </div>
                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5 flex-wrap">
                              <span className="font-pixel text-sm text-amber-200">
                                {activeAdv ? activeAdv.name : meta.name}
                              </span>
                              {isActive && <span className="text-[9px] font-pixel text-emerald-400">ACTIVE</span>}
                              {!activeAdv && hasAdv && (
                                <span
                                  className="text-[7px] font-pixel px-1 py-0.5 rounded border"
                                  style={{ borderColor: hasAdv.accent, color: hasAdv.glow }}
                                >
                                  EVOLVE
                                </span>
                              )}
                            </div>
                            <div className="text-[11px] text-slate-300">
                              {activeAdv ? `${meta.name} · ${activeAdv.title}` : meta.role}
                            </div>
                          </div>
                        </div>
                        <div className="text-[10px] text-emerald-300 mt-2 flex items-center gap-1">
                          <Swords size={11} /> {meta.strength}
                        </div>
                        <div className="text-[10px] text-rose-300 mt-0.5 flex items-center gap-1">
                          <Shield size={11} /> {meta.weakness}
                        </div>
                        <div className="flex gap-1.5 mt-2">
                          {(activeAdv ? activeAdv.skills : meta.skills.filter((sk) => sk.slotIndex >= 0)).map((sk) => (
                            <div
                              key={sk.id}
                              className="w-8 h-8 rounded-full bg-[#0b0e18] border flex items-center justify-center"
                              style={{ borderColor: sk.accent }}
                              title={sk.name}
                            >
                              <SkillIconSvg icon={sk.icon} color={sk.glow} />
                            </div>
                          ))}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Gem Picker Sub-Modal for Socketing */}
      {socketModalGem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4">
          <div className="rpg-panel w-full max-w-sm rounded-xl p-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="font-pixel text-xs text-purple-200">Select Gem to Socket</span>
              <button onClick={() => setSocketModalGem(null)} className="text-slate-300">
                <X size={18} />
              </button>
            </div>
            <div className="grid grid-cols-3 gap-2 max-h-60 overflow-y-auto rpg-scroll">
              {save.gems.map((g) => (
                <button
                  key={g.id}
                  onClick={() => insertGem(socketModalGem.itemId, socketModalGem.socketIdx, g)}
                  className="p-2 rounded bg-[#101424] border border-[#3a4262] hover:border-amber-300 text-center"
                >
                  <div
                    className="w-4 h-4 rotate-45 mx-auto mb-1 border border-white/60"
                    style={{ backgroundColor: GEM_META[g.type].color }}
                  />
                  <div className="font-pixel text-[9px]" style={{ color: GEM_META[g.type].glow }}>
                    {GEM_META[g.type].name} T{g.tier}
                  </div>
                  <div className="text-[9px] text-slate-300 tabular-nums">
                    +{gemStatValue(g.type, g.tier)} {GEM_META[g.type].label}
                  </div>
                </button>
              ))}
              {save.gems.length === 0 && (
                <div className="col-span-3 text-center text-xs text-slate-400 py-4 flex flex-col items-center gap-1">
                  <Sparkles size={16} />
                  No gems in stash yet.
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

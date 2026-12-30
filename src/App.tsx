import { useEffect, useRef, useState } from 'react';
import { Home, Play, RotateCcw, Settings, Swords } from 'lucide-react';
import { MainMenuModal, SettingsModal, TouchControls, TopHud } from './components/HudAndControls';
import { RpgPanels } from './components/RpgPanels';
import { sfx } from './game/audio';
import {
  ADVANCED_CLASSES,
  CLASS_META,
  DIFFICULTY_META,
  HERO_CLASSES,
  RARITY_META,
  SKILL_BOOK_META,
  TOWNS,
  getEquippedSkills,
  getLocation,
  getTown,
  getTownClaimableQuestCount,
} from './game/constants';
import { DarkriseEngine } from './game/engine';
import { createStarterSave } from './game/loot';
import { getHeroPortraitDataUrl } from './game/sprites';
import { SaveRoot, createFreshSaveRoot, loadSaveRoot, persistSaveRoot } from './game/storage';
import {
  CharacterSave,
  Difficulty,
  GameMode,
  HeroClass,
  HudSnapshot,
  OverlayPanel,
  TownId,
} from './game/types';

function makeInitialHud(save: CharacterSave): HudSnapshot {
  const loc = getLocation(save.lastLocation || 1);
  return {
    hp: 500,
    maxHp: 500,
    shield: 0,
    mp: 200,
    maxMp: 200,
    xp: save.xp,
    xpToNext: save.xpToNext,
    level: save.level,
    gold: save.gold,
    diamonds: save.diamonds,
    hpPotions: save.hpPotions,
    mpPotions: save.mpPotions,
    wave: 1,
    totalWaves: loc.waves,
    enemiesAlive: 0,
    enemiesRemaining: 0,
    portalsActive: 0,
    locationId: loc.id,
    locationName: loc.name,
    biome: loc.biome,
    difficulty: save.difficulty,
    currentTownId: getTown(save.currentTownId).id,
    skillCooldowns: [0, 0, 0, 0, 0],
    skillMaxCooldowns: getEquippedSkills(save).map((s) => s.cooldown),
    skillPoints: save.skillPoints ?? 0,
    equippedSkillIds: getEquippedSkills(save).map((s) => s.id),
    fusionReady: null,
    fusionPrimedSkillId: null,
    fusionNextSkillId: null,
    fusionStepTimer: 0,
    advancedClass: save.advancedClass,
    buffs: [],
    boss: null,
    stageLootGold: 0,
    stageLootDiamonds: 0,
    stageLootItems: [],
    stageLootGems: [],
    stageLootBooks: [],
    stageXpEarned: 0,
    stageKills: 0,
    stageDefective: 0,
    combo: 0,
    paused: false,
    bannerText: null,
  };
}

export default function App() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const engineRef = useRef<DarkriseEngine | null>(null);

  const [saveRoot, setSaveRoot] = useState<SaveRoot>(() => {
    const loaded = loadSaveRoot();
    sfx.muted = loaded.muted;
    return loaded;
  });

  const activeSave = saveRoot.characters[saveRoot.activeClass];

  const [mode, setMode] = useState<GameMode>('title');
  const [menuOpen, setMenuOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [panel, setPanel] = useState<OverlayPanel>('none');
  const [hud, setHud] = useState<HudSnapshot>(() => makeInitialHud(activeSave));
  const [stageSummary, setStageSummary] = useState<HudSnapshot | null>(null);
  const [isPortrait, setIsPortrait] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerHeight > window.innerWidth * 0.92 : true
  );

  // Track orientation, resize, and window blur cleanly
  useEffect(() => {
    const handleResize = () => {
      setIsPortrait(window.innerHeight > window.innerWidth * 0.92);
      engineRef.current?.clearInputs();
      engineRef.current?.resize();
    };
    const handleBlur = () => engineRef.current?.clearInputs();
    window.addEventListener('resize', handleResize);
    window.addEventListener('orientationchange', handleResize);
    window.addEventListener('blur', handleBlur);
    return () => {
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('orientationchange', handleResize);
      window.removeEventListener('blur', handleBlur);
    };
  }, []);

  useEffect(() => {
    engineRef.current?.resize();
  }, [isPortrait, mode]);

  // Mount game engine
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const engine = new DarkriseEngine(canvas, activeSave, {
      onHudUpdate: (snap) => setHud(snap),
      onSaveMutated: (nextChar) => {
        setSaveRoot((prev) => {
          const updated: SaveRoot = {
            ...prev,
            characters: { ...prev.characters, [nextChar.heroClass]: { ...nextChar } },
          };
          persistSaveRoot(updated);
          return updated;
        });
      },
      onStageEnd: (result, summary) => {
        setStageSummary(summary);
        setMode(result);
      },
      onOpenTownStation: (station) => {
        setPanel(station);
      },
    });
    engineRef.current = engine;
    engine.startLoop();
    return () => {
      engine.stopLoop();
      engineRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Keyboard support for Desktop players
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.repeat) return;
      const eng = engineRef.current;
      if (!eng) return;
      if (e.key === 'Escape') {
        if (panel !== 'none') handleClosePanel();
        else if (menuOpen) handleCloseMenu();
        else if (mode === 'battle') eng.setPaused(!hud.paused);
        return;
      }
      if (panel !== 'none' || menuOpen) return;
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') eng.setMoveLeft(true);
      if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') eng.setMoveRight(true);
      if (e.key === ' ' || e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') {
        e.preventDefault();
        eng.triggerJump();
      }
      if (e.key === 'j' || e.key === 'J' || e.key === 'z' || e.key === 'Z') eng.setSkillHeld(0, true);
      if (e.key === '1' || e.key === 'u' || e.key === 'U') eng.setSkillHeld(1, true);
      if (e.key === '2' || e.key === 'i' || e.key === 'I') eng.setSkillHeld(2, true);
      if (e.key === '3' || e.key === 'o' || e.key === 'O') eng.setSkillHeld(3, true);
      if (e.key === '4' || e.key === 'p' || e.key === 'P') eng.setSkillHeld(4, true);
      if (e.key === 'q' || e.key === 'Q') eng.usePotion('hp');
      if (e.key === 'e' || e.key === 'E') eng.usePotion('mp');
      if (e.key === 'b' || e.key === 'B') handleOpenPanel('inventory');
      if (e.key === 'k' || e.key === 'K') handleOpenPanel('skills');
      if (e.key === 'm' || e.key === 'M') handleOpenPanel('map');
      if (e.key === 'r' || e.key === 'R') eng.triggerFusionSkill();
      if (e.key === 'f' || e.key === 'F') {
        if (mode === 'battle') eng.triggerFusionSkill();
        else eng.interactTown();
      }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      const eng = engineRef.current;
      if (!eng) return;
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') eng.setMoveLeft(false);
      if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') eng.setMoveRight(false);
      if (e.key === ' ' || e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') eng.releaseJump();
      if (e.key === 'j' || e.key === 'J' || e.key === 'z' || e.key === 'Z') eng.setSkillHeld(0, false);
      if (e.key === '1' || e.key === 'u' || e.key === 'U') eng.setSkillHeld(1, false);
      if (e.key === '2' || e.key === 'i' || e.key === 'I') eng.setSkillHeld(2, false);
      if (e.key === '3' || e.key === 'o' || e.key === 'O') eng.setSkillHeld(3, false);
      if (e.key === '4' || e.key === 'p' || e.key === 'P') eng.setSkillHeld(4, false);
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, [panel, menuOpen, mode, hud.paused]);

  const updateActiveSave = (updater: (prev: CharacterSave) => CharacterSave) => {
    setSaveRoot((prev) => {
      const cls = prev.activeClass;
      const nextChar = updater(prev.characters[cls]);
      const updated: SaveRoot = {
        ...prev,
        characters: { ...prev.characters, [cls]: nextChar },
      };
      persistSaveRoot(updated);
      engineRef.current?.syncSave(nextChar);
      return updated;
    });
  };

  const handleSwitchClass = (cls: HeroClass) => {
    if (mode !== 'town' && mode !== 'title') return;
    setSaveRoot((prev) => {
      const updated: SaveRoot = { ...prev, activeClass: cls };
      persistSaveRoot(updated);
      engineRef.current?.syncSave(updated.characters[cls]);
      return updated;
    });
  };

  const handleToggleMute = () => {
    setSaveRoot((prev) => {
      const nextMuted = !prev.muted;
      sfx.muted = nextMuted;
      const updated = { ...prev, muted: nextMuted };
      persistSaveRoot(updated);
      return updated;
    });
  };

  const handleDeploy = (locId: number, diff: Difficulty) => {
    setMenuOpen(false);
    setPanel('none');
    setStageSummary(null);
    setMode('battle');
    engineRef.current?.startBattle(locId, diff);
  };

  const handleGoTown = () => {
    setMenuOpen(false);
    setPanel('none');
    setStageSummary(null);
    setMode('town');
    engineRef.current?.setMode('town');
  };

  const handleTravelTown = (townId: TownId) => {
    setMenuOpen(false);
    setPanel('none');
    setStageSummary(null);
    setMode('town');
    engineRef.current?.travelToTown(townId);
  };

  const totalClaimableQuests = TOWNS.reduce(
    (sum, t) => sum + getTownClaimableQuestCount(t.id, activeSave),
    0
  );

  const handleOpenMenu = () => {
    engineRef.current?.clearInputs();
    setMenuOpen(true);
    if (mode === 'battle') {
      engineRef.current?.setPaused(true);
    }
  };

  const handleCloseMenu = () => {
    setMenuOpen(false);
    if (mode === 'battle' && panel === 'none') {
      engineRef.current?.setPaused(false);
    }
  };

  const TOWN_ONLY_PANELS = new Set<OverlayPanel>(['quests', 'smith', 'gems', 'shop', 'classes']);

  const handleOpenPanel = (next: OverlayPanel) => {
    if (TOWN_ONLY_PANELS.has(next) && mode !== 'town') return;
    engineRef.current?.clearInputs();
    setMenuOpen(false);
    setPanel(next);
    if (mode === 'battle' && next !== 'none') {
      engineRef.current?.setPaused(true);
    }
  };

  const handleClosePanel = () => {
    setPanel('none');
    if (mode === 'battle' && !menuOpen && !settingsOpen) {
      engineRef.current?.setPaused(false);
    }
  };

  const handleOpenSettings = () => {
    engineRef.current?.clearInputs();
    setMenuOpen(false);
    setSettingsOpen(true);
    if (mode === 'battle') {
      engineRef.current?.setPaused(true);
    }
  };

  const handleCloseSettings = () => {
    setSettingsOpen(false);
    if (mode === 'battle' && panel === 'none' && !menuOpen) {
      engineRef.current?.setPaused(false);
    }
  };

  const handleGoTitle = () => {
    setSettingsOpen(false);
    setMenuOpen(false);
    setPanel('none');
    setStageSummary(null);
    setMode('title');
    engineRef.current?.setMode('title');
  };

  const handleResetCurrentHero = () => {
    const cls = saveRoot.activeClass;
    const freshHero = createStarterSave(cls);
    setSaveRoot((prev) => {
      const updated: SaveRoot = {
        ...prev,
        characters: { ...prev.characters, [cls]: freshHero },
      };
      persistSaveRoot(updated);
      engineRef.current?.syncSave(freshHero);
      return updated;
    });
    setHud(makeInitialHud(freshHero));
    setSettingsOpen(false);
    setPanel('none');
    setStageSummary(null);
    if (mode === 'battle') {
      setMode('town');
      engineRef.current?.setMode('town');
    }
    sfx.playSpell();
  };

  const handleResetAllData = () => {
    const freshRoot = createFreshSaveRoot(saveRoot.activeClass, saveRoot.muted);
    persistSaveRoot(freshRoot);
    setSaveRoot(freshRoot);
    const active = freshRoot.characters[freshRoot.activeClass];
    engineRef.current?.syncSave(active);
    setHud(makeInitialHud(active));
    setSettingsOpen(false);
    setMenuOpen(false);
    setPanel('none');
    setStageSummary(null);
    setMode('title');
    engineRef.current?.setMode('title');
    sfx.playSpell();
  };

  const handleActivateDemoMode = () => {
    setSaveRoot((prev) => {
      const nextChars = { ...prev.characters };
      for (const cid of HERO_CLASSES) {
        const cur = nextChars[cid];
        const matchingAdv = Object.values(ADVANCED_CLASSES).filter((a) => a.baseClass === cid);
        const unlockedIds = matchingAdv.map((a) => a.id);
        const nextRanks: Record<string, number> = { ...(cur.skillRanks ?? {}) };
        for (const s of CLASS_META[cid].skills) {
          if (!nextRanks[s.id] || nextRanks[s.id] < 1) nextRanks[s.id] = 1;
        }
        for (const adv of matchingAdv) {
          for (const s of adv.skills) {
            if (!nextRanks[s.id] || nextRanks[s.id] < 1) nextRanks[s.id] = 1;
          }
        }
        const targetAdv =
          cid === 'necromancer'
            ? 'abyssal_sovereign'
            : matchingAdv[0]?.id;
        nextChars[cid] = {
          ...cur,
          level: Math.max(cur.level, 30),
          xp: 0,
          gold: 99999,
          diamonds: Math.max(cur.diamonds, 9999),
          forgeShards: 99999,
          skillPoints: 99999,
          skillRanks: nextRanks,
          advancedClass: targetAdv ?? cur.advancedClass,
          unlockedAdvanced: unlockedIds,
        };
      }
      const updated: SaveRoot = { ...prev, characters: nextChars };
      persistSaveRoot(updated);
      const active = updated.characters[updated.activeClass];
      engineRef.current?.syncSave(active);
      setHud(makeInitialHud(active));
      return updated;
    });
    setSettingsOpen(false);
    sfx.playLevelUp();
  };

  const showSplitPortrait = isPortrait && (mode === 'battle' || mode === 'town');

  return (
    <div className="fixed inset-0 flex flex-col bg-[#0d0f17] overflow-hidden select-none touch-none">
      {/* ===== GAME CANVAS VIEWPORT ===== */}
      <div
        className={`relative w-full overflow-hidden ${
          showSplitPortrait ? 'flex-1 min-h-[210px]' : 'flex-1 h-full'
        }`}
      >
        <canvas ref={canvasRef} className="w-full h-full block pixelated" />

        {/* Active HUD (Battle / Town) */}
        {(mode === 'battle' || mode === 'town') && (
          <TopHud
            hud={hud}
            mode={mode}
            heroClass={saveRoot.activeClass}
            muted={saveRoot.muted}
            isPortrait={isPortrait}
            claimableQuests={totalClaimableQuests}
            onToggleMute={handleToggleMute}
            onTogglePause={() => engineRef.current?.setPaused(!hud.paused)}
            onOpenSettings={handleOpenSettings}
            onOpenMenu={handleOpenMenu}
            onOpenClasses={() => handleOpenPanel('classes')}
            onOpenStation={(st) => handleOpenPanel(st)}
          />
        )}

        {/* Pause Overlay inside Viewport */}
        {mode === 'battle' && hud.paused && panel === 'none' && !menuOpen && (
          <div className="absolute inset-0 z-30 flex items-center justify-center bg-black/60 backdrop-blur-[2px]">
            <div className="rpg-panel rounded-xl p-5 w-[260px] text-center space-y-3">
              <div className="font-pixel text-base text-[#fde68a]">PAUSED</div>
              <button
                onClick={() => engineRef.current?.setPaused(false)}
                className="w-full h-11 rounded bg-gradient-to-b from-amber-500 to-amber-700 border-2 border-amber-300 font-pixel text-xs text-white flex items-center justify-center gap-2"
              >
                <Play size={15} /> Resume
              </button>
              <button
                onClick={() => handleDeploy(hud.locationId, hud.difficulty)}
                className="rpg-btn-stone w-full h-10 rounded font-pixel text-[11px] text-slate-100 flex items-center justify-center gap-2"
              >
                <RotateCcw size={14} /> Restart Stage
              </button>
              <button
                onClick={handleGoTown}
                className="rpg-btn-stone w-full h-10 rounded font-pixel text-[11px] text-amber-200 flex items-center justify-center gap-2"
              >
                <Home size={14} /> Return to Town
              </button>
            </div>
          </div>
        )}
      </div>

      {/* ===== DEDICATED PORTRAIT CONTROLS OR FLOATING LANDSCAPE CONTROLS ===== */}
      {(mode === 'battle' || mode === 'town') && (
        <div className={showSplitPortrait ? 'shrink-0 w-full' : ''}>
          <TouchControls
            heroClass={saveRoot.activeClass}
            hud={hud}
            mode={mode}
            isPortrait={isPortrait}
            onMoveLeft={(d) => engineRef.current?.setMoveLeft(d)}
            onMoveRight={(d) => engineRef.current?.setMoveRight(d)}
            onJumpDown={() => engineRef.current?.triggerJump()}
            onJumpUp={() => engineRef.current?.releaseJump()}
            onSkillHeld={(idx, h) => engineRef.current?.setSkillHeld(idx, h)}
            onTriggerFusion={() => engineRef.current?.triggerFusionSkill()}
            onUsePotion={(k) => engineRef.current?.usePotion(k)}
            onOpenMap={() => handleOpenPanel('map')}
            onTownInteract={() => engineRef.current?.interactTown()}
          />
        </div>
      )}

      {/* ===== TITLE SCREEN OVERLAY ===== */}
      {mode === 'title' && (
        <div className="fixed inset-0 z-30 flex flex-col items-center justify-center bg-gradient-to-b from-[#0b0e1acc] via-[#0d0f17b3] to-[#08090ff2] px-4 py-6 overflow-y-auto rpg-scroll">
          <button
            onClick={handleOpenSettings}
            aria-label="Settings"
            className="rpg-btn-stone absolute top-3 right-3 h-9 px-2.5 rounded-lg flex items-center gap-1.5 font-pixel text-[9px] text-amber-200 z-40"
          >
            <Settings size={15} />
            <span>Settings</span>
          </button>
          <div className="w-full max-w-2xl flex flex-col items-center text-center gap-4">
            <div>
              <h1 className="font-pixel text-3xl sm:text-5xl text-[#fde68a] tracking-wider drop-shadow-[0_4px_0_#451a03]">
                DARKRISE
              </h1>
              <p className="font-ui text-xs sm:text-sm text-slate-300 mt-1.5">
                12 Classes · 100 Locations · 3 Difficulties · Gems & Forge
              </p>
            </div>

            {/* Class Picker Grid (12 Heroes — clean scrollable 2-col on portrait, 4-col on desktop!) */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 w-full max-h-[44dvh] sm:max-h-[48dvh] overflow-y-auto rpg-scroll pr-0.5">
              {HERO_CLASSES.map((cid) => {
                const meta = CLASS_META[cid];
                const char = saveRoot.characters[cid];
                const selected = saveRoot.activeClass === cid;
                return (
                  <button
                    key={cid}
                    onClick={() => handleSwitchClass(cid)}
                    className={`p-2 rounded-xl border-2 text-left transition-all active:scale-95 ${
                      selected
                        ? 'bg-[#211d38] border-[#f5c84c] shadow-[0_0_16px_rgba(245,200,76,0.3)]'
                        : 'bg-[#121625d9] border-[#343c58]'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <div className="w-10 h-10 rounded-md bg-[#0a0d16] border border-[#b88930] overflow-hidden shrink-0">
                        <img
                          src={getHeroPortraitDataUrl(cid, char.advancedClass)}
                          alt={char.advancedClass ? char.advancedClass : meta.name}
                          className="w-full h-full pixelated"
                        />
                      </div>
                      <div className="min-w-0">
                        <div className="font-pixel text-[10px] text-amber-200 truncate">
                          {char.advancedClass && ADVANCED_CLASSES[char.advancedClass]?.baseClass === cid
                            ? ADVANCED_CLASSES[char.advancedClass].name
                            : meta.name}
                        </div>
                        <div className="text-[9px] text-slate-400 tabular-nums">
                          Lv.{char.level} · #{char.unlockedLocation[char.difficulty]}
                        </div>
                      </div>
                    </div>
                    <div className="text-[9px] text-slate-300 mt-1 leading-tight line-clamp-2">
                      {meta.strength}
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Play CTAs */}
            <div className="flex flex-col gap-2.5 w-full pt-1">
              <button
                onClick={() => handleDeploy(activeSave.lastLocation || 1, activeSave.difficulty)}
                className="w-full h-14 rounded-xl bg-gradient-to-b from-[#d97706] via-[#b45309] to-[#78350f] border-2 border-[#fde047] font-pixel text-sm sm:text-base text-white shadow-[0_6px_20px_rgba(217,119,6,0.45)] flex items-center justify-center gap-2 active:scale-95 transition-transform"
              >
                <Swords size={18} />
                PLAY STAGE #{activeSave.lastLocation || 1}
              </button>
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  onClick={handleGoTown}
                  className="rpg-btn-stone h-11 rounded-lg font-pixel text-[11px] text-amber-200 flex items-center justify-center gap-1.5"
                >
                  <Home size={14} /> Town Hub
                </button>
                <button
                  onClick={() => {
                    setMode('town');
                    engineRef.current?.setMode('town');
                    setPanel('map');
                  }}
                  className="rpg-btn-stone h-11 rounded-lg font-pixel text-[11px] text-sky-200"
                >
                  World Map
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ===== VICTORY / DEFEAT SUMMARY MODAL ===== */}
      {(mode === 'victory' || mode === 'defeat') && stageSummary && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4">
          <div className="rpg-panel rounded-2xl p-5 w-full max-w-sm space-y-4 text-center">
            <div>
              <div
                className={`font-pixel text-xl tracking-wider ${
                  mode === 'victory' ? 'text-[#fde047]' : 'text-rose-400'
                }`}
              >
                {mode === 'victory' ? 'STAGE CLEARED!' : 'HERO FALLEN'}
              </div>
              <div className="text-xs text-slate-300 mt-1">
                #{stageSummary.locationId} {stageSummary.locationName} ·{' '}
                {DIFFICULTY_META[stageSummary.difficulty].label}
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2 bg-[#0b0e18] border border-[#2d334c] rounded-lg p-2.5 tabular-nums">
              <div>
                <div className="text-[10px] text-slate-400">Kills</div>
                <div className="font-pixel text-xs text-white">{stageSummary.stageKills}</div>
              </div>
              <div>
                <div className="text-[10px] text-slate-400">Gold</div>
                <div className="font-pixel text-xs text-[#fde047]">
                  +{stageSummary.stageLootGold}
                </div>
              </div>
              <div>
                <div className="text-[10px] text-slate-400">Diamonds</div>
                <div className="font-pixel text-xs text-[#7dd3fc]">
                  +{stageSummary.stageLootDiamonds}
                </div>
              </div>
            </div>

            {(stageSummary.stageLootItems.length > 0 ||
              stageSummary.stageLootGems.length > 0 ||
              (stageSummary.stageLootBooks?.length ?? 0) > 0) && (
              <div className="text-left max-h-28 overflow-y-auto rpg-scroll bg-[#0e111d] border border-[#2c334b] rounded p-2 space-y-1">
                {stageSummary.stageLootBooks?.map((br, idx) => (
                  <div
                    key={`${br}_${idx}`}
                    className="text-[11px] font-semibold truncate"
                    style={{ color: RARITY_META[br].color }}
                  >
                    📖 {SKILL_BOOK_META[br].name} (+{SKILL_BOOK_META[br].sp} SP)
                  </div>
                ))}
                {stageSummary.stageLootItems.map((it) => (
                  <div
                    key={it.id}
                    className="text-[11px] font-semibold truncate"
                    style={{ color: RARITY_META[it.rarity].color }}
                  >
                    {it.name} ({RARITY_META[it.rarity].label})
                  </div>
                ))}
                {stageSummary.stageLootGems.length > 0 && (
                  <div className="text-[11px] text-purple-300">
                    +{stageSummary.stageLootGems.length} Gem(s) looted
                  </div>
                )}
              </div>
            )}

            <div className="flex flex-col gap-2">
              {mode === 'victory' && stageSummary.locationId < 100 && (
                <button
                  onClick={() => handleDeploy(stageSummary.locationId + 1, stageSummary.difficulty)}
                  className="w-full h-12 rounded-lg bg-gradient-to-b from-emerald-600 to-emerald-800 border-2 border-emerald-400 font-pixel text-xs text-white active:scale-95"
                >
                  Next Stage #{stageSummary.locationId + 1}
                </button>
              )}
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => handleDeploy(stageSummary.locationId, stageSummary.difficulty)}
                  className="rpg-btn-stone h-11 rounded-lg font-pixel text-[10px] text-white"
                >
                  Replay
                </button>
                <button
                  onClick={handleGoTown}
                  className="rpg-btn-stone h-11 rounded-lg font-pixel text-[10px] text-amber-200"
                >
                  Town Hub
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ===== CONSOLIDATED MAIN MENU MODAL ===== */}
      <MainMenuModal
        open={menuOpen}
        mode={mode}
        heroClass={saveRoot.activeClass}
        skillPoints={activeSave.skillPoints ?? 0}
        onClose={handleCloseMenu}
        onSelectPanel={handleOpenPanel}
        onGoTown={handleGoTown}
        onRestartStage={() => handleDeploy(hud.locationId, hud.difficulty)}
        onPlayStage={() => handleDeploy(activeSave.lastLocation || 1, activeSave.difficulty)}
        onOpenSettings={handleOpenSettings}
      />

      {/* ===== SETTINGS & RESET MODAL ===== */}
      <SettingsModal
        open={settingsOpen}
        muted={saveRoot.muted}
        heroClass={saveRoot.activeClass}
        heroLevel={activeSave.level}
        mode={mode}
        onClose={handleCloseSettings}
        onToggleMute={handleToggleMute}
        onGoTitle={handleGoTitle}
        onResetHero={handleResetCurrentHero}
        onResetAll={handleResetAllData}
        onActivateDemo={handleActivateDemoMode}
      />

      {/* ===== RPG OVERLAY PANELS ===== */}
      <RpgPanels
        panel={panel}
        save={activeSave}
        allCharacters={saveRoot.characters}
        onClose={handleClosePanel}
        onUpdateSave={updateActiveSave}
        onSwitchClass={handleSwitchClass}
        onDeploy={handleDeploy}
        onTravelTown={handleTravelTown}
      />
    </div>
  );
}

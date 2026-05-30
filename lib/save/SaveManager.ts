import localforage from 'localforage';
import { GAME_CONSTANTS } from '@/config/gameConstants';

const KEY_META = 'survivor_arena_meta_v1';
const KEY_SETTINGS = 'survivor_arena_settings_v1';
const KEY_STATS = 'survivor_arena_stats_v1';

export interface MetaSave {
  version: 1;
  glory: number;
  totalGloryEarned: number;
  upgrades: Record<string, number>;
  unlocks: string[];
  lastPlayedAt: string;
}

export interface SettingsSave {
  version: 1;
  masterVolume: number;
  musicVolume: number;
  sfxVolume: number;
  shake: 'off' | 'reduced' | 'full';
  particles: 'off' | 'low' | 'full';
  pauseOnBlur: boolean;
  showFps: boolean;
  reducedMotion: boolean;
}

export interface StatsSave {
  version: 1;
  totalRuns: number;
  totalKills: number;
  totalTimeSec: number;
  totalVictories: number;
  totalDeaths: number;
  bestTimeSec: number;
  bestKills: number;
  totalGloryEarned: number;
}

export function defaultMeta(): MetaSave {
  return {
    version: 1,
    glory: 0,
    totalGloryEarned: 0,
    upgrades: {},
    unlocks: ['w_magic_bolt', 'w_blade_orbit', 'w_fire_ring', 'w_slash_wave', 'p_spinach', 'p_wings', 'p_armor_plate'],
    lastPlayedAt: new Date().toISOString(),
  };
}

export function defaultSettings(): SettingsSave {
  return {
    version: 1,
    masterVolume: 80,
    musicVolume: 70,
    sfxVolume: 100,
    shake: 'full',
    particles: 'full',
    pauseOnBlur: true,
    showFps: false,
    reducedMotion: false,
  };
}

export function defaultStats(): StatsSave {
  return {
    version: 1,
    totalRuns: 0,
    totalKills: 0,
    totalTimeSec: 0,
    totalVictories: 0,
    totalDeaths: 0,
    bestTimeSec: 0,
    bestKills: 0,
    totalGloryEarned: 0,
  };
}

const META_UPGRADES = [
  { id: 'meta_might', effect: 0.02, maxTier: 5 },
  { id: 'meta_vitality', effect: 0.03, maxTier: 5 },
  { id: 'meta_swift', effect: 0.02, maxTier: 5 },
  { id: 'meta_magnet', effect: 0.03, maxTier: 5 },
  { id: 'meta_luck', effect: 2, maxTier: 5, isFlat: true },
  { id: 'meta_armor', effect: 2, maxTier: 5, isFlat: true },
] as const;

export function metaUpgradeCost(tier: number): number {
  return Math.floor(100 * Math.pow(1.55, tier));
}

export { META_UPGRADES };

export class SaveManager {
  async loadMeta(): Promise<MetaSave> {
    const raw = await localforage.getItem<string>(KEY_META);
    if (!raw) return defaultMeta();
    try {
      return JSON.parse(raw) as MetaSave;
    } catch {
      return defaultMeta();
    }
  }

  async saveMeta(meta: MetaSave): Promise<void> {
    meta.lastPlayedAt = new Date().toISOString();
    await localforage.setItem(KEY_META, JSON.stringify(meta));
  }

  async loadSettings(): Promise<SettingsSave> {
    const raw = await localforage.getItem<string>(KEY_SETTINGS);
    if (!raw) return defaultSettings();
    try {
      return JSON.parse(raw) as SettingsSave;
    } catch {
      return defaultSettings();
    }
  }

  async saveSettings(s: SettingsSave): Promise<void> {
    await localforage.setItem(KEY_SETTINGS, JSON.stringify(s));
  }

  async loadStats(): Promise<StatsSave> {
    const raw = await localforage.getItem<string>(KEY_STATS);
    if (!raw) return defaultStats();
    try {
      return JSON.parse(raw) as StatsSave;
    } catch {
      return defaultStats();
    }
  }

  async saveStats(s: StatsSave): Promise<void> {
    await localforage.setItem(KEY_STATS, JSON.stringify(s));
  }
}

export const saveManager = new SaveManager();

export function applyMetaToBaseStats(meta: MetaSave) {
  const percent: Record<string, number> = {};
  const flat: Record<string, number> = {};
  for (const u of META_UPGRADES) {
    const tier = meta.upgrades[u.id] ?? 0;
    if (tier <= 0) continue;
    if ('isFlat' in u && u.isFlat) {
      if (u.id === 'meta_luck') flat.luck = (flat.luck ?? 0) + u.effect * tier;
      if (u.id === 'meta_armor') flat.armor = (flat.armor ?? 0) + u.effect * tier;
    } else {
      if (u.id === 'meta_might') percent.damageMult = (percent.damageMult ?? 0) + u.effect * tier;
      if (u.id === 'meta_vitality') percent.maxHp = (percent.maxHp ?? 0) + u.effect * tier;
      if (u.id === 'meta_swift') percent.moveSpeed = (percent.moveSpeed ?? 0) + u.effect * tier;
      if (u.id === 'meta_magnet') percent.pickupRadius = (percent.pickupRadius ?? 0) + u.effect * tier;
    }
  }
  return { percent, flat };
}

export function basePlayerStats() {
  return {
    maxHp: GAME_CONSTANTS.BASE_PLAYER_HP,
    hpRegen: 0,
    moveSpeed: GAME_CONSTANTS.BASE_MOVE_SPEED,
    armor: 0,
    pickupRadius: GAME_CONSTANTS.BASE_PICKUP_RADIUS,
    luck: 0,
    critChance: GAME_CONSTANTS.BASE_CRIT_CHANCE,
    critDamage: GAME_CONSTANTS.BASE_CRIT_DAMAGE,
    damageMult: 1,
    cooldownReduction: 0,
    projectileSpeedMult: 1,
    areaMult: 1,
    durationMult: 1,
    projectileCount: 0,
  };
}

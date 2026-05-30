import { create } from 'zustand';
import { defaultMeta, defaultSettings, defaultStats, saveManager, type MetaSave, type SettingsSave, type StatsSave } from '@/lib/save/SaveManager';
import type { RunStatsSnapshot } from '@/types/game';
import { gloryFromRun } from '@/lib/formulas';
import { DIFFICULTY_MULT, type DifficultyTier } from '@/config/gameConstants';

interface MetaStore {
  loaded: boolean;
  meta: MetaSave;
  settings: SettingsSave;
  stats: StatsSave;
  loadAll: () => Promise<void>;
  purchaseUpgrade: (id: string) => boolean;
  finalizeRun: (snapshot: RunStatsSnapshot, difficulty: DifficultyTier, quit?: boolean) => Promise<number>;
}

export const useMetaStore = create<MetaStore>((set, get) => ({
  loaded: false,
  meta: defaultMeta(),
  settings: defaultSettings(),
  stats: defaultStats(),
  loadAll: async () => {
    const [meta, settings, stats] = await Promise.all([
      saveManager.loadMeta(),
      saveManager.loadSettings(),
      saveManager.loadStats(),
    ]);
    set({ meta, settings, stats, loaded: true });
  },
  purchaseUpgrade: (id) => {
    const { meta } = get();
    const tier = meta.upgrades[id] ?? 0;
    if (tier >= 5) return false;
    const cost = Math.floor(100 * Math.pow(1.55, tier));
    if (meta.glory < cost) return false;
    const next = {
      ...meta,
      glory: meta.glory - cost,
      upgrades: { ...meta.upgrades, [id]: tier + 1 },
    };
    set({ meta: next });
    void saveManager.saveMeta(next);
    return true;
  },
  finalizeRun: async (snapshot, difficulty, quit = false) => {
    const glory = gloryFromRun(
      snapshot.timeSec,
      snapshot.kills,
      snapshot.level,
      snapshot.bossesDefeated.length,
      snapshot.victory,
      DIFFICULTY_MULT[difficulty].glory,
      quit,
    );
    const { meta, stats } = get();
    const nextMeta = {
      ...meta,
      glory: meta.glory + glory,
      totalGloryEarned: meta.totalGloryEarned + glory,
    };
    const nextStats: StatsSave = {
      ...stats,
      totalRuns: stats.totalRuns + 1,
      totalKills: stats.totalKills + snapshot.kills,
      totalTimeSec: stats.totalTimeSec + snapshot.timeSec,
      totalVictories: stats.totalVictories + (snapshot.victory ? 1 : 0),
      totalDeaths: stats.totalDeaths + (snapshot.victory ? 0 : 1),
      bestTimeSec: Math.max(stats.bestTimeSec, snapshot.timeSec),
      bestKills: Math.max(stats.bestKills, snapshot.kills),
      totalGloryEarned: stats.totalGloryEarned + glory,
    };
    set({ meta: nextMeta, stats: nextStats });
    await Promise.all([saveManager.saveMeta(nextMeta), saveManager.saveStats(nextStats)]);
    return glory;
  },
}));

interface UIStore {
  menu: 'main' | 'play' | 'pause' | 'results' | 'glory' | 'stats' | 'settings';
  difficulty: DifficultyTier;
  setMenu: (menu: UIStore['menu']) => void;
  setDifficulty: (d: DifficultyTier) => void;
}

export const useUIStore = create<UIStore>((set) => ({
  menu: 'main',
  difficulty: 'normal',
  setMenu: (menu) => set({ menu }),
  setDifficulty: (difficulty) => set({ difficulty }),
}));

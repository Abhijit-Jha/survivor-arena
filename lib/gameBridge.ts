import type { GameScene } from '@/game/scenes/GameScene';
import type { UpgradeOption } from '@/types/game';

export interface GameBridge {
  scene: GameScene | null;
  pause: () => void;
  resume: () => void;
  applyUpgrade: (option: UpgradeOption) => void;
  quitRun: () => void;
  getSnapshot: () => ReturnType<GameScene['getSnapshot']> | null;
}

export const gameBridge: GameBridge = {
  scene: null,
  pause() {
    this.scene?.pauseRun();
  },
  resume() {
    this.scene?.resumeRun();
  },
  applyUpgrade(option: UpgradeOption) {
    this.scene?.applyUpgrade(option);
  },
  quitRun() {
    this.scene?.quitRun();
  },
  getSnapshot() {
    return this.scene?.getSnapshot() ?? null;
  },
};

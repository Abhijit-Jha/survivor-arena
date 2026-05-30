import Phaser from 'phaser';
import { GAME_CONSTANTS } from '@/config/gameConstants';
import { GameScene, type GameStartConfig } from '@/game/scenes/GameScene';

export function createGame(parent: HTMLElement, config: GameStartConfig): Phaser.Game {
  const game = new Phaser.Game({
    type: Phaser.WEBGL,
    parent,
    width: GAME_CONSTANTS.VIEW_WIDTH,
    height: GAME_CONSTANTS.VIEW_HEIGHT,
    backgroundColor: '#1d1d2b',
    scene: [],
    physics: {
      default: 'arcade',
      arcade: { debug: false },
    },
    scale: {
      mode: Phaser.Scale.FIT,
      autoCenter: Phaser.Scale.CENTER_BOTH,
    },
    fps: { target: 60, forceSetTimeOut: true },
    input: { keyboard: true, mouse: true },
  });

  game.scene.add('GameScene', GameScene, false);
  game.scene.start('GameScene', config);

  return game;
}

export type { GameStartConfig };

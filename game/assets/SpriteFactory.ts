import Phaser from 'phaser';

/** Procedural top-down sprites generated at runtime (no external asset files). */
export class SpriteFactory {
  static register(scene: Phaser.Scene): void {
    if (scene.textures.exists('player_wanderer')) return;

    SpriteFactory.drawPlayer(scene);
    SpriteFactory.drawEnemies(scene);
    SpriteFactory.drawProjectiles(scene);
    SpriteFactory.drawGems(scene);
    SpriteFactory.drawArenaTiles(scene);
    SpriteFactory.drawOrbitBlade(scene);
    SpriteFactory.drawObstacles(scene);
  }

  static enemyTextureKey(defId: string, bossId?: string): string {
    if (bossId) {
      const key = `enemy_${bossId}`;
      return key;
    }
    return `enemy_${defId}`;
  }

  static gemTextureKey(value: number): string {
    if (value >= 100) return 'gem_epic';
    if (value >= 25) return 'gem_large';
    if (value >= 5) return 'gem_medium';
    return 'gem_small';
  }

  private static drawPlayer(scene: Phaser.Scene) {
    const g = scene.make.graphics({ x: 0, y: 0 });
    g.fillStyle(0x5588cc, 1);
    g.fillTriangle(16, 18, 6, 32, 26, 32);
    g.fillStyle(0x3d6aa8, 1);
    g.fillRoundedRect(10, 14, 12, 14, 4);
    g.fillStyle(0xffccaa, 1);
    g.fillCircle(16, 9, 5);
    g.fillStyle(0x334466, 1);
    g.fillRect(11, 5, 10, 4);
    g.fillStyle(0x77aaee, 1);
    g.fillRect(13, 16, 6, 8);
    g.generateTexture('player_wanderer', 32, 36);
    g.destroy();
  }

  private static drawEnemies(scene: Phaser.Scene) {
    const draw = (key: string, size: number, fn: (g: Phaser.GameObjects.Graphics) => void) => {
      const g = scene.make.graphics({ x: 0, y: 0 });
      fn(g);
      g.generateTexture(key, size, size);
      g.destroy();
    };

    draw('enemy_e_slime', 32, (g) => {
      g.fillStyle(0xff5533, 0.9);
      g.fillEllipse(16, 20, 24, 18);
      g.fillStyle(0xff8866, 0.5);
      g.fillEllipse(16, 17, 14, 8);
      g.fillStyle(0x220000, 1);
      g.fillCircle(11, 18, 2);
      g.fillCircle(21, 18, 2);
    });

    draw('enemy_e_rat', 32, (g) => {
      g.fillStyle(0x886644, 1);
      g.fillEllipse(14, 18, 18, 9);
      g.fillCircle(24, 14, 5);
      g.fillStyle(0xff2222, 1);
      g.fillCircle(26, 13, 1.5);
    });

    draw('enemy_e_bat', 32, (g) => {
      g.fillStyle(0xcc4400, 0.85);
      g.fillTriangle(16, 14, 2, 10, 10, 22);
      g.fillTriangle(16, 14, 30, 10, 22, 22);
      g.fillStyle(0xff6600, 1);
      g.fillCircle(16, 16, 5);
    });

    draw('enemy_e_skeleton', 32, (g) => {
      g.fillStyle(0xddddcc, 1);
      g.fillCircle(16, 8, 6);
      g.fillRect(13, 14, 6, 14);
      g.lineStyle(2, 0xccccbb);
      g.lineBetween(10, 16, 4, 24);
      g.lineBetween(22, 16, 28, 24);
      g.fillStyle(0x111111, 1);
      g.fillCircle(14, 8, 2);
      g.fillCircle(18, 8, 2);
    });

    draw('enemy_e_brute', 32, (g) => {
      g.fillStyle(0x555555, 1);
      g.fillRoundedRect(6, 10, 20, 22, 4);
      g.fillCircle(16, 10, 8);
      g.fillStyle(0x444444, 1);
      g.fillRect(2, 16, 5, 12);
      g.fillRect(25, 16, 5, 12);
    });

    draw('enemy_e_archer', 32, (g) => {
      g.fillStyle(0x6633aa, 1);
      g.fillTriangle(16, 8, 10, 28, 22, 28);
      g.fillCircle(16, 10, 5);
      g.lineStyle(2, 0xcccccc);
      g.lineBetween(18, 12, 28, 8);
      g.lineBetween(28, 8, 28, 20);
    });

    draw('enemy_e_wisp', 32, (g) => {
      g.fillStyle(0xffaa22, 0.45);
      g.fillCircle(16, 16, 14);
      g.fillStyle(0xffdd66, 0.95);
      g.fillCircle(16, 16, 7);
    });

    draw('enemy_e_knight', 32, (g) => {
      g.fillStyle(0x882222, 1);
      g.fillRoundedRect(8, 12, 16, 18, 2);
      g.fillStyle(0xcccccc, 1);
      g.fillCircle(16, 10, 7);
      g.fillRect(14, 3, 4, 8);
    });

    draw('enemy_b_brute_mini', 48, (g) => {
      g.fillStyle(0x663333, 1);
      g.fillRoundedRect(4, 10, 40, 34, 6);
      g.fillCircle(24, 16, 12);
      g.fillStyle(0xff0000, 1);
      g.fillCircle(18, 14, 3);
      g.fillCircle(30, 14, 3);
    });

    draw('enemy_b_ash_revenant', 48, (g) => {
      g.fillStyle(0x441111, 0.95);
      g.fillCircle(24, 24, 20);
      g.fillStyle(0xff4400, 0.9);
      g.fillCircle(18, 20, 4);
      g.fillCircle(30, 20, 4);
      g.lineStyle(2, 0xff6600);
      g.strokeCircle(24, 24, 22);
    });

    draw('enemy_b_cinder_hydra', 48, (g) => {
      g.fillStyle(0x662200, 1);
      g.fillCircle(14, 22, 10);
      g.fillCircle(34, 22, 10);
      g.fillCircle(24, 12, 10);
      g.fillStyle(0xff4400, 1);
      g.fillCircle(12, 20, 2);
      g.fillCircle(36, 20, 2);
      g.fillCircle(24, 10, 2);
    });
  }

  private static drawProjectiles(scene: Phaser.Scene) {
    const bolt = scene.make.graphics({ x: 0, y: 0 });
    bolt.fillStyle(0x44ccff, 1);
    bolt.fillCircle(8, 8, 6);
    bolt.fillStyle(0xffffff, 0.7);
    bolt.fillCircle(8, 8, 2);
    bolt.generateTexture('proj_bolt', 16, 16);
    bolt.destroy();

    const arrow = scene.make.graphics({ x: 0, y: 0 });
    arrow.fillStyle(0xff4444, 1);
    arrow.fillTriangle(12, 4, 4, 12, 12, 12);
    arrow.generateTexture('proj_arrow', 16, 16);
    arrow.destroy();

    const blade = scene.make.graphics({ x: 0, y: 0 });
    blade.fillStyle(0xdddddd, 1);
    blade.fillTriangle(8, 0, 0, 16, 16, 16);
    blade.generateTexture('proj_blade', 16, 16);
    blade.destroy();
  }

  private static drawGems(scene: Phaser.Scene) {
    const mk = (key: string, color: number, size: number) => {
      const g = scene.make.graphics({ x: 0, y: 0 });
      const cx = size / 2;
      g.fillStyle(color, 1);
      g.fillTriangle(cx, 2, 2, size - 2, size - 2, size - 2);
      g.fillStyle(0xffffff, 0.45);
      g.fillCircle(cx - 2, cx, 2);
      g.generateTexture(key, size, size);
      g.destroy();
    };
    mk('gem_small', 0x4488ff, 10);
    mk('gem_medium', 0x44ff88, 14);
    mk('gem_large', 0xffcc00, 18);
    mk('gem_epic', 0xcc44ff, 22);
  }

  private static drawArenaTiles(scene: Phaser.Scene) {
    const floor = scene.make.graphics({ x: 0, y: 0 });
    floor.fillStyle(0x3a3348, 1);
    floor.fillRect(0, 0, 64, 64);
    floor.lineStyle(1, 0x2a2238, 0.6);
    floor.strokeRect(0, 0, 64, 64);
    floor.fillStyle(0x443850, 0.35);
    floor.fillRect(2, 2, 30, 30);
    floor.fillRect(32, 32, 30, 30);
    floor.generateTexture('arena_floor', 64, 64);
    floor.destroy();

    const pillar = scene.make.graphics({ x: 0, y: 0 });
    pillar.fillStyle(0x5a4a48, 1);
    pillar.fillRect(8, 0, 16, 48);
    pillar.fillStyle(0x7a6a68, 1);
    pillar.fillRect(6, 0, 20, 8);
    pillar.fillStyle(0xff6622, 0.85);
    pillar.fillCircle(16, 10, 4);
    pillar.generateTexture('arena_pillar', 32, 48);
    pillar.destroy();
  }

  private static drawOrbitBlade(scene: Phaser.Scene) {
    const g = scene.make.graphics({ x: 0, y: 0 });
    g.fillStyle(0xeeeeee, 1);
    g.fillTriangle(8, 0, 0, 16, 16, 16);
    g.lineStyle(1, 0xff4444, 0.8);
    g.strokeTriangle(8, 0, 0, 16, 16, 16);
    g.generateTexture('orbit_blade', 16, 16);
    g.destroy();
  }

  private static drawObstacles(scene: Phaser.Scene) {
    const block = scene.make.graphics({ x: 0, y: 0 });
    block.fillStyle(0x4a4038, 1);
    block.fillRoundedRect(0, 0, 80, 56, 6);
    block.fillStyle(0x6a5a48, 1);
    block.fillRect(6, 6, 68, 10);
    block.fillStyle(0x3a3028, 1);
    block.fillRect(10, 22, 24, 28);
    block.fillRect(46, 22, 24, 28);
    block.lineStyle(2, 0x2a2520, 0.8);
    block.strokeRoundedRect(0, 0, 80, 56, 6);
    block.generateTexture('obstacle_block', 80, 56);
    block.destroy();

    const pillar = scene.make.graphics({ x: 0, y: 0 });
    pillar.fillStyle(0x5a5048, 1);
    pillar.fillCircle(24, 24, 22);
    pillar.fillStyle(0x7a6a58, 1);
    pillar.fillCircle(24, 20, 14);
    pillar.lineStyle(2, 0x3a3530, 1);
    pillar.strokeCircle(24, 24, 22);
    pillar.generateTexture('obstacle_pillar', 48, 48);
    pillar.destroy();
  }
}

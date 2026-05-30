import Phaser from 'phaser';
import { BOSS_DEFS, ENEMIES, SPAWN_PHASES, WEAPONS, decomposeXp } from '@/config/gameData';
import { DIFFICULTY_MULT, GAME_CONSTANTS, type DifficultyTier } from '@/config/gameConstants';
import { gameBridge } from '@/lib/gameBridge';
import {
  applyMetaToBaseStats,
  basePlayerStats,
  defaultMeta,
  type MetaSave,
} from '@/lib/save/SaveManager';
import {
  calculateIncomingDamage,
  calculateOutgoingDamage,
  computeStats,
  enemyDmgMult,
  enemyHpMult,
  xpRequired,
} from '@/lib/formulas';
import { applyUpgradeOption, rollUpgrades } from '@/game/systems/UpgradeRoller';
import { SeededRng, SpatialHash } from '@/game/utils/SpatialHash';
import { circleOverlapsAabb, circleOverlapsAny, linecastObstacles, moveCircleWithObstacles, type Aabb } from '@/game/utils/collision';
import { distSq, normalize } from '@/lib/utils';
import { useRunStore } from '@/stores/runStore';
import type { PassiveInstance, RunPhase, RunStatsSnapshot, StatBlock, UpgradeOption, WeaponInstance } from '@/types/game';
import { SpriteFactory } from '@/game/assets/SpriteFactory';

interface EnemyEntity {
  id: number;
  defId: string;
  x: number;
  y: number;
  hp: number;
  maxHp: number;
  damage: number;
  speed: number;
  radius: number;
  armor: number;
  active: boolean;
  elite: boolean;
  isBoss: boolean;
  bossId?: string;
  contactTimer: number;
  gfx: Phaser.GameObjects.Image;
  hpBar?: Phaser.GameObjects.Rectangle;
  shootTimer: number;
  aiTimer: number;
}

interface ProjectileEntity {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  damage: number;
  radius: number;
  pierce: number;
  hitSet: Set<number>;
  age: number;
  maxAge: number;
  active: boolean;
  color: number;
  gfx: Phaser.GameObjects.Image;
  returning?: boolean;
  originX?: number;
  originY?: number;
  maxDist?: number;
}

interface GemEntity {
  x: number;
  y: number;
  vx: number;
  vy: number;
  value: number;
  active: boolean;
  gfx: Phaser.GameObjects.Image;
}

interface ZoneEntity {
  x: number;
  y: number;
  radius: number;
  dps: number;
  age: number;
  maxAge: number;
  tick: number;
  active: boolean;
  gfx: Phaser.GameObjects.Arc;
}

interface ArenaObstacle {
  x: number;
  y: number;
  hw: number;
  hh: number;
  gfx: Phaser.GameObjects.Image;
}

export interface GameStartConfig {
  seed: number;
  difficulty: DifficultyTier;
  meta: MetaSave;
  unlocks: string[];
}

export class GameScene extends Phaser.Scene {
  private cfg!: GameStartConfig;
  private rng!: SeededRng;
  private runTime = 0;
  private phase: RunPhase = 'countdown';
  private countdown = 3;
  private paused = false;
  private dead = false;

  private playerX = GAME_CONSTANTS.ARENA_WIDTH / 2;
  private playerY = GAME_CONSTANTS.ARENA_HEIGHT / 2;
  private playerGfx!: Phaser.GameObjects.Image;
  private playerShadow!: Phaser.GameObjects.Ellipse;
  private orbitBlades: Phaser.GameObjects.Image[] = [];
  private obstacles: ArenaObstacle[] = [];
  private muzzleGfx!: Phaser.GameObjects.Graphics;
  private orbitBladeShowUntil = 0;
  private readonly playerRadius = 12;
  private lastAimDir = { x: 1, y: 0 };

  private hp = 100;
  private maxHp = 100;
  private level = 1;
  private currentXp = 0;
  private kills = 0;
  private gold = 0;
  private damageDealt = 0;
  private damageTaken = 0;
  private bossesDefeated: string[] = [];

  private weapons: WeaponInstance[] = [];
  private passives: PassiveInstance[] = [];
  private statMods = { percent: {} as Partial<StatBlock>, flat: {} as Partial<StatBlock> };
  private statStacks: Record<string, number> = {};
  private stats!: StatBlock;

  private keys!: {
    W: Phaser.Input.Keyboard.Key;
    A: Phaser.Input.Keyboard.Key;
    S: Phaser.Input.Keyboard.Key;
    D: Phaser.Input.Keyboard.Key;
  };

  private enemies: EnemyEntity[] = [];
  private projectiles: ProjectileEntity[] = [];
  private gems: GemEntity[] = [];
  private zones: ZoneEntity[] = [];
  private enemyHash = new SpatialHash<EnemyEntity>();
  private nextEnemyId = 1;
  private nextProjId = 1;

  private spawnTokens = 0;
  private bossActive = false;
  private bossSpawned: Record<string, boolean> = {};
  private iframeUntil = 0;
  private levelUpQueued = false;
  private shakeIntensity = 0;
  private shakeUntil = 0;
  private orbitAngle = 0;
  private weaponHitTimers = new Map<string, number>();
  private lastMoveDir = { x: 1, y: 0 };
  private hudSyncTimer = 0;
  private quitFlag = false;

  private diffHp = 1;
  private diffDmg = 1;
  private diffSpawn = 1;

  constructor() {
    super({ key: 'GameScene' });
  }

  init(data?: Partial<GameStartConfig>) {
    const fallback = defaultMeta();
    const difficulty =
      data?.difficulty && data.difficulty in DIFFICULTY_MULT ? data.difficulty : 'normal';

    this.cfg = {
      seed: data?.seed ?? Date.now(),
      difficulty,
      meta: data?.meta ?? fallback,
      unlocks: data?.unlocks ?? fallback.unlocks,
    };
  }

  create() {
    gameBridge.scene = this;
    this.rng = new SeededRng(this.cfg.seed);

    const diff = DIFFICULTY_MULT[this.cfg.difficulty] ?? DIFFICULTY_MULT.normal;
    this.diffHp = diff.hp;
    this.diffDmg = diff.dmg;
    this.diffSpawn = diff.spawn;

    const metaBonus = applyMetaToBaseStats(this.cfg.meta);
    const base = basePlayerStats();
    base.maxHp *= 1 + (metaBonus.percent.maxHp ?? 0);
    base.damageMult *= 1 + (metaBonus.percent.damageMult ?? 0);
    base.moveSpeed *= 1 + (metaBonus.percent.moveSpeed ?? 0);
    base.pickupRadius *= 1 + (metaBonus.percent.pickupRadius ?? 0);
    base.luck += metaBonus.flat.luck ?? 0;
    base.armor += metaBonus.flat.armor ?? 0;

    this.statMods = { percent: { ...metaBonus.percent }, flat: { ...metaBonus.flat } };
    this.stats = computeStats(base, this.statMods);
    this.maxHp = this.stats.maxHp;
    this.hp = this.maxHp;

    this.weapons = [{ defId: 'w_magic_bolt', level: 1, cooldownTimer: 0, evolved: false }];

    this.cameras.main.setBounds(0, 0, GAME_CONSTANTS.ARENA_WIDTH, GAME_CONSTANTS.ARENA_HEIGHT);
    SpriteFactory.register(this);
    this.drawArena();
    this.spawnObstacles();

    this.muzzleGfx = this.add.graphics();
    this.muzzleGfx.setDepth(14);

    this.playerShadow = this.add.ellipse(this.playerX, this.playerY + 12, 22, 10, 0x000000, 0.4);
    this.playerGfx = this.add.image(this.playerX, this.playerY, 'player_wanderer');
    this.playerGfx.setDepth(10);
    this.playerGfx.setOrigin(0.5, 0.65);

    for (let i = 0; i < 6; i++) {
      const blade = this.add.image(0, 0, 'orbit_blade');
      blade.setDepth(9);
      blade.setVisible(false);
      this.orbitBlades.push(blade);
    }

    this.keys = this.input.keyboard!.addKeys('W,A,S,D') as typeof this.keys;
    this.cameras.main.startFollow(this.playerGfx, true, 0.08, 0.08);
    this.cameras.main.setZoom(1);

    this.physics.world.setBounds(0, 0, GAME_CONSTANTS.ARENA_WIDTH, GAME_CONSTANTS.ARENA_HEIGHT);

    this.syncStore(true);
    useRunStore.getState().setFromGame({ active: true, runEnded: false, runResult: null });

    this.input.keyboard!.on('keydown-ESC', () => {
      if (useRunStore.getState().pendingUpgrades) return;
      this.togglePause();
    });

    this.input.mouse?.disableContextMenu();

    this.input.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      if (pointer.button > 0) return;
      const world = new Phaser.Math.Vector2();
      this.cameras.main.getWorldPoint(pointer.x, pointer.y, world);
      this.onPlayerFire(world.x, world.y);
    });
  }

  private obstacleBoxes(): Aabb[] {
    return this.obstacles.map((o) => ({ x: o.x, y: o.y, hw: o.hw, hh: o.hh }));
  }

  private spawnObstacles() {
    const w = GAME_CONSTANTS.ARENA_WIDTH;
    const h = GAME_CONSTANTS.ARENA_HEIGHT;
    const cx = w / 2;
    const cy = h / 2;
    this.obstacles = [];

    const inset = 52;
    const thick = 44;
    this.addObstacle(w / 2, inset + thick / 2, w / 2 - inset - thick, thick / 2, 'obstacle_block', 0.35);
    this.addObstacle(w / 2, h - inset - thick / 2, w / 2 - inset - thick, thick / 2, 'obstacle_block', 0.35);
    this.addObstacle(inset + thick / 2, h / 2, thick / 2, h / 2 - inset - thick, 'obstacle_block', 0.35);
    this.addObstacle(w - inset - thick / 2, h / 2, thick / 2, h / 2 - inset - thick, 'obstacle_block', 0.35);

    const clusters: { ox: number; oy: number; pieces: { dx: number; dy: number; tex: string; hw: number; hh: number }[] }[] = [
      {
        ox: -520, oy: -340,
        pieces: [
          { dx: 0, dy: 0, tex: 'obstacle_block', hw: 40, hh: 28 },
          { dx: 88, dy: 0, tex: 'obstacle_block', hw: 40, hh: 28 },
          { dx: 44, dy: -64, tex: 'obstacle_pillar', hw: 22, hh: 22 },
        ],
      },
      {
        ox: -220, oy: -520,
        pieces: [
          { dx: 0, dy: 0, tex: 'obstacle_pillar', hw: 22, hh: 22 },
          { dx: 72, dy: 24, tex: 'obstacle_block', hw: 40, hh: 28 },
          { dx: -64, dy: 48, tex: 'obstacle_block', hw: 40, hh: 28 },
        ],
      },
      {
        ox: -620, oy: 80,
        pieces: [
          { dx: 0, dy: 0, tex: 'obstacle_block', hw: 40, hh: 28 },
          { dx: 0, dy: 72, tex: 'obstacle_block', hw: 40, hh: 28 },
        ],
      },
    ];

    const mirrors: [number, number][] = [[1, 1], [-1, 1], [1, -1], [-1, -1]];
    for (const cluster of clusters) {
      for (const [mx, my] of mirrors) {
        for (const piece of cluster.pieces) {
          this.addObstacle(
            cx + (cluster.ox + piece.dx) * mx,
            cy + (cluster.oy + piece.dy) * my,
            piece.hw,
            piece.hh,
            piece.tex,
          );
        }
      }
    }
  }

  private addObstacle(x: number, y: number, hw: number, hh: number, tex: string, alpha = 1) {
    const gfx = this.add.image(x, y, tex);
    gfx.setDepth(-1);
    gfx.setAlpha(alpha);
    this.obstacles.push({ x, y, hw, hh, gfx });
  }

  private isBlocked(x: number, y: number, radius: number) {
    return circleOverlapsAny(x, y, radius, this.obstacleBoxes());
  }

  private resolveObstacleCollisions(x: number, y: number, radius: number, dx = 0, dy = 0) {
    return moveCircleWithObstacles(x, y, radius, dx, dy, this.obstacleBoxes());
  }

  private playMuzzleFlash(angle: number) {
    const fx = this.playerX + Math.cos(angle) * 18;
    const fy = this.playerY + Math.sin(angle) * 18;
    this.muzzleGfx.clear();
    this.muzzleGfx.fillStyle(0x88ddff, 0.9);
    this.muzzleGfx.fillCircle(fx, fy, 10);
    this.muzzleGfx.fillStyle(0xffffff, 0.7);
    this.muzzleGfx.fillCircle(fx, fy, 4);
    this.time.delayedCall(80, () => this.muzzleGfx.clear());
  }

  private onPlayerFire(targetX: number, targetY: number) {
    if (this.paused || this.dead || this.phase === 'countdown') return;
    if (useRunStore.getState().pendingUpgrades) return;

    const angle = Math.atan2(targetY - this.playerY, targetX - this.playerX);
    this.lastAimDir = normalize(Math.cos(angle), Math.sin(angle));
    let fired = false;

    for (const w of this.weapons) {
      const def = WEAPONS[w.defId];
      if (!def || w.cooldownTimer > 0) continue;

      const cd = def.baseCooldownMs * (1 - this.stats.cooldownReduction);
      w.cooldownTimer = Math.max(120, cd);

      switch (def.category) {
        case 'projectile':
          this.fireProjectiles(w, def, angle);
          fired = true;
          break;
        case 'orbit':
          this.fireOrbit(w, def);
          this.orbitBladeShowUntil = this.time.now + 180;
          fired = true;
          break;
        case 'aura':
          this.fireAura(w, def);
          fired = true;
          break;
        case 'melee':
          this.fireMelee(w, def, angle);
          fired = true;
          break;
        case 'ground':
          this.fireGround(w, def, targetX, targetY);
          fired = true;
          break;
        case 'boomerang':
          this.fireBoomerang(w, def, angle);
          fired = true;
          break;
      }
    }

    if (fired) {
      this.playMuzzleFlash(angle);
      this.addShake(0.1, 60);
    }
  }

  private drawArena() {
    const w = GAME_CONSTANTS.ARENA_WIDTH;
    const h = GAME_CONSTANTS.ARENA_HEIGHT;

    const floor = this.add.tileSprite(0, 0, w, h, 'arena_floor');
    floor.setOrigin(0, 0);
    floor.setDepth(-20);

    const border = this.add.graphics();
    border.fillStyle(0x1a1528, 0.85);
    border.fillRect(0, 0, w, 28);
    border.fillRect(0, h - 28, w, 28);
    border.fillRect(0, 0, 28, h);
    border.fillRect(w - 28, 0, 28, h);
    border.lineStyle(4, 0xe63946, 0.65);
    border.strokeRect(24, 24, w - 48, h - 48);
    border.setDepth(-6);
  }

  update(_time: number, delta: number) {
    if (this.paused || this.dead) return;
    const dt = Math.min(delta, 50) / 1000;
    this.runTime += dt;
    this.hudSyncTimer += dt;

    if (this.phase === 'countdown') {
      this.countdown -= dt;
      if (this.countdown <= 0) this.phase = 'warmup';
      this.syncStore(false);
      return;
    }

    this.updatePhase();
    this.updatePlayer(dt);
    this.updateSpawn(dt);
    this.updateBossTimers();
    this.updateEnemies(dt);
    this.updateWeapons(dt);
    this.updateProjectiles(dt);
    this.updateZones(dt);
    this.updateGems(dt);
    this.updateShake(delta);

    if (this.hp <= 0 && !this.dead) this.endRun(false);
    if (this.runTime >= GAME_CONSTANTS.RUN_VICTORY_TIME_SEC && !this.dead) this.endRun(true);

    if (this.hudSyncTimer >= 0.1) {
      this.syncStore(false);
      this.hudSyncTimer = 0;
    }
  }

  private updatePhase() {
    const t = this.runTime;
    const next: RunPhase =
      t >= GAME_CONSTANTS.RUN_VICTORY_TIME_SEC ? 'sudden_death'
      : t >= 900 ? 'overdrive'
      : t >= 600 ? 'boss_window'
      : t >= 360 ? 'power_spike'
      : t >= 180 ? 'escalation'
      : 'warmup';
    if (next !== this.phase && this.phase !== 'countdown') this.phase = next;
  }

  private getSpawnConfig() {
    const key = (this.phase === 'countdown' ? 'warmup' : this.phase) as keyof typeof SPAWN_PHASES;
    return SPAWN_PHASES[key] ?? SPAWN_PHASES.warmup;
  }

  private runMinute() {
    return this.runTime / 60;
  }

  private updatePlayer(dt: number) {
    let ix = 0;
    let iy = 0;
    if (this.keys.A.isDown) ix -= 1;
    if (this.keys.D.isDown) ix += 1;
    if (this.keys.W.isDown) iy -= 1;
    if (this.keys.S.isDown) iy += 1;
    if (ix !== 0 || iy !== 0) {
      const dir = normalize(ix, iy);
      this.lastMoveDir = dir;
      const dx = dir.x * this.stats.moveSpeed * dt;
      const dy = dir.y * this.stats.moveSpeed * dt;
      const moved = this.resolveObstacleCollisions(this.playerX, this.playerY, this.playerRadius, dx, dy);
      this.playerX = moved.x;
      this.playerY = moved.y;
    }
    const m = 22;
    this.playerX = Phaser.Math.Clamp(this.playerX, m, GAME_CONSTANTS.ARENA_WIDTH - m);
    this.playerY = Phaser.Math.Clamp(this.playerY, m, GAME_CONSTANTS.ARENA_HEIGHT - m);
    const clamped = this.resolveObstacleCollisions(this.playerX, this.playerY, this.playerRadius);
    this.playerX = clamped.x;
    this.playerY = clamped.y;

    if (this.lastAimDir.x < -0.01) this.playerGfx.setFlipX(true);
    else if (this.lastAimDir.x > 0.01) this.playerGfx.setFlipX(false);

    this.playerGfx.setPosition(this.playerX, this.playerY);
    this.playerShadow.setPosition(this.playerX, this.playerY + 12);

    if (this.stats.hpRegen > 0) {
      this.hp = Math.min(this.maxHp, this.hp + this.stats.hpRegen * dt);
    }

    const now = this.time.now;
    if (now < this.iframeUntil) {
      this.playerGfx.setAlpha(0.5 + Math.sin(now * 0.02) * 0.2);
    } else {
      this.playerGfx.setAlpha(1);
    }
  }

  private updateSpawn(dt: number) {
    if (this.bossActive) return;
    const cfg = this.getSpawnConfig();
    this.spawnTokens += cfg.tokensPerSecond * this.diffSpawn * dt * (this.bossActive ? 0.2 : 1);
    const max = cfg.maxConcurrent;

    const minute = this.runMinute();
    const pool = Object.values(ENEMIES).filter((e) => e.unlockMinute <= minute);
    if (pool.length === 0) return;

    while (this.spawnTokens >= 1) {
      const activeCount = this.enemies.filter((e) => e.active && !e.isBoss).length;
      if (activeCount >= max) break;
      const weights = pool.map((e) => (e.category === 'elite' ? 5 : e.category === 'tank' ? 20 : 100));
      const total = weights.reduce((a, b) => a + b, 0);
      let roll = this.rng.next() * total;
      let def = pool[0]!;
      for (let i = 0; i < pool.length; i++) {
        roll -= weights[i]!;
        if (roll <= 0) { def = pool[i]!; break; }
      }
      this.spawnTokens -= def.tokenCost;
      const elite = def.eliteEligible && this.rng.next() < 0.03 + minute * 0.002;
      this.spawnEnemy(def.id, elite);
      if (this.enemies.filter((e) => e.active).length >= max) break;
    }
  }

  private spawnPosition(): { x: number; y: number } {
    const cam = this.cameras.main;
    for (let attempt = 0; attempt < 24; attempt++) {
      const side = this.rng.int(0, 3);
      const pad = 100;
      let x: number;
      let y: number;
      switch (side) {
        case 0: x = this.rng.range(cam.scrollX - pad, cam.scrollX + cam.width + pad); y = cam.scrollY - pad; break;
        case 1: x = this.rng.range(cam.scrollX - pad, cam.scrollX + cam.width + pad); y = cam.scrollY + cam.height + pad; break;
        case 2: x = cam.scrollX - pad; y = this.rng.range(cam.scrollY - pad, cam.scrollY + cam.height + pad); break;
        default: x = cam.scrollX + cam.width + pad; y = this.rng.range(cam.scrollY - pad, cam.scrollY + cam.height + pad); break;
      }
      if (!this.isBlocked(x, y, 16)) return { x, y };
    }
    const side = this.rng.int(0, 3);
    const pad = 100;
    switch (side) {
      case 0: return { x: this.rng.range(cam.scrollX - pad, cam.scrollX + cam.width + pad), y: cam.scrollY - pad };
      case 1: return { x: this.rng.range(cam.scrollX - pad, cam.scrollX + cam.width + pad), y: cam.scrollY + cam.height + pad };
      case 2: return { x: cam.scrollX - pad, y: this.rng.range(cam.scrollY - pad, cam.scrollY + cam.height + pad) };
      default: return { x: cam.scrollX + cam.width + pad, y: this.rng.range(cam.scrollY - pad, cam.scrollY + cam.height + pad) };
    }
  }

  private spawnEnemy(defId: string, elite = false, bossId?: string) {
    const def = ENEMIES[defId];
    if (!def && !bossId) return;
    const minute = this.runMinute();
    let hp: number, dmg: number, speed: number, radius: number, color: number, armor: number, damage: number;

    if (bossId) {
      const b = BOSS_DEFS[bossId as keyof typeof BOSS_DEFS];
      hp = b.baseHp * this.diffHp * (1 + 0.05 * minute);
      dmg = b.baseDamage * this.diffDmg;
      speed = b.speed;
      radius = b.radius;
      color = b.color;
      armor = 20;
      damage = dmg;
    } else {
      hp = def!.baseHp * enemyHpMult(minute, this.diffHp) * (elite ? 3 : 1);
      dmg = def!.baseDamage * enemyDmgMult(minute, this.diffDmg) * (elite ? 1.8 : 1);
      speed = Math.min(def!.baseSpeed * 1.5, def!.baseSpeed * (1 + 0.01 * minute));
      radius = def!.hitboxRadius * (elite ? 1.3 : 1);
      color = def!.color;
      armor = def!.armor;
      damage = dmg;
    }

    const pos = this.spawnPosition();
    const id = this.nextEnemyId++;
    const texKey = SpriteFactory.enemyTextureKey(defId || 'e_slime', bossId);
    const texSize = bossId ? 48 : 32;
    const scale = (radius * 2) / texSize;
    let enemy = this.enemies.find((e) => !e.active);
    if (!enemy) {
      const gfx = this.add.image(pos.x, pos.y, texKey);
      gfx.setDepth(5);
      gfx.setOrigin(0.5, 0.6);
      enemy = {
        id, defId: defId || bossId!, x: pos.x, y: pos.y, hp, maxHp: hp, damage, speed, radius, armor,
        active: true, elite, isBoss: !!bossId, bossId, contactTimer: 0, gfx, shootTimer: 0, aiTimer: 0,
      };
      this.enemies.push(enemy);
    } else {
      enemy.id = id;
      enemy.defId = defId || bossId!;
      enemy.x = pos.x;
      enemy.y = pos.y;
      enemy.hp = hp;
      enemy.maxHp = hp;
      enemy.damage = damage;
      enemy.speed = speed;
      enemy.radius = radius;
      enemy.armor = armor;
      enemy.active = true;
      enemy.elite = elite;
      enemy.isBoss = !!bossId;
      enemy.bossId = bossId;
      enemy.contactTimer = 0;
      enemy.shootTimer = 0;
      enemy.gfx.setTexture(texKey);
      enemy.gfx.setPosition(pos.x, pos.y);
      enemy.gfx.setVisible(true);
    }
    enemy.gfx.setScale(scale);
    if (elite) enemy.gfx.setTint(0xffaaaa);
    else if (bossId) enemy.gfx.setTint(0xffdd88);
    else enemy.gfx.clearTint();

    if (bossId) {
      this.bossActive = true;
      this.addShake(0.5, 400);
    }
  }

  private updateBossTimers() {
    const t = this.runTime;
    const checks: [string, number][] = [
      ['b_brute_mini', BOSS_DEFS.b_brute_mini.spawnTime],
      ['b_ash_revenant', BOSS_DEFS.b_ash_revenant.spawnTime],
      ['b_cinder_hydra', BOSS_DEFS.b_cinder_hydra.spawnTime],
    ];
    for (const [id, time] of checks) {
      if (t >= time && !this.bossSpawned[id] && !this.enemies.some((e) => e.active && e.bossId === id)) {
        this.bossSpawned[id] = true;
        this.spawnEnemy('e_brute', false, id);
      }
    }
  }

  private updateEnemies(dt: number) {
    this.enemyHash.clear();
    const scratch: EnemyEntity[] = [];
    for (const e of this.enemies) {
      if (!e.active) continue;
      this.enemyHash.insert(e);

      if (e.defId === 'e_archer' || (e.isBoss && e.bossId)) {
        e.shootTimer -= dt;
        if (e.shootTimer <= 0) {
          e.shootTimer = e.isBoss ? 2.5 : 2;
          this.fireEnemyProjectile(e);
        }
      }

      const dx = this.playerX - e.x;
      const dy = this.playerY - e.y;
      const dir = normalize(dx, dy);
      const edx = dir.x * e.speed * dt;
      const edy = dir.y * e.speed * dt;
      const moved = this.resolveObstacleCollisions(e.x, e.y, e.radius, edx, edy);
      e.x = moved.x;
      e.y = moved.y;
      e.gfx.setPosition(e.x, e.y);

      const dist = Math.hypot(dx, dy);
      if (dist < e.radius + 14) {
        e.contactTimer -= dt;
        if (e.contactTimer <= 0) {
          e.contactTimer = 0.5;
          this.hurtPlayer(e.damage);
        }
      }

      if (!e.isBoss && dist > 1200) {
        this.killEnemy(e, false);
      }
    }
  }

  private fireEnemyProjectile(e: EnemyEntity) {
    const dir = normalize(this.playerX - e.x, this.playerY - e.y);
    this.spawnProjectile(e.x, e.y, dir.x * 280, dir.y * 280, e.damage * 0.8, 6, 1, 0xff4444, 0);
  }

  private updateWeapons(dt: number) {
    for (const w of this.weapons) {
      w.cooldownTimer -= dt * 1000;
    }
    if (this.time.now > this.orbitBladeShowUntil) {
      for (const b of this.orbitBlades) b.setVisible(false);
    }
  }

  private nearestEnemy(maxRange = 600): EnemyEntity | null {
    let best: EnemyEntity | null = null;
    let bestD = maxRange * maxRange;
    for (const e of this.enemies) {
      if (!e.active) continue;
      const d = distSq(this.playerX, this.playerY, e.x, e.y);
      if (d < bestD) { bestD = d; best = e; }
    }
    return best;
  }

  private fireProjectiles(w: WeaponInstance, def: typeof WEAPONS[string], angle: number) {
    const count = def.projectileCount + Math.min(w.level, 3) - 1 + this.stats.projectileCount;
    const spread = Phaser.Math.DegToRad(30 + w.level * 4);
    for (let i = 0; i < count; i++) {
      const a = count === 1 ? angle : angle - spread / 2 + (spread / Math.max(1, count - 1)) * i;
      const speed = 450 * this.stats.projectileSpeedMult;
      this.spawnProjectile(
        this.playerX, this.playerY,
        Math.cos(a) * speed, Math.sin(a) * speed,
        def.baseDamage, 8, 1 + Math.floor(w.level / 3),
        def.color, w.level,
      );
    }
  }

  private fireOrbit(w: WeaponInstance, def: typeof WEAPONS[string]) {
    this.orbitAngle += 0.6;
    const blades = Math.min(6, w.level);
    const r = def.area * this.stats.areaMult * (1 + w.level * 0.08);
    for (let i = 0; i < blades; i++) {
      const a = this.orbitAngle + (Math.PI * 2 * i) / blades;
      const bx = this.playerX + Math.cos(a) * r;
      const by = this.playerY + Math.sin(a) * r;
      const bladeGfx = this.orbitBlades[i];
      if (bladeGfx) {
        bladeGfx.setPosition(bx, by);
        bladeGfx.setRotation(a + Math.PI / 2);
        bladeGfx.setVisible(true);
      }
      this.damageArea(bx, by, 12, def.baseDamage, w.level, def.color, 0);
    }
    for (let i = blades; i < this.orbitBlades.length; i++) {
      this.orbitBlades[i]?.setVisible(false);
    }
  }

  private fireAura(w: WeaponInstance, def: typeof WEAPONS[string]) {
    const r = def.area * this.stats.areaMult * (1 + w.level * 0.1);
    this.damageArea(this.playerX, this.playerY, r, def.baseDamage, w.level, def.color, 0);
  }

  private fireMelee(w: WeaponInstance, def: typeof WEAPONS[string], angle: number) {
    const range = def.area * this.stats.areaMult;
    const cone = Phaser.Math.DegToRad(90 + w.level * 5);
    for (const e of this.enemies) {
      if (!e.active) continue;
      const dx = e.x - this.playerX;
      const dy = e.y - this.playerY;
      const dist = Math.hypot(dx, dy);
      if (dist > range + e.radius) continue;
      if (linecastObstacles(this.playerX, this.playerY, e.x, e.y, this.obstacleBoxes())) continue;
      const a = Math.atan2(dy, dx);
      let diff = Phaser.Math.Angle.Wrap(a - angle);
      if (Math.abs(diff) <= cone / 2) this.damageEnemy(e, def.baseDamage, w.level);
    }
    this.addShake(0.12, 80);
  }

  private fireGround(w: WeaponInstance, def: typeof WEAPONS[string], aimX: number, aimY: number) {
    const maxR = 380;
    let dx = aimX - this.playerX;
    let dy = aimY - this.playerY;
    const dist = Math.hypot(dx, dy) || 1;
    if (dist > maxR) {
      dx = (dx / dist) * maxR;
      dy = (dy / dist) * maxR;
    }
    const x = this.playerX + dx;
    const y = this.playerY + dy;
    let zone = this.zones.find((z) => !z.active);
    const r = def.area * this.stats.areaMult;
    const dps = def.baseDamage * this.stats.damageMult;
    if (!zone) {
      const gfx = this.add.circle(x, y, r, def.color, 0.25);
      zone = { x, y, radius: r, dps, age: 0, maxAge: 4, tick: 0, active: true, gfx };
      this.zones.push(zone);
    } else {
      zone.x = x; zone.y = y; zone.radius = r; zone.dps = dps; zone.age = 0; zone.maxAge = 3 + w.level * 0.3;
      zone.active = true;
      zone.gfx.setPosition(x, y);
      zone.gfx.setRadius(r);
      zone.gfx.setVisible(true);
    }
  }

  private fireBoomerang(w: WeaponInstance, def: typeof WEAPONS[string], angle: number) {
    const speed = 400 * this.stats.projectileSpeedMult;
    const p = this.spawnProjectile(
      this.playerX, this.playerY,
      Math.cos(angle) * speed, Math.sin(angle) * speed,
      def.baseDamage, def.area, 999, def.color, w.level,
    );
    if (p) {
      p.returning = false;
      p.originX = this.playerX;
      p.originY = this.playerY;
      p.maxDist = 200 + w.level * 15;
    }
  }

  private spawnProjectile(
    x: number, y: number, vx: number, vy: number,
    baseDamage: number, radius: number, pierce: number, color: number, weaponLevel: number,
  ): ProjectileEntity | null {
    if (this.projectiles.filter((p) => p.active).length >= GAME_CONSTANTS.MAX_PROJECTILES) return null;
    let p = this.projectiles.find((pr) => !pr.active);
    const id = this.nextProjId++;
    const texKey = weaponLevel > 0 ? 'proj_bolt' : 'proj_arrow';
    const scale = Math.max(0.5, radius / 8);
    const angle = Math.atan2(vy, vx);
    if (!p) {
      const gfx = this.add.image(x, y, texKey);
      gfx.setDepth(8);
      p = { id, x, y, vx, vy, damage: baseDamage, radius, pierce, hitSet: new Set(), age: 0, maxAge: 3, active: true, color, gfx, weaponLevel } as ProjectileEntity & { weaponLevel: number };
      (p as ProjectileEntity & { weaponLevel: number }).weaponLevel = weaponLevel;
      this.projectiles.push(p);
    } else {
      p.id = id; p.x = x; p.y = y; p.vx = vx; p.vy = vy; p.damage = baseDamage; p.radius = radius;
      p.pierce = pierce; p.hitSet.clear(); p.age = 0; p.maxAge = 3; p.active = true; p.color = color;
      p.gfx.setTexture(texKey);
      p.gfx.setPosition(x, y);
      p.gfx.setVisible(true);
    }
    p.gfx.setScale(scale);
    p.gfx.setRotation(angle);
    return p;
  }

  private updateProjectiles(dt: number) {
    const scratch: EnemyEntity[] = [];
    for (const p of this.projectiles) {
      if (!p.active) continue;
      if (p.returning && p.originX !== undefined) {
        const dx = this.playerX - p.x;
        const dy = this.playerY - p.y;
        const dist = Math.hypot(dx, dy);
        if (dist < 20) { p.active = false; p.gfx.setVisible(false); continue; }
        const sp = 480;
        p.vx = (dx / dist) * sp;
        p.vy = (dy / dist) * sp;
      } else if (p.maxDist && p.originX !== undefined && p.originY !== undefined && !p.returning) {
        if (Math.hypot(p.x - p.originX, p.y - p.originY) >= p.maxDist) p.returning = true;
      }
      const prevX = p.x;
      const prevY = p.y;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.age += dt;
      p.gfx.setPosition(p.x, p.y);

      const wallHit = linecastObstacles(prevX, prevY, p.x, p.y, this.obstacleBoxes());
      if (wallHit || this.obstacles.some((o) => circleOverlapsAabb(p.x, p.y, p.radius, o))) {
        p.active = false;
        p.gfx.setVisible(false);
        continue;
      }
      if (p.age > p.maxAge || p.x < -50 || p.y < -50 || p.x > GAME_CONSTANTS.ARENA_WIDTH + 50 || p.y > GAME_CONSTANTS.ARENA_HEIGHT + 50) {
        p.active = false;
        p.gfx.setVisible(false);
        continue;
      }
      this.enemyHash.query(p.x, p.y, p.radius + 30, scratch);
      for (const e of scratch) {
        if (!e.active || p.hitSet.has(e.id)) continue;
        if (distSq(p.x, p.y, e.x, e.y) <= (p.radius + e.radius) ** 2) {
          p.hitSet.add(e.id);
          const wl = (p as ProjectileEntity & { weaponLevel?: number }).weaponLevel ?? 1;
          this.damageEnemy(e, p.damage, wl);
          p.pierce--;
          if (p.pierce < 0) { p.active = false; p.gfx.setVisible(false); break; }
        }
      }
    }
  }

  private updateZones(dt: number) {
    for (const z of this.zones) {
      if (!z.active) continue;
      z.age += dt;
      z.tick -= dt;
      if (z.age >= z.maxAge) { z.active = false; z.gfx.setVisible(false); continue; }
      if (z.tick <= 0) {
        z.tick = 0.5;
        this.damageArea(z.x, z.y, z.radius, z.dps * 0.5, 4, 0x44ff66, 0);
      }
    }
  }

  private damageArea(x: number, y: number, radius: number, baseDamage: number, weaponLevel: number, _color: number, pierce: number) {
    const scratch: EnemyEntity[] = [];
    this.enemyHash.query(x, y, radius, scratch);
    let hits = 0;
    for (const e of scratch) {
      if (!e.active) continue;
      if (distSq(x, y, e.x, e.y) <= (radius + e.radius) ** 2) {
        this.damageEnemy(e, baseDamage, weaponLevel);
        hits++;
        if (pierce > 0 && hits > pierce) break;
      }
    }
  }

  private damageEnemy(e: EnemyEntity, baseDamage: number, weaponLevel: number) {
    const { damage, crit } = calculateOutgoingDamage(baseDamage, weaponLevel, this.stats, e.armor, true, () => this.rng.next());
    e.hp -= damage;
    this.damageDealt += damage;
    e.gfx.setTint(0xffffff);
    this.time.delayedCall(60, () => {
      if (!e.active) return;
      if (e.elite) e.gfx.setTint(0xffaaaa);
      else if (e.isBoss) e.gfx.setTint(0xffdd88);
      else e.gfx.clearTint();
    });
    if (crit) this.addShake(0.15, 80);
    if (e.hp <= 0) this.killEnemy(e, true);
  }

  private killEnemy(e: EnemyEntity, award: boolean) {
    if (!e.active) return;
    e.active = false;
    e.gfx.setVisible(false);
    if (award) {
      this.kills++;
      const def = ENEMIES[e.defId];
      const xp = (def?.xpValue ?? 10) * (e.elite ? 2 : 1) * (e.isBoss ? 10 : 1);
      this.spawnGems(e.x, e.y, e.isBoss ? xp * 5 : xp);
      if (e.isBoss && e.bossId) {
        this.bossesDefeated.push(e.bossId);
        this.bossActive = false;
        this.gold += 100;
        this.addShake(0.8, 600);
        for (let i = 0; i < 30; i++) this.spawnGems(e.x + this.rng.range(-80, 80), e.y + this.rng.range(-80, 80), 5);
      }
    }
  }

  private spawnGems(x: number, y: number, totalXp: number) {
    const values = decomposeXp(Math.max(1, Math.floor(totalXp)));
    for (const value of values) {
      if (this.gems.filter((g) => g.active).length >= GAME_CONSTANTS.MAX_PICKUPS) break;
      let g = this.gems.find((gem) => !gem.active);
      const texKey = SpriteFactory.gemTextureKey(value);
      const gx = x + this.rng.range(-12, 12);
      const gy = y + this.rng.range(-12, 12);
      if (!g) {
        const gfx = this.add.image(gx, gy, texKey);
        gfx.setDepth(3);
        g = { x: gx, y: gy, vx: 0, vy: 0, value, active: true, gfx };
        this.gems.push(g);
      } else {
        g.x = gx; g.y = gy; g.vx = 0; g.vy = 0; g.value = value; g.active = true;
        g.gfx.setTexture(texKey);
        g.gfx.setPosition(gx, gy);
        g.gfx.setVisible(true);
      }
    }
  }

  private updateGems(dt: number) {
    const r2 = this.stats.pickupRadius ** 2;
    for (const g of this.gems) {
      if (!g.active) continue;
      const d2 = distSq(g.x, g.y, this.playerX, this.playerY);
      if (d2 <= r2) {
        const dist = Math.sqrt(d2) || 1;
        const speed = 400 + dist * 2;
        g.vx = ((this.playerX - g.x) / dist) * speed;
        g.vy = ((this.playerY - g.y) / dist) * speed;
      }
      g.x += g.vx * dt;
      g.y += g.vy * dt;
      g.gfx.setPosition(g.x, g.y);
      if (d2 < 256) {
        this.currentXp += g.value;
        g.active = false;
        g.gfx.setVisible(false);
        this.checkLevelUp();
      }
    }
  }

  private checkLevelUp() {
    if (this.level >= GAME_CONSTANTS.MAX_PLAYER_LEVEL) return;
    while (this.level < GAME_CONSTANTS.MAX_PLAYER_LEVEL && this.currentXp >= xpRequired(this.level)) {
      this.currentXp -= xpRequired(this.level);
      this.level++;
      this.triggerLevelUp();
      if (this.levelUpQueued) break;
    }
  }

  private triggerLevelUp() {
    this.paused = true;
    this.iframeUntil = this.time.now + GAME_CONSTANTS.LEVEL_IFRAME_MS;
    this.addShake(0.2, 200);
    const options = rollUpgrades({
      seed: this.cfg.seed,
      level: this.level,
      weapons: this.weapons,
      passives: this.passives,
      unlocks: this.cfg.unlocks,
      statStacks: this.statStacks,
    });
    useRunStore.getState().setPendingUpgrades(options);
    this.levelUpQueued = true;
  }

  applyUpgrade(option: UpgradeOption) {
    const result = applyUpgradeOption(option, {
      weapons: this.weapons,
      passives: this.passives,
      stats: this.stats,
      hp: this.hp,
      statStacks: this.statStacks,
      statMods: this.statMods,
    });
    const base = basePlayerStats();
    this.stats = computeStats({ ...base, maxHp: base.maxHp }, this.statMods);
    this.maxHp = this.stats.maxHp;
    this.hp = Math.min(this.maxHp, result.hp === this.hp ? this.hp : this.hp + (option.id === 'u_vitality' ? 15 : 0));
    if (option.id === 'u_vitality') this.hp = Math.min(this.maxHp, this.hp + 15);

    useRunStore.getState().setPendingUpgrades(null);
    this.levelUpQueued = false;
    this.paused = false;
    this.spawnEnemy('e_slime', false);
    this.spawnEnemy('e_slime', false);
    this.spawnEnemy('e_slime', false);
  }

  private hurtPlayer(raw: number) {
    if (this.time.now < this.iframeUntil) return;
    const dmg = calculateIncomingDamage(raw, this.stats.armor);
    this.hp -= dmg;
    this.damageTaken += dmg;
    this.iframeUntil = this.time.now + GAME_CONSTANTS.IFRAME_MS;
    this.addShake(0.25, 100);
    this.cameras.main.flash(100, 255, 0, 0, false, undefined, 0.15);
  }

  private endRun(victory: boolean) {
    this.dead = true;
    this.paused = true;
    const snapshot: RunStatsSnapshot = {
      timeSec: this.runTime,
      kills: this.kills,
      level: this.level,
      damageDealt: this.damageDealt,
      damageTaken: this.damageTaken,
      gold: this.gold,
      bossesDefeated: this.bossesDefeated,
      victory,
      gloryEarned: 0,
    };
    useRunStore.getState().setRunResult(snapshot);
    this.syncStore(true);
  }

  private addShake(intensity: number, ms: number) {
    this.shakeIntensity = Math.min(1, this.shakeIntensity + intensity);
    this.shakeUntil = Math.max(this.shakeUntil, this.time.now + ms);
  }

  private updateShake(delta: number) {
    if (this.time.now > this.shakeUntil) {
      this.shakeIntensity = 0;
      return;
    }
    const ox = (Math.random() - 0.5) * this.shakeIntensity * 12;
    const oy = (Math.random() - 0.5) * this.shakeIntensity * 12;
    this.cameras.main.setScroll(this.cameras.main.scrollX + ox, this.cameras.main.scrollY + oy);
    this.shakeIntensity *= 0.9;
  }

  pauseRun() {
    this.paused = true;
    useRunStore.getState().setFromGame({ paused: true });
  }

  resumeRun() {
    if (useRunStore.getState().pendingUpgrades) return;
    this.paused = false;
    useRunStore.getState().setFromGame({ paused: false });
  }

  togglePause() {
    if (this.paused) this.resumeRun();
    else this.pauseRun();
  }

  quitRun() {
    this.quitFlag = true;
    this.endRun(false);
  }

  getSnapshot(): RunStatsSnapshot {
    return {
      timeSec: this.runTime,
      kills: this.kills,
      level: this.level,
      damageDealt: this.damageDealt,
      damageTaken: this.damageTaken,
      gold: this.gold,
      bossesDefeated: this.bossesDefeated,
      victory: false,
      gloryEarned: 0,
    };
  }

  private syncStore(force: boolean) {
    const boss = this.enemies.find((e) => e.active && e.isBoss);
    useRunStore.getState().setFromGame({
      seed: this.cfg.seed,
      difficulty: this.cfg.difficulty,
      phase: this.phase,
      runTimeSec: this.runTime,
      level: this.level,
      currentXp: this.currentXp,
      kills: this.kills,
      gold: this.gold,
      hp: this.hp,
      maxHp: this.maxHp,
      stats: this.stats,
      weapons: [...this.weapons],
      passives: [...this.passives],
      paused: this.paused,
      bossesDefeated: [...this.bossesDefeated],
      damageDealt: this.damageDealt,
      damageTaken: this.damageTaken,
      bossActive: !!boss,
      bossName: boss ? (BOSS_DEFS[boss.bossId as keyof typeof BOSS_DEFS]?.name ?? 'Boss') : '',
      bossHp: boss?.hp ?? 0,
      bossMaxHp: boss?.maxHp ?? 0,
      fps: Math.round(this.game.loop.actualFps),
    });
  }

  shutdown() {
    gameBridge.scene = null;
  }
}

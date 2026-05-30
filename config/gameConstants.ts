export const GAME_CONSTANTS = {
  ARENA_WIDTH: 2400,
  ARENA_HEIGHT: 2400,
  VIEW_WIDTH: 1280,
  VIEW_HEIGHT: 720,
  TARGET_FPS: 60,
  MAX_ENEMIES: 600,
  MAX_PROJECTILES: 800,
  MAX_PARTICLES: 500,
  MAX_PICKUPS: 400,
  RUN_VICTORY_TIME_SEC: 1200,
  RUN_HARD_CAP_SEC: 1500,
  MAX_WEAPON_SLOTS: 6,
  MAX_PASSIVE_SLOTS: 6,
  MAX_WEAPON_LEVEL: 8,
  MAX_PLAYER_LEVEL: 40,
  BASE_PLAYER_HP: 100,
  BASE_MOVE_SPEED: 180,
  BASE_PICKUP_RADIUS: 64,
  BASE_CRIT_CHANCE: 0.05,
  BASE_CRIT_DAMAGE: 1.5,
  CONTACT_COOLDOWN_MS: 500,
  IFRAME_MS: 800,
  LEVEL_IFRAME_MS: 500,
} as const;

export type DifficultyTier = 'easy' | 'normal' | 'hard' | 'nightmare';

export const DIFFICULTY_MULT = {
  easy: { hp: 0.85, dmg: 0.85, spawn: 0.9, glory: 0.8, offset: -1 },
  normal: { hp: 1.0, dmg: 1.0, spawn: 1.0, glory: 1.0, offset: 0 },
  hard: { hp: 1.15, dmg: 1.2, spawn: 1.1, glory: 1.2, offset: 1 },
  nightmare: { hp: 1.35, dmg: 1.4, spawn: 1.2, glory: 1.5, offset: 2 },
} as const;

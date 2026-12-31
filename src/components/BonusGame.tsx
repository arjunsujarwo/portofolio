import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Crosshair,
  Gamepad2,
  Heart,
  Pause,
  Play,
  RotateCcw,
  Trophy,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { type SoundKind } from "../hooks/useUiSound";

interface BonusGameProps {
  dark: boolean;
  sfxEnabled: boolean;
  onToggleSfx: () => void;
  playSound: (kind: SoundKind) => void;
  onModalChange?: (open: boolean) => void;
}

const COINS_STORAGE_KEY = "arjuna_game_coins_v1";
const HIGH_SCORE_STORAGE_KEY = "arjuna_game_highscore_v1";

const DEFAULT_VIEW_W = 720;
const MIN_VIEW_W = 460;
const VIEW_H = 340;
const GROUND_Y = 290;
const GRAVITY = 1680;
const APEX_GRAVITY_FACTOR = 0.72;
const PLAYER_W = 36;
const PLAYER_H = 66;
const PLAYER_SPEED = 248;
const JUMP_VELOCITY = -620;
const COYOTE_DURATION = 0.11;
const JUMP_BUFFER_DURATION = 0.13;
const ARROW_SPEED = 520;
const MAX_LIVES = 3;

const SPRITE_PATHS = {
  front: "/images/game/arjuna-front.webp",
  left: "/images/game/arjuna-left.webp",
  right: "/images/game/arjuna-right.webp",
  back: "/images/game/arjuna-back.webp",
} as const;

type Facing = "left" | "right";
type GamePhase = "ready" | "playing" | "paused" | "gameover";

interface Platform {
  x: number;
  y: number;
  w: number;
  h: number;
  kind: "brick" | "question";
  used?: boolean;
  bounce: number;
}

interface CoinItem {
  x: number;
  y: number;
  collected: boolean;
  bobOffset: number;
}

interface Enemy {
  id: number;
  kind: "bug" | "glitch";
  x: number;
  y: number;
  w: number;
  h: number;
  vx: number;
  baseY: number;
  phase: number;
  alive: boolean;
}

interface ArrowProjectile {
  x: number;
  y: number;
  vx: number;
  alive: boolean;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  color: string;
  size: number;
  shape: "square" | "circle";
  gravity: number;
}

interface AfterImage {
  x: number;
  y: number;
  facing: Facing;
  scaleX: number;
  scaleY: number;
  tilt: number;
  life: number;
}

interface FloatingText {
  x: number;
  y: number;
  text: string;
  color: string;
  life: number;
}

interface WorldState {
  phase: GamePhase;
  viewW: number;
  playerX: number;
  playerY: number;
  vx: number;
  vy: number;
  onGround: boolean;
  wasOnGround: boolean;
  facing: Facing;
  coyoteTimer: number;
  jumpBufferTimer: number;
  scaleX: number;
  scaleY: number;
  tilt: number;
  recoilTimer: number;
  invuln: number;
  shootCooldown: number;
  walkCycle: number;
  trailTimer: number;
  score: number;
  coins: number;
  bugsDefeated: number;
  lives: number;
  level: number;
  spawnTimer: number;
  nextEnemyId: number;
  time: number;
  platforms: Platform[];
  coinItems: CoinItem[];
  enemies: Enemy[];
  arrows: ArrowProjectile[];
  particles: Particle[];
  afterImages: AfterImage[];
  popups: FloatingText[];
}

function readStoredNumber(key: string) {
  try {
    const raw = window.localStorage.getItem(key);
    const parsed = Number(raw);
    return Number.isFinite(parsed) && parsed > 0 ? Math.floor(parsed) : 0;
  } catch {
    return 0;
  }
}

function writeStoredNumber(key: string, value: number) {
  try {
    window.localStorage.setItem(key, String(Math.floor(value)));
  } catch {
    // Ignore storage quota / privacy restrictions
  }
}

function buildPlatforms(viewW: number): Platform[] {
  const cx = viewW / 2;
  const sideGap = viewW < 540 ? 118 : 170;
  const sideW = viewW < 540 ? 64 : 90;
  return [
    { x: Math.max(16, cx - sideGap - sideW / 2), y: 204, w: sideW, h: 22, kind: "brick", bounce: 0 },
    { x: Math.max(16, cx - sideGap + sideW / 2), y: 204, w: 34, h: 22, kind: "question", used: false, bounce: 0 },
    { x: cx - 18, y: 144, w: 36, h: 22, kind: "question", used: false, bounce: 0 },
    { x: Math.min(viewW - 50, cx + sideGap - sideW / 2 - 34), y: 204, w: 34, h: 22, kind: "question", used: false, bounce: 0 },
    { x: Math.min(viewW - sideW - 16, cx + sideGap - sideW / 2), y: 204, w: sideW, h: 22, kind: "brick", bounce: 0 },
  ];
}

function buildCoins(viewW: number): CoinItem[] {
  const cx = viewW / 2;
  const sideGap = viewW < 540 ? 118 : 170;
  return [
    { x: cx - sideGap - 18, y: 172, collected: false, bobOffset: 0 },
    { x: cx - sideGap + 18, y: 172, collected: false, bobOffset: 0.7 },
    { x: cx, y: 108, collected: false, bobOffset: 1.4 },
    { x: cx + sideGap - 18, y: 172, collected: false, bobOffset: 2.1 },
    { x: cx + sideGap + 18, y: 172, collected: false, bobOffset: 2.8 },
  ];
}

function createInitialWorld(phase: GamePhase = "ready", viewW = DEFAULT_VIEW_W): WorldState {
  return {
    phase,
    viewW,
    playerX: Math.max(24, viewW * 0.14),
    playerY: GROUND_Y - PLAYER_H,
    vx: 0,
    vy: 0,
    onGround: true,
    wasOnGround: true,
    facing: "right",
    coyoteTimer: COYOTE_DURATION,
    jumpBufferTimer: 0,
    scaleX: 1,
    scaleY: 1,
    tilt: 0,
    recoilTimer: 0,
    invuln: 0,
    shootCooldown: 0,
    walkCycle: 0,
    trailTimer: 0,
    score: 0,
    coins: 0,
    bugsDefeated: 0,
    lives: MAX_LIVES,
    level: 1,
    spawnTimer: 1.1,
    nextEnemyId: 1,
    time: 0,
    platforms: buildPlatforms(viewW),
    coinItems: buildCoins(viewW),
    enemies: [],
    arrows: [],
    particles: [],
    afterImages: [],
    popups: [],
  };
}

function rectsOverlap(
  ax: number,
  ay: number,
  aw: number,
  ah: number,
  bx: number,
  by: number,
  bw: number,
  bh: number,
) {
  return ax < bx + bw && ax + aw > bx && ay < by + bh && ay + ah > by;
}

export function BonusGame({
  dark,
  sfxEnabled,
  onToggleSfx,
  playSound,
  onModalChange,
}: BonusGameProps) {
  const [totalCoins, setTotalCoins] = useState(() => readStoredNumber(COINS_STORAGE_KEY));
  const [highScore, setHighScore] = useState(() => readStoredNumber(HIGH_SCORE_STORAGE_KEY));
  const [isJumping, setIsJumping] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [phase, setPhase] = useState<GamePhase>("ready");
  const [hud, setHud] = useState({ score: 0, coins: 0, bugs: 0, lives: MAX_LIVES, level: 1 });

  const previewJumpTimer = useRef<number | null>(null);
  const previewCoinTimer = useRef<number | null>(null);
  const canvasWrapRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const worldRef = useRef<WorldState>(createInitialWorld("ready", DEFAULT_VIEW_W));
  const inputRef = useRef({ left: false, right: false, jumpHeld: false });
  const spritesRef = useRef<Partial<Record<keyof typeof SPRITE_PATHS, HTMLImageElement>>>({});
  const darkRef = useRef(dark);
  const playSoundRef = useRef(playSound);
  const highScoreRef = useRef(highScore);
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);
  const launchButtonRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    darkRef.current = dark;
  }, [dark]);

  useEffect(() => {
    playSoundRef.current = playSound;
  }, [playSound]);

  useEffect(() => {
    highScoreRef.current = highScore;
  }, [highScore]);

  useEffect(() => {
    onModalChange?.(modalOpen);
  }, [modalOpen, onModalChange]);

  useEffect(() => {
    return () => {
      if (previewJumpTimer.current !== null) window.clearTimeout(previewJumpTimer.current);
      if (previewCoinTimer.current !== null) window.clearTimeout(previewCoinTimer.current);
    };
  }, []);

  // Preload Arjuna sprites when the modal opens
  useEffect(() => {
    if (!modalOpen) return;
    (Object.keys(SPRITE_PATHS) as (keyof typeof SPRITE_PATHS)[]).forEach((key) => {
      if (spritesRef.current[key]) return;
      const img = new Image();
      img.src = SPRITE_PATHS[key];
      img.onload = () => {
        spritesRef.current[key] = img;
      };
    });
  }, [modalOpen]);

  // Focus & scroll-lock when modal opens
  useEffect(() => {
    if (!modalOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const returnFocusEl = launchButtonRef.current;
    closeButtonRef.current?.focus();
    return () => {
      document.body.style.overflow = prevOverflow;
      if (returnFocusEl?.isConnected) returnFocusEl.focus();
    };
  }, [modalOpen]);

  const addPreviewCoin = () => {
    setTotalCoins((prev) => {
      const next = prev + 1;
      writeStoredNumber(COINS_STORAGE_KEY, next);
      return next;
    });
    if (previewJumpTimer.current !== null) window.clearTimeout(previewJumpTimer.current);
    if (previewCoinTimer.current !== null) window.clearTimeout(previewCoinTimer.current);
    setIsJumping(false);
    requestAnimationFrame(() => setIsJumping(true));
    playSound("jump");
    previewCoinTimer.current = window.setTimeout(() => {
      playSound("coin");
      previewCoinTimer.current = null;
    }, 130);
    previewJumpTimer.current = window.setTimeout(() => {
      setIsJumping(false);
      previewJumpTimer.current = null;
    }, 640);
  };

  const syncHud = useCallback((world: WorldState) => {
    setHud({
      score: world.score,
      coins: world.coins,
      bugs: world.bugsDefeated,
      lives: world.lives,
      level: world.level,
    });
    setPhase(world.phase);
    if (world.score > highScoreRef.current) {
      highScoreRef.current = world.score;
      setHighScore(world.score);
      writeStoredNumber(HIGH_SCORE_STORAGE_KEY, world.score);
    }
  }, []);

  const getDesiredViewW = useCallback(() => {
    const wrap = canvasWrapRef.current;
    if (!wrap) return window.innerWidth < 560 ? MIN_VIEW_W : DEFAULT_VIEW_W;
    const rect = wrap.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return DEFAULT_VIEW_W;
    const ratio = rect.width / rect.height;
    return Math.round(Math.max(MIN_VIEW_W, Math.min(DEFAULT_VIEW_W, VIEW_H * ratio)));
  }, []);

  const startGame = useCallback(() => {
    const viewW = getDesiredViewW();
    const next = createInitialWorld("playing", viewW);
    worldRef.current = next;
    inputRef.current = { left: false, right: false, jumpHeld: false };
    syncHud(next);
    playSoundRef.current("coin");
  }, [getDesiredViewW, syncHud]);

  const togglePause = useCallback(() => {
    const world = worldRef.current;
    if (world.phase === "playing") {
      world.phase = "paused";
      syncHud(world);
    } else if (world.phase === "paused") {
      world.phase = "playing";
      syncHud(world);
    }
  }, [syncHud]);

  const openModal = () => {
    const initialW = window.innerWidth < 560 ? MIN_VIEW_W : DEFAULT_VIEW_W;
    const fresh = createInitialWorld("ready", initialW);
    worldRef.current = fresh;
    syncHud(fresh);
    setModalOpen(true);
  };

  const closeModal = useCallback(() => {
    inputRef.current = { left: false, right: false, jumpHeld: false };
    setModalOpen(false);
  }, []);

  const triggerShoot = useCallback(() => {
    const world = worldRef.current;
    if (world.phase !== "playing" || world.shootCooldown > 0) return;
    const dir = world.facing === "left" ? -1 : 1;
    world.arrows.push({
      x: dir > 0 ? world.playerX + PLAYER_W - 2 : world.playerX - 24,
      y: world.playerY + 30,
      vx: dir * ARROW_SPEED,
      alive: true,
    });
    world.shootCooldown = 0.27;
    world.recoilTimer = 0.14;
    world.scaleX = 1.12;
    world.scaleY = 0.91;
    world.tilt = dir * -0.14;
    playSoundRef.current("shoot");
  }, []);

  const pressJump = useCallback(() => {
    const world = worldRef.current;
    if (world.phase === "ready") {
      startGame();
      return;
    }
    if (world.phase !== "playing") return;
    inputRef.current.jumpHeld = true;
    world.jumpBufferTimer = JUMP_BUFFER_DURATION;
  }, [startGame]);

  const releaseJump = useCallback(() => {
    inputRef.current.jumpHeld = false;
    const world = worldRef.current;
    // Variable jump height: letting go early gives a crisp short hop
    if (world.phase === "playing" && world.vy < -210) {
      world.vy *= 0.54;
    }
  }, []);

  const setMoveKey = useCallback((key: "left" | "right", pressed: boolean) => {
    inputRef.current[key] = pressed;
  }, []);

  // Keyboard listener when modal is open
  useEffect(() => {
    if (!modalOpen) return;

    const onKeyDown = (event: KeyboardEvent) => {
      const key = event.key.toLowerCase();
      if (event.repeat && (key === "arrowup" || key === "w" || event.key === " ")) return;
      if (event.key === "Escape") {
        event.preventDefault();
        closeModal();
        return;
      }
      if (key === "p") {
        event.preventDefault();
        togglePause();
        return;
      }
      if (key === "arrowleft" || key === "a") {
        event.preventDefault();
        inputRef.current.left = true;
      } else if (key === "arrowright" || key === "d") {
        event.preventDefault();
        inputRef.current.right = true;
      } else if (key === "arrowup" || key === "w" || event.key === " ") {
        event.preventDefault();
        pressJump();
      } else if (key === "f" || key === "enter" || event.key === "Shift") {
        event.preventDefault();
        if (worldRef.current.phase === "playing") {
          triggerShoot();
        } else if (worldRef.current.phase === "ready" || worldRef.current.phase === "gameover") {
          startGame();
        }
      }
    };

    const onKeyUp = (event: KeyboardEvent) => {
      const key = event.key.toLowerCase();
      if (key === "arrowleft" || key === "a") inputRef.current.left = false;
      if (key === "arrowright" || key === "d") inputRef.current.right = false;
      if (key === "arrowup" || key === "w" || event.key === " ") releaseJump();
    };

    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
    };
  }, [closeModal, modalOpen, pressJump, releaseJump, startGame, togglePause, triggerShoot]);

  // Main 60fps responsive canvas loop
  useEffect(() => {
    if (!modalOpen) return;
    const canvas = canvasRef.current;
    const wrap = canvasWrapRef.current;
    if (!canvas || !wrap) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const resizeCanvas = () => {
      const rect = wrap.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      const ratio = rect.width / rect.height;
      const nextViewW = Math.round(Math.max(MIN_VIEW_W, Math.min(DEFAULT_VIEW_W, VIEW_H * ratio)));
      const dpr = Math.min(window.devicePixelRatio || 1, 2);

      canvas.width = Math.round(nextViewW * dpr);
      canvas.height = Math.round(VIEW_H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const world = worldRef.current;
      if (Math.abs(world.viewW - nextViewW) > 6) {
        world.viewW = nextViewW;
        world.platforms = buildPlatforms(nextViewW);
        world.coinItems = buildCoins(nextViewW);
        world.playerX = Math.max(8, Math.min(nextViewW - PLAYER_W - 8, world.playerX));
      }
    };

    resizeCanvas();
    const observer = new ResizeObserver(resizeCanvas);
    observer.observe(wrap);

    let rafId = 0;
    let lastTime = performance.now();

    const spawnDust = (world: WorldState, x: number, y: number, count: number, spread = 90) => {
      for (let i = 0; i < count; i += 1) {
        world.particles.push({
          x: x + (Math.random() - 0.5) * 16,
          y: y - Math.random() * 4,
          vx: (Math.random() - 0.5) * spread,
          vy: -25 - Math.random() * 75,
          life: 0.34 + Math.random() * 0.14,
          maxLife: 0.48,
          color: darkRef.current ? "rgba(246, 245, 241, 0.85)" : "rgba(255, 255, 255, 0.9)",
          size: 4 + Math.random() * 4,
          shape: "circle",
          gravity: 140,
        });
      }
    };

    const spawnParticles = (world: WorldState, x: number, y: number, color: string, count: number) => {
      for (let i = 0; i < count; i += 1) {
        const angle = (Math.PI * 2 * i) / count + Math.random() * 0.5;
        const speed = 60 + Math.random() * 140;
        world.particles.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 60,
          life: 0.45,
          maxLife: 0.45,
          color,
          size: 3 + Math.random() * 3,
          shape: "square",
          gravity: 420,
        });
      }
    };

    const spawnEnemy = (world: WorldState) => {
      const fromRight = Math.random() > 0.25;
      const isGlitch = world.level >= 2 && Math.random() > 0.58;
      const speedBase = 86 + Math.min(world.level * 13, 108);
      const y = isGlitch ? 118 + Math.random() * 88 : GROUND_Y - 28;
      world.enemies.push({
        id: world.nextEnemyId++,
        kind: isGlitch ? "glitch" : "bug",
        x: fromRight ? world.viewW + 24 : -30,
        y,
        w: 30,
        h: 28,
        vx: fromRight ? -speedBase : speedBase,
        baseY: y,
        phase: Math.random() * Math.PI * 2,
        alive: true,
      });
    };

    const performJump = (world: WorldState, velocity = JUMP_VELOCITY) => {
      world.vy = velocity;
      world.onGround = false;
      world.coyoteTimer = 0;
      world.jumpBufferTimer = 0;
      world.scaleX = 0.78;
      world.scaleY = 1.24;
      world.tilt = (world.facing === "right" ? 1 : -1) * 0.1;
      spawnDust(world, world.playerX + PLAYER_W / 2, world.playerY + PLAYER_H, 6, 120);
      playSoundRef.current("jump");
    };

    const update = (dt: number) => {
      const world = worldRef.current;
      world.time += dt;
      if (world.phase !== "playing") return;

      let hudDirty = false;
      const input = inputRef.current;

      // Smooth horizontal acceleration/deceleration
      let targetDir = 0;
      if (input.left) targetDir -= 1;
      if (input.right) targetDir += 1;
      const targetVx = targetDir * PLAYER_SPEED;
      const accel = world.onGround ? 18 : 11;
      world.vx += (targetVx - world.vx) * Math.min(1, accel * dt);

      if (targetDir !== 0) {
        const nextFacing: Facing = targetDir < 0 ? "left" : "right";
        if (nextFacing !== world.facing && world.onGround && Math.abs(world.vx) > 90) {
          spawnDust(world, world.playerX + PLAYER_W / 2, world.playerY + PLAYER_H, 3, 70);
        }
        world.facing = nextFacing;
        world.walkCycle += dt * 11;
      }

      world.playerX = Math.max(8, Math.min(world.viewW - PLAYER_W - 8, world.playerX + world.vx * dt));

      // Timers
      if (world.invuln > 0) world.invuln = Math.max(0, world.invuln - dt);
      if (world.shootCooldown > 0) world.shootCooldown = Math.max(0, world.shootCooldown - dt);
      if (world.recoilTimer > 0) world.recoilTimer = Math.max(0, world.recoilTimer - dt);
      if (world.jumpBufferTimer > 0) world.jumpBufferTimer = Math.max(0, world.jumpBufferTimer - dt);

      if (world.onGround) {
        world.coyoteTimer = COYOTE_DURATION;
      } else if (world.coyoteTimer > 0) {
        world.coyoteTimer = Math.max(0, world.coyoteTimer - dt);
      }

      // Trigger buffered jump (supports coyote time!)
      if (world.jumpBufferTimer > 0 && world.coyoteTimer > 0) {
        performJump(world, JUMP_VELOCITY);
      }

      // Vertical physics with gentler apex gravity
      const prevBottom = world.playerY + PLAYER_H;
      const prevTop = world.playerY;
      world.wasOnGround = world.onGround;
      const gravityMult = !world.onGround && Math.abs(world.vy) < 120 ? APEX_GRAVITY_FACTOR : 1;
      world.vy += GRAVITY * gravityMult * dt;
      world.playerY += world.vy * dt;
      world.onGround = false;

      // Platform collisions
      for (const p of world.platforms) {
        if (p.bounce > 0) p.bounce = Math.max(0, p.bounce - dt * 30);
        const withinX = world.playerX + PLAYER_W - 6 > p.x && world.playerX + 6 < p.x + p.w;
        if (!withinX) continue;

        if (world.vy >= 0 && prevBottom <= p.y + 10 && world.playerY + PLAYER_H >= p.y) {
          world.playerY = p.y - PLAYER_H;
          if (!world.wasOnGround && world.vy > 180) {
            world.scaleX = 1.24;
            world.scaleY = 0.78;
            spawnDust(world, world.playerX + PLAYER_W / 2, p.y, 5, 110);
          }
          world.vy = 0;
          world.onGround = true;
        } else if (world.vy < 0 && prevTop >= p.y + p.h - 12 && world.playerY <= p.y + p.h) {
          world.playerY = p.y + p.h;
          world.vy = 45;
          p.bounce = 8;
          world.scaleX = 1.18;
          world.scaleY = 0.84;
          if (p.kind === "question" && !p.used) {
            p.used = true;
            world.coins += 1;
            world.score += 15;
            hudDirty = true;
            playSoundRef.current("coin");
            spawnParticles(world, p.x + p.w / 2, p.y - 6, "#f5c11e", 10);
            world.popups.push({ x: p.x + p.w / 2, y: p.y - 12, text: "+15", color: "#f5c11e", life: 0.7 });
            setTotalCoins((prev) => {
              const next = prev + 1;
              writeStoredNumber(COINS_STORAGE_KEY, next);
              return next;
            });
          } else {
            playSoundRef.current("click");
          }
        }
      }

      // Ground collision
      if (world.playerY + PLAYER_H >= GROUND_Y) {
        world.playerY = GROUND_Y - PLAYER_H;
        if (!world.wasOnGround && world.vy > 180) {
          world.scaleX = 1.25;
          world.scaleY = 0.77;
          spawnDust(world, world.playerX + PLAYER_W / 2, GROUND_Y, 6, 130);
        }
        world.vy = 0;
        world.onGround = true;
      }

      // Elastic squash/stretch & tilt recovery
      let targetScaleX = 1;
      let targetScaleY = 1;
      let targetTilt = 0;
      if (world.recoilTimer > 0) {
        targetTilt = (world.facing === "right" ? -1 : 1) * 0.1;
      } else if (!world.onGround) {
        if (world.vy < -150) {
          targetScaleX = 0.88;
          targetScaleY = 1.14;
          targetTilt = (world.vx / PLAYER_SPEED) * 0.14;
        } else if (Math.abs(world.vy) <= 150) {
          targetScaleX = 1.04;
          targetScaleY = 0.96;
          targetTilt = (world.vx / PLAYER_SPEED) * 0.08;
        } else {
          targetScaleX = 0.91;
          targetScaleY = 1.11;
          targetTilt = (world.vx / PLAYER_SPEED) * 0.06;
        }
      } else if (Math.abs(world.vx) > 35) {
        const stride = Math.sin(world.walkCycle * 1.6);
        targetScaleX = 1 + stride * 0.03;
        targetScaleY = 1 - stride * 0.03;
        targetTilt = (world.vx / PLAYER_SPEED) * 0.08;
      } else {
        // Gentle idle breathing
        const breath = Math.sin(world.time * 3.4);
        targetScaleX = 1 + breath * 0.018;
        targetScaleY = 1 - breath * 0.02;
      }
      const springLerp = Math.min(1, 13 * dt);
      world.scaleX += (targetScaleX - world.scaleX) * springLerp;
      world.scaleY += (targetScaleY - world.scaleY) * springLerp;
      world.tilt += (targetTilt - world.tilt) * springLerp;

      // Subtle golden motion trail while leaping fast
      if (!world.onGround && Math.abs(world.vy) > 220) {
        world.trailTimer -= dt;
        if (world.trailTimer <= 0) {
          world.trailTimer = 0.055;
          world.afterImages.push({
            x: world.playerX,
            y: world.playerY,
            facing: world.facing,
            scaleX: world.scaleX,
            scaleY: world.scaleY,
            tilt: world.tilt,
            life: 0.22,
          });
        }
      }
      for (const img of world.afterImages) img.life -= dt;
      world.afterImages = world.afterImages.filter((img) => img.life > 0);

      // Collect coins
      let remainingCoins = 0;
      for (const coin of world.coinItems) {
        if (coin.collected) continue;
        remainingCoins += 1;
        if (rectsOverlap(world.playerX, world.playerY, PLAYER_W, PLAYER_H, coin.x - 12, coin.y - 14, 24, 28)) {
          coin.collected = true;
          remainingCoins -= 1;
          world.coins += 1;
          world.score += 10;
          hudDirty = true;
          playSoundRef.current("coin");
          spawnParticles(world, coin.x, coin.y, "#f5c11e", 8);
          world.popups.push({ x: coin.x, y: coin.y - 10, text: "+10", color: "#f5c11e", life: 0.65 });
          setTotalCoins((prev) => {
            const next = prev + 1;
            writeStoredNumber(COINS_STORAGE_KEY, next);
            return next;
          });
        }
      }
      if (remainingCoins === 0) {
        world.coinItems = buildCoins(world.viewW);
        world.platforms.forEach((p) => {
          if (p.kind === "question") p.used = false;
        });
      }

      // Level progression
      const nextLevel = 1 + Math.floor(world.score / 150);
      if (nextLevel !== world.level) {
        world.level = nextLevel;
        hudDirty = true;
        world.popups.push({
          x: world.viewW / 2,
          y: 74,
          text: `LEVEL ${world.level}!`,
          color: "#f5c11e",
          life: 1.15,
        });
      }

      // Spawn enemies
      world.spawnTimer -= dt;
      if (world.spawnTimer <= 0 && world.enemies.length < 4 + Math.min(world.level, 3)) {
        spawnEnemy(world);
        world.spawnTimer = Math.max(0.95, 2.2 - world.level * 0.16);
      }

      // Update arrows
      for (const arrow of world.arrows) {
        if (!arrow.alive) continue;
        arrow.x += arrow.vx * dt;
        if (arrow.x < -30 || arrow.x > world.viewW + 30) arrow.alive = false;
      }

      // Update enemies & collisions
      for (const enemy of world.enemies) {
        if (!enemy.alive) continue;
        enemy.x += enemy.vx * dt;
        if (enemy.kind === "glitch") {
          enemy.phase += dt * 4.5;
          enemy.y = enemy.baseY + Math.sin(enemy.phase) * 18;
        }
        if (enemy.x < -60 || enemy.x > world.viewW + 60) {
          enemy.alive = false;
          continue;
        }

        // Arrow hit
        for (const arrow of world.arrows) {
          if (!arrow.alive) continue;
          if (rectsOverlap(arrow.x, arrow.y - 4, 28, 8, enemy.x, enemy.y, enemy.w, enemy.h)) {
            arrow.alive = false;
            enemy.alive = false;
            const pts = enemy.kind === "glitch" ? 35 : 25;
            world.score += pts;
            world.bugsDefeated += 1;
            hudDirty = true;
            playSoundRef.current("hit");
            spawnParticles(world, enemy.x + enemy.w / 2, enemy.y + enemy.h / 2, "#ef4444", 12);
            world.popups.push({
              x: enemy.x + enemy.w / 2,
              y: enemy.y - 8,
              text: `+${pts}`,
              color: "#22c55e",
              life: 0.75,
            });
            break;
          }
        }
        if (!enemy.alive) continue;

        // Player collision
        if (rectsOverlap(world.playerX + 4, world.playerY + 4, PLAYER_W - 8, PLAYER_H - 6, enemy.x, enemy.y, enemy.w, enemy.h)) {
          const isStomp = world.vy > 0 && prevBottom <= enemy.y + 16;
          if (isStomp) {
            enemy.alive = false;
            world.vy = -440;
            world.scaleX = 1.2;
            world.scaleY = 0.82;
            world.score += 20;
            world.bugsDefeated += 1;
            hudDirty = true;
            playSoundRef.current("hit");
            spawnParticles(world, enemy.x + enemy.w / 2, enemy.y + enemy.h / 2, "#22c55e", 10);
            world.popups.push({
              x: enemy.x + enemy.w / 2,
              y: enemy.y - 10,
              text: "+20",
              color: "#22c55e",
              life: 0.7,
            });
          } else if (world.invuln <= 0) {
            enemy.alive = false;
            world.lives -= 1;
            world.invuln = 1.4;
            world.vy = -280;
            world.scaleX = 1.26;
            world.scaleY = 0.76;
            hudDirty = true;
            spawnParticles(world, world.playerX + PLAYER_W / 2, world.playerY + PLAYER_H / 2, "#f59e0b", 12);
            if (world.lives <= 0) {
              world.phase = "gameover";
              playSoundRef.current("gameover");
            } else {
              playSoundRef.current("hurt");
            }
          }
        }
      }

      world.enemies = world.enemies.filter((e) => e.alive);
      world.arrows = world.arrows.filter((a) => a.alive);

      // Update particles & floating texts
      for (const pt of world.particles) {
        pt.x += pt.vx * dt;
        pt.y += pt.vy * dt;
        pt.vy += pt.gravity * dt;
        pt.life -= dt;
      }
      world.particles = world.particles.filter((pt) => pt.life > 0);

      for (const pop of world.popups) {
        pop.y -= 36 * dt;
        pop.life -= dt;
      }
      world.popups = world.popups.filter((pop) => pop.life > 0);

      if (hudDirty) syncHud(world);
    };

    const drawSpriteTransformed = (
      sprite: HTMLImageElement,
      cx: number,
      footY: number,
      scaleX: number,
      scaleY: number,
      tilt: number,
      alpha = 1,
    ) => {
      const drawH = PLAYER_H + 8;
      const drawW = Math.round((sprite.width / sprite.height) * drawH);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.translate(cx, footY);
      ctx.rotate(tilt);
      ctx.scale(scaleX, scaleY);
      ctx.drawImage(sprite, -drawW / 2, -drawH + 2, drawW, drawH);
      ctx.restore();
    };

    const draw = () => {
      const world = worldRef.current;
      const w = world.viewW;
      const isDark = darkRef.current;

      // Sky background
      ctx.fillStyle = isDark ? "#0d1b36" : "#d9f0ff";
      ctx.fillRect(0, 0, w, VIEW_H);

      // Stars / subtle dots
      ctx.fillStyle = isDark ? "rgba(245, 193, 30, 0.45)" : "rgba(255, 255, 255, 0.7)";
      for (let i = 0; i < 18; i += 1) {
        const sx = (i * 97 + 23) % w;
        const sy = (i * 53 + 19) % 185;
        ctx.fillRect(sx, sy, isDark ? 2 : 3, isDark ? 2 : 3);
      }

      // Clouds
      const drawCloud = (cx: number, cy: number, scale = 1) => {
        ctx.save();
        ctx.translate(cx, cy);
        ctx.scale(scale, scale);
        ctx.fillStyle = isDark ? "#1d3560" : "#ffffff";
        ctx.strokeStyle = isDark ? "#385483" : "#0e1a30";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(0, 10, 56, 18, 6);
        ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(18, 10, 11, Math.PI, 0);
        ctx.arc(36, 9, 13, Math.PI, 0);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      };
      drawCloud(((world.time * 10) % (w + 90)) - 60, 32, 0.96);
      drawCloud(((world.time * 6 + w * 0.52) % (w + 90)) - 60, 68, 0.74);

      // Distant hills
      ctx.fillStyle = isDark ? "#152b52" : "#b8dfc8";
      ctx.beginPath();
      ctx.arc(w * 0.18, GROUND_Y, 92, Math.PI, 0);
      ctx.arc(w * 0.58, GROUND_Y, 118, Math.PI, 0);
      ctx.arc(w * 0.92, GROUND_Y, 80, Math.PI, 0);
      ctx.fill();

      // Ground
      ctx.fillStyle = "#f5c11e";
      ctx.fillRect(0, GROUND_Y, w, VIEW_H - GROUND_Y);
      ctx.fillStyle = isDark ? "#102140" : "#123991";
      ctx.fillRect(0, GROUND_Y + 12, w, VIEW_H - GROUND_Y - 12);
      ctx.strokeStyle = "#0e1a30";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, GROUND_Y);
      ctx.lineTo(w, GROUND_Y);
      ctx.stroke();
      for (let gx = 0; gx < w; gx += 34) {
        ctx.strokeStyle = "rgba(14, 26, 48, 0.25)";
        ctx.beginPath();
        ctx.moveTo(gx, GROUND_Y);
        ctx.lineTo(gx, GROUND_Y + 12);
        ctx.stroke();
      }

      // Platforms
      for (const p of world.platforms) {
        const py = p.y - p.bounce;
        ctx.fillStyle = p.kind === "question" ? (p.used ? "#8a95a5" : "#f5c11e") : isDark ? "#234075" : "#b45309";
        ctx.strokeStyle = "#0e1a30";
        ctx.lineWidth = 2;
        ctx.fillRect(p.x, py, p.w, p.h);
        ctx.strokeRect(p.x, py, p.w, p.h);
        if (p.kind === "question") {
          ctx.fillStyle = p.used ? "#334155" : "#0e1a30";
          ctx.font = "bold 14px 'IBM Plex Mono', monospace";
          ctx.textAlign = "center";
          ctx.fillText(p.used ? "•" : "?", p.x + p.w / 2, py + 16);
        } else {
          ctx.strokeStyle = "rgba(14, 26, 48, 0.35)";
          ctx.lineWidth = 1.5;
          for (let bx = p.x + 22; bx < p.x + p.w; bx += 22) {
            ctx.beginPath();
            ctx.moveTo(bx, py);
            ctx.lineTo(bx, py + p.h);
            ctx.stroke();
          }
        }
      }

      // Coins
      for (const coin of world.coinItems) {
        if (coin.collected) continue;
        const cy = coin.y + Math.sin(world.time * 5 + coin.bobOffset) * 4;
        ctx.fillStyle = "#f5c11e";
        ctx.strokeStyle = "#0e1a30";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.ellipse(coin.x, cy, 8, 10, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#0e1a30";
        ctx.font = "bold 10px 'IBM Plex Mono', monospace";
        ctx.textAlign = "center";
        ctx.fillText("★", coin.x, cy + 3.5);
      }

      // Enemies (QA Bugs & Glitches)
      for (const enemy of world.enemies) {
        const cx = enemy.x + enemy.w / 2;
        const cy = enemy.y + enemy.h / 2;
        ctx.save();
        ctx.fillStyle = enemy.kind === "glitch" ? "#7c3aed" : "#dc2626";
        ctx.strokeStyle = "#0e1a30";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(enemy.x + 2, enemy.y + 4, enemy.w - 4, enemy.h - 6, 8);
        ctx.fill();
        ctx.stroke();

        ctx.strokeStyle = isDark ? "#f6f5f1" : "#0e1a30";
        ctx.lineWidth = 2;
        if (enemy.kind === "glitch") {
          const flap = Math.sin(world.time * 20) * 5;
          ctx.beginPath();
          ctx.moveTo(enemy.x + 4, cy - 2);
          ctx.lineTo(enemy.x - 5, cy - 8 + flap);
          ctx.moveTo(enemy.x + enemy.w - 4, cy - 2);
          ctx.lineTo(enemy.x + enemy.w + 5, cy - 8 + flap);
          ctx.stroke();
        } else {
          ctx.beginPath();
          ctx.moveTo(cx - 8, enemy.y + 4);
          ctx.lineTo(cx - 12, enemy.y - 3);
          ctx.moveTo(cx + 8, enemy.y + 4);
          ctx.lineTo(cx + 12, enemy.y - 3);
          ctx.stroke();
        }
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(cx - 8, cy - 4, 5, 5);
        ctx.fillRect(cx + 3, cy - 4, 5, 5);
        ctx.fillStyle = "#0e1a30";
        ctx.fillRect(cx - 6, cy - 3, 2, 3);
        ctx.fillRect(cx + 5, cy - 3, 2, 3);
        ctx.fillStyle = "#f5c11e";
        ctx.font = "bold 7px 'IBM Plex Mono', monospace";
        ctx.textAlign = "center";
        ctx.fillText(enemy.kind === "glitch" ? "ERR" : "BUG", cx, enemy.y + enemy.h - 5);
        ctx.restore();
      }

      // Arrows
      for (const arrow of world.arrows) {
        ctx.save();
        const dir = arrow.vx >= 0 ? 1 : -1;
        ctx.fillStyle = "#f5c11e";
        ctx.strokeStyle = "#0e1a30";
        ctx.lineWidth = 1.5;
        ctx.fillRect(arrow.x, arrow.y - 2, 24, 4);
        ctx.strokeRect(arrow.x, arrow.y - 2, 24, 4);
        ctx.fillStyle = "#ffffff";
        ctx.beginPath();
        if (dir > 0) {
          ctx.moveTo(arrow.x + 28, arrow.y);
          ctx.lineTo(arrow.x + 19, arrow.y - 5);
          ctx.lineTo(arrow.x + 19, arrow.y + 5);
        } else {
          ctx.moveTo(arrow.x - 4, arrow.y);
          ctx.lineTo(arrow.x + 5, arrow.y - 5);
          ctx.lineTo(arrow.x + 5, arrow.y + 5);
        }
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }

      // Airborne golden afterimages
      for (const img of world.afterImages) {
        const sp = spritesRef.current[img.facing];
        if (!sp) continue;
        drawSpriteTransformed(
          sp,
          img.x + PLAYER_W / 2,
          img.y + PLAYER_H,
          img.scaleX,
          img.scaleY,
          img.tilt,
          (img.life / 0.22) * 0.24,
        );
      }

      // Ground shadow
      const shadowScale = Math.max(0.35, 1 - (GROUND_Y - (world.playerY + PLAYER_H)) / 240);
      ctx.fillStyle = "rgba(14, 26, 48, 0.26)";
      ctx.beginPath();
      ctx.ellipse(
        world.playerX + PLAYER_W / 2,
        GROUND_Y + 2,
        17 * shadowScale,
        4.5 * shadowScale,
        0,
        0,
        Math.PI * 2,
      );
      ctx.fill();

      // Player (Arjuna with elastic squash & stretch + tilt + stride bob)
      const blinkSkip = world.invuln > 0 && Math.floor(world.invuln * 14) % 2 === 0;
      if (!blinkSkip) {
        const spriteKey: keyof typeof SPRITE_PATHS =
          world.phase === "ready" ? "front" : world.facing === "left" ? "left" : "right";
        const sprite = spritesRef.current[spriteKey];
        const runBob =
          world.onGround && Math.abs(world.vx) > 35 ? Math.abs(Math.sin(world.walkCycle)) * -4.5 : 0;

        if (sprite) {
          drawSpriteTransformed(
            sprite,
            world.playerX + PLAYER_W / 2,
            world.playerY + PLAYER_H + runBob,
            world.scaleX,
            world.scaleY,
            world.tilt,
            1,
          );
        } else {
          ctx.fillStyle = "#f5c11e";
          ctx.fillRect(world.playerX, world.playerY, PLAYER_W, PLAYER_H);
        }
      }

      // Particles (dust puffs + hit sparks)
      for (const pt of world.particles) {
        ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
        ctx.fillStyle = pt.color;
        if (pt.shape === "circle") {
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, pt.size / 2, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.fillRect(pt.x, pt.y, pt.size, pt.size);
        }
      }
      ctx.globalAlpha = 1;

      // Floating score popups
      ctx.font = "bold 12px 'IBM Plex Mono', monospace";
      ctx.textAlign = "center";
      for (const pop of world.popups) {
        ctx.globalAlpha = Math.max(0, pop.life);
        ctx.fillStyle = "#0e1a30";
        ctx.fillText(pop.text, pop.x + 1, pop.y + 1);
        ctx.fillStyle = pop.color;
        ctx.fillText(pop.text, pop.x, pop.y);
      }
      ctx.globalAlpha = 1;
    };

    const tick = (now: number) => {
      const dt = Math.min(0.033, Math.max(0, (now - lastTime) / 1000));
      lastTime = now;
      update(dt);
      draw();
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      observer.disconnect();
    };
  }, [modalOpen, syncHud]);

  return (
    <>
      <div className="bonus-stage">
        <div className={`bonus-scene ${isJumping ? "is-jumping" : ""}`} aria-hidden="true">
          <span className="bonus-cloud bonus-cloud-one" />
          <span className="bonus-cloud bonus-cloud-two" />
          <span className="bonus-block">?</span>
          <span className="bonus-coin">★</span>
          <img
            className="bonus-runner-img"
            src={SPRITE_PATHS.right}
            alt=""
            width={40}
            height={78}
            loading="eager"
            decoding="async"
          />
          <span className="bonus-ground" />
        </div>

        <div className="bonus-info">
          <div>
            <span className="bonus-kicker">ARJUNA • PEMBURU BUG</span>
            <strong>Panah bug &amp; kumpulkan koin!</strong>
            <small>Rekor terbaik: {highScore} poin</small>
          </div>
          <div className="bonus-actions">
            <button
              type="button"
              className="bonus-jump"
              onClick={addPreviewCoin}
              aria-label="Lompat dan ambil koin"
            >
              <ArrowUp size={13} /> LOMPAT
            </button>
            <button
              ref={launchButtonRef}
              type="button"
              className="bonus-play"
              onClick={openModal}
              aria-label="Buka arena game Arjuna Pemburu Bug"
            >
              <Gamepad2 size={14} /> MAIN
            </button>
          </div>
        </div>

        <div className="bonus-score" aria-live="polite">
          <span>KOIN TERKUMPUL</span>
          <strong>× {String(totalCoins).padStart(2, "0")}</strong>
        </div>
      </div>

      <AnimatePresence>
        {modalOpen && (
          <motion.div
            className="game-modal-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onMouseDown={(e) => {
              if (e.target === e.currentTarget) closeModal();
            }}
          >
            <motion.div
              className="game-modal"
              role="dialog"
              aria-modal="true"
              aria-labelledby="game-modal-title"
              initial={{ opacity: 0, scale: 0.96, y: 14 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 10 }}
              transition={{ duration: 0.22 }}
            >
              <header className="game-modal-header">
                <div>
                  <span className="bonus-kicker">ARENA MINI-GAME QA • ARJUNA</span>
                  <h2 id="game-modal-title">Arjuna: Pemburu Bug</h2>
                </div>
                <div className="game-header-controls">
                  <button
                    type="button"
                    className="game-icon-btn"
                    onClick={onToggleSfx}
                    aria-pressed={sfxEnabled}
                    aria-label={sfxEnabled ? "Matikan suara game" : "Aktifkan suara game"}
                  >
                    {sfxEnabled ? <Volume2 size={15} /> : <VolumeX size={15} />}
                  </button>
                  {(phase === "playing" || phase === "paused") && (
                    <button
                      type="button"
                      className="game-icon-btn"
                      onClick={togglePause}
                      aria-label={phase === "paused" ? "Lanjutkan game" : "Jeda game"}
                    >
                      {phase === "paused" ? <Play size={15} /> : <Pause size={15} />}
                    </button>
                  )}
                  <button
                    ref={closeButtonRef}
                    type="button"
                    className="game-icon-btn game-close-btn"
                    onClick={closeModal}
                    aria-label="Tutup game"
                  >
                    <X size={16} />
                  </button>
                </div>
              </header>

              <div className="game-hud" aria-live="polite">
                <div>
                  <span>SKOR</span>
                  <strong>{hud.score}</strong>
                </div>
                <div>
                  <span>KOIN</span>
                  <strong>{hud.coins}</strong>
                </div>
                <div>
                  <span>BUG</span>
                  <strong>{hud.bugs}</strong>
                </div>
                <div>
                  <span>LVL</span>
                  <strong>{hud.level}</strong>
                </div>
                <div>
                  <span>
                    <Trophy size={11} /> REKOR
                  </span>
                  <strong>{highScore}</strong>
                </div>
                <div className="game-lives" aria-label={`Sisa nyawa ${hud.lives}`}>
                  {Array.from({ length: MAX_LIVES }).map((_, i) => (
                    <Heart
                      key={i}
                      size={14}
                      fill={i < hud.lives ? "#ef4444" : "transparent"}
                      stroke={i < hud.lives ? "#ef4444" : "currentColor"}
                    />
                  ))}
                </div>
              </div>

              <div ref={canvasWrapRef} className="game-canvas-wrap">
                <canvas ref={canvasRef} className="game-canvas" />

                {phase === "ready" && (
                  <div className="game-overlay">
                    <img src={SPRITE_PATHS.front} alt="Karakter Arjuna" className="game-overlay-sprite" />
                    <h3>Siap membasmi bug?</h3>
                    <p>
                      Gerak <strong>←/→</strong> (atau tombol bawah), lompat{" "}
                      <strong>Spasi/↑</strong>, panah <strong>F/Enter</strong>.
                    </p>
                    <button type="button" className="button primary" onClick={startGame}>
                      <Play size={15} /> Mulai Main
                    </button>
                  </div>
                )}

                {phase === "paused" && (
                  <div className="game-overlay">
                    <h3>Game Dijeda</h3>
                    <div className="game-overlay-actions">
                      <button type="button" className="button primary" onClick={togglePause}>
                        <Play size={15} /> Lanjut
                      </button>
                      <button type="button" className="button secondary" onClick={startGame}>
                        <RotateCcw size={15} /> Ulangi
                      </button>
                    </div>
                  </div>
                )}

                {phase === "gameover" && (
                  <div className="game-overlay">
                    <img src={SPRITE_PATHS.back} alt="Arjuna selesai bermain" className="game-overlay-sprite" />
                    <h3>Game Over</h3>
                    <p>
                      Skor: <strong>{hud.score}</strong> • Bug:{" "}
                      <strong>{hud.bugs}</strong> • Rekor: <strong>{highScore}</strong>
                    </p>
                    <button type="button" className="button primary" onClick={startGame}>
                      <RotateCcw size={15} /> Main Lagi
                    </button>
                  </div>
                )}
              </div>

              <div className="game-touch-controls" aria-label="Kontrol permainan">
                <div className="game-dpad">
                  <button
                    type="button"
                    className="game-ctrl-btn"
                    onPointerDown={(e) => {
                      e.preventDefault();
                      setMoveKey("left", true);
                    }}
                    onPointerUp={() => setMoveKey("left", false)}
                    onPointerLeave={() => setMoveKey("left", false)}
                    onPointerCancel={() => setMoveKey("left", false)}
                    aria-label="Gerak kiri"
                  >
                    <ArrowLeft size={18} />
                  </button>
                  <button
                    type="button"
                    className="game-ctrl-btn"
                    onPointerDown={(e) => {
                      e.preventDefault();
                      setMoveKey("right", true);
                    }}
                    onPointerUp={() => setMoveKey("right", false)}
                    onPointerLeave={() => setMoveKey("right", false)}
                    onPointerCancel={() => setMoveKey("right", false)}
                    aria-label="Gerak kanan"
                  >
                    <ArrowRight size={18} />
                  </button>
                </div>
                <span className="game-key-hint">←/→ Gerak • Spasi Lompat • F Panah • P Jeda</span>
                <div className="game-dpad">
                  <button
                    type="button"
                    className="game-ctrl-btn game-ctrl-jump"
                    onPointerDown={(e) => {
                      e.preventDefault();
                      pressJump();
                    }}
                    onPointerUp={releaseJump}
                    onPointerCancel={releaseJump}
                    aria-label="Lompat"
                  >
                    <ArrowUp size={17} /> <span>LOMPAT</span>
                  </button>
                  <button
                    type="button"
                    className="game-ctrl-btn game-ctrl-shoot"
                    onPointerDown={(e) => {
                      e.preventDefault();
                      triggerShoot();
                    }}
                    aria-label="Tembak panah"
                  >
                    <Crosshair size={16} /> <span>PANAH</span>
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

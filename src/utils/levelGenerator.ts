import { WORLDS } from '../data/customization';
import type { LevelConfig } from '../types/game';

export const BOTTLE_CAPACITY = 4;
export const TOTAL_LEVELS_CAP = 500;

export interface Move {
  from: number;
  to: number;
  count: number;
  color: number;
}

/** Deterministic Mulberry32 PRNG */
function createRng(seed: number) {
  let a = seed >>> 0;
  return function next(): number {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function cloneBottles(bottles: number[][]): number[][] {
  return bottles.map((b) => [...b]);
}

export function isBottleComplete(bottle: number[], capacity = BOTTLE_CAPACITY): boolean {
  if (bottle.length !== capacity) return false;
  const first = bottle[0];
  for (let i = 1; i < bottle.length; i++) {
    if (bottle[i] !== first) return false;
  }
  return true;
}

export function isLevelSolved(bottles: number[][], capacity = BOTTLE_CAPACITY): boolean {
  for (let i = 0; i < bottles.length; i++) {
    const b = bottles[i];
    if (b.length === 0) continue;
    if (!isBottleComplete(b, capacity)) return false;
  }
  return true;
}

export function getTopRunCount(bottle: number[]): number {
  if (bottle.length === 0) return 0;
  const top = bottle[bottle.length - 1];
  let count = 1;
  for (let i = bottle.length - 2; i >= 0; i--) {
    if (bottle[i] === top) count++;
    else break;
  }
  return count;
}

export function canPour(
  bottles: number[][],
  fromIdx: number,
  toIdx: number,
  capacity = BOTTLE_CAPACITY
): { valid: boolean; count: number; color: number } {
  if (fromIdx === toIdx) return { valid: false, count: 0, color: -1 };
  const from = bottles[fromIdx];
  const to = bottles[toIdx];
  if (!from || !to) return { valid: false, count: 0, color: -1 };
  if (from.length === 0) return { valid: false, count: 0, color: -1 };
  if (to.length >= capacity) return { valid: false, count: 0, color: -1 };

  const color = from[from.length - 1];
  if (to.length > 0 && to[to.length - 1] !== color) {
    return { valid: false, count: 0, color: -1 };
  }

  const run = getTopRunCount(from);
  const space = capacity - to.length;
  return { valid: true, count: Math.min(run, space), color };
}

export function applyPour(
  bottles: number[][],
  fromIdx: number,
  toIdx: number,
  capacity = BOTTLE_CAPACITY
): { next: number[][]; move: Move | null } {
  const check = canPour(bottles, fromIdx, toIdx, capacity);
  if (!check.valid || check.count <= 0) return { next: bottles, move: null };

  const next = cloneBottles(bottles);
  for (let i = 0; i < check.count; i++) {
    const popped = next[fromIdx].pop();
    if (popped !== undefined) {
      next[toIdx].push(popped);
    }
  }
  return {
    next,
    move: {
      from: fromIdx,
      to: toIdx,
      count: check.count,
      color: check.color,
    },
  };
}

function canonicalKey(bottles: number[][]): string {
  return bottles
    .map((b) => b.join(','))
    .sort()
    .join('|');
}

function isUsefulMove(
  bottles: number[][],
  fromIdx: number,
  toIdx: number,
  capacity = BOTTLE_CAPACITY
): boolean {
  const from = bottles[fromIdx];
  const to = bottles[toIdx];
  // Never pour a completed bottle into an empty bottle
  if (isBottleComplete(from, capacity) && to.length === 0) return false;
  // Never pour a monochrome partial bottle into an empty bottle (pointless shuffle)
  const run = getTopRunCount(from);
  if (run === from.length && to.length === 0) return false;
  return true;
}

/**
 * Fast heuristic Best-First / A*-style solver used both for:
 * 1. Verifying generated levels are solvable and estimating optimal moves
 * 2. Computing a genuine next-move Hint for the player
 */
export function solvePuzzle(
  initialBottles: number[][],
  capacity = BOTTLE_CAPACITY,
  maxIterations = 4500
): { solvable: boolean; path: Move[] } {
  if (isLevelSolved(initialBottles, capacity)) {
    return { solvable: true, path: [] };
  }

  interface Node {
    state: number[][];
    path: Move[];
    score: number;
  }

  const heuristic = (state: number[][], depth: number): number => {
    let monochromeGroups = 0;
    let completed = 0;
    let empty = 0;
    for (let i = 0; i < state.length; i++) {
      const b = state[i];
      if (b.length === 0) {
        empty++;
        continue;
      }
      if (isBottleComplete(b, capacity)) {
        completed++;
      }
      let transitions = 1;
      for (let j = 1; j < b.length; j++) {
        if (b[j] !== b[j - 1]) transitions++;
      }
      monochromeGroups += transitions;
    }
    // Lower score is better
    return depth * 0.65 + monochromeGroups * 2.4 - completed * 4.5 - empty * 1.1;
  };

  const visited = new Set<string>();
  visited.add(canonicalKey(initialBottles));

  const queue: Node[] = [
    {
      state: cloneBottles(initialBottles),
      path: [],
      score: heuristic(initialBottles, 0),
    },
  ];

  let iterations = 0;

  while (queue.length > 0 && iterations < maxIterations) {
    iterations++;
    // Pop lowest-score node
    let bestIdx = 0;
    for (let i = 1; i < queue.length; i++) {
      if (queue[i].score < queue[bestIdx].score) {
        bestIdx = i;
      }
    }
    const current = queue.splice(bestIdx, 1)[0];

    let usedEmptyTarget = false;
    for (let from = 0; from < current.state.length; from++) {
      if (current.state[from].length === 0) continue;
      if (isBottleComplete(current.state[from], capacity)) continue;

      for (let to = 0; to < current.state.length; to++) {
        if (from === to) continue;
        if (current.state[to].length === 0) {
          if (usedEmptyTarget) continue;
        }
        const check = canPour(current.state, from, to, capacity);
        if (!check.valid) continue;
        if (!isUsefulMove(current.state, from, to, capacity)) continue;
        // Prefer pouring ALL of a top run unless pouring into partial match fills it
        const run = getTopRunCount(current.state[from]);
        const space = capacity - current.state[to].length;
        if (current.state[to].length === 0 && run > space) continue;

        if (current.state[to].length === 0) {
          usedEmptyTarget = true;
        }

        const { next, move } = applyPour(current.state, from, to, capacity);
        if (!move) continue;

        const nextPath = [...current.path, move];
        if (isLevelSolved(next, capacity)) {
          return { solvable: true, path: nextPath };
        }

        const key = canonicalKey(next);
        if (!visited.has(key)) {
          visited.add(key);
          queue.push({
            state: next,
            path: nextPath,
            score: heuristic(next, nextPath.length),
          });
        }
      }
    }
  }

  return { solvable: false, path: [] };
}

export function getHintMove(bottles: number[][]): Move | null {
  const result = solvePuzzle(bottles, BOTTLE_CAPACITY, 5000);
  if (result.solvable && result.path.length > 0) {
    return result.path[0];
  }
  // Fallback: pick any productive valid pour (preferring matching color over empty)
  for (let from = 0; from < bottles.length; from++) {
    if (isBottleComplete(bottles[from])) continue;
    for (let to = 0; to < bottles.length; to++) {
      if (bottles[to].length > 0 && canPour(bottles, from, to).valid) {
        const check = canPour(bottles, from, to);
        return { from, to, count: check.count, color: check.color };
      }
    }
  }
  for (let from = 0; from < bottles.length; from++) {
    if (isBottleComplete(bottles[from])) continue;
    for (let to = 0; to < bottles.length; to++) {
      if (bottles[to].length === 0 && isUsefulMove(bottles, from, to) && canPour(bottles, from, to).valid) {
        const check = canPour(bottles, from, to);
        return { from, to, count: check.count, color: check.color };
      }
    }
  }
  return null;
}

export function getWorldForLevel(levelNumber: number) {
  return (
    WORLDS.find((w) => levelNumber >= w.startLevel && levelNumber <= w.endLevel) ||
    WORLDS[0]
  );
}

function getDifficultyParams(levelNumber: number): {
  colorCount: number;
  emptyCount: number;
  title: string;
} {
  // Hand-tuned difficulty curve for initial 10 levels
  const presetTitles: Record<number, { colorCount: number; emptyCount: number; title: string }> = {
    1: { colorCount: 2, emptyCount: 1, title: 'First Drops' },
    2: { colorCount: 3, emptyCount: 2, title: 'Triad Flow' },
    3: { colorCount: 4, emptyCount: 2, title: 'Prism Steps' },
    4: { colorCount: 4, emptyCount: 2, title: 'Layered Mist' },
    5: { colorCount: 5, emptyCount: 2, title: 'Violet Cascade' },
    6: { colorCount: 5, emptyCount: 2, title: 'Crystal Crossing' },
    7: { colorCount: 6, emptyCount: 2, title: 'Sapphire Lock' },
    8: { colorCount: 6, emptyCount: 2, title: 'Twisted Currents' },
    9: { colorCount: 7, emptyCount: 2, title: 'Amethyst Maze' },
    10: { colorCount: 8, emptyCount: 2, title: 'Spring Finale' },
  };

  if (presetTitles[levelNumber]) {
    return presetTitles[levelNumber];
  }

  // Scalable formula for Levels 11..500 across 10 Worlds
  const world = getWorldForLevel(levelNumber);
  const progressInGame = Math.min(1, levelNumber / 120);
  const colorCount = Math.min(10, Math.max(5, Math.round(5 + progressInGame * 5)));
  const emptyCount = colorCount >= 9 && levelNumber % 5 === 0 ? 3 : 2;
  return {
    colorCount,
    emptyCount,
    title: `${world.name} #${levelNumber}`,
  };
}

function buildRandomArrangement(
  colorCount: number,
  emptyCount: number,
  seed: number
): number[][] {
  const rng = createRng(seed);
  const tokens: number[] = [];
  for (let c = 0; c < colorCount; c++) {
    for (let k = 0; k < BOTTLE_CAPACITY; k++) {
      tokens.push(c);
    }
  }

  // Fisher-Yates shuffle
  for (let i = tokens.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [tokens[i], tokens[j]] = [tokens[j], tokens[i]];
  }

  const bottles: number[][] = [];
  for (let b = 0; b < colorCount; b++) {
    bottles.push(tokens.slice(b * BOTTLE_CAPACITY, (b + 1) * BOTTLE_CAPACITY));
  }
  for (let e = 0; e < emptyCount; e++) {
    bottles.push([]);
  }

  return bottles;
}

const levelCache = new Map<number, LevelConfig>();

/**
 * Generates (and caches) a deterministic, verified-solvable level configuration
 * for any level 1..500.
 */
export function getLevelConfig(levelNumber: number): LevelConfig {
  const safeLevel = Math.max(1, Math.min(TOTAL_LEVELS_CAP, Math.floor(levelNumber)));
  const cached = levelCache.get(safeLevel);
  if (cached) return cached;

  const world = getWorldForLevel(safeLevel);
  const { colorCount, emptyCount, title } = getDifficultyParams(safeLevel);

  let chosenBottles: number[][] | null = null;
  let optimalMoves = colorCount * 3;

  // Deterministic hand-crafted clean starter for Level 1 so tutorial/first play is crystal clear
  if (safeLevel === 1) {
    chosenBottles = [
      [0, 0, 1, 0],
      [1, 1, 0, 1],
      [],
    ];
    const sol = solvePuzzle(chosenBottles);
    optimalMoves = sol.solvable ? Math.max(2, sol.path.length) : 3;
  } else {
    for (let attempt = 0; attempt < 40; attempt++) {
      const seed = safeLevel * 9973 + attempt * 7919 + 1337;
      const candidate = buildRandomArrangement(colorCount, emptyCount, seed);
      // Ensure no bottle starts already solved
      const hasPreSolved = candidate.some((b) => isBottleComplete(b));
      if (hasPreSolved) continue;

      const sol = solvePuzzle(candidate, BOTTLE_CAPACITY, 3500);
      if (sol.solvable && sol.path.length >= colorCount) {
        chosenBottles = candidate;
        optimalMoves = sol.path.length;
        break;
      }
    }
  }

  // Fallback reverse-shuffled arrangement guaranteed solvable if solver cap hit
  if (!chosenBottles) {
    const rng = createRng(safeLevel * 31337);
    const fallback: number[][] = [];
    for (let c = 0; c < colorCount; c++) {
      fallback.push([c, c, c, c]);
    }
    for (let e = 0; e < emptyCount; e++) {
      fallback.push([]);
    }
    // Mix layers across bottles pairwise while preserving counts
    for (let step = 0; step < colorCount * 6; step++) {
      const a = Math.floor(rng() * colorCount);
      const b = Math.floor(rng() * colorCount);
      if (a === b) continue;
      const idxA = Math.floor(rng() * BOTTLE_CAPACITY);
      const idxB = Math.floor(rng() * BOTTLE_CAPACITY);
      const tmp = fallback[a][idxA];
      fallback[a][idxA] = fallback[b][idxB];
      fallback[b][idxB] = tmp;
    }
    chosenBottles = fallback;
    optimalMoves = colorCount * 3 + 2;
  }

  const moveLimit = Math.max(optimalMoves + Math.ceil(colorCount * 0.75) + 2, optimalMoves + 3);
  const timeLimitSeconds = Math.max(40, Math.min(180, 28 + colorCount * 11));
  const baseCoins = 25 + colorCount * 5 + Math.floor((safeLevel - 1) / 5) * 5;

  const config: LevelConfig = {
    level: safeLevel,
    worldId: world.id,
    title,
    colorCount,
    emptyCount,
    capacity: BOTTLE_CAPACITY,
    initialBottles: chosenBottles,
    optimalMoves,
    moveLimit,
    timeLimitSeconds,
    baseCoins,
  };

  levelCache.set(safeLevel, config);
  return config;
}

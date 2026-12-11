// 스도쿠 퍼즐 생성기. 칸은 0~80 인덱스, 빈칸은 0.
// 완성된 판을 무작위로 만든 뒤, 해답이 하나로 유지되는 동안 칸을 지워 나간다.

import { shuffle } from "./random";

export type Grid = number[]; // 길이 81
export type Difficulty = "easy" | "normal" | "hard";

/** 난이도별로 남길 숫자(힌트) 개수의 목표치. 유일해가 깨지면 더 남는다. */
export const CLUE_TARGET: Record<Difficulty, number> = { easy: 40, normal: 32, hard: 26 };

const ALL = 0x3fe; // 비트 1~9

export const rowOf = (i: number) => Math.floor(i / 9);
export const colOf = (i: number) => i % 9;
export const boxOf = (i: number) => Math.floor(rowOf(i) / 3) * 3 + Math.floor(colOf(i) / 3);

/** 같은 행·열·3×3 상자에 있는 다른 칸들. */
export const PEERS: number[][] = Array.from({ length: 81 }, (_, i) => {
  const out: number[] = [];
  for (let j = 0; j < 81; j++) {
    if (j !== i && (rowOf(j) === rowOf(i) || colOf(j) === colOf(i) || boxOf(j) === boxOf(i))) out.push(j);
  }
  return out;
});

function candidates(grid: Grid, i: number): number {
  let used = 0;
  for (const p of PEERS[i]) used |= 1 << grid[p];
  return ALL & ~used;
}

function bits(mask: number): number[] {
  const out: number[] = [];
  for (let d = 1; d <= 9; d++) if (mask & (1 << d)) out.push(d);
  return out;
}

/** 해답 수를 limit 까지만 센다. 후보가 가장 적은 빈칸부터 채운다. */
export function countSolutions(input: Grid, limit = 2): number {
  const grid = input.slice();
  let count = 0;
  const solve = (): boolean => {
    let best = -1;
    let bestMask = 0;
    let bestCount = 10;
    for (let i = 0; i < 81; i++) {
      if (grid[i]) continue;
      const m = candidates(grid, i);
      const c = bits(m).length;
      if (c === 0) return false;
      if (c < bestCount) {
        best = i;
        bestMask = m;
        bestCount = c;
        if (c === 1) break;
      }
    }
    if (best < 0) {
      count++;
      return count >= limit;
    }
    for (const d of bits(bestMask)) {
      grid[best] = d;
      if (solve()) return true;
    }
    grid[best] = 0;
    return false;
  };
  solve();
  return count;
}

function fullGrid(): Grid {
  const grid: Grid = new Array(81).fill(0);
  const fill = (i: number): boolean => {
    if (i === 81) return true;
    for (const d of shuffle(bits(candidates(grid, i)))) {
      grid[i] = d;
      if (fill(i + 1)) return true;
    }
    grid[i] = 0;
    return false;
  };
  fill(0);
  return grid;
}

export interface Puzzle {
  puzzle: Grid;
  solution: Grid;
}

export function generateSudoku(difficulty: Difficulty): Puzzle {
  const solution = fullGrid();
  const puzzle = solution.slice();
  let clues = 81;
  const target = CLUE_TARGET[difficulty];
  for (const i of shuffle(Array.from({ length: 81 }, (_, k) => k))) {
    if (clues <= target) break;
    const keep = puzzle[i];
    puzzle[i] = 0;
    if (countSolutions(puzzle, 2) !== 1) puzzle[i] = keep;
    else clues--;
  }
  return { puzzle, solution };
}

/** 같은 행·열·상자에 같은 숫자가 겹친 칸들. */
export function conflicts(grid: Grid): Set<number> {
  const out = new Set<number>();
  for (let i = 0; i < 81; i++) {
    if (!grid[i]) continue;
    for (const p of PEERS[i]) if (grid[p] === grid[i]) out.add(i);
  }
  return out;
}

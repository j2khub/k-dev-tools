// 오목 판정과 컴퓨터 수 계산. 자유룰: 같은 색 5개 이상 이으면 이긴다 (금수 없음).

import { randomInt } from "./random";

export const SIZE = 15;
export type Stone = 0 | 1 | 2; // 0 빈칸, 1 흑, 2 백
export type Board = Stone[];
export type Level = "easy" | "normal" | "hard";

const DIRS: [number, number][] = [
  [1, 0],
  [0, 1],
  [1, 1],
  [1, -1],
];

export const emptyBoard = (): Board => Array<Stone>(SIZE * SIZE).fill(0);
export const idx = (x: number, y: number) => y * SIZE + x;
const inside = (x: number, y: number) => x >= 0 && y >= 0 && x < SIZE && y < SIZE;
export const other = (p: 1 | 2): 1 | 2 => (p === 1 ? 2 : 1);

/** pos 에 놓인 돌이 5개 이상 이어졌으면 그 줄의 칸 번호들을, 아니면 null. */
export function winningLine(board: Board, pos: number): number[] | null {
  const p = board[pos];
  if (!p) return null;
  const x0 = pos % SIZE;
  const y0 = Math.floor(pos / SIZE);
  for (const [dx, dy] of DIRS) {
    const line = [pos];
    for (const s of [1, -1]) {
      let x = x0 + dx * s;
      let y = y0 + dy * s;
      while (inside(x, y) && board[idx(x, y)] === p) {
        line.push(idx(x, y));
        x += dx * s;
        y += dy * s;
      }
    }
    if (line.length >= 5) return line;
  }
  return null;
}

/** 이미 놓인 돌에서 두 칸 안쪽의 빈칸만 후보로 본다. */
function candidates(board: Board): number[] {
  const out: number[] = [];
  let any = false;
  for (let i = 0; i < board.length; i++) {
    if (board[i]) {
      any = true;
      continue;
    }
    const x = i % SIZE;
    const y = Math.floor(i / SIZE);
    let near = false;
    for (let dy = -2; dy <= 2 && !near; dy++)
      for (let dx = -2; dx <= 2 && !near; dx++) if (inside(x + dx, y + dy) && board[idx(x + dx, y + dy)]) near = true;
    if (near) out.push(i);
  }
  return any ? out : [idx(7, 7)];
}

// 어려움 탐색 깊이·너비 (자체 대국 시험에서 보통을 11승 1패 4무로 이긴 값)
const HARD_DEPTH = 3;
const HARD_WIDTH = 6;

// 다섯 칸 창 하나에 내 돌이 n 개(상대 돌 없음)일 때 점수
const WINDOW_SCORE = [0, 2, 30, 400, 8000, 1_000_000];

/** player 가 pos 에 둔다고 할 때 그 자리가 만드는 모양의 점수 (다섯 칸 창 합산). */
function shapeScore(board: Board, pos: number, player: 1 | 2): number {
  const x0 = pos % SIZE;
  const y0 = Math.floor(pos / SIZE);
  let total = 0;
  for (const [dx, dy] of DIRS) {
    let dirScore = 0;
    let fours = 0;
    for (let start = -4; start <= 0; start++) {
      let mine = 1; // pos 자신
      let blocked = false;
      for (let k = 0; k < 5; k++) {
        const off = start + k;
        if (off === 0) continue;
        const x = x0 + dx * off;
        const y = y0 + dy * off;
        if (!inside(x, y)) {
          blocked = true;
          break;
        }
        const s = board[idx(x, y)];
        if (s === player) mine++;
        else if (s !== 0) {
          blocked = true;
          break;
        }
      }
      if (blocked) continue;
      dirScore += WINDOW_SCORE[mine];
      if (mine === 4) fours++;
    }
    // 같은 방향에 4개 창이 둘 이상이면 막을 수 없는 열린 4 — 크게 가산
    if (fours >= 2) dirScore += 50_000;
    total += dirScore;
  }
  return total;
}

function evaluate(board: Board, pos: number, me: 1 | 2): number {
  return shapeScore(board, pos, me) * 1.1 + shapeScore(board, pos, other(me));
}

function immediateWin(board: Board, player: 1 | 2, cands: number[]): number | null {
  for (const c of cands) {
    board[c] = player;
    const win = winningLine(board, c);
    board[c] = 0;
    if (win) return c;
  }
  return null;
}

/** 컴퓨터가 둘 칸 번호. */
export function chooseMove(input: Board, me: 1 | 2, level: Level): number {
  const board = input.slice();
  const cands = candidates(board);
  if (cands.length === 1) return cands[0];

  const win = immediateWin(board, me, cands);
  if (win !== null) return win;
  const block = immediateWin(board, other(me), cands);
  // 쉬움은 가끔 막는 것을 놓친다
  if (block !== null && !(level === "easy" && randomInt(10) < 2)) return block;

  const scored = cands
    .map((c) => ({ c, s: evaluate(board, c, me) }))
    .sort((a, b) => b.s - a.s);

  if (level === "easy") {
    const top = scored.slice(0, Math.min(3, scored.length));
    return top[randomInt(top.length)].c;
  }
  if (level === "normal") {
    // 비슷한 점수(상위 5% 이내)끼리는 무작위로 골라 매번 같은 수만 두지 않게 한다
    const best = scored[0].s;
    const close = scored.filter((m) => m.s >= best * 0.95).slice(0, 3);
    return close[randomInt(close.length)].c;
  }

  // 어려움: 상위 후보끼리 세 수 앞까지 주고받기를 읽는다
  return search(board, me, HARD_DEPTH, HARD_WIDTH).move;
}

/** 간단한 네가맥스. 한 수의 값 = 그 자리 점수 − 상대의 가장 좋은 응수 값 × 0.9 */
function search(board: Board, me: 1 | 2, depth: number, width: number): { move: number; value: number } {
  const cands = candidates(board);
  const win = immediateWin(board, me, cands);
  if (win !== null) return { move: win, value: 10_000_000 };
  const scored = cands
    .map((c) => ({ c, s: evaluate(board, c, me) }))
    .sort((a, b) => b.s - a.s)
    .slice(0, width);
  if (!scored.length) return { move: -1, value: 0 };
  if (depth <= 1) return { move: scored[0].c, value: scored[0].s };
  let best = { move: scored[0].c, value: -Infinity };
  for (const { c, s } of scored) {
    board[c] = me;
    const reply = search(board, other(me), depth - 1, width);
    board[c] = 0;
    const value = s - reply.value * 0.9;
    if (value > best.value) best = { move: c, value };
  }
  return best;
}

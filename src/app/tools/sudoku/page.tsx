"use client";

import { useState } from "react";
import { ToolLayout } from "@/components/ToolLayout";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { boxOf, colOf, conflicts, generateSudoku, rowOf, type Difficulty, type Grid } from "@/lib/games/sudoku";
import { useRecord } from "@/lib/games/useRecord";
import { formatSeconds, useStopwatch } from "@/lib/games/useStopwatch";
import { Eraser, Lightbulb, Pencil, RotateCcw, Trophy } from "lucide-react";

const LEVELS: Record<Difficulty, string> = { easy: "쉬움", normal: "보통", hard: "어려움" };

export default function SudokuPage() {
  const [level, setLevel] = useState<Difficulty>("easy");
  const [given, setGiven] = useState<Grid | null>(null);
  const [solution, setSolution] = useState<Grid>([]);
  const [grid, setGrid] = useState<Grid>([]);
  const [notes, setNotes] = useState<number[]>([]); // 칸마다 메모한 숫자 비트
  const [selected, setSelected] = useState<number | null>(null);
  const [noteMode, setNoteMode] = useState(false);
  const [hints, setHints] = useState(0);
  const [result, setResult] = useState<number | null>(null);
  const [best, setBest] = useRecord<Partial<Record<Difficulty, number>>>("sudoku-best", {});
  const watch = useStopwatch();

  const start = (next: Difficulty = level) => {
    const { puzzle, solution } = generateSudoku(next);
    setLevel(next);
    setGiven(puzzle);
    setSolution(solution);
    setGrid(puzzle.slice());
    setNotes(new Array(81).fill(0));
    setSelected(null);
    setHints(0);
    setResult(null);
    watch.start();
  };

  const done = result !== null;
  const bad = given ? conflicts(grid) : new Set<number>();

  const place = (digit: number, asHint = false) => {
    if (selected === null || !given || given[selected] || done) return;
    if (noteMode && digit && !asHint) {
      const next = notes.slice();
      next[selected] ^= 1 << digit;
      setNotes(next);
      return;
    }
    const nextGrid = grid.slice();
    nextGrid[selected] = digit;
    setGrid(nextGrid);
    const nextNotes = notes.slice();
    nextNotes[selected] = 0;
    // 숫자를 넣으면 같은 행·열·상자의 같은 메모는 지운다
    if (digit) {
      for (let j = 0; j < 81; j++) {
        if (rowOf(j) === rowOf(selected) || colOf(j) === colOf(selected) || boxOf(j) === boxOf(selected)) {
          nextNotes[j] &= ~(1 << digit);
        }
      }
    }
    setNotes(nextNotes);
    if (nextGrid.every((v, i) => v === solution[i])) {
      const ms = watch.stop();
      setResult(ms);
      setSelected(null);
      if (!asHint && hints === 0 && (!best[level] || ms < best[level]!)) setBest({ ...best, [level]: ms });
    }
  };

  const hint = () => {
    if (selected === null || !given || given[selected] || done) return;
    setHints((h) => h + 1);
    place(solution[selected], true);
  };

  const onKey = (e: React.KeyboardEvent) => {
    if (selected === null) return;
    const move: Record<string, number> = { ArrowUp: -9, ArrowDown: 9, ArrowLeft: -1, ArrowRight: 1 };
    if (e.key in move) {
      e.preventDefault();
      const n = selected + move[e.key];
      if (n >= 0 && n < 81 && (Math.abs(move[e.key]) === 9 || rowOf(n) === rowOf(selected))) setSelected(n);
    } else if (/^[1-9]$/.test(e.key)) {
      place(Number(e.key));
    } else if (e.key === "Backspace" || e.key === "Delete" || e.key === "0") {
      place(0);
    } else if (e.key === "n" || e.key === "N") {
      setNoteMode((m) => !m);
    }
  };

  const sel = selected;
  const selDigit = sel !== null ? grid[sel] : 0;
  const remaining = (d: number) => 9 - grid.filter((v) => v === d).length;

  return (
    <ToolLayout title="스도쿠" description="가로·세로·3×3 칸에 1~9가 한 번씩 들어가도록 빈칸을 채웁니다">
      <div className="space-y-4">
        <Card className="p-4 gap-3">
          <div className="flex flex-wrap items-center gap-2">
            {(Object.keys(LEVELS) as Difficulty[]).map((l) => (
              <Button key={l} size="sm" variant={given && level === l ? "default" : "outline"} onClick={() => start(l)}>
                {LEVELS[l]}
              </Button>
            ))}
            <span className="ml-auto text-sm text-muted-foreground flex items-center gap-1">
              <Trophy className="h-4 w-4" />
              {LEVELS[level]} {best[level] ? formatSeconds(best[level]!) : "기록 없음"}
            </span>
          </div>
          {!given ? (
            <p className="text-sm text-muted-foreground">
              난이도를 고르면 새 퍼즐이 만들어져요. 모든 퍼즐은 답이 하나뿐이에요.
            </p>
          ) : (
            <div className="flex flex-wrap gap-4 text-sm tabular-nums">
              <span>시간 {formatSeconds(result ?? watch.elapsed)}</span>
              <span>힌트 {hints}번</span>
              {bad.size > 0 && <span className="text-rose-600">겹치는 숫자가 있어요</span>}
            </div>
          )}
          {done && (
            <p className="font-medium text-emerald-600">
              {formatSeconds(result!)}에 풀었어요!{hints > 0 && " (힌트를 써서 기록에는 넣지 않았어요)"}
            </p>
          )}
        </Card>

        {given && (
          <div className="flex flex-col lg:flex-row gap-4 items-center lg:items-start justify-center">
            <div
              tabIndex={0}
              onKeyDown={onKey}
              className="grid grid-cols-9 border-2 border-foreground/70 rounded-md overflow-hidden outline-none w-full max-w-[450px] aspect-square"
              aria-label="스도쿠 판"
            >
              {grid.map((v, i) => {
                const r = rowOf(i);
                const c = colOf(i);
                const isGiven = given[i] !== 0;
                const related =
                  sel !== null && (rowOf(sel) === r || colOf(sel) === c || boxOf(sel) === boxOf(i));
                const sameDigit = selDigit !== 0 && v === selDigit;
                return (
                  <button
                    key={i}
                    type="button"
                    onClick={() => setSelected(i)}
                    className={`relative flex items-center justify-center text-lg sm:text-2xl tabular-nums
                      ${c % 3 === 2 && c < 8 ? "border-r-2 border-r-foreground/70" : c < 8 ? "border-r" : ""}
                      ${r % 3 === 2 && r < 8 ? "border-b-2 border-b-foreground/70" : r < 8 ? "border-b" : ""}
                      ${sel === i ? "bg-primary/30" : sameDigit ? "bg-primary/15" : related ? "bg-muted" : ""}
                      ${isGiven ? "font-bold" : "text-blue-600 dark:text-blue-400"}
                      ${bad.has(i) && !isGiven ? "!text-rose-600" : ""}`}
                    aria-label={`${r + 1}행 ${c + 1}열 ${v || "빈칸"}`}
                  >
                    {v ? (
                      v
                    ) : notes[i] ? (
                      <span className="grid grid-cols-3 w-full h-full p-0.5 text-[8px] sm:text-[10px] leading-none text-muted-foreground">
                        {Array.from({ length: 9 }, (_, k) => (
                          <span key={k} className="flex items-center justify-center">
                            {notes[i] & (1 << (k + 1)) ? k + 1 : ""}
                          </span>
                        ))}
                      </span>
                    ) : null}
                  </button>
                );
              })}
            </div>

            <div className="w-full max-w-[450px] lg:w-56 space-y-2">
              <div className="grid grid-cols-9 lg:grid-cols-3 gap-1.5">
                {Array.from({ length: 9 }, (_, k) => k + 1).map((d) => (
                  <button
                    key={d}
                    type="button"
                    onClick={() => place(d)}
                    disabled={done}
                    className="aspect-square lg:aspect-auto lg:h-14 rounded-md border text-xl font-medium hover:bg-accent disabled:opacity-40 flex flex-col items-center justify-center"
                  >
                    {d}
                    <span className="text-[10px] text-muted-foreground leading-none">{remaining(d) || ""}</span>
                  </button>
                ))}
              </div>
              <div className="grid grid-cols-3 gap-1.5">
                <Button variant={noteMode ? "default" : "outline"} onClick={() => setNoteMode((m) => !m)}>
                  <Pencil className="h-4 w-4" />
                  메모
                </Button>
                <Button variant="outline" onClick={() => place(0)} disabled={done}>
                  <Eraser className="h-4 w-4" />
                  지우기
                </Button>
                <Button variant="outline" onClick={hint} disabled={done}>
                  <Lightbulb className="h-4 w-4" />
                  힌트
                </Button>
              </div>
              <Button variant="ghost" className="w-full" onClick={() => start()}>
                <RotateCcw className="h-4 w-4" />새 퍼즐
              </Button>
              <p className="text-xs text-muted-foreground">
                키보드: 숫자 1~9 입력, 방향키 이동, Backspace 지우기, N 메모 모드
              </p>
            </div>
          </div>
        )}
      </div>
    </ToolLayout>
  );
}

"use client";

import { useEffect, useState } from "react";
import { ToolLayout } from "@/components/ToolLayout";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { chooseMove, emptyBoard, SIZE, winningLine, type Level } from "@/lib/games/gomoku";
import { useRecord } from "@/lib/games/useRecord";
import { RotateCcw, Undo2 } from "lucide-react";

type Mode = "cpu" | "local";

const CELL = 32;
const PAD = 24;
const VIEW = PAD * 2 + CELL * (SIZE - 1);
const STARS = [
  [3, 3],
  [11, 3],
  [7, 7],
  [3, 11],
  [11, 11],
];
const LEVEL_LABEL: Record<Level, string> = { easy: "쉬움", normal: "보통", hard: "어려움" };

type Score = Record<Level, { win: number; lose: number }>;
const EMPTY_SCORE: Score = { easy: { win: 0, lose: 0 }, normal: { win: 0, lose: 0 }, hard: { win: 0, lose: 0 } };

export default function GomokuPage() {
  const [mode, setMode] = useState<Mode>("cpu");
  const [level, setLevel] = useState<Level>("normal");
  const [humanColor, setHumanColor] = useState<1 | 2>(1);
  const [moves, setMoves] = useState<number[]>([]);
  const [score, setScore] = useRecord<Score>("gomoku-score", EMPTY_SCORE);

  // 수순에서 판을 다시 만든다 (흑이 먼저)
  const board = emptyBoard();
  moves.forEach((m, i) => (board[m] = i % 2 === 0 ? 1 : 2));
  const last = moves.length ? moves[moves.length - 1] : null;
  const line = last !== null ? winningLine(board, last) : null;
  const winner = line && last !== null ? board[last] : 0;
  const full = moves.length === SIZE * SIZE;
  const over = Boolean(winner) || full;
  const turn: 1 | 2 = moves.length % 2 === 0 ? 1 : 2;
  const cpuTurn = mode === "cpu" && !over && turn !== humanColor;
  const thinking = cpuTurn;

  // 컴퓨터 차례면 잠깐 뒤에 둔다
  useEffect(() => {
    if (!cpuTurn) return;
    const id = window.setTimeout(() => {
      const b = emptyBoard();
      moves.forEach((m, i) => (b[m] = i % 2 === 0 ? 1 : 2));
      const move = chooseMove(b, turn, level);
      setMoves((ms) => [...ms, move]);
    }, 350);
    return () => window.clearTimeout(id);
  }, [cpuTurn, moves, turn, level]);

  // 컴퓨터 대전 승패를 이 브라우저 저장소에 기록한다 (한 판에 한 번)
  useEffect(() => {
    if (mode !== "cpu" || !winner) return;
    const s = score[level] ?? { win: 0, lose: 0 };
    setScore({
      ...score,
      [level]: {
        win: s.win + (winner === humanColor ? 1 : 0),
        lose: s.lose + (winner === humanColor ? 0 : 1),
      },
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [winner]);

  const place = (pos: number) => {
    if (over || board[pos] || cpuTurn || thinking) return;
    setMoves([...moves, pos]);
  };

  const undo = () => {
    if (!moves.length || thinking) return;
    // 컴퓨터 대전에서는 내 수까지 두 수를 무른다
    const n = mode === "cpu" ? (turn === humanColor ? 2 : 1) : 1;
    setMoves(moves.slice(0, Math.max(0, moves.length - n)));
  };

  const restart = (color = humanColor) => {
    setHumanColor(color);
    setMoves([]);
  };

  const status = winner
    ? mode === "cpu"
      ? winner === humanColor
        ? "이겼어요! 🎉"
        : "컴퓨터가 이겼어요"
      : `${winner === 1 ? "흑" : "백"}이 이겼어요!`
    : full
      ? "무승부예요"
      : mode === "cpu"
        ? turn === humanColor
          ? `내 차례 (${humanColor === 1 ? "흑" : "백"})`
          : "컴퓨터가 생각 중…"
        : `${turn === 1 ? "흑" : "백"} 차례`;

  const pos = (i: number) => PAD + i * CELL;
  const lineSet = new Set(line ?? []);

  return (
    <ToolLayout title="오목" description="컴퓨터나 친구와 15×15 판에서 오목을 둡니다">
      <div className="grid lg:grid-cols-[1fr_260px] gap-4">
        <Card className="p-3 sm:p-4 gap-3 items-center">
          <div className="text-base font-semibold" aria-live="polite">
            {status}
          </div>
          <svg
            viewBox={`0 0 ${VIEW} ${VIEW}`}
            className="w-full max-w-[520px] rounded-lg select-none touch-manipulation"
            style={{ background: "#e8c07d" }}
            role="grid"
            aria-label="오목판"
          >
            {Array.from({ length: SIZE }, (_, i) => (
              <g key={i} stroke="#5b4320" strokeWidth={1}>
                <line x1={pos(0)} y1={pos(i)} x2={pos(SIZE - 1)} y2={pos(i)} />
                <line x1={pos(i)} y1={pos(0)} x2={pos(i)} y2={pos(SIZE - 1)} />
              </g>
            ))}
            {STARS.map(([x, y]) => (
              <circle key={`${x}-${y}`} cx={pos(x)} cy={pos(y)} r={3.5} fill="#5b4320" />
            ))}
            {board.map((s, i) => {
              const x = i % SIZE;
              const y = Math.floor(i / SIZE);
              return (
                <g key={i}>
                  {s !== 0 && (
                    <circle
                      cx={pos(x)}
                      cy={pos(y)}
                      r={CELL * 0.44}
                      fill={s === 1 ? "#111" : "#fafafa"}
                      stroke={lineSet.has(i) ? "#e11d48" : s === 1 ? "#000" : "#999"}
                      strokeWidth={lineSet.has(i) ? 3 : 1}
                    />
                  )}
                  {i === last && <circle cx={pos(x)} cy={pos(y)} r={4} fill="#e11d48" />}
                  <rect
                    x={pos(x) - CELL / 2}
                    y={pos(y) - CELL / 2}
                    width={CELL}
                    height={CELL}
                    fill="transparent"
                    className={!s && !over && !cpuTurn ? "cursor-pointer hover:fill-black/10" : ""}
                    onClick={() => place(i)}
                    role="gridcell"
                    aria-label={`${x + 1}열 ${y + 1}행 ${s === 1 ? "흑" : s === 2 ? "백" : "빈칸"}`}
                  />
                </g>
              );
            })}
          </svg>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={undo} disabled={!moves.length || thinking}>
              <Undo2 className="h-4 w-4" />
              무르기
            </Button>
            <Button size="sm" onClick={() => restart()}>
              <RotateCcw className="h-4 w-4" />새 게임
            </Button>
          </div>
        </Card>

        <Card className="p-4 gap-4">
          <div>
            <div className="text-sm font-medium mb-2">상대</div>
            <div className="flex gap-2">
              {(["cpu", "local"] as const).map((m) => (
                <Button
                  key={m}
                  size="sm"
                  variant={mode === m ? "default" : "outline"}
                  onClick={() => {
                    setMode(m);
                    setMoves([]);
                  }}
                >
                  {m === "cpu" ? "컴퓨터" : "둘이서"}
                </Button>
              ))}
            </div>
          </div>
          {mode === "cpu" && (
            <>
              <div>
                <div className="text-sm font-medium mb-2">난이도</div>
                <div className="flex gap-2">
                  {(["easy", "normal", "hard"] as const).map((l) => (
                    <Button
                      key={l}
                      size="sm"
                      variant={level === l ? "default" : "outline"}
                      onClick={() => {
                        setLevel(l);
                        setMoves([]);
                      }}
                    >
                      {LEVEL_LABEL[l]}
                    </Button>
                  ))}
                </div>
              </div>
              <div>
                <div className="text-sm font-medium mb-2">내 돌</div>
                <div className="flex gap-2">
                  <Button size="sm" variant={humanColor === 1 ? "default" : "outline"} onClick={() => restart(1)}>
                    흑 (먼저)
                  </Button>
                  <Button size="sm" variant={humanColor === 2 ? "default" : "outline"} onClick={() => restart(2)}>
                    백 (나중)
                  </Button>
                </div>
              </div>
              <div className="text-sm">
                <div className="font-medium mb-1">내 전적</div>
                <ul className="space-y-0.5 text-muted-foreground tabular-nums">
                  {(["easy", "normal", "hard"] as const).map((l) => (
                    <li key={l}>
                      {LEVEL_LABEL[l]}: {score[l].win}승 {score[l].lose}패
                    </li>
                  ))}
                </ul>
              </div>
            </>
          )}
          <p className="text-xs text-muted-foreground">
            자유룰이에요. 가로·세로·대각선으로 같은 색 돌을 5개 이상 먼저 이으면 이깁니다(삼삼·사사 금수 없음). 전적은 이
            브라우저에만 저장돼요.
          </p>
        </Card>
      </div>
    </ToolLayout>
  );
}

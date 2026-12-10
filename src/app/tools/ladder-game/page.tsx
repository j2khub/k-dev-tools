"use client";

import { useMemo, useState } from "react";
import { ToolLayout } from "@/components/ToolLayout";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { randomInt, shuffle } from "@/lib/games/random";
import { Eye, Minus, Plus, RotateCcw, Shuffle } from "lucide-react";

const MIN = 2;
const MAX = 12;
const ROWS = 12;
const COLORS = ["#e11d48", "#2563eb", "#16a34a", "#d97706", "#9333ea", "#0891b2", "#db2777", "#65a30d", "#ea580c", "#4f46e5", "#0d9488", "#b91c1c"];

interface Ladder {
  /** rungs[row][gap] = gap 번째 세로줄과 gap+1 번째 세로줄 사이 가로줄 */
  rungs: boolean[][];
  /** 결과 칸 순서를 섞은 것. bottom[i] = i 번째 아래 칸에 놓인 결과의 원래 인덱스 */
  bottom: number[];
}

function buildLadder(n: number): Ladder {
  const rungs: boolean[][] = [];
  for (let r = 0; r < ROWS; r++) {
    const row: boolean[] = [];
    for (let g = 0; g < n - 1; g++) {
      // 바로 옆 칸과 붙은 가로줄은 만들지 않는다
      row.push(!row[g - 1] && randomInt(100) < 45);
    }
    rungs.push(row);
  }
  // 결과 칸을 고르게 섞으므로, 사다리 모양과 상관없이 누가 어떤 결과를 받을지는 모두 같은 확률이다
  return { rungs, bottom: shuffle(Array.from({ length: n }, (_, i) => i)) };
}

/** 위쪽 column 에서 출발해 도착하는 아래 칸과 지나간 점들. */
function trace(ladder: Ladder, start: number) {
  let col = start;
  const points: [number, number][] = [[col, 0]];
  ladder.rungs.forEach((row, r) => {
    const y = r + 1;
    points.push([col, y]);
    if (row[col]) col += 1;
    else if (row[col - 1]) col -= 1;
    points.push([col, y]);
  });
  points.push([col, ROWS + 1]);
  return { end: col, points };
}

export default function LadderGamePage() {
  const [count, setCount] = useState(4);
  const [players, setPlayers] = useState<string[]>(["철수", "영희", "민수", "지영"]);
  const [results, setResults] = useState<string[]>(["당첨", "꽝", "꽝", "꽝"]);
  const [ladder, setLadder] = useState<Ladder | null>(null);
  const [revealed, setRevealed] = useState<number[]>([]);

  const resize = (n: number) => {
    const next = Math.min(MAX, Math.max(MIN, n));
    setCount(next);
    setPlayers((p) => Array.from({ length: next }, (_, i) => p[i] ?? `참가자${i + 1}`));
    setResults((r) => Array.from({ length: next }, (_, i) => r[i] ?? "꽝"));
    setLadder(null);
    setRevealed([]);
  };

  const start = () => {
    setLadder(buildLadder(count));
    setRevealed([]);
  };

  const paths = useMemo(
    () => (ladder ? Array.from({ length: count }, (_, i) => trace(ladder, i)) : []),
    [ladder, count],
  );

  // SVG 좌표
  const colGap = 60;
  const rowGap = 24;
  const width = colGap * count;
  const height = rowGap * (ROWS + 1);
  const x = (c: number) => colGap / 2 + c * colGap;
  const y = (r: number) => r * rowGap;

  const resultAt = (bottomCol: number) => ladder ? results[ladder.bottom[bottomCol]] || "(빈칸)" : "";
  const revealedEnds = new Set(revealed.map((i) => paths[i]?.end));

  return (
    <ToolLayout title="사다리타기" description="참가자와 결과를 넣고 사다리를 타서 공정하게 정합니다">
      <div className="space-y-4">
        <Card className="p-4 gap-4">
          <div className="flex items-center gap-3">
            <span className="text-sm font-medium">인원</span>
            <Button size="icon-sm" variant="outline" onClick={() => resize(count - 1)} disabled={count <= MIN} aria-label="인원 줄이기">
              <Minus />
            </Button>
            <span className="w-8 text-center tabular-nums font-semibold">{count}</span>
            <Button size="icon-sm" variant="outline" onClick={() => resize(count + 1)} disabled={count >= MAX} aria-label="인원 늘리기">
              <Plus />
            </Button>
            <span className="text-xs text-muted-foreground">최대 {MAX}명</span>
          </div>
          <div className="grid sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <div className="text-sm font-medium">참가자</div>
              {players.map((p, i) => (
                <input
                  key={i}
                  value={p}
                  maxLength={10}
                  onChange={(e) => {
                    setPlayers(players.map((v, j) => (j === i ? e.target.value : v)));
                    setLadder(null);
                  }}
                  className="w-full px-2 py-1.5 text-sm border rounded-md bg-transparent"
                  aria-label={`참가자 ${i + 1}`}
                />
              ))}
            </div>
            <div className="space-y-2">
              <div className="text-sm font-medium">결과</div>
              {results.map((r, i) => (
                <input
                  key={i}
                  value={r}
                  maxLength={10}
                  onChange={(e) => {
                    setResults(results.map((v, j) => (j === i ? e.target.value : v)));
                    setLadder(null);
                  }}
                  className="w-full px-2 py-1.5 text-sm border rounded-md bg-transparent"
                  aria-label={`결과 ${i + 1}`}
                />
              ))}
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button onClick={start}>
              <Shuffle className="h-4 w-4" />
              {ladder ? "사다리 다시 만들기" : "사다리 만들기"}
            </Button>
            {ladder && (
              <>
                <Button variant="outline" onClick={() => setRevealed(players.map((_, i) => i))}>
                  <Eye className="h-4 w-4" />
                  전체 결과 보기
                </Button>
                <Button variant="ghost" onClick={() => setRevealed([])}>
                  <RotateCcw className="h-4 w-4" />
                  가리기
                </Button>
              </>
            )}
          </div>
        </Card>

        {ladder && (
          <Card className="p-4 gap-3 overflow-x-auto">
            <p className="text-sm text-muted-foreground">참가자 이름을 누르면 사다리를 따라 내려가요.</p>
            <div style={{ width, minWidth: width }} className="mx-auto">
              <div className="flex">
                {players.map((p, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => setRevealed((r) => (r.includes(i) ? r : [...r, i]))}
                    className="text-xs sm:text-sm font-medium truncate px-1 py-1.5 rounded-md hover:bg-accent"
                    style={{ width: colGap, color: revealed.includes(i) ? COLORS[i % COLORS.length] : undefined }}
                  >
                    {p || `참가자${i + 1}`}
                  </button>
                ))}
              </div>
              <svg width={width} height={height} className="block" role="img" aria-label="사다리">
                {Array.from({ length: count }, (_, c) => (
                  <line key={`v${c}`} x1={x(c)} y1={0} x2={x(c)} y2={height} stroke="currentColor" strokeOpacity={0.35} strokeWidth={3} />
                ))}
                {ladder.rungs.map((row, r) =>
                  row.map((on, g) =>
                    on ? (
                      <line key={`h${r}-${g}`} x1={x(g)} y1={y(r + 1)} x2={x(g + 1)} y2={y(r + 1)} stroke="currentColor" strokeOpacity={0.35} strokeWidth={3} />
                    ) : null,
                  ),
                )}
                {revealed.map((i) => {
                  const pts = paths[i].points.map(([c, r]) => `${x(c)},${y(r)}`).join(" ");
                  return (
                    <polyline
                      key={`p${i}`}
                      points={pts}
                      fill="none"
                      stroke={COLORS[i % COLORS.length]}
                      strokeWidth={4}
                      strokeLinejoin="round"
                      pathLength={1}
                      strokeDasharray={1}
                      className="ladder-path"
                    />
                  );
                })}
              </svg>
              <div className="flex">
                {Array.from({ length: count }, (_, c) => {
                  const who = revealed.find((i) => paths[i]?.end === c);
                  return (
                    <div
                      key={c}
                      className={`text-xs sm:text-sm text-center truncate px-1 py-1.5 rounded-md ${revealedEnds.has(c) ? "font-semibold" : "text-muted-foreground"}`}
                      style={{ width: colGap, color: who !== undefined ? COLORS[who % COLORS.length] : undefined }}
                    >
                      {revealedEnds.has(c) ? resultAt(c) : "?"}
                    </div>
                  );
                })}
              </div>
            </div>
            {revealed.length > 0 && (
              <ul className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-sm pt-2 border-t">
                {revealed.map((i) => (
                  <li key={i}>
                    <span className="font-medium" style={{ color: COLORS[i % COLORS.length] }}>
                      {players[i] || `참가자${i + 1}`}
                    </span>{" "}
                    → {resultAt(paths[i].end)}
                  </li>
                ))}
              </ul>
            )}
          </Card>
        )}

        <p className="text-xs text-muted-foreground">
          사다리를 만들 때 아래 결과 칸의 순서도 무작위로 섞어 가려 둡니다. 그래서 누가 어떤 결과를 받을지는 사다리
          모양과 상관없이 모두 같은 확률이에요. 입력한 내용은 서버로 보내지 않습니다.
        </p>
      </div>
      <style>{`
        .ladder-path { stroke-dashoffset: 1; animation: ladder-draw 1.6s ease-in-out forwards; }
        @keyframes ladder-draw { to { stroke-dashoffset: 0; } }
        @media (prefers-reduced-motion: reduce) { .ladder-path { animation: none; stroke-dashoffset: 0; } }
      `}</style>
    </ToolLayout>
  );
}

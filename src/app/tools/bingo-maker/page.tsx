"use client";

import { useState } from "react";
import { ToolLayout } from "@/components/ToolLayout";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { shuffle } from "@/lib/games/random";
import { Check, Copy, Grid3x3, RotateCcw } from "lucide-react";

const SIZES = [3, 4, 5] as const;
type Size = (typeof SIZES)[number];
type Mode = "number" | "word";
const FREE = "FREE";

function parseWords(text: string): string[] {
  return [...new Set(text.split(/[\n,]/).map((s) => s.trim()).filter(Boolean))];
}

/** 가로·세로·대각선 중 모두 표시된 줄의 수. */
function countLines(marked: boolean[], size: number): number {
  const at = (r: number, c: number) => marked[r * size + c];
  let lines = 0;
  for (let i = 0; i < size; i++) {
    if (Array.from({ length: size }, (_, k) => at(i, k)).every(Boolean)) lines++;
    if (Array.from({ length: size }, (_, k) => at(k, i)).every(Boolean)) lines++;
  }
  if (Array.from({ length: size }, (_, k) => at(k, k)).every(Boolean)) lines++;
  if (Array.from({ length: size }, (_, k) => at(k, size - 1 - k)).every(Boolean)) lines++;
  return lines;
}

export default function BingoMakerPage() {
  const [size, setSize] = useState<Size>(5);
  const [mode, setMode] = useState<Mode>("number");
  const [maxNumber, setMaxNumber] = useState(50);
  const [wordsText, setWordsText] = useState("");
  const [freeCenter, setFreeCenter] = useState(true);
  const [board, setBoard] = useState<string[] | null>(null);
  const [marked, setMarked] = useState<boolean[]>([]);
  const [copied, setCopied] = useState(false);

  const cells = size * size;
  const useFree = freeCenter && size % 2 === 1;
  const needed = useFree ? cells - 1 : cells;
  const words = parseWords(wordsText);
  const pool =
    mode === "number" ? Array.from({ length: maxNumber }, (_, i) => String(i + 1)) : words;
  const enough = pool.length >= needed;

  const generate = () => {
    if (!enough) return;
    const picked = shuffle(pool).slice(0, needed);
    const center = Math.floor(cells / 2);
    const next = useFree ? [...picked.slice(0, center), FREE, ...picked.slice(center)] : picked;
    setBoard(next);
    setMarked(next.map((v) => v === FREE));
    setCopied(false);
  };

  const toggle = (i: number) => {
    if (!board || board[i] === FREE) return;
    const next = marked.slice();
    next[i] = !next[i];
    setMarked(next);
  };

  const copy = async () => {
    if (!board) return;
    const n = Math.round(Math.sqrt(board.length));
    const rows = Array.from({ length: n }, (_, r) =>
      board
        .slice(r * n, r * n + n)
        .map((v) => (v === FREE ? "무료" : v))
        .join("\t"),
    );
    await navigator.clipboard.writeText(rows.join("\n"));
    setCopied(true);
  };

  const boardSize = board ? Math.round(Math.sqrt(board.length)) : size;
  const lines = board ? countLines(marked, boardSize) : 0;

  return (
    <ToolLayout title="빙고판 만들기" description="숫자나 낱말로 무작위 빙고판을 만들고 칸을 눌러 표시합니다">
      <div className="space-y-4">
        <Card className="p-4 gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-sm font-medium w-12">크기</span>
            {SIZES.map((s) => (
              <Button key={s} size="sm" variant={size === s ? "default" : "outline"} onClick={() => setSize(s)}>
                {s}×{s}
              </Button>
            ))}
            {size % 2 === 1 && (
              <label className="flex items-center gap-1.5 text-sm ml-2">
                <input type="checkbox" checked={freeCenter} onChange={(e) => setFreeCenter(e.target.checked)} />
                가운데 무료 칸
              </label>
            )}
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-sm font-medium w-12">내용</span>
            <Button size="sm" variant={mode === "number" ? "default" : "outline"} onClick={() => setMode("number")}>
              숫자
            </Button>
            <Button size="sm" variant={mode === "word" ? "default" : "outline"} onClick={() => setMode("word")}>
              낱말 직접 입력
            </Button>
          </div>
          {mode === "number" ? (
            <div className="flex items-center gap-2 text-sm">
              <span>1부터</span>
              <input
                type="number"
                min={needed}
                max={999}
                value={maxNumber}
                onChange={(e) => setMaxNumber(Math.max(1, Math.min(999, Number(e.target.value) || 1)))}
                className="w-20 px-2 py-1 border rounded-md bg-transparent tabular-nums"
                aria-label="가장 큰 숫자"
              />
              <span>까지 중에서 뽑기</span>
            </div>
          ) : (
            <div className="space-y-1">
              <Textarea
                rows={4}
                value={wordsText}
                onChange={(e) => setWordsText(e.target.value)}
                placeholder="줄바꿈이나 쉼표로 낱말을 넣으세요 (예: 사과, 바다, 기차 …)"
              />
              <div className="text-xs text-muted-foreground">
                {words.length}개 입력 · {needed}개 이상 필요
              </div>
            </div>
          )}
          <div className="flex flex-wrap items-center gap-2">
            <Button onClick={generate} disabled={!enough}>
              <Grid3x3 className="h-4 w-4" />
              {board ? "새로 만들기" : "빙고판 만들기"}
            </Button>
            {!enough && <span className="text-sm text-muted-foreground">칸을 채우려면 {needed}개가 필요해요</span>}
          </div>
        </Card>

        {board && (
          <Card className="p-4 gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-lg font-bold">{lines}줄 빙고</span>
              <span className="ml-auto" />
              <Button size="sm" variant="ghost" onClick={() => setMarked(board.map((v) => v === FREE))}>
                <RotateCcw className="h-4 w-4" />
                표시 지우기
              </Button>
              <Button size="sm" variant="ghost" onClick={copy}>
                {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                {copied ? "복사됨" : "복사"}
              </Button>
            </div>
            <div
              className="grid gap-1.5 mx-auto w-full"
              style={{ gridTemplateColumns: `repeat(${boardSize}, minmax(0, 1fr))`, maxWidth: boardSize * 100 }}
            >
              {board.map((v, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => toggle(i)}
                  className={`aspect-square rounded-lg border-2 p-1 flex items-center justify-center text-center font-semibold break-keep leading-tight transition-colors ${
                    v === FREE
                      ? "bg-amber-400/30 border-amber-500 text-sm"
                      : marked[i]
                        ? "bg-primary text-primary-foreground border-primary"
                        : "bg-card hover:bg-accent"
                  } ${mode === "number" && v !== FREE ? "text-xl sm:text-2xl tabular-nums" : "text-sm sm:text-base"}`}
                >
                  {v === FREE ? "무료" : v}
                </button>
              ))}
            </div>
            <p className="text-xs text-muted-foreground text-center">
              불린 칸을 누르면 표시돼요. 다시 누르면 지워져요.
            </p>
          </Card>
        )}
      </div>
    </ToolLayout>
  );
}

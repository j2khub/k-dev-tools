"use client";

import { useState } from "react";
import { ToolLayout } from "@/components/ToolLayout";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useCopyToClipboard } from "@/hooks/useCopyToClipboard";
import { shuffle } from "@/lib/games/random";
import { Check, Copy, RefreshCw } from "lucide-react";

const NUMBERS = Array.from({ length: 45 }, (_, i) => i + 1);

/** 번호 구간별 공 색 (1–10 노랑, 11–20 파랑, 21–30 빨강, 31–40 회색, 41–45 초록) */
function ballClass(n: number): string {
  if (n <= 10) return "bg-amber-400 text-amber-950";
  if (n <= 20) return "bg-sky-500 text-white";
  if (n <= 30) return "bg-rose-500 text-white";
  if (n <= 40) return "bg-zinc-500 text-white";
  return "bg-emerald-500 text-white";
}

type Pick = "fixed" | "excluded" | undefined;

export default function LottoGeneratorPage() {
  const [sets, setSets] = useState(5);
  const [marks, setMarks] = useState<Record<number, Pick>>({});
  const [result, setResult] = useState<number[][]>([]);
  const [error, setError] = useState<string | null>(null);
  const { copied, copy } = useCopyToClipboard();

  const fixed = NUMBERS.filter((n) => marks[n] === "fixed");
  const excluded = NUMBERS.filter((n) => marks[n] === "excluded");

  const cycle = (n: number) => {
    const next: Pick = marks[n] === undefined ? "fixed" : marks[n] === "fixed" ? "excluded" : undefined;
    if (next === "fixed" && fixed.length >= 5) {
      setError("고정 번호는 5개까지 정할 수 있어요.");
      setMarks({ ...marks, [n]: "excluded" });
      return;
    }
    setError(null);
    setMarks({ ...marks, [n]: next });
  };

  const generate = () => {
    const pool = NUMBERS.filter((n) => marks[n] === undefined);
    const need = 6 - fixed.length;
    if (pool.length < need) {
      setError("제외한 번호가 너무 많아 6개를 채울 수 없어요.");
      return;
    }
    setError(null);
    setResult(
      Array.from({ length: sets }, () => [...fixed, ...shuffle(pool).slice(0, need)].sort((a, b) => a - b)),
    );
  };

  const text = result.map((r, i) => `${String.fromCharCode(65 + i)}: ${r.join(", ")}`).join("\n");

  return (
    <ToolLayout
      title="로또 번호 생성기"
      description="1부터 45까지 숫자 중 6개를 무작위로 뽑습니다. 고정·제외 번호를 정할 수 있습니다"
    >
      <div className="space-y-4">
        <Card className="p-4 gap-4">
          <div className="flex flex-wrap items-center gap-3">
            <span className="text-sm font-medium">게임 수</span>
            {[1, 3, 5, 10].map((n) => (
              <Button key={n} size="sm" variant={sets === n ? "default" : "outline"} onClick={() => setSets(n)}>
                {n}게임
              </Button>
            ))}
          </div>
          <div>
            <div className="text-sm font-medium mb-2">
              번호를 누르면 <span className="text-primary">고정</span> → <span className="text-rose-600">제외</span> → 해제
              순서로 바뀌어요
            </div>
            <div className="grid grid-cols-9 gap-1.5 max-w-md">
              {NUMBERS.map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => cycle(n)}
                  aria-pressed={marks[n] !== undefined}
                  aria-label={`${n}번 ${marks[n] === "fixed" ? "고정" : marks[n] === "excluded" ? "제외" : ""}`}
                  className={`aspect-square rounded-md text-xs sm:text-sm tabular-nums border transition-colors ${
                    marks[n] === "fixed"
                      ? "bg-primary text-primary-foreground border-primary"
                      : marks[n] === "excluded"
                        ? "bg-rose-500/10 text-rose-600 line-through border-rose-300"
                        : "hover:bg-accent"
                  }`}
                >
                  {n}
                </button>
              ))}
            </div>
            <div className="text-xs text-muted-foreground mt-2">
              고정 {fixed.length}개 · 제외 {excluded.length}개
              {(fixed.length > 0 || excluded.length > 0) && (
                <button type="button" className="ml-2 underline" onClick={() => setMarks({})}>
                  모두 해제
                </button>
              )}
            </div>
          </div>
          <div className="flex gap-2">
            <Button onClick={generate}>
              <RefreshCw className="h-4 w-4" />
              번호 뽑기
            </Button>
            <Button variant="outline" onClick={() => copy(text)} disabled={!result.length}>
              {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
              {copied ? "복사됨" : "복사"}
            </Button>
          </div>
          {error && <p className="text-sm text-rose-600">{error}</p>}
        </Card>

        {result.length > 0 && (
          <Card className="p-4 gap-3">
            {result.map((row, i) => (
              <div key={i} className="flex items-center gap-2 sm:gap-3">
                <span className="w-5 text-sm font-semibold text-muted-foreground">{String.fromCharCode(65 + i)}</span>
                {row.map((n) => (
                  <span
                    key={n}
                    className={`w-9 h-9 sm:w-10 sm:h-10 rounded-full flex items-center justify-center font-bold tabular-nums shadow-sm ${ballClass(n)}`}
                  >
                    {n}
                  </span>
                ))}
              </div>
            ))}
          </Card>
        )}

        <p className="text-xs text-muted-foreground">
          재미로 쓰는 무작위 생성기예요. 어떤 조합이든 1등 당첨 확률은 같습니다(8,145,060분의 1). 번호는 브라우저의
          암호학적 난수로 뽑고 서버로 보내지 않아요.
        </p>
      </div>
    </ToolLayout>
  );
}

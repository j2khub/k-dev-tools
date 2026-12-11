"use client";

import { useEffect, useRef, useState } from "react";
import { ToolLayout } from "@/components/ToolLayout";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { randomInt } from "@/lib/games/random";
import { Coins, Dice1, Dice2, Dice3, Dice4, Dice5, Dice6, Trash2 } from "lucide-react";

const D6_ICONS = [Dice1, Dice2, Dice3, Dice4, Dice5, Dice6];
const FACES = [4, 6, 8, 10, 12, 20] as const;
type Mode = "dice" | "coin";

interface Roll {
  id: number;
  mode: Mode;
  faces: number;
  values: number[];
}

export default function DiceCoinPage() {
  const [mode, setMode] = useState<Mode>("dice");
  const [count, setCount] = useState(2);
  const [faces, setFaces] = useState<number>(6);
  const [current, setCurrent] = useState<Roll | null>(null);
  const [rolling, setRolling] = useState(false);
  const [history, setHistory] = useState<Roll[]>([]);
  const timer = useRef<number | null>(null);
  const idRef = useRef(0);

  useEffect(
    () => () => {
      if (timer.current) window.clearInterval(timer.current);
    },
    [],
  );

  const sides = mode === "coin" ? 2 : faces;
  const maxCount = mode === "coin" ? 10 : 6;

  const roll = () => {
    if (rolling) return;
    setRolling(true);
    let ticks = 0;
    const make = () => Array.from({ length: count }, () => randomInt(sides) + 1);
    // 잠깐 굴러가는 모습을 보여 준 뒤 마지막 값을 결과로 쓴다
    timer.current = window.setInterval(() => {
      ticks++;
      const values = make();
      if (ticks < 8) {
        setCurrent({ id: -1, mode, faces: sides, values });
        return;
      }
      window.clearInterval(timer.current!);
      idRef.current += 1;
      const result = { id: idRef.current, mode, faces: sides, values };
      setCurrent(result);
      setHistory((h) => [result, ...h].slice(0, 12));
      setRolling(false);
    }, 60);
  };

  const sum = current ? current.values.reduce((a, b) => a + b, 0) : 0;
  const heads = current ? current.values.filter((v) => v === 1).length : 0;

  const describe = (r: Roll) =>
    r.mode === "coin"
      ? `동전 ${r.values.length}개: 앞 ${r.values.filter((v) => v === 1).length} · 뒤 ${r.values.filter((v) => v === 2).length}`
      : `${r.faces}면 ${r.values.length}개: ${r.values.join(", ")}${r.values.length > 1 ? ` (합 ${r.values.reduce((a, b) => a + b, 0)})` : ""}`;

  return (
    <ToolLayout title="주사위·동전 던지기" description="주사위를 굴리거나 동전을 던져 무작위로 결과를 정합니다">
      <div className="space-y-4">
        <Card className="p-4 gap-3">
          <div className="flex flex-wrap gap-2">
            <Button
              variant={mode === "dice" ? "default" : "outline"}
              onClick={() => {
                setMode("dice");
                setCurrent(null);
                setCount(Math.min(count, 6));
              }}
            >
              <Dice5 className="h-4 w-4" />
              주사위
            </Button>
            <Button
              variant={mode === "coin" ? "default" : "outline"}
              onClick={() => {
                setMode("coin");
                setCurrent(null);
              }}
            >
              <Coins className="h-4 w-4" />
              동전
            </Button>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-sm font-medium w-12">개수</span>
            {Array.from({ length: maxCount }, (_, i) => i + 1).map((n) => (
              <Button key={n} size="sm" variant={count === n ? "default" : "outline"} onClick={() => setCount(n)}>
                {n}
              </Button>
            ))}
          </div>
          {mode === "dice" && (
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-sm font-medium w-12">면 수</span>
              {FACES.map((f) => (
                <Button key={f} size="sm" variant={faces === f ? "default" : "outline"} onClick={() => setFaces(f)}>
                  {f}면
                </Button>
              ))}
            </div>
          )}
        </Card>

        <Card className="p-6 items-center gap-4 min-h-56 justify-center">
          {current ? (
            <>
              <div className="flex flex-wrap justify-center gap-3">
                {current.values.map((v, i) => {
                  if (current.mode === "coin") {
                    return (
                      <div
                        key={i}
                        className={`w-16 h-16 rounded-full border-4 flex items-center justify-center text-lg font-bold ${
                          v === 1
                            ? "bg-amber-400/80 border-amber-500 text-amber-950"
                            : "bg-slate-300 border-slate-400 text-slate-800"
                        }`}
                      >
                        {v === 1 ? "앞" : "뒤"}
                      </div>
                    );
                  }
                  if (current.faces === 6) {
                    const Icon = D6_ICONS[v - 1];
                    return <Icon key={i} className="h-16 w-16" strokeWidth={1.5} />;
                  }
                  return (
                    <div
                      key={i}
                      className="w-16 h-16 rounded-xl border-2 flex items-center justify-center text-2xl font-bold tabular-nums"
                    >
                      {v}
                    </div>
                  );
                })}
              </div>
              {!rolling && (
                <div className="text-lg font-medium tabular-nums">
                  {current.mode === "coin"
                    ? `앞 ${heads} · 뒤 ${current.values.length - heads}`
                    : current.values.length > 1
                      ? `합계 ${sum}`
                      : `${sum}`}
                </div>
              )}
            </>
          ) : (
            <p className="text-sm text-muted-foreground">아래 버튼을 눌러 {mode === "coin" ? "던져" : "굴려"} 보세요</p>
          )}
          <Button size="lg" onClick={roll} disabled={rolling}>
            {mode === "coin" ? "동전 던지기" : "주사위 굴리기"}
          </Button>
        </Card>

        {history.length > 0 && (
          <Card className="p-4 gap-2">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium">최근 기록</span>
              <Button size="sm" variant="ghost" onClick={() => setHistory([])}>
                <Trash2 className="h-4 w-4" />
                지우기
              </Button>
            </div>
            <ul className="text-sm text-muted-foreground space-y-1 tabular-nums">
              {history.map((r) => (
                <li key={r.id}>{describe(r)}</li>
              ))}
            </ul>
          </Card>
        )}
      </div>
    </ToolLayout>
  );
}

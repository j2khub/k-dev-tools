"use client";

import { useEffect, useRef, useState } from "react";
import { ToolLayout } from "@/components/ToolLayout";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { randomInt } from "@/lib/games/random";
import { useRecord } from "@/lib/games/useRecord";
import { RotateCcw, Trophy } from "lucide-react";

const HANDS = [
  { name: "가위", emoji: "✌️" },
  { name: "바위", emoji: "✊" },
  { name: "보", emoji: "🖐️" },
];
type Outcome = "win" | "draw" | "lose";
const OUTCOME_TEXT: Record<Outcome, string> = { win: "이겼어요!", draw: "비겼어요", lose: "졌어요" };

/** 0 가위, 1 바위, 2 보. 내 손이 상대 손을 이기면 win. */
function judge(me: number, cpu: number): Outcome {
  if (me === cpu) return "draw";
  return (me - cpu + 3) % 3 === 1 ? "win" : "lose";
}

export default function RockPaperScissorsPage() {
  const [me, setMe] = useState<number | null>(null);
  const [cpu, setCpu] = useState<number | null>(null);
  const [shaking, setShaking] = useState(false);
  const [score, setScore] = useState({ win: 0, draw: 0, lose: 0 });
  const [streak, setStreak] = useState(0);
  const [best, setBest] = useRecord<number>("rps-best-streak", 0);
  const timer = useRef<number | null>(null);

  useEffect(
    () => () => {
      if (timer.current) window.clearTimeout(timer.current);
    },
    [],
  );

  const play = (hand: number) => {
    if (shaking) return;
    setMe(hand);
    setCpu(null);
    setShaking(true);
    timer.current = window.setTimeout(() => {
      // 컴퓨터는 내 선택과 상관없이 셋 중 하나를 고르게 뽑는다
      const c = randomInt(3);
      const o = judge(hand, c);
      setCpu(c);
      setShaking(false);
      setScore((s) => ({ ...s, [o]: s[o] + 1 }));
      if (o === "win") {
        const next = streak + 1;
        setStreak(next);
        if (next > best) setBest(next);
      } else if (o === "lose") {
        setStreak(0);
      }
    }, 700);
  };

  const outcome = me !== null && cpu !== null ? judge(me, cpu) : null;
  const games = score.win + score.draw + score.lose;

  return (
    <ToolLayout title="가위바위보" description="컴퓨터와 가위바위보를 하며 연승 기록에 도전합니다">
      <div className="space-y-4">
        <Card className="p-4 gap-2">
          <div className="flex flex-wrap items-center gap-4 text-sm tabular-nums">
            <span className="text-emerald-600">승 {score.win}</span>
            <span>무 {score.draw}</span>
            <span className="text-rose-600">패 {score.lose}</span>
            {games > 0 && <span className="text-muted-foreground">승률 {Math.round((score.win / games) * 100)}%</span>}
            <span>현재 {streak}연승</span>
            <span className="ml-auto text-muted-foreground flex items-center gap-1">
              <Trophy className="h-4 w-4" />
              최고 {best}연승
            </span>
          </div>
        </Card>

        <Card className="p-6 gap-6 items-center">
          <div className="grid grid-cols-2 gap-8 text-center w-full max-w-sm">
            <div>
              <div className="text-sm text-muted-foreground mb-2">나</div>
              <div className="text-6xl sm:text-7xl h-24 flex items-center justify-center">
                {me !== null ? HANDS[me].emoji : "❔"}
              </div>
            </div>
            <div>
              <div className="text-sm text-muted-foreground mb-2">컴퓨터</div>
              <div
                className={`text-6xl sm:text-7xl h-24 flex items-center justify-center ${shaking ? "animate-bounce" : ""}`}
              >
                {shaking ? "✊" : cpu !== null ? HANDS[cpu].emoji : "❔"}
              </div>
            </div>
          </div>
          <div
            className={`text-xl font-bold h-7 ${
              outcome === "win" ? "text-emerald-600" : outcome === "lose" ? "text-rose-600" : ""
            }`}
          >
            {shaking ? "가위, 바위…" : outcome ? OUTCOME_TEXT[outcome] : "아래에서 하나를 고르세요"}
          </div>
          <div className="grid grid-cols-3 gap-3 w-full max-w-sm">
            {HANDS.map((h, i) => (
              <Button
                key={h.name}
                variant="outline"
                className="h-20 flex-col gap-1 text-base"
                onClick={() => play(i)}
                disabled={shaking}
              >
                <span className="text-3xl">{h.emoji}</span>
                {h.name}
              </Button>
            ))}
          </div>
          {games > 0 && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                setScore({ win: 0, draw: 0, lose: 0 });
                setStreak(0);
                setMe(null);
                setCpu(null);
              }}
            >
              <RotateCcw className="h-4 w-4" />
              점수 초기화
            </Button>
          )}
        </Card>
      </div>
    </ToolLayout>
  );
}

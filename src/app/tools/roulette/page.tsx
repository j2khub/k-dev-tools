"use client";

import { useState } from "react";
import { ToolLayout } from "@/components/ToolLayout";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { randomFloat, weightedIndex } from "@/lib/games/random";
import { Plus, Trash2, Disc3 } from "lucide-react";

const MAX_ITEMS = 20;
const PALETTE = ["#f43f5e", "#3b82f6", "#22c55e", "#f59e0b", "#a855f7", "#06b6d4", "#ec4899", "#84cc16", "#f97316", "#6366f1"];
const SPIN_MS = 4500;

interface Item {
  label: string;
  weight: number;
}

const R = 150;
const C = 160;

function point(angleDeg: number, radius: number): [number, number] {
  const a = (angleDeg * Math.PI) / 180;
  return [C + radius * Math.sin(a), C - radius * Math.cos(a)];
}

export default function RoulettePage() {
  const [items, setItems] = useState<Item[]>([
    { label: "치킨", weight: 1 },
    { label: "피자", weight: 1 },
    { label: "떡볶이", weight: 1 },
    { label: "햄버거", weight: 1 },
    { label: "초밥", weight: 1 },
  ]);
  const [rotation, setRotation] = useState(0);
  const [spinning, setSpinning] = useState(false);
  const [winner, setWinner] = useState<number | null>(null);
  const [removeWinner, setRemoveWinner] = useState(false);
  const [history, setHistory] = useState<string[]>([]);

  const valid = items.filter((it) => it.label.trim() && it.weight > 0);
  const total = valid.reduce((a, it) => a + it.weight, 0);

  // 각 칸의 시작·끝 각도 (12시 방향 0도, 시계 방향)
  const cumulative = valid.map((_, i) => valid.slice(0, i + 1).reduce((a, it) => a + it.weight, 0));
  const segments = valid.map((it, i) => ({
    ...it,
    start: ((cumulative[i] - it.weight) / total) * 360,
    end: (cumulative[i] / total) * 360,
    color: PALETTE[i % PALETTE.length],
  }));

  const spin = () => {
    if (spinning || segments.length < 2) return;
    const idx = weightedIndex(segments.map((s) => s.weight));
    const seg = segments[idx];
    // 당첨 칸 안쪽 아무 곳(가장자리 15%는 피함)이 12시 방향 바늘 아래로 오게 돌린다
    const landing = seg.start + (0.15 + randomFloat() * 0.7) * (seg.end - seg.start);
    const current = ((rotation % 360) + 360) % 360;
    const delta = (((360 - landing - current) % 360) + 360) % 360;
    setWinner(null);
    setSpinning(true);
    setRotation(rotation + 360 * 6 + delta);
    window.setTimeout(() => {
      setSpinning(false);
      setWinner(idx);
      setHistory((h) => [seg.label, ...h].slice(0, 10));
    }, SPIN_MS + 50);
  };

  const applyRemoval = () => {
    if (winner === null) return;
    const label = segments[winner].label;
    const pos = items.findIndex((it) => it.label === label);
    if (pos >= 0) setItems(items.filter((_, i) => i !== pos));
    setWinner(null);
  };

  const update = (i: number, patch: Partial<Item>) => {
    setItems(items.map((it, j) => (j === i ? { ...it, ...patch } : it)));
    setWinner(null);
  };

  return (
    <ToolLayout title="돌림판" description="항목을 넣고 돌림판을 돌려 하나를 뽑습니다. 가중치를 줄 수 있습니다">
      <div className="grid lg:grid-cols-[1fr_320px] gap-4">
        <Card className="p-4 gap-4 items-center">
          <div className="relative w-full max-w-[340px] aspect-square">
            {/* 바늘 */}
            <div className="absolute left-1/2 -translate-x-1/2 -top-1 z-10 w-0 h-0 border-l-[14px] border-r-[14px] border-t-[26px] border-l-transparent border-r-transparent border-t-foreground drop-shadow" />
            <svg
              viewBox="0 0 320 320"
              className="w-full h-full"
              style={{
                transform: `rotate(${rotation}deg)`,
                transition: spinning ? `transform ${SPIN_MS}ms cubic-bezier(0.15, 0.8, 0.15, 1)` : "none",
              }}
              role="img"
              aria-label="돌림판"
            >
              {segments.length === 1 && <circle cx={C} cy={C} r={R} fill={segments[0].color} />}
              {segments.length > 1 &&
                segments.map((s, i) => {
                  const [x1, y1] = point(s.start, R);
                  const [x2, y2] = point(s.end, R);
                  const large = s.end - s.start > 180 ? 1 : 0;
                  return (
                    <path
                      key={i}
                      d={`M${C},${C} L${x1},${y1} A${R},${R} 0 ${large} 1 ${x2},${y2} Z`}
                      fill={s.color}
                      stroke="white"
                      strokeWidth={2}
                    />
                  );
                })}
              {segments.map((s, i) => {
                const mid = (s.start + s.end) / 2;
                const [tx, ty] = point(mid, R * 0.62);
                const text = s.label.length > 8 ? `${s.label.slice(0, 7)}…` : s.label;
                return (
                  <text
                    key={`t${i}`}
                    x={tx}
                    y={ty}
                    fill="white"
                    fontSize={segments.length > 12 ? 11 : 14}
                    fontWeight={600}
                    textAnchor="middle"
                    dominantBaseline="middle"
                    transform={`rotate(${mid - 90} ${tx} ${ty})`}
                    style={{ paintOrder: "stroke", stroke: "rgba(0,0,0,0.25)", strokeWidth: 2 }}
                  >
                    {text}
                  </text>
                );
              })}
              <circle cx={C} cy={C} r={14} fill="white" stroke="#0002" />
            </svg>
          </div>
          <Button size="lg" onClick={spin} disabled={spinning || segments.length < 2}>
            <Disc3 className="h-5 w-5" />
            {spinning ? "돌아가는 중…" : "돌리기"}
          </Button>
          <div className="min-h-[3.5rem] text-center" aria-live="polite">
            {winner !== null && !spinning && (
              <>
                <div className="text-2xl font-bold" style={{ color: segments[winner]?.color }}>
                  {segments[winner]?.label}
                </div>
                {removeWinner && (
                  <Button size="sm" variant="outline" className="mt-2" onClick={applyRemoval}>
                    이 항목 빼고 다시 돌리기
                  </Button>
                )}
              </>
            )}
            {segments.length < 2 && <p className="text-sm text-muted-foreground">항목을 두 개 이상 넣어 주세요.</p>}
          </div>
        </Card>

        <Card className="p-4 gap-3">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium">항목 ({items.length}/{MAX_ITEMS})</span>
            <span className="text-xs text-muted-foreground">가중치 1~100</span>
          </div>
          <div className="space-y-2 max-h-[420px] overflow-y-auto pr-1">
            {items.map((it, i) => (
              <div key={i} className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full shrink-0" style={{ background: PALETTE[i % PALETTE.length] }} />
                <input
                  value={it.label}
                  maxLength={20}
                  disabled={spinning}
                  onChange={(e) => update(i, { label: e.target.value })}
                  className="flex-1 min-w-0 px-2 py-1.5 text-sm border rounded-md bg-transparent"
                  aria-label={`항목 ${i + 1}`}
                />
                <input
                  type="number"
                  min={1}
                  max={100}
                  value={it.weight}
                  disabled={spinning}
                  onChange={(e) => update(i, { weight: Math.min(100, Math.max(1, Math.floor(Number(e.target.value) || 1))) })}
                  className="w-16 px-2 py-1.5 text-sm border rounded-md bg-transparent"
                  aria-label={`항목 ${i + 1} 가중치`}
                />
                <Button
                  size="icon-sm"
                  variant="ghost"
                  disabled={spinning}
                  onClick={() => {
                    setItems(items.filter((_, j) => j !== i));
                    setWinner(null);
                  }}
                  aria-label={`항목 ${i + 1} 삭제`}
                >
                  <Trash2 />
                </Button>
              </div>
            ))}
          </div>
          <Button
            variant="outline"
            size="sm"
            disabled={spinning || items.length >= MAX_ITEMS}
            onClick={() => setItems([...items, { label: `항목${items.length + 1}`, weight: 1 }])}
          >
            <Plus className="h-4 w-4" />
            항목 추가
          </Button>
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={removeWinner} onChange={(e) => setRemoveWinner(e.target.checked)} />
            당첨 항목을 빼고 이어서 뽑기
          </label>
          {history.length > 0 && (
            <div className="pt-2 border-t">
              <div className="text-xs text-muted-foreground mb-1">최근 결과</div>
              <div className="flex flex-wrap gap-1.5">
                {history.map((h, i) => (
                  <span key={i} className="px-2 py-0.5 text-xs rounded-full bg-muted">
                    {h}
                  </span>
                ))}
              </div>
            </div>
          )}
        </Card>
      </div>
      <p className="text-xs text-muted-foreground mt-4">
        당첨은 돌리기 전에 가중치 비율대로 먼저 정하고, 돌림판은 그 칸에 멈추도록 돌아갑니다. 가중치 2인 항목은 1인
        항목보다 두 배 자주 나와요.
      </p>
    </ToolLayout>
  );
}

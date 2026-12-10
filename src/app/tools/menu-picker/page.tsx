"use client";

import { useEffect, useRef, useState } from "react";
import { ToolLayout } from "@/components/ToolLayout";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { randomInt } from "@/lib/games/random";
import { Plus, Utensils, X } from "lucide-react";

const MENUS: Record<string, string[]> = {
  한식: ["김치찌개", "된장찌개", "비빔밥", "불고기", "제육볶음", "순두부찌개", "갈비탕", "냉면", "삼계탕", "부대찌개", "김치볶음밥", "칼국수", "국밥", "닭갈비", "보쌈"],
  중식: ["짜장면", "짬뽕", "탕수육", "볶음밥", "마라탕", "마파두부", "양장피", "깐풍기", "우동", "꿔바로우"],
  일식: ["초밥", "돈가스", "라멘", "우동", "규동", "오야코동", "가츠동", "소바", "텐동", "회덮밥"],
  양식: ["파스타", "피자", "햄버거", "스테이크", "리조또", "샐러드", "샌드위치", "오믈렛", "그라탕"],
  분식: ["떡볶이", "김밥", "라면", "순대", "튀김", "쫄면", "만두", "어묵", "라볶이"],
  "아시아·기타": ["쌀국수", "팟타이", "카레", "분짜", "타코", "케밥", "나시고렝", "월남쌈"],
};
const CATEGORIES = Object.keys(MENUS);

export default function MenuPickerPage() {
  const [selected, setSelected] = useState<string[]>(CATEGORIES);
  const [custom, setCustom] = useState<string[]>([]);
  const [draft, setDraft] = useState("");
  const [display, setDisplay] = useState<string | null>(null);
  const [rolling, setRolling] = useState(false);
  const [excluded, setExcluded] = useState<string[]>([]);
  const timerRef = useRef<number | null>(null);

  useEffect(() => () => {
    if (timerRef.current) window.clearTimeout(timerRef.current);
  }, []);

  const pool = [...new Set([...selected.flatMap((c) => MENUS[c]), ...custom])].filter((m) => !excluded.includes(m));

  const pick = () => {
    if (rolling || pool.length === 0) return;
    const final = pool[randomInt(pool.length)];
    setRolling(true);
    // 슬롯처럼 점점 느려지다가 최종 메뉴에서 멈춘다
    let step = 0;
    const steps = 18;
    const tick = () => {
      step++;
      if (step >= steps) {
        setDisplay(final);
        setRolling(false);
        return;
      }
      setDisplay(pool[randomInt(pool.length)]);
      timerRef.current = window.setTimeout(tick, 40 + step * step * 1.2);
    };
    tick();
  };

  const toggleCategory = (c: string) =>
    setSelected((s) => (s.includes(c) ? s.filter((x) => x !== c) : [...s, c]));

  const addCustom = () => {
    const v = draft.trim();
    if (!v || custom.includes(v) || custom.length >= 30) return;
    setCustom([...custom, v]);
    setDraft("");
  };

  return (
    <ToolLayout title="점심 메뉴 고르기" description="오늘 뭐 먹을지 종류별 메뉴 중에서 무작위로 골라 줍니다">
      <div className="space-y-4">
        <Card className="p-6 gap-4 items-center text-center">
          <Utensils className="h-8 w-8 text-primary" />
          <div className={`text-4xl sm:text-5xl font-bold min-h-[3.5rem] ${rolling ? "opacity-60" : ""}`} aria-live="polite">
            {display ?? "오늘 뭐 먹지?"}
          </div>
          <div className="flex flex-wrap justify-center gap-2">
            <Button size="lg" onClick={pick} disabled={rolling || pool.length === 0}>
              {display ? "다시 고르기" : "골라 줘"}
            </Button>
            {display && !rolling && (
              <Button size="lg" variant="outline" onClick={() => setExcluded([...excluded, display])}>
                이건 빼기
              </Button>
            )}
          </div>
          <p className="text-xs text-muted-foreground">후보 {pool.length}개</p>
        </Card>

        <Card className="p-4 gap-4">
          <div>
            <div className="text-sm font-medium mb-2">종류</div>
            <div className="flex flex-wrap gap-2">
              {CATEGORIES.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => toggleCategory(c)}
                  aria-pressed={selected.includes(c)}
                  className={`px-3 py-1.5 text-sm rounded-full border transition-colors ${
                    selected.includes(c) ? "bg-primary text-primary-foreground border-primary" : "hover:bg-accent"
                  }`}
                >
                  {c}
                </button>
              ))}
            </div>
          </div>
          <div>
            <div className="text-sm font-medium mb-2">내 메뉴 추가</div>
            <div className="flex gap-2">
              <input
                value={draft}
                maxLength={20}
                onChange={(e) => setDraft(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.nativeEvent.isComposing) addCustom();
                }}
                placeholder="예: 회사 앞 국숫집"
                className="flex-1 min-w-0 px-2 py-1.5 text-sm border rounded-md bg-transparent"
              />
              <Button size="sm" variant="outline" onClick={addCustom}>
                <Plus className="h-4 w-4" />
                추가
              </Button>
            </div>
            {custom.length > 0 && (
              <div className="flex flex-wrap gap-1.5 mt-2">
                {custom.map((m) => (
                  <span key={m} className="inline-flex items-center gap-1 px-2 py-0.5 text-sm rounded-full bg-muted">
                    {m}
                    <button type="button" onClick={() => setCustom(custom.filter((x) => x !== m))} aria-label={`${m} 삭제`}>
                      <X className="h-3 w-3" />
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>
          {excluded.length > 0 && (
            <div className="text-sm">
              <span className="text-muted-foreground">뺀 메뉴: </span>
              {excluded.join(", ")}
              <button type="button" className="ml-2 underline text-xs" onClick={() => setExcluded([])}>
                되돌리기
              </button>
            </div>
          )}
        </Card>
      </div>
    </ToolLayout>
  );
}

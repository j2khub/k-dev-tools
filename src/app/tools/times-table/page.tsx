"use client";

import { useEffect, useRef, useState } from "react";
import { ToolLayout } from "@/components/ToolLayout";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { randomInt, shuffle } from "@/lib/games/random";
import { Check, RotateCcw, X } from "lucide-react";

const DANS = [2, 3, 4, 5, 6, 7, 8, 9];

interface Question {
  a: number;
  b: number;
}
interface Answer extends Question {
  given: number | null;
  ok: boolean;
}

function makeQuestions(dans: number[], count: number): Question[] {
  const all = dans.flatMap((a) => Array.from({ length: 9 }, (_, i) => ({ a, b: i + 1 })));
  const out: Question[] = [];
  // 고른 단이 적으면 문제를 반복해서 채우되, 같은 문제가 연달아 나오지 않게 섞는다
  while (out.length < count) out.push(...shuffle(all));
  return out.slice(0, count);
}

export default function TimesTablePage() {
  const [dans, setDans] = useState<number[]>(DANS);
  const [count, setCount] = useState(20);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [answers, setAnswers] = useState<Answer[]>([]);
  const [value, setValue] = useState("");
  const [flash, setFlash] = useState<"ok" | "no" | null>(null);
  const [startAt, setStartAt] = useState(0);
  const [elapsed, setElapsed] = useState(0);
  const [showTable, setShowTable] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const playing = questions.length > 0 && answers.length < questions.length;
  const finished = questions.length > 0 && answers.length === questions.length;
  const q = questions[answers.length];

  useEffect(() => {
    if (playing) inputRef.current?.focus();
  }, [playing, answers.length]);

  const start = () => {
    if (!dans.length) return;
    setQuestions(makeQuestions([...dans].sort(), count));
    setAnswers([]);
    setValue("");
    setStartAt(performance.now());
    setElapsed(0);
  };

  const submit = () => {
    if (!q || value.trim() === "") return;
    const given = Number(value);
    const ok = given === q.a * q.b;
    const next = [...answers, { ...q, given, ok }];
    setAnswers(next);
    setValue("");
    setFlash(ok ? "ok" : "no");
    window.setTimeout(() => setFlash(null), 350);
    if (next.length === questions.length) setElapsed(performance.now() - startAt);
  };

  const correct = answers.filter((a) => a.ok).length;
  const wrong = answers.filter((a) => !a.ok);

  return (
    <ToolLayout
      title="구구단 퀴즈"
      description="원하는 단을 골라 구구단 문제를 풀고 점수와 틀린 문제를 확인합니다"
    >
      <div className="space-y-4">
        {!playing && (
          <Card className="p-4 gap-4">
            <div>
              <div className="text-sm font-medium mb-2">단 고르기</div>
              <div className="flex flex-wrap gap-2">
                {DANS.map((d) => (
                  <button
                    key={d}
                    type="button"
                    aria-pressed={dans.includes(d)}
                    onClick={() => setDans(dans.includes(d) ? dans.filter((x) => x !== d) : [...dans, d])}
                    className={`w-12 py-1.5 text-sm rounded-md border transition-colors ${
                      dans.includes(d) ? "bg-primary text-primary-foreground border-primary" : "hover:bg-accent"
                    }`}
                  >
                    {d}단
                  </button>
                ))}
                <Button size="sm" variant="ghost" onClick={() => setDans(dans.length === DANS.length ? [] : DANS)}>
                  {dans.length === DANS.length ? "모두 해제" : "모두 선택"}
                </Button>
                <Button size="sm" variant="ghost" onClick={() => setDans([DANS[randomInt(DANS.length)]])}>
                  아무 단이나
                </Button>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-sm font-medium">문제 수</span>
              {[10, 20, 30].map((n) => (
                <Button key={n} size="sm" variant={count === n ? "default" : "outline"} onClick={() => setCount(n)}>
                  {n}문제
                </Button>
              ))}
            </div>
            <div className="flex gap-2">
              <Button onClick={start} disabled={!dans.length}>
                {finished ? "다시 풀기" : "시작"}
              </Button>
              <Button variant="outline" onClick={() => setShowTable((s) => !s)}>
                {showTable ? "구구단표 닫기" : "구구단표 보기"}
              </Button>
            </div>
          </Card>
        )}

        {playing && q && (
          <Card
            className={`p-6 gap-4 items-center text-center transition-colors ${
              flash === "ok" ? "bg-emerald-500/10" : flash === "no" ? "bg-rose-500/10" : ""
            }`}
          >
            <div className="text-sm text-muted-foreground tabular-nums">
              {answers.length + 1} / {questions.length} · 맞힌 문제 {correct}
            </div>
            <div className="text-5xl sm:text-6xl font-bold tabular-nums">
              {q.a} × {q.b} = ?
            </div>
            <form
              className="flex gap-2"
              onSubmit={(e) => {
                e.preventDefault();
                submit();
              }}
            >
              <input
                ref={inputRef}
                inputMode="numeric"
                pattern="[0-9]*"
                value={value}
                onChange={(e) => setValue(e.target.value.replace(/\D/g, "").slice(0, 3))}
                className="w-28 px-3 py-2 text-2xl text-center border rounded-md bg-transparent tabular-nums"
                aria-label="답"
              />
              <Button type="submit" size="lg">
                확인
              </Button>
            </form>
            <Button variant="ghost" size="sm" onClick={() => setQuestions([])}>
              그만하기
            </Button>
          </Card>
        )}

        {finished && (
          <Card className="p-6 gap-4">
            <div className="text-center">
              <div className="text-3xl font-bold tabular-nums">
                {correct} / {questions.length}
              </div>
              <div className="text-sm text-muted-foreground">
                {Math.round((correct / questions.length) * 100)}점 · {(elapsed / 1000).toFixed(1)}초 · 문제당{" "}
                {(elapsed / 1000 / questions.length).toFixed(1)}초
              </div>
            </div>
            {wrong.length > 0 ? (
              <div>
                <div className="text-sm font-medium mb-2">틀린 문제</div>
                <ul className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-sm">
                  {wrong.map((w, i) => (
                    <li key={i} className="flex items-center gap-1.5 px-2 py-1 rounded-md bg-rose-500/10">
                      <X className="h-3.5 w-3.5 text-rose-600" />
                      {w.a}×{w.b}={w.a * w.b}
                      <span className="text-muted-foreground">({w.given})</span>
                    </li>
                  ))}
                </ul>
              </div>
            ) : (
              <p className="text-center text-emerald-600 font-medium flex items-center justify-center gap-1">
                <Check className="h-4 w-4" /> 모두 맞혔어요!
              </p>
            )}
            <div className="flex justify-center">
              <Button onClick={start}>
                <RotateCcw className="h-4 w-4" />
                같은 설정으로 다시
              </Button>
            </div>
          </Card>
        )}

        {showTable && !playing && (
          <Card className="p-4">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-sm tabular-nums">
              {DANS.map((d) => (
                <div key={d}>
                  <div className="font-semibold mb-1">{d}단</div>
                  {Array.from({ length: 9 }, (_, i) => (
                    <div key={i} className="text-muted-foreground">
                      {d} × {i + 1} = <span className="text-foreground">{d * (i + 1)}</span>
                    </div>
                  ))}
                </div>
              ))}
            </div>
          </Card>
        )}
      </div>
    </ToolLayout>
  );
}

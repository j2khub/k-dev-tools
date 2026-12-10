"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { disassemble } from "es-hangul";
import { ToolLayout } from "@/components/ToolLayout";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { shuffle } from "@/lib/games/random";
import { useRecord } from "@/lib/games/useRecord";
import { RotateCcw, Keyboard } from "lucide-react";

type Mode = "ko" | "en";

const SENTENCES: Record<Mode, string[]> = {
  ko: [
    "오늘 할 일을 내일로 미루지 말자.",
    "천천히 가도 멈추지 않으면 도착한다.",
    "아침 햇살이 창문 너머로 들어온다.",
    "작은 습관이 모여 큰 변화를 만든다.",
    "따뜻한 차 한 잔이 마음을 녹여 준다.",
    "길을 잃었다면 잠시 쉬어 가도 괜찮다.",
    "바람이 불어오는 쪽으로 고개를 돌렸다.",
    "좋은 질문은 좋은 답보다 오래 남는다.",
    "주말에는 공원에서 자전거를 타고 싶다.",
    "비가 그친 뒤 하늘에 무지개가 떴다.",
    "모르는 것을 묻는 일은 부끄럽지 않다.",
    "책상 위를 정리하면 생각도 맑아진다.",
    "가을 저녁 골목길에 낙엽이 쌓였다.",
    "한 걸음씩 꾸준히 나아가는 것이 중요하다.",
    "새로운 도구를 배우는 데는 시간이 걸린다.",
    "친구와 나눈 대화가 오래 기억에 남았다.",
    "물은 낮은 곳으로 흐르고 사람은 배운다.",
    "끝까지 읽어야 이야기의 뜻을 알 수 있다.",
    "밤하늘의 별을 세다가 잠이 들었다.",
    "실수에서 배우면 그것도 경험이 된다.",
  ],
  en: [
    "The quick brown fox jumps over the lazy dog.",
    "Small steps every day add up to big results.",
    "A clear desk often leads to a clear mind.",
    "Practice makes progress, not perfection.",
    "The early morning light filled the quiet room.",
    "Good questions last longer than quick answers.",
    "She packed a sandwich and walked to the park.",
    "Learning a new skill takes patience and time.",
    "Rain tapped softly against the window all night.",
    "Every expert was once a curious beginner.",
    "He wrote the plan down before he started.",
    "Bright stars appeared after the clouds moved away.",
    "Keep your hands relaxed and your eyes on the screen.",
    "We met at the corner cafe on a sunny afternoon.",
    "Reading a little each day builds a strong habit.",
    "The train left the station exactly on time.",
    "Fresh bread smells best right out of the oven.",
    "Mistakes are proof that you are trying.",
    "A gentle breeze carried the scent of the sea.",
    "Focus on accuracy first and speed will follow.",
  ],
};

const ROUND_SIZE = 5;

/** 한글은 자모 단위(실제 누른 키 수에 가깝게), 영문은 글자 단위로 센다. */
function strokes(text: string, mode: Mode): number {
  return mode === "ko" ? disassemble(text).length : text.length;
}

function countCorrect(input: string, target: string): number {
  let n = 0;
  for (let i = 0; i < Math.min(input.length, target.length); i++) if (input[i] === target[i]) n++;
  return n;
}

interface Finished {
  strokes: number;
  correct: number;
  total: number;
}

export default function TypingPracticePage() {
  const [mode, setMode] = useState<Mode>("ko");
  // 첫 화면은 서버에서 그린 것과 같아야 하므로 고정 순서로 시작하고, 이후 판부터 섞는다
  const [queue, setQueue] = useState<string[]>(() => SENTENCES.ko.slice(0, ROUND_SIZE));
  const [index, setIndex] = useState(0);
  const [input, setInput] = useState("");
  const [composing, setComposing] = useState(false);
  const [done, setDone] = useState<Finished[]>([]);
  const [startAt, setStartAt] = useState<number | null>(null);
  const [endAt, setEndAt] = useState<number | null>(null);
  const [now, setNow] = useState(0);
  const [best, setBest] = useRecord<Record<Mode, number>>("typing-best", { ko: 0, en: 0 });
  const inputRef = useRef<HTMLInputElement>(null);

  const newRound = useCallback((m: Mode) => {
    setQueue(shuffle(SENTENCES[m]).slice(0, ROUND_SIZE));
    setIndex(0);
    setInput("");
    setDone([]);
    setStartAt(null);
    setEndAt(null);
    setTimeout(() => inputRef.current?.focus(), 0);
  }, []);

  // 진행 중에는 0.25초마다 속도를 새로 그린다
  useEffect(() => {
    if (startAt === null || endAt !== null) return;
    const id = window.setInterval(() => setNow(performance.now()), 250);
    return () => window.clearInterval(id);
  }, [startAt, endAt]);

  const finished = endAt !== null;
  const target = queue[index] ?? "";

  const commit = useCallback(
    (value: string) => {
      if (!target) return;
      const entry: Finished = {
        strokes: strokes(value, mode),
        correct: countCorrect(value, target),
        total: Math.max(target.length, value.length),
      };
      const nextDone = [...done, entry];
      setDone(nextDone);
      setInput("");
      if (index + 1 >= queue.length) {
        const end = performance.now();
        setEndAt(end);
        const minutes = (end - (startAt ?? end)) / 60000;
        const speed = minutes > 0 ? Math.round(nextDone.reduce((a, d) => a + d.strokes, 0) / minutes) : 0;
        const acc = nextDone.reduce((a, d) => a + d.correct, 0) / nextDone.reduce((a, d) => a + d.total, 0);
        // 정확도 90% 이상일 때만 최고 기록으로 인정한다
        if (acc >= 0.9 && speed > best[mode]) {
          setBest({ ...best, [mode]: speed });
        }
      } else {
        setIndex(index + 1);
      }
    },
    [target, mode, done, index, queue.length, startAt, best, setBest],
  );

  const onChange = (value: string, isComposing: boolean) => {
    if (finished) return;
    if (startAt === null && value.length > 0) {
      const t = performance.now();
      setStartAt(t);
      setNow(t);
    }
    setInput(value);
    // 조합이 끝난 상태에서 문장 길이만큼 쳤으면 다음 문장으로 넘긴다
    if (!isComposing && value.length >= target.length && target.length > 0) commit(value);
  };

  const elapsedMs = startAt === null ? 0 : (endAt ?? now) - startAt;
  const typedStrokes = done.reduce((a, d) => a + d.strokes, 0) + (finished ? 0 : strokes(input, mode));
  const speed = elapsedMs > 1000 ? Math.round(typedStrokes / (elapsedMs / 60000)) : 0;
  const correctSoFar = done.reduce((a, d) => a + d.correct, 0) + (finished ? 0 : countCorrect(input, target));
  const totalSoFar = done.reduce((a, d) => a + d.total, 0) + (finished ? 0 : input.length);
  const accuracy = totalSoFar ? Math.round((correctSoFar / totalSoFar) * 100) : 100;
  const wpm = mode === "en" ? Math.round(speed / 5) : null;

  // 문장 글자별 색: 맞음·틀림·지금 칠 자리. 한글 조합 중인 마지막 글자는 판정하지 않는다.
  const chars = useMemo(() => {
    const judged = composing ? input.length - 1 : input.length;
    return target.split("").map((ch, i) => {
      let cls = "text-muted-foreground";
      if (i < judged) cls = input[i] === ch ? "text-emerald-600 dark:text-emerald-400" : "text-rose-600 bg-rose-500/15 rounded-sm";
      else if (i === input.length || (composing && i === input.length - 1)) cls = "text-foreground underline underline-offset-4 decoration-2 decoration-primary";
      return { ch, cls };
    });
  }, [target, input, composing]);

  return (
    <ToolLayout title="타자 연습" description="한글·영문 문장을 따라 치며 타수와 정확도를 잽니다">
      <div className="space-y-4">
        <div className="flex flex-wrap items-center gap-2">
          {(["ko", "en"] as const).map((m) => (
            <Button
              key={m}
              size="sm"
              variant={mode === m ? "default" : "outline"}
              onClick={() => {
                setMode(m);
                newRound(m);
              }}
            >
              {m === "ko" ? "한글" : "영문"}
            </Button>
          ))}
          <Button size="sm" variant="ghost" onClick={() => newRound(mode)}>
            <RotateCcw className="h-3.5 w-3.5" />
            새 문장
          </Button>
          <span className="ml-auto text-sm text-muted-foreground">
            {finished ? `${queue.length}/${queue.length}` : `${index + 1}/${queue.length}`} 문장
          </span>
        </div>

        <div className="grid grid-cols-3 gap-3 text-center">
          <Card className="p-3 gap-1">
            <div className="text-xs text-muted-foreground">{mode === "ko" ? "타수(타/분)" : "타수(타/분)"}</div>
            <div className="text-2xl font-semibold tabular-nums">{speed}</div>
            {wpm !== null && <div className="text-xs text-muted-foreground tabular-nums">{wpm} WPM</div>}
          </Card>
          <Card className="p-3 gap-1">
            <div className="text-xs text-muted-foreground">정확도</div>
            <div className="text-2xl font-semibold tabular-nums">{accuracy}%</div>
          </Card>
          <Card className="p-3 gap-1">
            <div className="text-xs text-muted-foreground">내 최고({mode === "ko" ? "한글" : "영문"})</div>
            <div className="text-2xl font-semibold tabular-nums">{best[mode] || "–"}</div>
          </Card>
        </div>

        {!finished ? (
          <Card className="p-5 gap-4">
            <p className="text-xl sm:text-2xl leading-relaxed font-medium break-keep" aria-label={target}>
              {chars.map((c, i) => (
                <span key={i} className={c.cls}>
                  {c.ch === " " ? " " : c.ch}
                </span>
              ))}
            </p>
            <input
              ref={inputRef}
              value={input}
              onChange={(e) => onChange(e.target.value, (e.nativeEvent as InputEvent).isComposing ?? false)}
              onCompositionStart={() => setComposing(true)}
              onCompositionEnd={(e) => {
                setComposing(false);
                const v = (e.target as HTMLInputElement).value;
                if (v.length >= target.length) commit(v);
              }}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.nativeEvent.isComposing && input.length > 0) {
                  e.preventDefault();
                  commit(input);
                }
              }}
              onPaste={(e) => e.preventDefault()}
              autoComplete="off"
              autoCorrect="off"
              autoCapitalize="off"
              spellCheck={false}
              lang={mode === "ko" ? "ko" : "en"}
              placeholder={startAt === null ? "여기에 위 문장을 따라 치세요" : ""}
              className="w-full px-3 py-3 text-lg border rounded-md bg-transparent outline-none focus:ring-2 focus:ring-primary/40"
              aria-label="입력"
            />
            <p className="text-xs text-muted-foreground">
              문장 끝까지 치면 다음 문장으로 넘어가요. 중간에 넘기려면 Enter 를 누르세요.
            </p>
          </Card>
        ) : (
          <Card className="p-6 gap-3 text-center">
            <Keyboard className="h-8 w-8 mx-auto text-primary" />
            <div className="text-lg font-semibold">
              {speed}타/분 · 정확도 {accuracy}%{wpm !== null ? ` · ${wpm} WPM` : ""}
            </div>
            <div className="text-sm text-muted-foreground">걸린 시간 {(elapsedMs / 1000).toFixed(1)}초</div>
            <div>
              <Button onClick={() => newRound(mode)}>다시 하기</Button>
            </div>
          </Card>
        )}

        <p className="text-xs text-muted-foreground">
          한글 타수는 자음·모음 하나를 한 타로 셉니다(예: &quot;한&quot; = 3타). 영문 WPM 은 다섯 글자를 한 단어로 봅니다.
          최고 기록은 정확도 90% 이상일 때만 이 브라우저에 저장돼요.
        </p>
      </div>
    </ToolLayout>
  );
}

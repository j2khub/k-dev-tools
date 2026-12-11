"use client";

import { useRef, useState } from "react";
import { ToolLayout } from "@/components/ToolLayout";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { shuffle } from "@/lib/games/random";
import { useRecord } from "@/lib/games/useRecord";
import { Flag, RotateCcw, Trophy } from "lucide-react";

const DIGITS = "0123456789".split("");

interface Guess {
  value: string;
  strike: number;
  ball: number;
}

function judge(secret: string, guess: string): Omit<Guess, "value"> {
  let strike = 0;
  let ball = 0;
  for (let i = 0; i < guess.length; i++) {
    if (guess[i] === secret[i]) strike++;
    else if (secret.includes(guess[i])) ball++;
  }
  return { strike, ball };
}

export default function NumberBaseballPage() {
  const [length, setLength] = useState<3 | 4>(3);
  const [secret, setSecret] = useState<string | null>(null);
  const [guesses, setGuesses] = useState<Guess[]>([]);
  const [value, setValue] = useState("");
  const [error, setError] = useState("");
  const [gaveUp, setGaveUp] = useState(false);
  const [crossed, setCrossed] = useState<string[]>([]);
  const [best, setBest] = useRecord<Record<string, number>>("number-baseball-best", {});
  const inputRef = useRef<HTMLInputElement>(null);

  const won = guesses.length > 0 && guesses[guesses.length - 1].strike === length;
  const over = won || gaveUp;

  const start = (len: 3 | 4 = length) => {
    setLength(len);
    setSecret(shuffle(DIGITS).slice(0, len).join(""));
    setGuesses([]);
    setValue("");
    setError("");
    setGaveUp(false);
    setCrossed([]);
    window.setTimeout(() => inputRef.current?.focus(), 0);
  };

  const submit = () => {
    if (!secret || over) return;
    if (value.length !== length) return setError(`${length}자리 숫자를 넣어 주세요`);
    if (new Set(value).size !== length) return setError("같은 숫자를 두 번 쓸 수 없어요");
    if (guesses.some((g) => g.value === value)) return setError("이미 넣어 본 숫자예요");
    const next = [...guesses, { value, ...judge(secret, value) }];
    setGuesses(next);
    setValue("");
    setError("");
    if (next[next.length - 1].strike === length) {
      const key = String(length);
      if (!best[key] || next.length < best[key]) setBest({ ...best, [key]: next.length });
    }
  };

  return (
    <ToolLayout title="숫자야구" description="스트라이크와 볼 힌트로 컴퓨터가 정한 숫자를 맞힙니다">
      <div className="space-y-4">
        <Card className="p-4 gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-sm font-medium">자릿수</span>
            {([3, 4] as const).map((n) => (
              <Button key={n} size="sm" variant={length === n ? "default" : "outline"} onClick={() => start(n)}>
                {n}자리
              </Button>
            ))}
            <span className="ml-auto text-sm text-muted-foreground flex items-center gap-1">
              <Trophy className="h-4 w-4" />
              최소 {best[String(length)] ? `${best[String(length)]}번` : "-"}
            </span>
          </div>
          <p className="text-sm text-muted-foreground">
            0~9 중 서로 다른 숫자 {length}개로 된 비밀 숫자를 맞혀 보세요. 숫자와 자리가 모두 맞으면 스트라이크(S), 숫자만
            맞고 자리가 다르면 볼(B)이에요. 하나도 맞지 않으면 아웃이에요.
          </p>
          {!secret && (
            <div>
              <Button onClick={() => start()}>시작</Button>
            </div>
          )}
        </Card>

        {secret && (
          <Card className="p-4 gap-4">
            {!over ? (
              <div className="space-y-2">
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
                    value={value}
                    onChange={(e) => setValue(e.target.value.replace(/\D/g, "").slice(0, length))}
                    placeholder={"0".repeat(length).replace(/0/g, "?")}
                    className="w-36 px-3 py-2 text-2xl text-center tracking-[0.4em] border rounded-md bg-transparent tabular-nums"
                    aria-label="추측한 숫자"
                  />
                  <Button type="submit" size="lg">
                    확인
                  </Button>
                  <Button type="button" variant="ghost" size="lg" onClick={() => setGaveUp(true)}>
                    <Flag className="h-4 w-4" />
                    포기
                  </Button>
                </form>
                {error && <p className="text-sm text-rose-600">{error}</p>}
              </div>
            ) : (
              <div className="text-center space-y-2">
                <div className="text-sm text-muted-foreground">정답</div>
                <div className="text-4xl font-bold tracking-[0.3em] tabular-nums">{secret}</div>
                <p className={won ? "text-emerald-600 font-medium" : "text-muted-foreground"}>
                  {won ? `${guesses.length}번 만에 맞혔어요!` : "다음 판에서 다시 도전해 보세요"}
                </p>
                <Button onClick={() => start()}>
                  <RotateCcw className="h-4 w-4" />새 게임
                </Button>
              </div>
            )}

            <div>
              <div className="text-xs text-muted-foreground mb-1.5">숫자 메모 (눌러서 지우기)</div>
              <div className="flex flex-wrap gap-1.5">
                {DIGITS.map((d) => (
                  <button
                    key={d}
                    type="button"
                    onClick={() => setCrossed(crossed.includes(d) ? crossed.filter((x) => x !== d) : [...crossed, d])}
                    className={`w-9 h-9 rounded-md border text-sm tabular-nums transition-colors ${
                      crossed.includes(d) ? "line-through text-muted-foreground/50 bg-muted" : "hover:bg-accent"
                    }`}
                  >
                    {d}
                  </button>
                ))}
              </div>
            </div>

            {guesses.length > 0 && (
              <ol className="divide-y rounded-md border">
                {guesses
                  .map((g, i) => ({ ...g, n: i + 1 }))
                  .reverse()
                  .map((g) => (
                    <li key={g.n} className="flex items-center gap-4 px-3 py-2 text-sm">
                      <span className="w-6 text-muted-foreground tabular-nums">{g.n}</span>
                      <span className="font-mono text-lg tracking-[0.3em]">{g.value}</span>
                      <span className="ml-auto font-medium">
                        {g.strike === 0 && g.ball === 0 ? (
                          <span className="text-muted-foreground">아웃</span>
                        ) : (
                          <>
                            <span className="text-emerald-600">{g.strike}S</span>{" "}
                            <span className="text-amber-600">{g.ball}B</span>
                          </>
                        )}
                      </span>
                    </li>
                  ))}
              </ol>
            )}
          </Card>
        )}
      </div>
    </ToolLayout>
  );
}

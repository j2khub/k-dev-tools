"use client";

import { useState } from "react";
import { ToolLayout } from "@/components/ToolLayout";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { shuffle } from "@/lib/games/random";
import { Check, Copy, Shuffle, Users } from "lucide-react";

type By = "teams" | "size";

function parseNames(text: string): string[] {
  return text
    .split(/[\n,]/)
    .map((s) => s.trim())
    .filter(Boolean);
}

/** 섞은 사람들을 팀 수만큼 고르게 나눈다. 인원 차이는 많아야 1명. */
function split(names: string[], teamCount: number): string[][] {
  const teams: string[][] = Array.from({ length: teamCount }, () => []);
  shuffle(names).forEach((n, i) => teams[i % teamCount].push(n));
  return shuffle(teams); // 인원이 많은 팀이 늘 앞에 오지 않게 팀 순서도 섞는다
}

export default function TeamSplitterPage() {
  const [text, setText] = useState("");
  const [by, setBy] = useState<By>("teams");
  const [amount, setAmount] = useState(2);
  const [teams, setTeams] = useState<string[][] | null>(null);
  const [copied, setCopied] = useState(false);

  const names = parseNames(text);
  const unique = new Set(names).size === names.length;
  const teamCount = by === "teams" ? amount : Math.ceil(names.length / Math.max(1, amount));
  const valid = names.length >= 2 && teamCount >= 2 && teamCount <= names.length;

  const run = () => {
    if (!valid) return;
    setTeams(split(names, teamCount));
    setCopied(false);
  };

  const copy = async () => {
    if (!teams) return;
    const out = teams.map((t, i) => `${i + 1}팀 (${t.length}명): ${t.join(", ")}`).join("\n");
    await navigator.clipboard.writeText(out);
    setCopied(true);
  };

  return (
    <ToolLayout title="팀 나누기" description="이름을 넣으면 무작위로 섞어 인원이 고르게 팀을 나눕니다">
      <div className="space-y-4">
        <Card className="p-4 gap-3">
          <label className="text-sm font-medium" htmlFor="names">
            참가자 이름 (줄바꿈이나 쉼표로 구분)
          </label>
          <Textarea
            id="names"
            rows={6}
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder={"김하늘\n이바다\n박구름\n최나무"}
          />
          <div className="text-sm text-muted-foreground">
            {names.length}명{!unique && <span className="text-amber-600"> · 같은 이름이 있어요</span>}
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Button size="sm" variant={by === "teams" ? "default" : "outline"} onClick={() => setBy("teams")}>
              팀 수로 나누기
            </Button>
            <Button size="sm" variant={by === "size" ? "default" : "outline"} onClick={() => setBy("size")}>
              팀당 인원으로 나누기
            </Button>
          </div>
          <div className="flex items-center gap-2">
            <Button size="sm" variant="outline" onClick={() => setAmount(Math.max(by === "teams" ? 2 : 1, amount - 1))}>
              −
            </Button>
            <span className="w-24 text-center tabular-nums">
              {by === "teams" ? `${amount}팀` : `팀당 ${amount}명`}
            </span>
            <Button size="sm" variant="outline" onClick={() => setAmount(Math.min(20, amount + 1))}>
              +
            </Button>
            {by === "size" && names.length > 0 && (
              <span className="text-sm text-muted-foreground">→ {teamCount}팀</span>
            )}
          </div>
          <div>
            <Button onClick={run} disabled={!valid}>
              <Shuffle className="h-4 w-4" />
              {teams ? "다시 나누기" : "팀 나누기"}
            </Button>
            {!valid && names.length > 0 && (
              <p className="text-sm text-muted-foreground mt-2">팀이 2개 이상, 사람 수 이하가 되게 맞춰 주세요.</p>
            )}
          </div>
        </Card>

        {teams && (
          <Card className="p-4 gap-3">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium flex items-center gap-1">
                <Users className="h-4 w-4" />
                결과
              </span>
              <Button size="sm" variant="ghost" onClick={copy}>
                {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                {copied ? "복사됨" : "복사"}
              </Button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {teams.map((t, i) => (
                <div key={i} className="rounded-lg border p-3">
                  <div className="font-semibold mb-1.5">
                    {i + 1}팀 <span className="text-sm font-normal text-muted-foreground">{t.length}명</span>
                  </div>
                  <ul className="flex flex-wrap gap-1.5">
                    {t.map((n, k) => (
                      <li key={k} className="px-2 py-0.5 rounded-md bg-muted text-sm">
                        {n}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </Card>
        )}
      </div>
    </ToolLayout>
  );
}

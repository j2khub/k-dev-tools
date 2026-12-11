"use client";

import { useRef, useState } from "react";
import { getChoseong, josa } from "es-hangul";
import { ToolLayout } from "@/components/ToolLayout";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { shuffle } from "@/lib/games/random";
import { useRecord } from "@/lib/games/useRecord";
import { Lightbulb, RotateCcw, SkipForward, Trophy } from "lucide-react";

const WORDS: Record<string, string[]> = {
  동물: [
    "고양이", "강아지", "코끼리", "기린", "호랑이", "사자", "원숭이", "토끼", "거북이", "다람쥐",
    "고슴도치", "너구리", "펭귄", "돌고래", "하마", "얼룩말", "코뿔소", "캥거루", "부엉이", "앵무새",
    "오리", "두더지", "나무늘보", "수달", "판다",
  ],
  "과일·채소": [
    "사과", "바나나", "딸기", "수박", "포도", "복숭아", "귤", "참외", "자두", "블루베리",
    "파인애플", "키위", "당근", "감자", "고구마", "양파", "오이", "토마토", "브로콜리", "시금치",
    "호박", "배추", "버섯", "옥수수", "마늘",
  ],
  음식: [
    "김치찌개", "된장찌개", "불고기", "비빔밥", "떡볶이", "김밥", "짜장면", "짬뽕", "라면", "냉면",
    "삼겹살", "갈비탕", "순두부", "잡채", "만두", "칼국수", "떡국", "볶음밥", "돈가스", "카레",
    "피자", "햄버거", "샌드위치", "초밥", "감자탕",
  ],
  나라: [
    "대한민국", "일본", "중국", "미국", "캐나다", "브라질", "영국", "프랑스", "독일", "이탈리아",
    "스페인", "호주", "인도", "베트남", "태국", "멕시코", "이집트", "러시아", "튀르키예", "그리스",
    "스위스", "네덜란드", "필리핀", "몽골", "아르헨티나",
  ],
  직업: [
    "선생님", "의사", "간호사", "소방관", "경찰관", "요리사", "미용사", "변호사", "기자", "가수",
    "배우", "화가", "작가", "농부", "어부", "우체부", "약사", "건축가", "판사", "조종사",
    "운동선수", "프로그래머", "사진작가", "제빵사", "수의사",
  ],
  물건: [
    "냉장고", "세탁기", "텔레비전", "컴퓨터", "휴대폰", "우산", "안경", "시계", "가방", "연필",
    "지우개", "책상", "의자", "침대", "거울", "칫솔", "수건", "숟가락", "젓가락", "냄비",
    "선풍기", "에어컨", "자전거", "운동화", "모자",
  ],
};
const CATEGORIES = Object.keys(WORDS);
const ROUND = 10;

interface Question {
  category: string;
  word: string;
}
interface Answered extends Question {
  points: number; // 10 바로 맞힘, 5 힌트 후 맞힘, 0 건너뜀
}

export default function ChosungQuizPage() {
  const [picked, setPicked] = useState<string[]>(CATEGORIES);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [answered, setAnswered] = useState<Answered[]>([]);
  const [value, setValue] = useState("");
  const [hinted, setHinted] = useState(false);
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);
  const [best, setBest] = useRecord<number>("chosung-quiz-best", 0);
  const valueRef = useRef("");
  const composingEnter = useRef(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const q = questions[answered.length];
  const playing = questions.length > 0 && answered.length < questions.length;
  const finished = questions.length > 0 && answered.length === questions.length;
  const score = answered.reduce((s, a) => s + a.points, 0);

  const setInput = (v: string) => {
    valueRef.current = v;
    setValue(v);
  };

  const start = () => {
    if (!picked.length) return;
    const pool = picked.flatMap((category) => WORDS[category].map((word) => ({ category, word })));
    setQuestions(shuffle(pool).slice(0, ROUND));
    setAnswered([]);
    setInput("");
    setHinted(false);
    setFeedback(null);
    window.setTimeout(() => inputRef.current?.focus(), 0);
  };

  const advance = (points: number) => {
    const next = [...answered, { ...q, points }];
    setAnswered(next);
    setInput("");
    setHinted(false);
    if (next.length === questions.length) {
      const total = next.reduce((s, a) => s + a.points, 0);
      if (total > best) setBest(total);
    }
  };

  const submit = () => {
    const guess = valueRef.current.replace(/\s/g, "");
    if (!q || !guess) return;
    // 같은 분류에서 초성이 같은 다른 낱말도 정답으로 인정한다
    const ok =
      guess === q.word ||
      (getChoseong(guess) === getChoseong(q.word) && WORDS[q.category].includes(guess));
    if (ok) {
      setFeedback({ ok: true, text: `정답! ${guess}` });
      advance(hinted ? 5 : 10);
    } else {
      setFeedback({ ok: false, text: `${josa(guess, "은/는")} 아니에요` });
      setInput("");
    }
  };

  const skip = () => {
    if (!q) return;
    setFeedback({ ok: false, text: `정답: ${q.word}` });
    advance(0);
  };

  return (
    <ToolLayout title="초성 퀴즈" description="초성만 보고 어떤 낱말인지 맞히는 퀴즈입니다">
      <div className="space-y-4">
        {!playing && (
          <Card className="p-4 gap-3">
            <div className="text-sm font-medium">분류 고르기</div>
            <div className="flex flex-wrap gap-2">
              {CATEGORIES.map((c) => (
                <button
                  key={c}
                  type="button"
                  aria-pressed={picked.includes(c)}
                  onClick={() => setPicked(picked.includes(c) ? picked.filter((x) => x !== c) : [...picked, c])}
                  className={`px-3 py-1.5 text-sm rounded-md border transition-colors ${
                    picked.includes(c) ? "bg-primary text-primary-foreground border-primary" : "hover:bg-accent"
                  }`}
                >
                  {c}
                </button>
              ))}
            </div>
            <p className="text-sm text-muted-foreground">
              한 판은 {ROUND}문제예요. 바로 맞히면 10점, 힌트를 보고 맞히면 5점이에요.
            </p>
            <div className="flex items-center gap-3">
              <Button onClick={start} disabled={!picked.length}>
                {finished ? "다시 하기" : "시작"}
              </Button>
              <span className="text-sm text-muted-foreground flex items-center gap-1">
                <Trophy className="h-4 w-4" />
                최고 {best}점
              </span>
            </div>
          </Card>
        )}

        {playing && q && (
          <Card className="p-6 gap-4 items-center text-center">
            <div className="text-sm text-muted-foreground tabular-nums">
              {answered.length + 1} / {questions.length} · {score}점 · 분류: {q.category}
            </div>
            <div className="text-5xl sm:text-6xl font-bold tracking-widest">{getChoseong(q.word)}</div>
            {hinted && <div className="text-sm text-amber-600">첫 글자: {q.word[0]}</div>}
            <div className="flex gap-2">
              <input
                ref={inputRef}
                value={value}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key !== "Enter") return;
                  e.preventDefault();
                  // 한글 조합 중 Enter 는 조합이 끝난 뒤 처리한다
                  if (e.nativeEvent.isComposing) composingEnter.current = true;
                  else submit();
                }}
                onCompositionEnd={() => {
                  if (composingEnter.current) {
                    composingEnter.current = false;
                    submit();
                  }
                }}
                className="w-48 px-3 py-2 text-xl text-center border rounded-md bg-transparent"
                aria-label="정답 입력"
                autoComplete="off"
              />
              <Button size="lg" onClick={submit}>
                확인
              </Button>
            </div>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" onClick={() => setHinted(true)} disabled={hinted}>
                <Lightbulb className="h-4 w-4" />
                힌트
              </Button>
              <Button variant="ghost" size="sm" onClick={skip}>
                <SkipForward className="h-4 w-4" />
                건너뛰기
              </Button>
            </div>
            {feedback && (
              <p className={`text-sm ${feedback.ok ? "text-emerald-600" : "text-rose-600"}`}>{feedback.text}</p>
            )}
          </Card>
        )}

        {finished && (
          <Card className="p-6 gap-4">
            <div className="text-center">
              <div className="text-3xl font-bold tabular-nums">{score}점</div>
              <div className="text-sm text-muted-foreground">
                {answered.filter((a) => a.points > 0).length} / {answered.length}문제 맞힘
              </div>
            </div>
            <ul className="grid grid-cols-2 sm:grid-cols-5 gap-2 text-sm">
              {answered.map((a, i) => (
                <li
                  key={i}
                  className={`px-2 py-1 rounded-md text-center ${a.points ? "bg-emerald-500/10" : "bg-rose-500/10"}`}
                >
                  {getChoseong(a.word)} → {a.word}
                </li>
              ))}
            </ul>
            <div className="flex justify-center">
              <Button onClick={start}>
                <RotateCcw className="h-4 w-4" />한 판 더
              </Button>
            </div>
          </Card>
        )}
      </div>
    </ToolLayout>
  );
}

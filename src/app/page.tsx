"use client";

import { useState, useEffect, useCallback, useMemo } from "react";
import Link from "next/link";
import {
  Wrench,
  TrendingUp,
  BookOpen,
  CalendarDays,
  CloudSun,
  ArrowRight,
  Star,
  Search,
  Gamepad2,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useFavorites } from "@/hooks/useFavorites";
import { tools } from "@/lib/tools-list";
import { fetchWeatherDirect } from "@/lib/weather-client";
import { KR_HOLIDAYS } from "@/lib/kr-holidays";

// ── Types ──────────────────────────────────────────────

interface QuoteData {
  symbol: string;
  name: string;
  price: number;
  previousClose: number;
  change: number;
  changePercent: number;
  currency: string;
}

interface BookItem {
  itemId: number;
  title: string;
  link: string;
  author: string;
  pubDate: string;
  isbn13: string;
  priceSales: number;
  priceStandard: number;
  cover: string;
  categoryName: string;
  publisher: string;
}

// ── Weather types & helpers ────────────────────────────

interface WeatherCurrent {
  temperature_2m: number;
  weather_code: number;
}

interface WeatherCity {
  id: string;
  name: string;
  current: WeatherCurrent;
}

const WEATHER_PREVIEW_CITIES = ["seoul", "busan", "daegu", "jeju"];
const WMO_EMOJI: Record<number, { text: string; emoji: string }> = {
  0: { text: "맑음", emoji: "☀️" },
  1: { text: "대체로 맑음", emoji: "🌤️" },
  2: { text: "구름 조금", emoji: "⛅" },
  3: { text: "흐림", emoji: "☁️" },
  45: { text: "안개", emoji: "🌫️" },
  48: { text: "안개", emoji: "🌫️" },
  51: { text: "이슬비", emoji: "🌦️" },
  53: { text: "이슬비", emoji: "🌦️" },
  55: { text: "이슬비", emoji: "🌦️" },
  61: { text: "비", emoji: "🌧️" },
  63: { text: "비", emoji: "🌧️" },
  65: { text: "폭우", emoji: "🌧️" },
  71: { text: "눈", emoji: "❄️" },
  73: { text: "눈", emoji: "❄️" },
  75: { text: "폭설", emoji: "❄️" },
  80: { text: "소나기", emoji: "🌧️" },
  81: { text: "소나기", emoji: "🌧️" },
  82: { text: "폭우", emoji: "🌧️" },
  95: { text: "뇌우", emoji: "⛈️" },
  96: { text: "뇌우", emoji: "⛈️" },
  99: { text: "뇌우", emoji: "⛈️" },
};

function getWmo(code: number) {
  return WMO_EMOJI[code] ?? { text: "알 수 없음", emoji: "❓" };
}

// ── Holiday helpers ────────────────────────────────────

function getNextKoreanHoliday(): { name: string; date: Date } | null {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const year = today.getFullYear();

  for (const y of [year, year + 1]) {
    const data = KR_HOLIDAYS[y];
    if (!data) continue;
    const entries = Object.entries(data).sort(([a], [b]) => a.localeCompare(b));
    for (const [dateStr, names] of entries) {
      const [yy, mm, dd] = dateStr.split("-").map(Number);
      const d = new Date(yy, mm - 1, dd);
      d.setHours(0, 0, 0, 0);
      if (d >= today) {
        return { name: names[0], date: d };
      }
    }
  }
  return null;
}

function getDday(targetDate: Date) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const target = new Date(targetDate);
  target.setHours(0, 0, 0, 0);
  return Math.ceil((target.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
}

// ── Finance formatting ─────────────────────────────────

const FINANCE_SYMBOLS = ["^KS11", "^GSPC", "USDKRW=X", "BTC-USD"] as const;
const FINANCE_LABELS: Record<string, string> = {
  "^KS11": "KOSPI",
  "^GSPC": "S&P 500",
  "USDKRW=X": "달러/원",
  "BTC-USD": "비트코인",
};

function formatPrice(symbol: string, price: number): string {
  if (symbol === "BTC-USD") return "$" + price.toLocaleString("en-US", { maximumFractionDigits: 0 });
  if (symbol === "USDKRW=X") return price.toLocaleString("ko-KR", { maximumFractionDigits: 2 }) + "원";
  if (symbol === "^GSPC") return price.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  // KOSPI
  return price.toLocaleString("ko-KR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function formatChange(symbol: string, change: number): string {
  const prefix = change > 0 ? "+" : "";
  if (symbol === "BTC-USD") return prefix + "$" + Math.abs(change).toLocaleString("en-US", { maximumFractionDigits: 0 });
  if (symbol === "USDKRW=X") return prefix + change.toFixed(2) + "원";
  return prefix + change.toFixed(2);
}

// ── Greeting ───────────────────────────────────────────

function getGreeting(): string {
  const h = new Date().getHours();
  if (h < 6) return "좋은 새벽이에요";
  if (h < 12) return "좋은 아침이에요";
  if (h < 18) return "좋은 오후에요";
  return "좋은 저녁이에요";
}

function formatToday(): string {
  return new Date().toLocaleDateString("ko-KR", {
    year: "numeric",
    month: "long",
    day: "numeric",
    weekday: "long",
  });
}

// ── Component ──────────────────────────────────────────

export default function Home() {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState("");
  const [searchFocused, setSearchFocused] = useState(false);

  // Finance state
  const [quotes, setQuotes] = useState<Record<string, QuoteData>>({});
  const [financeLoading, setFinanceLoading] = useState(true);
  const [financeError, setFinanceError] = useState<string | null>(null);

  // Books state
  const [books, setBooks] = useState<BookItem[]>([]);
  const [booksLoading, setBooksLoading] = useState(true);
  const [booksError, setBooksError] = useState<string | null>(null);

  // Weather state
  const [weatherCities, setWeatherCities] = useState<Record<string, WeatherCity>>({});
  const [weatherLoading, setWeatherLoading] = useState(true);
  const [weatherError, setWeatherError] = useState<string | null>(null);

  // Holiday (sync, no loading needed)
  const nextHoliday = useMemo(() => getNextKoreanHoliday(), []);

  // Favorites
  const { favorites } = useFavorites();
  const favoriteTools = useMemo(
    () => tools.filter((t) => favorites.includes(t.href)).slice(0, 3),
    [favorites]
  );

  // Search
  const searchResults = useMemo(() => {
    if (!searchQuery.trim()) return [];
    const q = searchQuery.toLowerCase();
    return tools
      .filter((t) => t.name.toLowerCase().includes(q) || t.description.toLowerCase().includes(q))
      .slice(0, 5);
  }, [searchQuery]);

  const fetchFinance = useCallback(async (signal?: AbortSignal) => {
    try {
      const res = await fetch("/api/finance/quotes", { signal });
      if (!res.ok) throw new Error("금융 데이터를 불러올 수 없습니다");
      const json = await res.json();
      setQuotes(json.quotes);
      setFinanceError(null);
    } catch (e) {
      if (e instanceof DOMException && e.name === "AbortError") return;
      setFinanceError(e instanceof Error ? e.message : "알 수 없는 오류");
    } finally {
      setFinanceLoading(false);
    }
  }, []);

  const fetchWeather = useCallback(async (signal?: AbortSignal) => {
    try {
      const json = await fetchWeatherDirect(signal);
      setWeatherCities(json.cities);
      setWeatherError(null);
    } catch (e) {
      if (e instanceof DOMException && e.name === "AbortError") return;
      setWeatherError(e instanceof Error ? e.message : "알 수 없는 오류");
    } finally {
      setWeatherLoading(false);
    }
  }, []);

  const fetchBooks = useCallback(async (signal?: AbortSignal) => {
    try {
      const res = await fetch("/api/books", { signal });
      if (!res.ok) {
        const body = await res.json().catch(() => null);
        throw new Error(body?.error ?? "도서 데이터를 불러올 수 없습니다");
      }
      const json = await res.json();
      setBooks(json.bestsellers?.slice(0, 4) ?? []);
      setBooksError(null);
    } catch (e) {
      if (e instanceof DOMException && e.name === "AbortError") return;
      setBooksError(e instanceof Error ? e.message : "알 수 없는 오류");
    } finally {
      setBooksLoading(false);
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    fetchFinance(signal);
    fetchBooks(signal);
    fetchWeather(signal);
    return () => controller.abort();
  }, [fetchFinance, fetchBooks, fetchWeather]);

  return (
    <div className="max-w-5xl mx-auto px-4 py-5 sm:py-8">
      {/* ── Hero ── */}
      <div className="text-center mb-6 sm:mb-10">
        <h1 className="text-3xl sm:text-4xl font-bold mb-1">AlphaK</h1>
        <p className="text-sm text-muted-foreground mb-5">
          {formatToday()} · {getGreeting()}
        </p>

        {/* 검색바 */}
        <div className="relative max-w-md mx-auto">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <input
              type="search"
              aria-label="도구 검색"
              placeholder="도구 검색..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onFocus={() => setSearchFocused(true)}
              onBlur={() => setTimeout(() => setSearchFocused(false), 150)}
              className="w-full pl-10 pr-4 py-2.5 rounded-lg border bg-card text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary/50 transition-all"
            />
          </div>

          {/* 검색 결과 드롭다운 */}
          {searchFocused && searchResults.length > 0 && (
            <div className="absolute top-full left-0 right-0 mt-1 rounded-lg border bg-card shadow-lg z-50 overflow-hidden">
              {searchResults.map((tool) => (
                <button
                  key={tool.href}
                  type="button"
                  className="w-full text-left px-4 py-2.5 hover:bg-accent transition-colors"
                  onMouseDown={() => {
                    setSearchQuery("");
                    router.push(tool.href);
                  }}
                >
                  <p className="text-sm font-medium">{tool.name}</p>
                  <p className="text-xs text-muted-foreground truncate">{tool.description}</p>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="space-y-6 sm:space-y-8">
        {/* ── 도구 모음 배너 ── */}
        <Link
          href="/tools"
          className="group flex items-center gap-4 p-6 rounded-xl border bg-card hover:border-primary/50 hover:shadow-lg transition-all"
        >
          <div className="p-3 rounded-lg bg-primary/10 text-primary shrink-0">
            <Wrench className="h-7 w-7" />
          </div>
          <div className="flex-1 min-w-0">
            <h2 className="text-xl font-semibold mb-0.5">도구 모음</h2>
            <p className="text-sm text-muted-foreground">
              PDF, 계산기, 변환, 텍스트, 이미지, 생성기, 개발도구 등 70개 이상의 유틸리티
            </p>
          </div>
          <ArrowRight className="h-5 w-5 text-muted-foreground group-hover:text-primary group-hover:translate-x-1 transition-all shrink-0" />
        </Link>

        {/* ── 게임 배너 ── */}
        <Link
          href="/games"
          className="group flex items-center gap-4 p-5 rounded-xl border bg-card hover:border-primary/50 hover:shadow-lg transition-all"
        >
          <div className="p-3 rounded-lg bg-primary/10 text-primary shrink-0">
            <Gamepad2 className="h-6 w-6" />
          </div>
          <div className="flex-1 min-w-0">
            <h2 className="text-lg font-semibold mb-0.5">게임</h2>
            <p className="text-sm text-muted-foreground">
              오목, 스도쿠, 지뢰찾기, 숫자야구, 반응속도, 타자 연습, 사다리타기, 돌림판 등 22가지
            </p>
          </div>
          <ArrowRight className="h-5 w-5 text-muted-foreground group-hover:text-primary group-hover:translate-x-1 transition-all shrink-0" />
        </Link>

        {/* ── 즐겨찾기 도구 (최대 3개) ── */}
        {favoriteTools.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {favoriteTools.map((tool) => (
              <Link
                key={tool.href}
                href={tool.href}
                className="group flex items-center gap-3 p-4 rounded-lg border border-yellow-400/30 bg-yellow-400/5 hover:border-yellow-400/60 hover:shadow-sm transition-all"
              >
                <Star className="h-4 w-4 fill-yellow-400 text-yellow-400 shrink-0" />
                <div className="min-w-0">
                  <p className="font-medium text-sm group-hover:text-primary transition-colors">{tool.name}</p>
                  <p className="text-xs text-muted-foreground truncate">{tool.description}</p>
                </div>
              </Link>
            ))}
          </div>
        )}

        {/* ── 금융 시장 ── */}
        <section>
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-lg font-semibold flex items-center gap-2">
              <TrendingUp className="h-5 w-5" /> 금융 시장
            </h2>
            <Link href="/finance" className="text-sm text-muted-foreground hover:text-primary transition-colors">
              더보기 →
            </Link>
          </div>

          {financeError ? (
            <div role="alert" className="p-4 rounded-lg border border-destructive/50 bg-destructive/10 text-destructive text-sm">
              {financeError}
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {financeLoading
                ? Array.from({ length: 4 }, (_, i) => (
                    <div key={i} className="p-4 rounded-lg border bg-card animate-pulse">
                      <div className="h-4 bg-muted rounded w-20 mb-3" />
                      <div className="h-6 bg-muted rounded w-28 mb-2" />
                      <div className="h-3 bg-muted rounded w-16" />
                    </div>
                  ))
                : FINANCE_SYMBOLS.map((symbol) => {
                    const q = quotes[symbol];
                    if (!q) return null;
                    const up = q.changePercent > 0;
                    const down = q.changePercent < 0;
                    const color = up
                      ? "text-red-500 dark:text-red-400"
                      : down
                        ? "text-blue-500 dark:text-blue-400"
                        : "text-muted-foreground";
                    return (
                      <Link
                        key={symbol}
                        href="/finance"
                        className="p-4 rounded-lg border bg-card hover:border-primary/30 transition-colors"
                      >
                        <p className="text-xs text-muted-foreground mb-1">
                          {FINANCE_LABELS[symbol]}
                        </p>
                        <p className="text-lg font-semibold tabular-nums">
                          {formatPrice(symbol, q.price)}
                        </p>
                        <p className={`text-xs font-medium tabular-nums ${color}`}>
                          <span className="sr-only">{up ? "상승" : down ? "하락" : "보합"}</span>
                          {formatChange(symbol, q.change)} ({up ? "+" : ""}{q.changePercent.toFixed(2)}%)
                        </p>
                      </Link>
                    );
                  })}
            </div>
          )}
        </section>

        {/* ── 날씨 ── */}
        <section>
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-lg font-semibold flex items-center gap-2">
              <CloudSun className="h-5 w-5" /> 날씨
            </h2>
            <Link href="/weather" className="text-sm text-muted-foreground hover:text-primary transition-colors">
              더보기 →
            </Link>
          </div>

          {weatherError ? (
            <div role="alert" className="p-4 rounded-lg border border-destructive/50 bg-destructive/10 text-destructive text-sm">
              {weatherError}
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {weatherLoading
                ? Array.from({ length: 4 }, (_, i) => (
                    <div key={i} className="p-4 rounded-lg border bg-card animate-pulse">
                      <div className="h-4 bg-muted rounded w-12 mb-3" />
                      <div className="h-6 bg-muted rounded w-20 mb-2" />
                      <div className="h-3 bg-muted rounded w-16" />
                    </div>
                  ))
                : WEATHER_PREVIEW_CITIES.map((id) => {
                    const c = weatherCities[id];
                    if (!c) return null;
                    const w = getWmo(c.current.weather_code);
                    return (
                      <Link
                        key={id}
                        href="/weather"
                        className="p-4 rounded-lg border bg-card hover:border-primary/30 transition-colors"
                      >
                        <p className="text-xs text-muted-foreground mb-1">{c.name}</p>
                        <div className="flex items-center gap-2">
                          <span className="text-xl">{w.emoji}</span>
                          <span className="text-lg font-semibold tabular-nums">
                            {Math.round(c.current.temperature_2m)}°C
                          </span>
                        </div>
                        <p className="text-xs text-muted-foreground mt-1">{w.text}</p>
                      </Link>
                    );
                  })}
            </div>
          )}
        </section>

        {/* ── 베스트셀러 도서 ── */}
        <section>
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-lg font-semibold flex items-center gap-2">
              <BookOpen className="h-5 w-5" /> 베스트셀러 도서
            </h2>
            <Link href="/books" className="text-sm text-muted-foreground hover:text-primary transition-colors">
              더보기 →
            </Link>
          </div>

          {booksError ? (
            <div role="alert" className="p-4 rounded-lg border border-destructive/50 bg-destructive/10 text-destructive text-sm">
              {booksError}
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {booksLoading
                ? Array.from({ length: 4 }, (_, i) => (
                    <div key={i} className="rounded-lg border bg-card overflow-hidden animate-pulse">
                      <div className="aspect-[2/3] bg-muted" />
                      <div className="p-2.5">
                        <div className="h-4 bg-muted rounded w-3/4 mb-1.5" />
                        <div className="h-3 bg-muted rounded w-1/2" />
                      </div>
                    </div>
                  ))
                : books.map((book) => (
                    // 예스24 Open API 이용 조건: 도서마다 예스24 상세 페이지로 연결한다
                    <a
                      key={book.itemId}
                      href={book.link}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`${book.title} — 예스24 상세 페이지`}
                      className="group rounded-lg border bg-card overflow-hidden hover:border-primary/30 transition-colors"
                    >
                      <div className="overflow-hidden aspect-[2/3] bg-muted">
                        {book.cover ? (
                          <img
                            src={book.cover}
                            alt={book.title}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                            loading="lazy"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-muted-foreground">
                            <BookOpen className="h-8 w-8" />
                          </div>
                        )}
                      </div>
                      <div className="p-2.5">
                        <p className="text-sm font-medium line-clamp-2" title={book.title}>
                          {book.title}
                        </p>
                        <p className="text-xs text-muted-foreground line-clamp-1 mt-1">
                          {book.author}
                        </p>
                      </div>
                    </a>
                  ))}
            </div>
          )}
          {!booksError && !booksLoading && books.length > 0 && (
            <p className="text-xs text-muted-foreground mt-2 text-right">
              데이터 출처:{" "}
              <a href="https://www.yes24.com" target="_blank" rel="noopener noreferrer" className="underline underline-offset-2 hover:text-foreground">
                예스24
              </a>
            </p>
          )}
        </section>

        {/* ── 공휴일 달력 ── */}
        <section>
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-lg font-semibold flex items-center gap-2">
              <CalendarDays className="h-5 w-5" /> 공휴일 달력
            </h2>
            <Link href="/calendar" className="text-sm text-muted-foreground hover:text-primary transition-colors">
              달력 보기 →
            </Link>
          </div>

          {nextHoliday ? (
            <Link
              href="/calendar"
              className="group flex items-center justify-between p-5 rounded-xl border bg-card hover:border-primary/50 hover:shadow-lg transition-all"
            >
              <div>
                <p className="text-sm text-muted-foreground mb-0.5">다음 공휴일</p>
                <p className="text-lg font-semibold">{nextHoliday.name}</p>
                <p className="text-sm text-muted-foreground">
                  {nextHoliday.date.toLocaleDateString("ko-KR", {
                    year: "numeric",
                    month: "long",
                    day: "numeric",
                    weekday: "short",
                  })}
                </p>
              </div>
              <div className="flex items-center gap-3">
                {(() => {
                  const dday = getDday(nextHoliday.date);
                  if (dday === 0) return <span className="text-3xl font-bold text-primary">D-Day</span>;
                  if (dday > 0) return <span className="text-3xl font-bold text-primary">D-{dday}</span>;
                  return null;
                })()}
                <ArrowRight className="h-5 w-5 text-muted-foreground group-hover:text-primary group-hover:translate-x-1 transition-all" />
              </div>
            </Link>
          ) : (
            <div className="p-5 rounded-xl border bg-card text-sm text-muted-foreground">
              공휴일 데이터가 없습니다
            </div>
          )}
        </section>

      </div>
    </div>
  );
}

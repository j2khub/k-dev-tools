// Cloudflare Worker 진입점 — API 라우팅 + 정적 자산 폴백

import { handleFinanceQuotes } from "./api/finance";
import { handleBooks, refreshBooksCache } from "./api/books";
import { handleWeatherForecast, refreshWeatherCache } from "./api/weather";

interface Env {
  ASSETS: Fetcher;
  YES24_API_KEY?: string; // `wrangler secret put YES24_API_KEY`
  WEATHER_CACHE: KVNamespace; // 날씨(weather-forecast)와 도서(books-yes24) 캐시를 함께 담는다
}

const SECURITY_HEADERS: Record<string, string> = {
  "X-Content-Type-Options": "nosniff",
  "X-Frame-Options": "DENY",
  "Referrer-Policy": "strict-origin-when-cross-origin",
};

function withSecurityHeaders(response: Response): Response {
  const headers = new Headers(response.headers);
  for (const [key, value] of Object.entries(SECURITY_HEADERS)) {
    headers.set(key, value);
  }
  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
}

export default {
  async scheduled(_event: ScheduledEvent, env: Env, _ctx: ExecutionContext): Promise<void> {
    await Promise.all([
      refreshWeatherCache(env.WEATHER_CACHE),
      refreshBooksCache(env.WEATHER_CACHE, env.YES24_API_KEY),
    ]);
  },

  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);

    // API 라우팅
    if (url.pathname === "/api/finance/quotes") {
      return withSecurityHeaders(await handleFinanceQuotes());
    }
    if (url.pathname === "/api/books") {
      return withSecurityHeaders(await handleBooks(env.WEATHER_CACHE, env.YES24_API_KEY));
    }
    if (url.pathname === "/api/weather/forecast") {
      return withSecurityHeaders(await handleWeatherForecast(env.WEATHER_CACHE));
    }

    // 정적 자산 폴백
    const response = await env.ASSETS.fetch(request);
    return withSecurityHeaders(response);
  },
};

// Open-Meteo API — 한국 주요 도시 날씨 (KV 캐시 + Cron 갱신)
// 조회·검증 로직은 화면과 같은 src/lib/weather-client.ts 를 쓴다.

import { fetchWeatherWithFallback, parseWeatherResults, CITIES } from "../lib/weather-client";

const KV_KEY = "weather-forecast";
const KV_TTL_SECONDS = 3600; // 1시간 후 자동 만료 (백업)

async function fetchJsonWithRetry(url: string): Promise<unknown> {
  let res: Response | null = null;
  for (let attempt = 0; attempt < 3; attempt++) {
    if (attempt > 0) await new Promise((r) => setTimeout(r, 2000 * attempt));
    res = await fetch(url, {
      signal: AbortSignal.timeout(10000),
      headers: { "User-Agent": "AlphaTools/1.0 (https://tools.alphak.workers.dev)" },
    });
    if (res.status !== 429) break;
  }
  if (!res || !res.ok) throw new Error(`Open-Meteo ${res?.status}`);
  return res.json();
}

async function fetchFromOpenMeteo() {
  return fetchWeatherWithFallback(fetchJsonWithRetry, (model, err) => {
    console.warn(`Weather model ${model ?? "best_match"} unusable, trying next:`, String(err));
  });
}

/** KV 값이 화면에 내보낼 만큼 온전한지 확인한다. 예전 버전이 저장한 null 캐시를 걸러낸다. */
function isUsableCache(raw: string): boolean {
  try {
    const parsed = JSON.parse(raw) as { cities?: Record<string, unknown> };
    const list = CITIES.map((c) => {
      const city = parsed.cities?.[c.id] as { current?: unknown; hourly?: unknown; daily?: unknown } | undefined;
      return { current: city?.current, hourly: city?.hourly, daily: city?.daily };
    });
    parseWeatherResults(list);
    return true;
  } catch {
    return false;
  }
}

async function storeCache(kv: KVNamespace, cities: Record<string, unknown>, model: string): Promise<string> {
  const body = JSON.stringify({ cities, model, timestamp: Date.now() });
  await kv.put(KV_KEY, body, { expirationTtl: KV_TTL_SECONDS });
  return body;
}

/** Cron trigger: 30분마다 날씨 데이터를 KV에 저장. 값이 비면 기존 캐시를 덮어쓰지 않는다. */
export async function refreshWeatherCache(kv: KVNamespace): Promise<void> {
  try {
    const { cities, model } = await fetchFromOpenMeteo();
    await storeCache(kv, cities, model);
    console.log(`Weather cache updated: ${Object.keys(cities).length} cities (model ${model})`);
  } catch (err) {
    console.error("Weather cache refresh failed (cache left unchanged):", err);
  }
}

const JSON_OK_HEADERS = {
  "Content-Type": "application/json",
  "Cache-Control": "public, max-age=1800, s-maxage=1800",
};

/** API 핸들러: 온전한 KV 캐시를 우선 쓰고, 없으면 직접 조회. 그래도 비면 503 으로 실패를 드러낸다. */
export async function handleWeatherForecast(kv: KVNamespace): Promise<Response> {
  const cached = await kv.get(KV_KEY);
  if (cached && isUsableCache(cached)) {
    return new Response(cached, { headers: JSON_OK_HEADERS });
  }
  if (cached) console.warn("Weather KV cache is incomplete; refetching");

  try {
    const { cities, model } = await fetchFromOpenMeteo();
    const body = await storeCache(kv, cities, model);
    return new Response(body, { headers: JSON_OK_HEADERS });
  } catch (err) {
    console.error("Weather fetch failed:", err);
    return new Response(
      JSON.stringify({ error: "날씨 데이터를 불러올 수 없습니다" }),
      {
        status: 503,
        headers: { "Content-Type": "application/json", "Cache-Control": "no-store" },
      }
    );
  }
}

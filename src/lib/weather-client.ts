// Open-Meteo 날씨 조회 — 브라우저(직접 호출)와 Worker(KV 캐시)가 함께 쓰는 공용 모듈
// Workers 공유 IP rate limit 회피를 위해 화면은 브라우저에서 직접 호출한다.
// 이 파일은 src/api/weather.ts 에서도 상대경로로 import 하므로 브라우저 전용 API 를 쓰지 않는다.

export const CITIES = [
  { id: "seoul", name: "서울", lat: 37.5665, lon: 126.978 },
  { id: "busan", name: "부산", lat: 35.1796, lon: 129.0756 },
  { id: "incheon", name: "인천", lat: 37.4563, lon: 126.7052 },
  { id: "daegu", name: "대구", lat: 35.8714, lon: 128.6014 },
  { id: "daejeon", name: "대전", lat: 36.3504, lon: 127.3845 },
  { id: "gwangju", name: "광주", lat: 35.1595, lon: 126.8526 },
  { id: "ulsan", name: "울산", lat: 35.5384, lon: 129.3114 },
  { id: "jeju", name: "제주", lat: 33.4996, lon: 126.5312 },
] as const;

/**
 * 시도할 예보 모델 순서. 기상청(KMA) 모델을 우선 쓰고, 값이 비면 Open-Meteo 기본 모델로 넘어간다.
 * 2026-12 기상청 모델(kma_seamless·kma_ldps·kma_gdps)이 Open-Meteo 에서 전부 null 을 200 으로 돌려준 일이 있었다.
 * null 은 기본 모델(best_match), 즉 models 파라미터를 보내지 않는다는 뜻이다.
 */
export const WEATHER_MODELS: (string | null)[] = ["kma_seamless", null];

export class IncompleteWeatherError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "IncompleteWeatherError";
  }
}

export function buildWeatherUrl(model: string | null): string {
  const params = new URLSearchParams({
    latitude: CITIES.map((c) => c.lat).join(","),
    longitude: CITIES.map((c) => c.lon).join(","),
    current: [
      "temperature_2m",
      "relative_humidity_2m",
      "apparent_temperature",
      "precipitation",
      "weather_code",
      "wind_speed_10m",
      "wind_direction_10m",
    ].join(","),
    hourly: "temperature_2m,precipitation_probability,weather_code",
    daily: [
      "weather_code",
      "temperature_2m_max",
      "temperature_2m_min",
      "precipitation_sum",
      "sunrise",
      "sunset",
    ].join(","),
    timezone: "Asia/Seoul",
    forecast_days: "7",
  });
  if (model) params.set("models", model);
  return `https://api.open-meteo.com/v1/forecast?${params.toString()}`;
}

const isNum = (v: unknown): v is number => typeof v === "number" && Number.isFinite(v);

/** 응답을 도시별로 정리한다. 값이 비어 있으면 IncompleteWeatherError 를 던진다 — 빈 값을 정상처럼 내보내지 않는다. */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function parseWeatherResults(results: unknown): Record<string, any> {
  if (!Array.isArray(results) || results.length !== CITIES.length) {
    throw new IncompleteWeatherError("날씨 응답 형식이 올바르지 않습니다");
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const cities: Record<string, any> = {};
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  results.forEach((data: any, i: number) => {
    const city = CITIES[i];
    const current = data?.current;
    const hourly = data?.hourly;
    const daily = data?.daily;

    const hourlyTemps: unknown[] = hourly?.temperature_2m ?? [];
    if (
      !isNum(current?.temperature_2m) ||
      !isNum(current?.apparent_temperature) ||
      !isNum(current?.weather_code) ||
      !Array.isArray(hourly?.time) ||
      hourlyTemps.slice(0, 48).filter(isNum).length < 24 ||
      !isNum(daily?.temperature_2m_max?.[0]) ||
      !isNum(daily?.weather_code?.[0])
    ) {
      throw new IncompleteWeatherError(`${city.name} 날씨 값이 비어 있습니다`);
    }

    cities[city.id] = {
      id: city.id,
      name: city.name,
      current,
      hourly: {
        time: hourly.time.slice(0, 48),
        temperature_2m: hourly.temperature_2m.slice(0, 48),
        precipitation_probability: (hourly.precipitation_probability ?? []).slice(0, 48),
        weather_code: hourly.weather_code.slice(0, 48),
      },
      daily,
    };
  });
  return cities;
}

/**
 * 모델 순서대로 시도해 처음으로 값이 온전한 결과를 돌려준다. 모두 실패하면 마지막 오류를 던진다.
 * fetchJson 은 호출부(브라우저·Worker)마다 재시도·헤더 정책이 달라 주입받는다.
 */
export async function fetchWeatherWithFallback(
  fetchJson: (url: string) => Promise<unknown>,
  onFallback?: (model: string | null, err: unknown) => void,
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
): Promise<{ cities: Record<string, any>; model: string }> {
  let lastErr: unknown = new IncompleteWeatherError("날씨 데이터를 불러올 수 없습니다");
  for (const model of WEATHER_MODELS) {
    try {
      const cities = parseWeatherResults(await fetchJson(buildWeatherUrl(model)));
      return { cities, model: model ?? "best_match" };
    } catch (err) {
      if (err instanceof Error && err.name === "AbortError") throw err;
      lastErr = err;
      onFallback?.(model, err);
    }
  }
  throw lastErr;
}

export async function fetchWeatherDirect(signal?: AbortSignal) {
  const { cities, model } = await fetchWeatherWithFallback(async (url) => {
    const res = await fetch(url, { signal });
    if (!res.ok) throw new Error(`Open-Meteo ${res.status}`);
    return res.json();
  });
  return { cities, model, timestamp: Date.now() };
}

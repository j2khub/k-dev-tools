// 한국 공휴일 — @hyunbinseo/holidays-kr (우주항공청 월력요항 기반)의 연도별 데이터를 한곳에서 읽는다.
// 새 연도는 패키지가 데이터를 추가하면(y2028 …) 코드 수정 없이 자동으로 잡힌다.

import * as presets from "@hyunbinseo/holidays-kr/all";

export type KrHolidayMap = Readonly<Record<string, ReadonlyArray<string>>>;

export const KR_HOLIDAYS: Record<number, KrHolidayMap> = Object.fromEntries(
  Object.entries(presets)
    .filter(([name]) => /^y\d{4}$/.test(name))
    .map(([name, data]) => [Number(name.slice(1)), data as KrHolidayMap]),
);

export const KR_YEARS = Object.keys(KR_HOLIDAYS)
  .map(Number)
  .sort((a, b) => a - b);
export const KR_MIN_YEAR = KR_YEARS[0];
export const KR_MAX_YEAR = KR_YEARS[KR_YEARS.length - 1];

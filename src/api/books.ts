// 예스24 Open API — 도서 목록 프록시 (KV 캐시 + Cron 갱신)
// 명세: https://github.com/yes24-AX/yes24-openapi-samples (docs/api-reference.md)
// 약관: 브라우저에서 직접 호출하지 않고 이 Worker 로만 부른다 · 화면에 예스24 상품 상세 링크를 함께 보인다.
// 2026-10-30 알라딘 OpenAPI 종료로 교체했다.

const API_BASE = "https://apis.yes24.com";
const CATEGORY_ID = "001"; // 국내도서
const LIST_SIZE = 10;

const KV_KEY = "books-yes24";
const KV_TTL_SECONDS = 6 * 3600; // 갱신이 끊겨도 6시간은 마지막 정상값을 쓴다

export interface BookItem {
  rank: number;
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

export interface BooksPayload {
  bestsellers: BookItem[]; // 종합 베스트셀러
  newBooks: BookItem[]; // 주목할 신상품
  monthly: BookItem[]; // 월별 베스트셀러
  source: "yes24";
  timestamp: number;
}

interface Yes24Goods {
  sortOrder?: number;
  itemId?: number;
  title?: string;
  author?: string;
  goodsSortNm?: string;
  adultYn?: string;
  publisher?: string;
  isbn13?: string;
  shopPrice?: number;
  salePrice?: number;
  publishDate?: string;
  cover?: string;
  link?: string;
}

interface Yes24Response {
  success?: boolean;
  message?: string;
  errorCode?: string | null;
  data?: { items?: Yes24Goods[] } | null;
}

class Yes24Error extends Error {
  constructor(public code: string | undefined, public status: number, message: string) {
    super(message);
    this.name = "Yes24Error";
  }
}

// 404 계열은 "해당 목록이 비었다"는 뜻이라 그 목록만 비우고, 나머지 오류는 전체 실패로 올린다
const EMPTY_LIST_CODES = new Set(["BEST_001", "NEW_001", "ATTN_001"]);

function mapBook(item: Yes24Goods): BookItem | null {
  if (typeof item.itemId !== "number" || !item.title) return null;
  if (item.adultYn === "Y") return null; // 공개 대시보드라 성인물은 뺀다
  return {
    rank: item.sortOrder ?? 0,
    itemId: item.itemId,
    title: item.title,
    // 약관상 상세 링크는 꼭 단다. 응답에 없으면 예스24 상품 주소 규칙으로 만든다
    link: item.link || `https://www.yes24.com/product/goods/${item.itemId}`,
    author: item.author ?? "",
    pubDate: item.publishDate ?? "",
    isbn13: item.isbn13 ?? "",
    priceSales: item.salePrice ?? item.shopPrice ?? 0,
    priceStandard: item.shopPrice ?? item.salePrice ?? 0,
    cover: item.cover ?? "",
    categoryName: item.goodsSortNm ?? "",
    publisher: item.publisher ?? "",
  };
}

async function fetchList(apiKey: string, path: string, extra: Record<string, string> = {}): Promise<BookItem[]> {
  const params = new URLSearchParams({
    categoryId: CATEGORY_ID,
    page: "1",
    pageSize: String(LIST_SIZE + 5), // 성인물 등을 걸러도 10권이 남도록 조금 더 받는다
    ...extra,
  });
  const url = `${API_BASE}${path}?${params.toString()}`;

  let res: Response | null = null;
  for (let attempt = 0; attempt < 2; attempt++) {
    res = await fetch(url, {
      headers: { "X-Api-Key": apiKey, Accept: "application/json" },
      signal: AbortSignal.timeout(10000),
    });
    if (res.status !== 429 || attempt > 0) break;
    const wait = Math.min(Number(res.headers.get("Retry-After")) || 1, 5);
    await new Promise((r) => setTimeout(r, wait * 1000));
  }
  if (!res) throw new Yes24Error(undefined, 0, `YES24 ${path} 응답 없음`);

  const json = (await res.json().catch(() => null)) as Yes24Response | null;
  if (!res.ok || !json || json.success !== true || json.errorCode) {
    const code = json?.errorCode ?? undefined;
    if (res.status === 404 && code && EMPTY_LIST_CODES.has(code)) return [];
    throw new Yes24Error(code, res.status, `YES24 ${path} ${res.status} ${code ?? ""}: ${json?.message ?? ""}`);
  }

  const items = json.data?.items;
  if (!Array.isArray(items)) {
    throw new Yes24Error(undefined, res.status, `YES24 ${path} 응답에 items 가 없습니다`);
  }
  return items
    .map(mapBook)
    .filter((b): b is BookItem => b !== null)
    .slice(0, LIST_SIZE);
}

async function fetchBooks(apiKey: string): Promise<BooksPayload> {
  // 초당 5회 한도 안이므로 세 목록을 함께 부른다
  const [bestsellers, newBooks, monthly] = await Promise.all([
    fetchList(apiKey, "/v1/category/bestseller"),
    fetchList(apiKey, "/v1/category/newproductAttention"),
    fetchList(apiKey, "/v1/category/bestsellerMonthly"),
  ]);
  // 대표 목록(종합 베스트셀러)이 비면 정상 응답으로 캐시하지 않는다
  if (bestsellers.length === 0) {
    throw new Yes24Error(undefined, 200, "YES24 종합 베스트셀러가 비어 있습니다");
  }
  return { bestsellers, newBooks, monthly, source: "yes24", timestamp: Date.now() };
}

function isUsableCache(raw: string): boolean {
  try {
    const parsed = JSON.parse(raw) as Partial<BooksPayload>;
    return parsed.source === "yes24" && Array.isArray(parsed.bestsellers) && parsed.bestsellers.length > 0;
  } catch {
    return false;
  }
}

/** Cron trigger: 도서 목록을 KV 에 저장. 실패하면 기존 캐시를 덮어쓰지 않는다. */
export async function refreshBooksCache(kv: KVNamespace, apiKey: string | undefined): Promise<void> {
  if (!apiKey) {
    console.error("Books cache refresh skipped: YES24_API_KEY is not set");
    return;
  }
  try {
    const payload = await fetchBooks(apiKey);
    await kv.put(KV_KEY, JSON.stringify(payload), { expirationTtl: KV_TTL_SECONDS });
    console.log(`Books cache updated: ${payload.bestsellers.length}/${payload.newBooks.length}/${payload.monthly.length}`);
  } catch (err) {
    console.error("Books cache refresh failed (cache left unchanged):", err);
  }
}

const JSON_OK_HEADERS = {
  "Content-Type": "application/json",
  "Cache-Control": "public, max-age=1800, s-maxage=1800",
};

function errorResponse(status: number, message: string): Response {
  return new Response(JSON.stringify({ error: message }), {
    status,
    headers: { "Content-Type": "application/json", "Cache-Control": "no-store" },
  });
}

/** API 핸들러: 온전한 KV 캐시를 우선 쓰고, 없으면 직접 조회한다. 실패는 오류 코드로 드러낸다. */
export async function handleBooks(kv: KVNamespace, apiKey: string | undefined): Promise<Response> {
  const cached = await kv.get(KV_KEY);
  if (cached && isUsableCache(cached)) {
    return new Response(cached, { headers: JSON_OK_HEADERS });
  }

  if (!apiKey) {
    console.error("YES24_API_KEY is not set");
    return errorResponse(500, "도서 API 키가 설정되지 않았습니다");
  }

  try {
    const payload = await fetchBooks(apiKey);
    const body = JSON.stringify(payload);
    await kv.put(KV_KEY, body, { expirationTtl: KV_TTL_SECONDS });
    return new Response(body, { headers: JSON_OK_HEADERS });
  } catch (err) {
    console.error("Books fetch failed:", err);
    if (err instanceof Yes24Error && err.code?.startsWith("RATE_")) {
      return errorResponse(503, "도서 정보 호출 한도를 넘었습니다. 잠시 후 다시 시도해 주세요");
    }
    return errorResponse(502, "도서 정보를 불러올 수 없습니다");
  }
}

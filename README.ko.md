<h1 align="center">AlphaK Tools</h1>

<p align="center"><b>업무에 바로 사용하는 무료 온라인 도구 71개와 금융, 도서, 날씨, 공휴일 정보 페이지</b><br>
처리하는 파일은 브라우저 안에서만 다룹니다. 서버로 업로드하지 않습니다.</p>

<p align="center">
  <a href="https://tools.alphak.workers.dev/"><img alt="라이브 사이트" src="https://img.shields.io/badge/live-tools.alphak.workers.dev-F38020?logo=cloudflare&logoColor=white"></a>
  <img alt="Next.js 16" src="https://img.shields.io/badge/Next.js-16-000000?logo=nextdotjs&logoColor=white">
  <img alt="React 19" src="https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black">
  <img alt="Tailwind CSS 4" src="https://img.shields.io/badge/Tailwind%20CSS-4-06B6D4?logo=tailwindcss&logoColor=white">
  <img alt="Cloudflare Workers" src="https://img.shields.io/badge/Cloudflare-Workers-F38020?logo=cloudflareworkers&logoColor=white">
</p>

<p align="center"><a href="README.md">English</a> · <b>한국어</b> · <a href="README.ja.md">日本語</a> · <a href="README.zh-CN.md">简体中文</a></p>

<p align="center"><a href="https://tools.alphak.workers.dev/tools/"><img src="docs/images/tools.png" width="860" alt="AlphaK Tools 도구 목록: PDF, 이미지, 계산기, 변환, 텍스트, 생성기, 개발도구 7개 분류 71개"></a></p>

## 구성

| 분류 | 개수 | 주요 도구 |
|---|---|---|
| **PDF** | 8 | 분할, 병합, PDF를 이미지로, 이미지를 PDF로, 텍스트 추출, 페이지 회전, 페이지 재정렬, HWP/HWPX 뷰어 |
| **이미지** | 12 | 영역 블러, 리사이즈, 압축, WebP 변환, SVG 뷰어, Base64, HEX/RGB, WCAG 색상 대비 검사, 색상 팔레트 |
| **계산기** | 12 | 백분율, 날짜 차이, 디데이, 단위 변환, BMI, 연봉 실수령액, 부가세, 대출이자, 퇴직금, 시급, 평수 변환 |
| **변환** | 8 | JSON 포매터, CSV/JSON, YAML/JSON, XML을 JSON으로, 쿼리 파라미터를 JSON으로, 마크다운을 HTML로 |
| **텍스트** | 9 | 텍스트 비교, 마크다운 미리보기, 글자수 카운터, 한글/유니코드, EUC-KR/UTF-8, 음력/양력 변환, 한글 자모 분리와 조합, 금액 한글 변환 |
| **생성기** | 7 | UUID, 해시, 랜덤 문자열, Lorem Ipsum, Cron 표현식, QR 코드 생성과 읽기 |
| **개발도구** | 15 | CSS 인라이너, cURL을 fetch로 변환, 타임스탬프, HAR 뷰어, JWT 파서, 정규식 테스터, SQL 미니파이어, 서브넷 계산기, 진법 변환 |

정보 페이지:

- **금융**: 주요 지수, 환율, 원자재, 암호화폐, 채권 금리와 VIX 기반 시장 심리 지표(Yahoo Finance)
- **도서**: 베스트셀러와 신간(예스24)
- **날씨**: 국내 주요 8개 도시의 시간별, 7일 예보(Open-Meteo, 기상청 모델)
- **달력**: 13개국 공휴일과 디데이

그 밖에 `Ctrl + K` 명령 메뉴로 도구를 바로 찾을 수 있고, 즐겨찾기와 라이트, 다크 테마를 지원합니다.

<table>
  <tr>
    <td width="50%"><img src="docs/images/loan-calc.png" alt="대출이자 계산기: 원리금균등상환과 원금균등상환"></td>
    <td width="50%"><img src="docs/images/finance.png" alt="금융 페이지: 시장 심리 지표, 주요 지수, 환율"></td>
  </tr>
  <tr>
    <td align="center">대출이자 계산기</td>
    <td align="center">금융 시장</td>
  </tr>
</table>

## 개인정보 보호 설계

도구는 모두 브라우저 안에서 동작합니다. PDF, 이미지, HWP 문서, 텍스트는 브라우저용 라이브러리(`pdf-lib`, `pdfjs-dist`, `browser-image-compression`, WebAssembly 기반 HWP 렌더러)로 처리하며 서버로 전송하지 않습니다. 서버 코드는 금융, 도서, 날씨 API 를 중계하는 작은 Worker 하나뿐입니다.

## 구조

```
Next.js (정적 export) ──► out/ ──► Cloudflare Workers 정적 자산
src/worker.ts
  ├─ /api/finance/*   Yahoo Finance 중계
  ├─ /api/books       예스24 Open API 중계 + KV 캐시
  ├─ /api/weather/*   Open-Meteo 중계 + KV 캐시, 30분 주기 Cron 갱신
  └─ 그 밖의 경로      정적 자산, 모든 응답에 보안 헤더 적용
```

- 빌드 전에 `scripts/generate-tool-layouts.ts` 가 도구 페이지마다 메타데이터를 만들고, 빌드 후 `scripts/generate-sitemap.ts` 가 사이트맵을 생성합니다.
- 도구 목록, 검색창, 명령 메뉴는 모두 `src/lib/tools-list.ts` 한 곳을 기준으로 합니다.

## 로컬 실행

Node.js 가 필요합니다(버전은 `.nvmrc`).

```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # out/ 에 정적 export
```

직접 배포하려면 Cloudflare 계정이 필요합니다. `WEATHER_CACHE` 용 KV 네임스페이스를 만들어 그 ID 를 `wrangler.jsonc` 에 등록하고, `npx wrangler secret put YES24_API_KEY` 로 예스24 API 키를 등록한 뒤 `npx wrangler deploy` 를 실행합니다.

## 변경 이력

[CHANGELOG.md](CHANGELOG.md)

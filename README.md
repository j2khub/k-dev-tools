<h1 align="center">AlphaK Tools</h1>

<p align="center"><b>71 free online tools for everyday work, plus live market, book, weather and holiday pages.</b><br>
Files you process stay in your browser. Nothing is uploaded.</p>

<p align="center">
  <a href="https://tools.alphak.workers.dev/"><img alt="Live site" src="https://img.shields.io/badge/live-tools.alphak.workers.dev-F38020?logo=cloudflare&logoColor=white"></a>
  <img alt="Next.js 16" src="https://img.shields.io/badge/Next.js-16-000000?logo=nextdotjs&logoColor=white">
  <img alt="React 19" src="https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black">
  <img alt="Tailwind CSS 4" src="https://img.shields.io/badge/Tailwind%20CSS-4-06B6D4?logo=tailwindcss&logoColor=white">
  <img alt="Cloudflare Workers" src="https://img.shields.io/badge/Cloudflare-Workers-F38020?logo=cloudflareworkers&logoColor=white">
</p>

<p align="center"><b>English</b> · <a href="README.ko.md">한국어</a> · <a href="README.ja.md">日本語</a> · <a href="README.zh-CN.md">简体中文</a></p>

<p align="center"><a href="https://tools.alphak.workers.dev/tools/"><img src="docs/images/tools.png" width="860" alt="AlphaK Tools catalog: 71 tools grouped into PDF, image, calculators, converters, text, generators and developer tools"></a></p>

## What is inside

| Category | Count | Examples |
|---|---|---|
| **PDF** | 8 | Split, merge, PDF to image, image to PDF, text extraction, rotate, reorder, HWP/HWPX viewer |
| **Image** | 12 | Blur a region, resize, compress, WebP converter, SVG viewer, Base64, HEX/RGB, WCAG contrast check, color palette |
| **Calculators** | 12 | Percentage, date difference, D-day, units, BMI, take-home salary, VAT, loan interest, severance pay, hourly wage, pyeong to m² |
| **Converters** | 8 | JSON formatter, CSV/JSON, YAML/JSON, XML to JSON, query string to JSON, Markdown to HTML |
| **Text** | 9 | Diff, Markdown preview, character counter, Hangul/Unicode, EUC-KR/UTF-8, lunar/solar calendar, Hangul jamo split and join, amount in Korean words |
| **Generators** | 7 | UUID, hash, random string, Lorem Ipsum, cron expression, QR code generator and reader |
| **Developer** | 15 | CSS inliner, cURL to fetch, timestamp, HAR viewer, JWT parser, regex tester, SQL minifier, subnet calculator, number bases |

Live pages:

- **Finance**: indices, exchange rates, commodities, crypto and bond yields, with a VIX-based market mood gauge (Yahoo Finance)
- **Books**: bestsellers and new releases (YES24)
- **Weather**: 8 Korean cities, hourly and 7-day forecast (Open-Meteo, KMA model)
- **Calendar**: public holidays for 13 countries with a D-day counter

Also: a `Ctrl + K` command menu to jump to any tool, favorites, and light and dark themes.

<table>
  <tr>
    <td width="50%"><img src="docs/images/loan-calc.png" alt="Loan interest calculator with equal payment and equal principal options"></td>
    <td width="50%"><img src="docs/images/finance.png" alt="Finance page: market mood gauge, major indices and exchange rates"></td>
  </tr>
  <tr>
    <td align="center">Loan interest calculator</td>
    <td align="center">Finance dashboard</td>
  </tr>
</table>

> The interface is in Korean, and several tools (salary, severance pay, pyeong, Hangul, HWP) are built for Korean users.

## Privacy by design

The tools run entirely in the browser. PDFs, images, HWP documents and text are processed with client-side libraries (`pdf-lib`, `pdfjs-dist`, `browser-image-compression` and a WebAssembly HWP renderer) and are never sent to a server. The only server code is a small Worker that proxies the finance, book and weather APIs.

## Architecture

```
Next.js (static export) ──► out/ ──► Cloudflare Workers static assets
src/worker.ts
  ├─ /api/finance/*   Yahoo Finance proxy
  ├─ /api/books       YES24 Open API proxy + KV cache
  ├─ /api/weather/*   Open-Meteo proxy + KV cache, refreshed by a 30-minute cron
  └─ everything else  static assets, with security headers on every response
```

- `scripts/generate-tool-layouts.ts` gives every tool page its own metadata before the build, and `scripts/generate-sitemap.ts` writes the sitemap after it.
- `src/lib/tools-list.ts` is the single list behind the catalog, the search box and the command menu.

## Run locally

Requires Node.js (version in `.nvmrc`).

```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # static export to out/
```

To deploy your own copy you need a Cloudflare account. Create a KV namespace for `WEATHER_CACHE` and put its id in `wrangler.jsonc`, set the `YES24_API_KEY` secret with `npx wrangler secret put YES24_API_KEY`, then run `npx wrangler deploy`.

## Changelog

See [CHANGELOG.md](CHANGELOG.md).

<h1 align="center">AlphaK Tools</h1>

<p align="center"><b>日々の作業に使える無料オンラインツール 71 種と、金融・書籍・天気・祝日の情報ページ</b><br>
処理するファイルはブラウザの中だけで扱い、アップロードはしません。</p>

<p align="center">
  <a href="https://tools.alphak.workers.dev/"><img alt="ライブサイト" src="https://img.shields.io/badge/live-tools.alphak.workers.dev-F38020?logo=cloudflare&logoColor=white"></a>
  <img alt="Next.js 16" src="https://img.shields.io/badge/Next.js-16-000000?logo=nextdotjs&logoColor=white">
  <img alt="React 19" src="https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black">
  <img alt="Tailwind CSS 4" src="https://img.shields.io/badge/Tailwind%20CSS-4-06B6D4?logo=tailwindcss&logoColor=white">
  <img alt="Cloudflare Workers" src="https://img.shields.io/badge/Cloudflare-Workers-F38020?logo=cloudflareworkers&logoColor=white">
</p>

<p align="center"><a href="README.md">English</a> · <a href="README.ko.md">한국어</a> · <b>日本語</b> · <a href="README.zh-CN.md">简体中文</a></p>

<p align="center"><a href="https://tools.alphak.workers.dev/tools/"><img src="docs/images/tools.png" width="860" alt="AlphaK Tools のツール一覧：PDF、画像、計算機、変換、テキスト、生成、開発ツールの 7 分類 71 種"></a></p>

## 収録内容

| 分類 | 数 | 主なツール |
|---|---|---|
| **PDF** | 8 | 分割、結合、PDF から画像、画像から PDF、テキスト抽出、ページ回転、ページ並べ替え、HWP/HWPX ビューアー |
| **画像** | 12 | 範囲ぼかし、リサイズ、圧縮、WebP 変換、SVG ビューアー、Base64、HEX/RGB、WCAG コントラスト検査、カラーパレット |
| **計算機** | 12 | パーセント、日付の差、D-day、単位換算、BMI、年収の手取り、付加価値税、ローン利息、退職金、時給、坪換算 |
| **変換** | 8 | JSON 整形、CSV/JSON、YAML/JSON、XML から JSON、クエリ文字列から JSON、Markdown から HTML |
| **テキスト** | 9 | 差分比較、Markdown プレビュー、文字数カウント、ハングル/Unicode、EUC-KR/UTF-8、旧暦/新暦変換、ハングル字母の分解と結合、金額のハングル表記 |
| **生成** | 7 | UUID、ハッシュ、ランダム文字列、Lorem Ipsum、Cron 式、QR コードの生成と読み取り |
| **開発ツール** | 15 | CSS インライン化、cURL から fetch への変換、タイムスタンプ、HAR ビューアー、JWT パーサー、正規表現テスター、SQL 圧縮、サブネット計算、基数変換 |

情報ページ：

- **金融**：主要指数、為替、商品、暗号資産、債券利回りと VIX に基づく市場心理（Yahoo Finance）
- **書籍**：ベストセラーと新刊（YES24）
- **天気**：韓国の主要 8 都市の時間別・7 日間予報（Open-Meteo、韓国気象庁モデル）
- **カレンダー**：13 か国の祝日と D-day

このほか、`Ctrl + K` のコマンドメニューでツールへすぐ移動でき、お気に入りとライト・ダークテーマに対応しています。

<table>
  <tr>
    <td width="50%"><img src="docs/images/loan-calc.png" alt="ローン利息計算機：元利均等返済と元金均等返済"></td>
    <td width="50%"><img src="docs/images/finance.png" alt="金融ページ：市場心理、主要指数、為替"></td>
  </tr>
  <tr>
    <td align="center">ローン利息計算機</td>
    <td align="center">金融ダッシュボード</td>
  </tr>
</table>

> 画面は韓国語です。年収、退職金、坪、ハングル、HWP など、いくつかのツールは韓国の利用者向けです。

## プライバシーを前提にした設計

ツールはすべてブラウザ内で動作します。PDF、画像、HWP 文書、テキストはクライアント側のライブラリ（`pdf-lib`、`pdfjs-dist`、`browser-image-compression`、WebAssembly の HWP レンダラー）で処理し、サーバーへは送りません。サーバー側のコードは、金融・書籍・天気の API を中継する小さな Worker だけです。

## 構成

```
Next.js（静的 export）──► out/ ──► Cloudflare Workers の静的アセット
src/worker.ts
  ├─ /api/finance/*   Yahoo Finance の中継
  ├─ /api/books       YES24 Open API の中継 + KV キャッシュ
  ├─ /api/weather/*   Open-Meteo の中継 + KV キャッシュ、30 分ごとの Cron で更新
  └─ それ以外         静的アセット。すべての応答にセキュリティヘッダーを付与
```

- ビルド前に `scripts/generate-tool-layouts.ts` がツールページごとのメタデータを作り、ビルド後に `scripts/generate-sitemap.ts` がサイトマップを生成します。
- ツール一覧、検索、コマンドメニューはすべて `src/lib/tools-list.ts` を基準にしています。

## ローカルで動かす

Node.js が必要です（バージョンは `.nvmrc`）。

```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # out/ に静的 export
```

自分の環境にデプロイするには Cloudflare アカウントが必要です。`WEATHER_CACHE` 用の KV ネームスペースを作って ID を `wrangler.jsonc` に設定し、`npx wrangler secret put YES24_API_KEY` で YES24 の API キーを登録してから `npx wrangler deploy` を実行します。

## 変更履歴

[CHANGELOG.md](CHANGELOG.md)（韓国語）

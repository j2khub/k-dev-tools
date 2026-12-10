<h1 align="center">AlphaK Tools</h1>

<p align="center"><b>71 个日常工作用的免费在线工具，外加金融、图书、天气和节假日信息页</b><br>
处理的文件只在浏览器中进行，不会上传。</p>

<p align="center">
  <a href="https://tools.alphak.workers.dev/"><img alt="在线站点" src="https://img.shields.io/badge/live-tools.alphak.workers.dev-F38020?logo=cloudflare&logoColor=white"></a>
  <img alt="Next.js 16" src="https://img.shields.io/badge/Next.js-16-000000?logo=nextdotjs&logoColor=white">
  <img alt="React 19" src="https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black">
  <img alt="Tailwind CSS 4" src="https://img.shields.io/badge/Tailwind%20CSS-4-06B6D4?logo=tailwindcss&logoColor=white">
  <img alt="Cloudflare Workers" src="https://img.shields.io/badge/Cloudflare-Workers-F38020?logo=cloudflareworkers&logoColor=white">
</p>

<p align="center"><a href="README.md">English</a> · <a href="README.ko.md">한국어</a> · <a href="README.ja.md">日本語</a> · <b>简体中文</b></p>

<p align="center"><a href="https://tools.alphak.workers.dev/tools/"><img src="docs/images/tools.png" width="860" alt="AlphaK Tools 工具目录：PDF、图片、计算器、转换、文本、生成器、开发工具共 7 类 71 个"></a></p>

## 内容

| 分类 | 数量 | 主要工具 |
|---|---|---|
| **PDF** | 8 | 拆分、合并、PDF 转图片、图片转 PDF、文本提取、页面旋转、页面重排、HWP/HWPX 查看器 |
| **图片** | 12 | 局部模糊、调整尺寸、压缩、WebP 转换、SVG 查看器、Base64、HEX/RGB、WCAG 对比度检查、调色板 |
| **计算器** | 12 | 百分比、日期差、倒计时、单位换算、BMI、税后工资、增值税、贷款利息、离职金、时薪、坪数换算 |
| **转换** | 8 | JSON 格式化、CSV/JSON、YAML/JSON、XML 转 JSON、查询参数转 JSON、Markdown 转 HTML |
| **文本** | 9 | 文本差异对比、Markdown 预览、字数统计、韩文/Unicode、EUC-KR/UTF-8、农历/公历转换、韩文字母拆分与组合、金额转韩文 |
| **生成器** | 7 | UUID、哈希、随机字符串、Lorem Ipsum、Cron 表达式、二维码生成与识别 |
| **开发工具** | 15 | CSS 内联、cURL 转 fetch、时间戳、HAR 查看器、JWT 解析、正则测试、SQL 压缩、子网计算、进制转换 |

信息页面：

- **金融**：主要指数、汇率、大宗商品、加密货币、债券收益率，以及基于 VIX 的市场情绪指标（Yahoo Finance）
- **图书**：畅销书与新书（YES24）
- **天气**：韩国 8 个主要城市的逐小时与 7 天预报（Open-Meteo，韩国气象厅模型）
- **日历**：13 个国家的公共假日与倒计时

此外还支持 `Ctrl + K` 命令菜单快速跳转、收藏，以及浅色和深色主题。

<table>
  <tr>
    <td width="50%"><img src="docs/images/loan-calc.png" alt="贷款利息计算器：等额本息与等额本金"></td>
    <td width="50%"><img src="docs/images/finance.png" alt="金融页面：市场情绪、主要指数与汇率"></td>
  </tr>
  <tr>
    <td align="center">贷款利息计算器</td>
    <td align="center">金融看板</td>
  </tr>
</table>

> 界面语言为韩语，部分工具（工资、离职金、坪数、韩文、HWP）面向韩国用户。

## 隐私优先的设计

所有工具都在浏览器内运行。PDF、图片、HWP 文档和文本使用客户端库（`pdf-lib`、`pdfjs-dist`、`browser-image-compression` 以及基于 WebAssembly 的 HWP 渲染器）处理，不会发送到服务器。唯一的服务器代码是一个转发金融、图书和天气 API 的小型 Worker。

## 架构

```
Next.js（静态导出）──► out/ ──► Cloudflare Workers 静态资源
src/worker.ts
  ├─ /api/finance/*   Yahoo Finance 代理
  ├─ /api/books       YES24 Open API 代理 + KV 缓存
  ├─ /api/weather/*   Open-Meteo 代理 + KV 缓存，每 30 分钟由 Cron 刷新
  └─ 其他路径          静态资源，所有响应都带安全响应头
```

- 构建前由 `scripts/generate-tool-layouts.ts` 为每个工具页面生成元数据，构建后由 `scripts/generate-sitemap.ts` 生成站点地图。
- 工具目录、搜索框和命令菜单都以 `src/lib/tools-list.ts` 这一份列表为准。

## 本地运行

需要 Node.js（版本见 `.nvmrc`）。

```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # 静态导出到 out/
```

要部署自己的副本，需要一个 Cloudflare 账号：为 `WEATHER_CACHE` 创建 KV 命名空间并把 ID 填入 `wrangler.jsonc`，用 `npx wrangler secret put YES24_API_KEY` 设置 YES24 API 密钥，然后运行 `npx wrangler deploy`。

## 更新记录

[CHANGELOG.md](CHANGELOG.md)（韩语）

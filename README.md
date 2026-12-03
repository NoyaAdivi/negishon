<p align="center">
  <a href="https://negishon.vercel.app"><img src="docs/readme/banner-en.svg" width="100%" alt="Negishon: is your website accessible to everyone? Hebrew accessibility reports for the Israeli standard SI 5568"></a>
</p>

<p align="center"><a href="README.he.md"><img src="docs/readme/lang-he.svg" height="44" alt="לגרסה בעברית"></a></p>

<p align="center">
  <a href="https://negishon.vercel.app"><img src="https://img.shields.io/badge/Try_it_live-D9F3E7?style=for-the-badge&logo=vercel&logoColor=1F7350" alt="Try it live"></a>
  <a href="#run-locally"><img src="https://img.shields.io/badge/Quick_start-FFD5C9?style=for-the-badge&logo=nodedotjs&logoColor=A8483A" alt="Quick start"></a>
  <a href="https://github.com/NoyaAdivi/negishon/archive/refs/heads/main.zip"><img src="https://img.shields.io/badge/Download_ZIP-DAD5FF?style=for-the-badge&logo=github&logoColor=5548C8" alt="Download ZIP"></a>
  <a href="#how-it-works"><img src="https://img.shields.io/badge/How_it_works-FBD5E0?style=for-the-badge&logo=googlechrome&logoColor=A03A5C" alt="How it works"></a>
</p>

<p align="center">
  <a href="LICENSE"><img src="https://img.shields.io/github/license/NoyaAdivi/negishon?color=DAD5FF&labelColor=5548C8" alt="License"></a>
  <a href="https://github.com/NoyaAdivi/negishon/actions/workflows/tests.yml"><img src="https://img.shields.io/github/actions/workflow/status/NoyaAdivi/negishon/tests.yml?branch=main&label=tests&labelColor=1F7350" alt="Tests"></a>
  <a href="https://github.com/NoyaAdivi/negishon/commits/main"><img src="https://img.shields.io/github/last-commit/NoyaAdivi/negishon?color=FFD5C9&labelColor=A8483A" alt="Last commit"></a>
  <a href="#tech-stack"><img src="https://img.shields.io/badge/dependencies-0-D9F3E7?labelColor=1F7350" alt="Zero dependencies"></a>
</p>

<h3 align="center">Paste a URL, get a Hebrew report: what breaks the Israeli accessibility standard and exactly how to fix it.</h3>

<p align="center">
  Every business website in Israel must meet SI 5568 (WCAG 2.0 AA with Israeli additions) and publish an accessibility statement.<br>
  Negishon ("accessible" in Hebrew, the friendly version) renders the real page, runs <b>24 checks</b>, scores it,<br>
  shows each problem <b>right on the page</b>, gives before and after code, and drafts the legal statement for you.
</p>

<table align="center">
  <tr>
    <td align="center" width="25%"><a href="#what-it-checks"><b>✅ 24 checks</b></a><br><sub>SI 5568 part 1</sub></td>
    <td align="center" width="25%"><a href="#how-it-works"><b>🎨 Real rendering</b></a><br><sub>measures true colors</sub></td>
    <td align="center" width="25%"><a href="#highlights"><b>📜 Statement</b></a><br><sub>generator built in</sub></td>
    <td align="center" width="25%"><a href="#tech-stack"><b>📦 0 packages</b></a><br><sub>plain JS and Node</sub></td>
  </tr>
</table>

<p align="center"><a href="https://negishon.vercel.app"><img src="docs/images/report.jpg" width="100%" alt="Negishon report for a demo bakery site: score ring, severity counters, issue cards and a live preview"></a></p>

<a name="highlights"></a>
## ✨ Highlights

<table>
  <tr valign="top">
    <td width="33%">
      <p><b>🔍 Scan anything</b></p>
      <ul>
        <li><b>A live URL</b> through a small safe proxy</li>
        <li><b>Pasted HTML</b> for sites that are not online yet</li>
        <li><b>An .html file</b> by drag and drop</li>
        <li><b>A demo site</b> full of planted problems</li>
      </ul>
    </td>
    <td width="33%">
      <p><b>📋 A report people can act on</b></p>
      <ul>
        <li><b>Score, verdict and severity</b> (critical to minor)</li>
        <li><b>Why it matters</b> and <b>how to fix</b>, in Hebrew</li>
        <li><b>Before and after code</b> with a copy button</li>
        <li><b>👁️ Show on page:</b> highlights the element in a live preview</li>
        <li><b>PDF export</b> and <b>Markdown for developers</b></li>
      </ul>
    </td>
    <td width="33%">
      <p><b>⚖️ Built for Israeli law</b></p>
      <ul>
        <li>Checks for the <b>accessibility statement</b> (regulation 35)</li>
        <li>Israeli additions: <b>headings</b> and <b>captions</b> at AA</li>
        <li>Detects <b>overlay plugins</b> and explains their limits</li>
        <li><b>📜 Statement generator</b> filled from the report</li>
        <li><b>Manual checklist</b> for what no robot can test</li>
      </ul>
    </td>
  </tr>
</table>

<p align="center"><a href="https://negishon.vercel.app"><img src="docs/images/show.jpg" width="49%" alt="Show on page: a low contrast element highlighted in the preview"></a> <a href="https://negishon.vercel.app/#/statement"><img src="docs/images/statement-dark.jpg" width="49%" alt="Accessibility statement generator in dark mode"></a></p>

<a name="what-it-checks"></a>
## ✅ What it checks

| Area | Checks |
| --- | --- |
| ⚖️ Law | accessibility statement, overlay plugins |
| 🖼️ Images and media | missing alt, meaningless alt, video captions, autoplaying sound, marquee and blink |
| 📝 Forms | labels for every field, names for every button |
| 🎨 Color | text contrast 4.5:1 (3:1 for large text) measured on the rendered page, pinch zoom blocked |
| 🧱 Structure | page title, headings, heading order, data tables, duplicate ids |
| ⌨️ Navigation | empty links, vague links, skip link or main, positive tabindex, removed focus outline, iframe titles, auto refresh |
| 🔤 Language | `lang="he"` and right to left direction |

<a name="how-it-works"></a>
## ⚙️ How it works

```mermaid
flowchart LR
  A([🌐 URL]) --> P[api/fetch.js<br/>safe proxy]
  B([📋 Pasted HTML]) --> R
  C([📁 .html file]) --> R
  P --> R[Sandboxed iframe<br/>real CSS, no scripts]
  R --> E[rules.js<br/>24 checks]
  E --> S([📊 Score and report])
  S --> V([👁️ Live preview<br/>with highlights])
  S --> T([📜 Statement draft])
  style A fill:#D9F3E7,stroke:#1F7350,color:#1F4D38
  style B fill:#D9F3E7,stroke:#1F7350,color:#1F4D38
  style C fill:#D9F3E7,stroke:#1F7350,color:#1F4D38
  style P fill:#FFE6DE,stroke:#E36E57,color:#2C2668
  style R fill:#E8E4FF,stroke:#6F60F0,color:#2C2668
  style E fill:#E8E4FF,stroke:#6F60F0,color:#2C2668
  style S fill:#FFF1C9,stroke:#B98A1E,color:#5C4410
  style V fill:#FBD5E0,stroke:#A03A5C,color:#5C1F33
  style T fill:#FBD5E0,stroke:#A03A5C,color:#5C1F33
```

The page is rendered with its real stylesheets inside a sandboxed iframe (scripts never run), so contrast is measured on computed colors, not guessed from the HTML. Every flagged element gets an id, which is how "show on page" finds it in the preview. The proxy only fetches public http(s) pages: private and local addresses are refused, with a 12 second timeout, 5 redirects and a 3 MB cap.

<a name="tech-stack"></a>
## 🧰 Tech stack

<p>
<a href="https://developer.mozilla.org/docs/Web/JavaScript"><img src="https://img.shields.io/badge/JavaScript-D9F3E7?style=for-the-badge&logo=javascript&logoColor=1F7350" alt="JavaScript"></a>
<a href="https://nodejs.org"><img src="https://img.shields.io/badge/Node.js-D9F3E7?style=for-the-badge&logo=nodedotjs&logoColor=1F7350" alt="Node.js"></a>
<a href="https://vercel.com/docs/functions"><img src="https://img.shields.io/badge/Vercel_Functions-DAD5FF?style=for-the-badge&logo=vercel&logoColor=5548C8" alt="Vercel Functions"></a>
<a href="https://www.w3.org/TR/WCAG20/"><img src="https://img.shields.io/badge/WCAG_2.0_AA-FBD5E0?style=for-the-badge&logo=w3c&logoColor=A03A5C" alt="WCAG 2.0 AA"></a>
<a href="https://playwright.dev/python/"><img src="https://img.shields.io/badge/Playwright_tests-FFD5C9?style=for-the-badge&logo=playwright&logoColor=A8483A" alt="Playwright tests"></a>
</p>

No framework and no npm packages: the app is plain HTML, CSS and JavaScript, and the server is one Node function.

<a name="run-locally"></a>
## 🚀 Run locally

1. Install [Node.js 18+](https://nodejs.org).
2. Double-click **`start.bat`** (or run `node server.js`). Negishon opens at `http://localhost:5180`.

> [!TIP]
> To publish it, import the repo in [Vercel](https://vercel.com/new) with the framework preset **Other**. The `api/` folder becomes the scan function automatically.

<details>
<summary><b>🧪 Tests</b></summary>

```bash
pip install -r requirements-dev.txt
python -m playwright install chromium
pytest
```
A real Chrome scans the demo site and a clean page, checks the contrast math (4.48:1 fails, 4.54:1 passes), the "show on page" highlight, and that the proxy refuses private addresses.
</details>

<details>
<summary><b>📂 Project structure</b></summary>

```
├── index.html            app shell, accessibility menu
├── api/fetch.js          serverless proxy with SSRF protection
├── server.js             local server, no packages
├── static/
│   ├── rules.js          the 24 checks and the scoring
│   ├── app.js            router, scanning, report, history, statement generator
│   ├── a11y.js           draggable accessibility menu and dark mode
│   ├── motion.js         scroll reveals and card spotlight
│   ├── style.css         pastel design system
│   └── demo/index.html   a bakery site with planted problems
├── tests/                pytest and Playwright
└── docs/                 README images
```
</details>

> [!NOTE]
> Automatic checks cover part of SI 5568. Negishon does not replace an accessibility consultant or legal advice.

<p align="center">
  <a href="https://github.com/NoyaAdivi/negishon"><img src="https://img.shields.io/badge/Star_Negishon-FFD5C9?style=for-the-badge&logo=github&logoColor=A8483A" alt="Star Negishon"></a>
  <a href="https://www.linkedin.com/in/noya-adivi/"><img src="https://img.shields.io/badge/LinkedIn-DAD5FF?style=for-the-badge&logo=data:image/svg%2bxml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCI+PHBhdGggZmlsbD0iIzU1NDhDOCIgZD0iTTIwLjQ1IDIwLjQ1aC0zLjU2di01LjU3YzAtMS4zMy0uMDMtMy4wNC0xLjg1LTMuMDQtMS44NiAwLTIuMTQgMS40NS0yLjE0IDIuOTR2NS42N0g5LjM1VjloMy40MXYxLjU2aC4wNWMuNDgtLjkgMS42NC0xLjg1IDMuMzctMS44NSAzLjYgMCA0LjI3IDIuMzcgNC4yNyA1LjQ2djYuMjh6TTUuMzQgNy40M2EyLjA2IDIuMDYgMCAxIDEgMC00LjEzIDIuMDYgMi4wNiAwIDAgMSAwIDQuMTN6TTcuMTIgMjAuNDVIMy41NlY5aDMuNTZ2MTEuNDV6TTIyLjIyIDBIMS43N0MuNzkgMCAwIC43NyAwIDEuNzN2MjAuNTRDMCAyMy4yMy43OSAyNCAxLjc3IDI0aDIwLjQ1Yy45OCAwIDEuNzgtLjc3IDEuNzgtMS43M1YxLjczQzI0IC43NyAyMy4yIDAgMjIuMjIgMHoiLz48L3N2Zz4=" alt="LinkedIn"></a>
  <a href="https://noyaadivi.github.io/noya-website"><img src="https://img.shields.io/badge/Portfolio-D9F3E7?style=for-the-badge&logo=githubpages&logoColor=1F7350" alt="Portfolio"></a>
  <a href="https://github.com/NoyaAdivi"><img src="https://img.shields.io/badge/More_projects-FBD5E0?style=for-the-badge&logo=github&logoColor=A03A5C" alt="More projects"></a>
</p>

<div>

<p align="center">
  <a href="https://noyaadivi.github.io/negishon/"><img src="docs/readme/banner-en.svg" width="100%" alt="Negishon: A website accessibility checker, by the Israeli standard"></a>
</p>

<p align="center"><a href="README.he.md"><img src="docs/readme/lang-he.svg" height="44" alt="לגרסה בעברית"></a></p>

<p align="center">
  <a href="https://noyaadivi.github.io/negishon/"><img src="https://img.shields.io/badge/Live_site-D4EBFB?style=for-the-badge&logo=googlechrome&logoColor=1B2D5C" alt="Live site"></a>
  <a href="#how"><img src="https://img.shields.io/badge/How_it_works-DCF5EC?style=for-the-badge&logo=githubpages&logoColor=22745A" alt="How it works"></a>
  <a href="#run-locally"><img src="https://img.shields.io/badge/Run_it_yourself-EFEBFD?style=for-the-badge&logo=rocket&logoColor=5A4FC0" alt="Run it yourself"></a>
</p>

<p align="center">
  <a href="https://github.com/NoyaAdivi/negishon/deployments"><img src="https://img.shields.io/badge/GitHub_Pages-live-DCF5EC?labelColor=4B3FC0&logo=githubpages&logoColor=white" alt="GitHub Pages"></a>
  <a href="https://github.com/NoyaAdivi/negishon/commits/main"><img src="https://img.shields.io/github/last-commit/NoyaAdivi/negishon?color=E2DEFF&labelColor=4B3FC0" alt="Last commit"></a>
  <a href="https://github.com/NoyaAdivi/negishon/search?l=javascript"><img src="https://img.shields.io/github/languages/top/NoyaAdivi/negishon?color=E2DEFF&labelColor=4B3FC0" alt="Top language"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-FDE8EC?labelColor=4B3FC0" alt="MIT"></a>
</p>

<h3 align="center">A website accessibility checker, by the Israeli standard ♿</h3>

<p align="center">
  Negishon checks a website against <b>the Israeli standard SI 5568</b> (WCAG 2.0 level AA)<br>and returns <b>a clear report</b>: a score, what fails, <b>exactly where on the page</b>,<br>and a <b>before and after</b> code example for every fix.
</p>

<!-- new -->
<p align="center"><a href="https://noyaadivi.github.io/negishon/"><b>✨ New:</b></a> 👁️ See the site through other eyes · 📍 Every issue marked on the page · 🥇 What to fix first, with the score after · 🎨 Contrast checker</p>

<table align="center">
  <tr>
    <td align="center" width="25%"><a href="rules.js"><b>🔍 24 rules</b></a><br><sub>from the Israeli standard</sub></td>
    <td align="center" width="25%"><a href="rules.js"><b>🎨 Real contrast</b></a><br><sub>on the rendered page</sub></td>
    <td align="center" width="25%"><a href="app.js"><b>🛠️ How to fix</b></a><br><sub>code before and after</sub></td>
    <td align="center" width="25%"><a href="app.js"><b>📈 History</b></a><br><sub>see progress</sub></td>
  </tr>
</table>

<p align="center">
  <a href="https://noyaadivi.github.io/negishon/"><img src="docs/social/negishon-github-en.png" width="100%" alt="Negishon: A website accessibility checker, by the Israeli standard"></a>
</p>

<p align="center">
  <a href="https://noyaadivi.github.io/negishon/"><img src="docs/social/screenshot-en.png" width="100%" alt="Negishon screens, in light and dark mode"></a>
</p>

<a name="what"></a>
<p align="center"><a href="#how"><img src="docs/readme/what-en.svg" width="100%" alt="What is Negishon"></a></p>

<table>
  <tr valign="top">
    <td valign="top" width="33%">
      <p><b>🔍 What is checked</b></p>
      <ul>
        <li><a href="rules.js"><b>Accessibility statement</b></a> (regulation 35)</li>
        <li>Alt text, labels, button and link names</li>
        <li><b>Color contrast</b> from computed colors</li>
        <li>Phone zoom, headings, language and direction</li>
        <li>Keyboard, focus, media and motion</li>
      </ul>
    </td>
    <td valign="top" width="33%">
      <p><b>🌐 Three ways to check</b></p>
      <ul>
        <li><a href="api/fetch.js"><b>A website address</b></a> through its own small fetcher</li>
        <li><b>Paste HTML</b> code</li>
        <li><b>An HTML file</b> from your computer</li>
        <li>A <b>demo site</b> broken on purpose</li>
      </ul>
    </td>
    <td valign="top" width="33%">
      <p><b>📋 A clear report</b></p>
      <ul>
        <li>A <a href="app.js"><b>0 to 100 score</b></a> and a verdict</li>
        <li>Severity for each issue: critical, serious, moderate, minor</li>
        <li>Filter by status and category</li>
        <li>A link to the full W3C guideline</li>
      </ul>
    </td>
  </tr>
  <tr valign="top">
    <td valign="top" width="33%">
      <p><b>🔒 Safe</b></p>
      <ul>
        <li>The page renders in a <a href="app.js"><b>sandboxed iframe</b></a></li>
        <li><b>No script</b> from the checked site runs</li>
        <li>Pasted code never leaves the device</li>
      </ul>
    </td>
    <td valign="top" width="33%">
      <p><b>🎓 Guide</b></p>
      <ul>
        <li>What <a href="app.js"><b>the law</b></a> requires</li>
        <li>Why <b>an overlay is not enough</b></li>
        <li>Links to the Commission, WCAG and NVDA</li>
      </ul>
    </td>
    <td valign="top" width="33%">
      <p><b>♿ Accessible itself</b></p>
      <ul>
        <li><a href="noya-kit.js"><b>A draggable accessibility button</b></a> in the site's own soft pastels</li>
        <li><b>Dark mode</b>, Hebrew and English</li>
        <li>Its own <a href="theme.css"><b>scanner and focus design</b></a>: the current page wears a keyboard focus ring, cards have soft wide outlines, and a scanner passes over a web page and fills the score ring. The home page is a set of browser windows: every card has a window bar, and a soft scanner beam sweeps across the top card.</li>
        <li>A <b>fixed menu</b> that stays in the same place on every page, with plain buttons for language, dark mode, help and FAQ</li>
        <li><a href="faq.js"><b>A searchable FAQ</b></a></li>
      </ul>
    </td>
  </tr>
</table>

<a name="how"></a>
<p align="center"><a href="#tech-stack"><img src="docs/readme/how-en.svg" width="100%" alt="How it works"></a></p>

</div>

```mermaid
flowchart LR
  N0(["🌐 Address or code"])
  N1(["🔒 Sandboxed iframe"])
  N2(["🔍 24 rules"])
  N3(["⚖️ Score by severity"])
  N4(["📋 The report"])
  N0 --> N1
  N1 --> N2
  N2 --> N3
  N3 --> N4
  style N0 fill:#E2DEFF,stroke:#4B3FC0,color:#4B3FC0
  style N1 fill:#EFEBFD,stroke:#6F63D0,color:#4B3FC0
  style N2 fill:#DCF5EC,stroke:#2F8F6F,color:#4B3FC0
  style N3 fill:#E2DEFF,stroke:#4B3FC0,color:#4B3FC0
  style N4 fill:#EFEBFD,stroke:#6F63D0,color:#4B3FC0
```

<div>

<p align="center"><sub>The page renders without scripts, and the rules run on the DOM and the computed styles. The rules: <a href="rules.js">rules.js</a> · The UI: <a href="app.js">app.js</a></sub></p>

<a name="tech-stack"></a>
<p align="center"><a href="#run-locally"><img src="docs/readme/stack-en.svg" width="100%" alt="Tech stack"></a></p>

<p align="center">
<a href="https://noyaadivi.github.io/negishon/"><img src="https://img.shields.io/badge/HTML5-D4EBFB?style=for-the-badge&logo=html5&logoColor=1B2D5C" alt="HTML5"></a>
<a href="https://noyaadivi.github.io/negishon/"><img src="https://img.shields.io/badge/CSS3-D4EBFB?style=for-the-badge&logo=css&logoColor=1B2D5C" alt="CSS3"></a>
<a href="https://noyaadivi.github.io/negishon/"><img src="https://img.shields.io/badge/Vanilla_JS-D4EBFB?style=for-the-badge&logo=javascript&logoColor=1B2D5C" alt="Vanilla JS"></a>
<a href="https://noyaadivi.github.io/negishon/"><img src="https://img.shields.io/badge/WCAG_2.0_AA-DCF5EC?style=for-the-badge&logo=w3c&logoColor=22745A" alt="WCAG 2.0 AA"></a>
<a href="https://noyaadivi.github.io/negishon/"><img src="https://img.shields.io/badge/iframe_sandbox-DCF5EC?style=for-the-badge&logo=googlechrome&logoColor=22745A" alt="iframe sandbox"></a>
<a href="https://noyaadivi.github.io/negishon/"><img src="https://img.shields.io/badge/PWA-EFEBFD?style=for-the-badge&logo=pwa&logoColor=5A4FC0" alt="PWA"></a>
<a href="https://noyaadivi.github.io/negishon/"><img src="https://img.shields.io/badge/GitHub_Pages-FDE8EC?style=for-the-badge&logo=githubpages&logoColor=B2465E" alt="GitHub Pages"></a>
</p>

<a name="run-locally"></a>
<p align="center"><a href="#contact"><img src="docs/readme/run-en.svg" width="100%" alt="Run it yourself"></a></p>

1. Get the code: click **Code** above and then **Download ZIP**, or `git clone https://github.com/NoyaAdivi/negishon.git`
2. In the folder run any static server, for example `npx serve .` or `python -m http.server`
3. Open the address it prints in the browser, and that's it. No build step and no dependencies.

</div>

<details>
<summary><b>📂 Project structure</b></summary>

```
negishon/
├── index.html            App shell
├── app.js                Check, report, history, guide
├── rules.js              24 rules and the score
├── demo.html             Demo site, broken on purpose
├── styles.css            Shared layout, fixed menu, dark mode
├── app.css               Components of this site
├── theme.css             The site's own design
├── theme.js              The motion of that design
├── core.js               Navigation, sheets, language, toasts
├── noya-kit.js           Draggable accessibility button + dark mode
├── noya-app.js           FAQ, installable app
├── fx.js                 Ripples, sparkles, motion
├── faq.js                The questions and answers
├── sw.js                 Service Worker for offline
├── manifest.webmanifest  Install settings
├── logo.svg              Animated logo
└── docs/                 README graphics
```

</details>

<details>
<summary><b>🙏 Credits</b></summary>

Page fetching: [own Vercel function](api/fetch.js) with [allorigins](https://allorigins.win) as a backup · Guidelines [WCAG](https://www.w3.org/WAI/standards-guidelines/wcag/) · Fonts [Rubik](https://fonts.google.com/specimen/Rubik) and [Varela Round](https://fonts.google.com/specimen/Varela+Round) (SIL OFL) · Design based on [Nestly](https://github.com/NoyaAdivi/nestly)
</details>

<div>

<a name="contact"></a>
<p align="center"><a href="https://www.linkedin.com/in/noya-adivi/"><img src="docs/readme/footer-en.svg" width="100%" alt="Built by Noya Adivi"></a></p>

<p align="center">
  <a href="https://noyaadivi.github.io/negishon/"><img src="https://img.shields.io/badge/Open_Negishon-D4EBFB?style=for-the-badge&logo=googlechrome&logoColor=1B2D5C" alt="Open Negishon"></a>
  <a href="https://www.linkedin.com/in/noya-adivi/"><img src="https://img.shields.io/badge/LinkedIn-EFEBFD?style=for-the-badge&logo=data:image/svg%2bxml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCI+PHBhdGggZmlsbD0iIzVBNEZDMCIgZD0iTTIwLjQ1IDIwLjQ1aC0zLjU2di01LjU3YzAtMS4zMy0uMDMtMy4wNC0xLjg1LTMuMDQtMS44NiAwLTIuMTQgMS40NS0yLjE0IDIuOTR2NS42N0g5LjM1VjloMy40MXYxLjU2aC4wNWMuNDgtLjkgMS42NC0xLjg1IDMuMzctMS44NSAzLjYgMCA0LjI3IDIuMzcgNC4yNyA1LjQ2djYuMjh6TTUuMzQgNy40M2EyLjA2IDIuMDYgMCAxIDEgMC00LjEzIDIuMDYgMi4wNiAwIDAgMSAwIDQuMTN6TTcuMTIgMjAuNDVIMy41NlY5aDMuNTZ2MTEuNDV6TTIyLjIyIDBIMS43N0MuNzkgMCAwIC43NyAwIDEuNzN2MjAuNTRDMCAyMy4yMy43OSAyNCAxLjc3IDI0aDIwLjQ1Yy45OCAwIDEuNzgtLjc3IDEuNzgtMS43M1YxLjczQzI0IC43NyAyMy4yIDAgMjIuMjIgMHoiLz48L3N2Zz4=" alt="LinkedIn"></a>
  <a href="https://noyaadivi.github.io/noya-website"><img src="https://img.shields.io/badge/Portfolio-DCF5EC?style=for-the-badge&logo=githubpages&logoColor=22745A" alt="Portfolio"></a>
  <a href="https://github.com/NoyaAdivi"><img src="https://img.shields.io/badge/More_projects-FDE8EC?style=for-the-badge&logo=github&logoColor=B2465E" alt="More projects"></a>
</p>

</div>

<div dir="rtl">

<p align="center">
  <a href="https://noyaadivi.github.io/negishon/"><img src="docs/readme/banner-he.svg" width="100%" alt="Negishon: בודק נגישות לאתרים, לפי התקן הישראלי"></a>
</p>

<p align="center"><a href="README.md"><img src="docs/readme/lang-en.svg" height="44" alt="Read in English"></a></p>

<p align="center">
  <a href="https://noyaadivi.github.io/negishon/"><img src="https://img.shields.io/badge/%D7%9C%D7%90%D7%AA%D7%A8_%D7%94%D7%97%D7%99-D4EBFB?style=for-the-badge&logo=googlechrome&logoColor=1B2D5C" alt="לאתר החי"></a>
  <a href="#how"><img src="https://img.shields.io/badge/%D7%90%D7%99%D7%9A_%D7%96%D7%94_%D7%A2%D7%95%D7%91%D7%93-DCF5EC?style=for-the-badge&logo=githubpages&logoColor=22745A" alt="איך זה עובד"></a>
  <a href="#run-locally"><img src="https://img.shields.io/badge/%D7%9C%D7%94%D7%A8%D7%99%D7%A5_%D7%91%D7%A2%D7%A6%D7%9E%D7%9A-EFEBFD?style=for-the-badge&logo=rocket&logoColor=5A4FC0" alt="להריץ בעצמך"></a>
</p>

<p align="center">
  <a href="https://github.com/NoyaAdivi/negishon/deployments"><img src="https://img.shields.io/badge/GitHub_Pages-live-DCF5EC?labelColor=4B3FC0&logo=githubpages&logoColor=white" alt="GitHub Pages"></a>
  <a href="https://github.com/NoyaAdivi/negishon/commits/main"><img src="https://img.shields.io/github/last-commit/NoyaAdivi/negishon?color=E2DEFF&labelColor=4B3FC0" alt="עדכון אחרון"></a>
  <a href="https://github.com/NoyaAdivi/negishon/search?l=javascript"><img src="https://img.shields.io/github/languages/top/NoyaAdivi/negishon?color=E2DEFF&labelColor=4B3FC0" alt="שפה עיקרית"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-FDE8EC?labelColor=4B3FC0" alt="MIT"></a>
</p>

<h3 align="center">בודק נגישות לאתרים, לפי התקן הישראלי ♿</h3>

<p align="center">
  Negishon בודק אתר מול <b>התקן הישראלי ת״י 5568</b> (WCAG 2.0 ברמה AA)<br>ומחזיר <b>דוח בעברית</b>: ציון, מה לא עומד בתקן, <b>איפה בדיוק בעמוד</b>,<br>ודוגמת קוד <b>לפני ואחרי</b> לכל תיקון.
</p>

<!-- new -->
<p align="center"><a href="https://noyaadivi.github.io/negishon/"><b>✨ חדש:</b></a> 👁️ לראות את האתר בעיניים אחרות · 📍 סימון כל בעיה על הדף · 🥇 ממה להתחיל, עם הציון אחרי התיקון · 🎨 בודק ניגודיות</p>

<table align="center" dir="rtl">
  <tr>
    <td align="center" width="25%"><a href="rules.js"><b>🔍 24 כללים</b></a><br><sub>מהתקן הישראלי</sub></td>
    <td align="center" width="25%"><a href="rules.js"><b>🎨 ניגודיות אמיתית</b></a><br><sub>על העמוד המרונדר</sub></td>
    <td align="center" width="25%"><a href="app.js"><b>🛠️ איך לתקן</b></a><br><sub>קוד לפני ואחרי</sub></td>
    <td align="center" width="25%"><a href="app.js"><b>📈 היסטוריה</b></a><br><sub>רואים שיפור</sub></td>
  </tr>
</table>

<p align="center">
  <a href="https://noyaadivi.github.io/negishon/"><img src="docs/social/negishon-github-he.png" width="100%" alt="Negishon: בודק נגישות לאתרים, לפי התקן הישראלי"></a>
</p>

<p align="center">
  <a href="https://noyaadivi.github.io/negishon/"><img src="docs/social/screenshot-he.png" width="100%" alt="המסכים של Negishon, במצב בהיר וכהה"></a>
</p>

<a name="what"></a>
<p align="center"><a href="#how"><img src="docs/readme/what-he.svg" width="100%" alt="מה זה Negishon"></a></p>

<table dir="rtl">
  <tr valign="top">
    <td valign="top" width="33%" dir="rtl">
      <p><b>🔍 מה נבדק</b></p>
      <ul>
        <li><a href="rules.js"><b>הצהרת נגישות</b></a> (תקנה 35)</li>
        <li>טקסט חלופי, תוויות, שמות לכפתורים ולקישורים</li>
        <li><b>ניגודיות צבעים</b> לפי הצבעים המחושבים</li>
        <li>הגדלה בטלפון, כותרות, שפה וכיווניות</li>
        <li>מקלדת, פוקוס, מדיה ותנועה</li>
      </ul>
    </td>
    <td valign="top" width="33%" dir="rtl">
      <p><b>🌐 שלוש דרכים לבדוק</b></p>
      <ul>
        <li><a href="api/fetch.js"><b>כתובת אתר</b></a> דרך שירות קטן משלו</li>
        <li><b>הדבקת קוד</b> HTML</li>
        <li><b>קובץ HTML</b> מהמחשב</li>
        <li><b>אתר לדוגמה</b> עם בעיות בכוונה</li>
      </ul>
    </td>
    <td valign="top" width="33%" dir="rtl">
      <p><b>📋 דוח ברור</b></p>
      <ul>
        <li><a href="app.js"><b>ציון 0 עד 100</b></a> ופסק דין</li>
        <li>חומרה לכל בעיה: קריטי, חמור, בינוני, קל</li>
        <li>סינון לפי סטטוס ולפי קטגוריה</li>
        <li>קישור להנחיה המלאה ב־W3C</li>
      </ul>
    </td>
  </tr>
  <tr valign="top">
    <td valign="top" width="33%" dir="rtl">
      <p><b>🔒 בטוח</b></p>
      <ul>
        <li>העמוד מרונדר ב־<a href="app.js"><b>iframe עם sandbox</b></a></li>
        <li><b>שום סקריפט</b> של האתר הנבדק לא רץ</li>
        <li>קוד שמדביקים לא יוצא מהמכשיר</li>
      </ul>
    </td>
    <td valign="top" width="33%" dir="rtl">
      <p><b>🎓 מדריך</b></p>
      <ul>
        <li>מה <a href="app.js"><b>החוק</b></a> דורש</li>
        <li>למה <b>תוסף נגישות לא מספיק</b></li>
        <li>קישורים לנציבות, ל־WCAG ול־NVDA</li>
      </ul>
    </td>
    <td valign="top" width="33%" dir="rtl">
      <p><b>♿ נגיש בעצמו</b></p>
      <ul>
        <li><a href="noya-kit.js"><b>כפתור נגישות שאפשר להזיז</b></a> בצבעים הפסטליים של האתר</li>
        <li><b>מצב כהה</b>, עברית ואנגלית</li>
        <li><a href="theme.css"><b>עיצוב סורק ופוקוס</b></a> משלו: הדף הנוכחי מסומן בטבעת פוקוס של מקלדת, לכרטיסים מסגרת רכה ורחבה, וסורק עובר על דף אינטרנט וממלא את טבעת הציון. דף הבית הוא אוסף חלונות דפדפן: לכל כרטיס יש פס חלון, וקרן סורק רכה עוברת על הכרטיס העליון.</li>
        <li><b>תפריט קבוע</b> שנשאר באותו מקום בכל עמוד, עם כפתורים פשוטים לשפה, מצב כהה, עזרה ושאלות נפוצות</li>
        <li><a href="faq.js"><b>שאלות נפוצות עם חיפוש</b></a></li>
      </ul>
    </td>
  </tr>
</table>

<a name="how"></a>
<p align="center"><a href="#tech-stack"><img src="docs/readme/how-he.svg" width="100%" alt="איך זה עובד"></a></p>

</div>

```mermaid
flowchart RL
  N0(["🌐 כתובת או קוד"])
  N1(["🔒 iframe sandbox"])
  N2(["🔍 24 כללים"])
  N3(["⚖️ ציון לפי חומרה"])
  N4(["📋 דוח בעברית"])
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

<div dir="rtl">

<p align="center"><sub>העמוד מרונדר בלי סקריפטים, והכללים רצים על ה־DOM ועל הסגנונות המחושבים. הכללים: <a href="rules.js">rules.js</a> · הממשק: <a href="app.js">app.js</a></sub></p>

<a name="tech-stack"></a>
<p align="center"><a href="#run-locally"><img src="docs/readme/stack-he.svg" width="100%" alt="טכנולוגיות"></a></p>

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
<p align="center"><a href="#contact"><img src="docs/readme/run-he.svg" width="100%" alt="להריץ בעצמך"></a></p>

1. מורידים את הקוד: לוחצים למעלה על **Code** ואז **Download ZIP**, או `git clone https://github.com/NoyaAdivi/negishon.git`
2. בתיקייה מריצים שרת סטטי כלשהו, למשל `npx serve .` או `python -m http.server`
3. פותחים בדפדפן את הכתובת שמופיעה, וזהו. אין שלב בנייה ואין תלויות.

</div>

<details dir="rtl">
<summary><b>📂 מבנה הפרויקט</b></summary>

```
negishon/
├── index.html            מעטפת האתר
├── app.js                בדיקה, דוח, היסטוריה, מדריך
├── rules.js              24 כללי התקן וחישוב הציון
├── demo.html             אתר לדוגמה עם בעיות בכוונה
├── styles.css            מבנה משותף, תפריט קבוע, מצב כהה
├── app.css               רכיבים של האתר הזה
├── theme.css             העיצוב הייחודי של האתר
├── theme.js              האנימציות של העיצוב
├── core.js               ניווט, חלונות, שפה, הודעות
├── noya-kit.js           כפתור נגישות שאפשר להזיז + מצב כהה
├── noya-app.js           שאלות נפוצות, התקנה כאפליקציה
├── fx.js                 אדוות, נצנצים, תנועה
├── faq.js                השאלות והתשובות
├── sw.js                 Service Worker לעבודה אופליין
├── manifest.webmanifest  הגדרות התקנה
├── logo.svg              לוגו מונפש
└── docs/                 גרפיקה ל־README
```

</details>

<details dir="rtl">
<summary><b>🙏 קרדיטים</b></summary>

הבאת עמודים: [פונקציה משלנו ב־Vercel](api/fetch.js) ו־[allorigins](https://allorigins.win) כגיבוי · הנחיות [WCAG](https://www.w3.org/WAI/standards-guidelines/wcag/) · גופנים [Rubik](https://fonts.google.com/specimen/Rubik) ו־[Varela Round](https://fonts.google.com/specimen/Varela+Round) (SIL OFL) · העיצוב מבוסס על [Nestly](https://github.com/NoyaAdivi/nestly)
</details>

<div dir="rtl">

<a name="contact"></a>
<p align="center"><a href="https://www.linkedin.com/in/noya-adivi/"><img src="docs/readme/footer-he.svg" width="100%" alt="נבנה על ידי נויה אדיבי"></a></p>

<p align="center">
  <a href="https://noyaadivi.github.io/negishon/"><img src="https://img.shields.io/badge/%D7%9C%D7%A4%D7%AA%D7%95%D7%97_%D7%90%D7%AA_Negishon-D4EBFB?style=for-the-badge&logo=googlechrome&logoColor=1B2D5C" alt="לפתוח את Negishon"></a>
  <a href="https://www.linkedin.com/in/noya-adivi/"><img src="https://img.shields.io/badge/%D7%9C%D7%99%D7%A0%D7%A7%D7%93%D7%90%D7%99%D7%9F-EFEBFD?style=for-the-badge&logo=data:image/svg%2bxml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCI+PHBhdGggZmlsbD0iIzVBNEZDMCIgZD0iTTIwLjQ1IDIwLjQ1aC0zLjU2di01LjU3YzAtMS4zMy0uMDMtMy4wNC0xLjg1LTMuMDQtMS44NiAwLTIuMTQgMS40NS0yLjE0IDIuOTR2NS42N0g5LjM1VjloMy40MXYxLjU2aC4wNWMuNDgtLjkgMS42NC0xLjg1IDMuMzctMS44NSAzLjYgMCA0LjI3IDIuMzcgNC4yNyA1LjQ2djYuMjh6TTUuMzQgNy40M2EyLjA2IDIuMDYgMCAxIDEgMC00LjEzIDIuMDYgMi4wNiAwIDAgMSAwIDQuMTN6TTcuMTIgMjAuNDVIMy41NlY5aDMuNTZ2MTEuNDV6TTIyLjIyIDBIMS43N0MuNzkgMCAwIC43NyAwIDEuNzN2MjAuNTRDMCAyMy4yMy43OSAyNCAxLjc3IDI0aDIwLjQ1Yy45OCAwIDEuNzgtLjc3IDEuNzgtMS43M1YxLjczQzI0IC43NyAyMy4yIDAgMjIuMjIgMHoiLz48L3N2Zz4=" alt="לינקדאין"></a>
  <a href="https://noyaadivi.github.io/noya-website"><img src="https://img.shields.io/badge/%D7%A4%D7%95%D7%A8%D7%98%D7%A4%D7%95%D7%9C%D7%99%D7%95-DCF5EC?style=for-the-badge&logo=githubpages&logoColor=22745A" alt="פורטפוליו"></a>
  <a href="https://github.com/NoyaAdivi"><img src="https://img.shields.io/badge/%D7%A2%D7%95%D7%93_%D7%A4%D7%A8%D7%95%D7%99%D7%A7%D7%98%D7%99%D7%9D-FDE8EC?style=for-the-badge&logo=github&logoColor=B2465E" alt="עוד פרויקטים"></a>
</p>

</div>

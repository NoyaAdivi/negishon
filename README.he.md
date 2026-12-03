<div dir="rtl">

<p align="center">
  <a href="https://negishon.vercel.app"><img src="docs/readme/banner-he.svg" width="100%" alt="נגישון: האתר שלך נגיש לכולם? דוח בעברית לפי ת״י 5568, עם קוד מוכן לתיקון"></a>
</p>

<p align="center"><a href="README.md"><img src="docs/readme/lang-en.svg" height="44" alt="English version"></a></p>

<p align="center">
  <a href="https://negishon.vercel.app"><img src="https://img.shields.io/badge/לנסות_באתר-D9F3E7?style=for-the-badge&logo=vercel&logoColor=1F7350" alt="לנסות באתר"></a>
  <a href="#run-locally"><img src="https://img.shields.io/badge/הפעלה_מהירה-FFD5C9?style=for-the-badge&logo=nodedotjs&logoColor=A8483A" alt="הפעלה מהירה"></a>
  <a href="https://github.com/NoyaAdivi/negishon/archive/refs/heads/main.zip"><img src="https://img.shields.io/badge/הורדת_ZIP-DAD5FF?style=for-the-badge&logo=github&logoColor=5548C8" alt="הורדת ZIP"></a>
  <a href="#how-it-works"><img src="https://img.shields.io/badge/איך_זה_עובד-FBD5E0?style=for-the-badge&logo=googlechrome&logoColor=A03A5C" alt="איך זה עובד"></a>
</p>

<p align="center">
  <a href="LICENSE"><img src="https://img.shields.io/github/license/NoyaAdivi/negishon?color=DAD5FF&labelColor=5548C8" alt="רישיון"></a>
  <a href="https://github.com/NoyaAdivi/negishon/actions/workflows/tests.yml"><img src="https://img.shields.io/github/actions/workflow/status/NoyaAdivi/negishon/tests.yml?branch=main&label=tests&labelColor=1F7350" alt="בדיקות"></a>
  <a href="https://github.com/NoyaAdivi/negishon/commits/main"><img src="https://img.shields.io/github/last-commit/NoyaAdivi/negishon?color=FFD5C9&labelColor=A8483A" alt="עדכון אחרון"></a>
  <a href="#tech-stack"><img src="https://img.shields.io/badge/dependencies-0-D9F3E7?labelColor=1F7350" alt="אפס תלויות"></a>
</p>

<h3 align="center">מכניסים כתובת ומקבלים דוח בעברית: מה לא עומד בתקן הנגישות הישראלי ואיך בדיוק מתקנים.</h3>

<p align="center">
  כל אתר של עסק בישראל חייב לעמוד בת״י 5568 ולפרסם הצהרת נגישות.<br>
  נגישון מציג את הדף האמיתי, מריץ <b>24 בדיקות</b>, נותן ציון,<br>
  מראה כל בעיה <b>על הדף עצמו</b>, נותן קוד לפני ואחרי, ומכין טיוטה של הצהרת הנגישות.
</p>

<table align="center">
  <tr>
    <td align="center" width="25%"><a href="#what-it-checks"><b>✅ 24 בדיקות</b></a><br><sub>ת״י 5568 חלק 1</sub></td>
    <td align="center" width="25%"><a href="#how-it-works"><b>🎨 תצוגה אמיתית</b></a><br><sub>מודד את הצבעים בפועל</sub></td>
    <td align="center" width="25%"><a href="#highlights"><b>📜 הצהרה</b></a><br><sub>מחולל מובנה</sub></td>
    <td align="center" width="25%"><a href="#tech-stack"><b>📦 0 חבילות</b></a><br><sub>JavaScript ו-Node נקיים</sub></td>
  </tr>
</table>

<p align="center"><a href="https://negishon.vercel.app"><img src="docs/images/report.jpg" width="100%" alt="דוח של נגישון על אתר מאפייה לדוגמה: טבעת ציון, מוני חומרה, כרטיסי בעיות ותצוגה מקדימה"></a></p>

<a name="highlights"></a>
## ✨ מה יש בפנים

<table>
  <tr valign="top">
    <td width="33%">
      <p><b>🔍 בודקים הכל</b></p>
      <ul>
        <li><b>כתובת של אתר חי</b> דרך פרוקסי קטן ומאובטח</li>
        <li><b>הדבקת HTML</b> לאתרים שעוד לא באוויר</li>
        <li><b>קובץ html</b> בגרירה</li>
        <li><b>אתר לדוגמה</b> מלא בבעיות מכוונות</li>
      </ul>
    </td>
    <td width="33%">
      <p><b>📋 דוח שאפשר לעבוד איתו</b></p>
      <ul>
        <li><b>ציון, שורה תחתונה וחומרה</b> (מקריטי עד קל)</li>
        <li><b>למה זה חשוב</b> ו<b>איך מתקנים</b>, בעברית</li>
        <li><b>קוד לפני ואחרי</b> עם כפתור העתקה</li>
        <li><b>👁️ הצגה בדף:</b> מסמן את הרכיב בתצוגה המקדימה</li>
        <li><b>שמירה כ-PDF</b> ו<b>Markdown למפתחים</b></li>
      </ul>
    </td>
    <td width="33%">
      <p><b>⚖️ בנוי לחוק הישראלי</b></p>
      <ul>
        <li>בודק שיש <b>הצהרת נגישות</b> (תקנה 35)</li>
        <li>התוספות הישראליות: <b>כותרות</b> ו<b>כתוביות</b> ברמה AA</li>
        <li>מזהה <b>תוספי נגישות</b> ומסביר מה הם לא פותרים</li>
        <li><b>📜 מחולל הצהרה</b> שמתמלא מתוך הדוח</li>
        <li><b>רשימת בדיקות ידניות</b> למה שמחשב לא בודק</li>
      </ul>
    </td>
  </tr>
</table>

<p align="center"><a href="https://negishon.vercel.app"><img src="docs/images/show.jpg" width="49%" alt="הצגה בדף: רכיב עם ניגודיות נמוכה מסומן בתצוגה המקדימה"></a> <a href="https://negishon.vercel.app/#/statement"><img src="docs/images/statement-dark.jpg" width="49%" alt="מחולל הצהרת הנגישות במצב כהה"></a></p>

<a name="what-it-checks"></a>
## ✅ מה נבדק

| תחום | בדיקות |
| --- | --- |
| ⚖️ חוק | הצהרת נגישות, תוספי נגישות |
| 🖼️ תמונות ומדיה | alt חסר, alt חסר משמעות, כתוביות לסרטונים, סאונד אוטומטי, טקסט רץ |
| 📝 טפסים | תווית לכל שדה, שם לכל כפתור |
| 🎨 צבעים | ניגודיות 4.5:1 (או 3:1 לטקסט גדול) שנמדדת על הדף המוצג, חסימת הגדלה |
| 🧱 מבנה | כותרת עמוד, כותרות, סדר כותרות, טבלאות, id כפולים |
| ⌨️ ניווט | קישורים ריקים או כלליים, דילוג לתוכן, tabindex חיובי, פוקוס שהוסר, כותרות ל-iframe, רענון אוטומטי |
| 🔤 שפה | <code>lang="he"</code> וכיווניות מימין לשמאל |

<a name="how-it-works"></a>
## ⚙️ איך זה עובד

```mermaid
flowchart LR
  A([🌐 כתובת]) --> P[api/fetch.js<br/>פרוקסי מאובטח]
  B([📋 קוד שהודבק]) --> R
  C([📁 קובץ html]) --> R
  P --> R[iframe מבודד<br/>עיצוב אמיתי, בלי סקריפטים]
  R --> E[rules.js<br/>24 בדיקות]
  E --> S([📊 ציון ודוח])
  S --> V([👁️ תצוגה מקדימה<br/>עם סימונים])
  S --> T([📜 טיוטת הצהרה])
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

הדף מוצג עם קבצי העיצוב האמיתיים שלו בתוך iframe מבודד (סקריפטים לא רצים), ולכן הניגודיות נמדדת על הצבעים שבאמת מוצגים ולא מנוחשת מה-HTML. כל רכיב בעייתי מקבל מזהה, וכך "הצגה בדף" מוצא אותו בתצוגה המקדימה. הפרוקסי מוריד רק דפים ציבוריים: כתובות פנימיות ומקומיות נחסמות, עם מגבלה של 12 שניות, 5 הפניות ו-3MB.

<a name="tech-stack"></a>
## 🧰 טכנולוגיות

<p>
<a href="https://developer.mozilla.org/docs/Web/JavaScript"><img src="https://img.shields.io/badge/JavaScript-D9F3E7?style=for-the-badge&logo=javascript&logoColor=1F7350" alt="JavaScript"></a>
<a href="https://nodejs.org"><img src="https://img.shields.io/badge/Node.js-D9F3E7?style=for-the-badge&logo=nodedotjs&logoColor=1F7350" alt="Node.js"></a>
<a href="https://vercel.com/docs/functions"><img src="https://img.shields.io/badge/Vercel_Functions-DAD5FF?style=for-the-badge&logo=vercel&logoColor=5548C8" alt="Vercel Functions"></a>
<a href="https://www.w3.org/TR/WCAG20/"><img src="https://img.shields.io/badge/WCAG_2.0_AA-FBD5E0?style=for-the-badge&logo=w3c&logoColor=A03A5C" alt="WCAG 2.0 AA"></a>
<a href="https://playwright.dev/python/"><img src="https://img.shields.io/badge/Playwright_tests-FFD5C9?style=for-the-badge&logo=playwright&logoColor=A8483A" alt="Playwright tests"></a>
</p>

בלי פריימוורק ובלי חבילות npm: האתר הוא HTML, CSS ו-JavaScript נקיים, והשרת הוא פונקציית Node אחת.

<a name="run-locally"></a>
## 🚀 הפעלה במחשב

1. מתקינים [Node.js 18 ומעלה](https://nodejs.org).
2. לוחצים פעמיים על **`start.bat`** (או מריצים `node server.js`). נגישון נפתח בכתובת `http://localhost:5180`.

> [!TIP]
> כדי לפרסם, מייבאים את הריפו ב-[Vercel](https://vercel.com/new) עם ההגדרה **Other**. התיקייה `api/` הופכת אוטומטית לפונקציית הסריקה.

<details>
<summary><b>🧪 בדיקות</b></summary>

```bash
pip install -r requirements-dev.txt
python -m playwright install chromium
pytest
```
כרום אמיתי סורק את האתר לדוגמה ודף תקין, בודק את חישוב הניגודיות (4.48:1 נכשל, 4.54:1 עובר), את הסימון בתצוגה המקדימה, ושהפרוקסי חוסם כתובות פנימיות.
</details>

> [!NOTE]
> בדיקה אוטומטית מכסה חלק מדרישות ת״י 5568. נגישון לא מחליף מורשה נגישות או ייעוץ משפטי.

<p align="center">
  <a href="https://github.com/NoyaAdivi/negishon"><img src="https://img.shields.io/badge/כוכב_לנגישון-FFD5C9?style=for-the-badge&logo=github&logoColor=A8483A" alt="כוכב לנגישון"></a>
  <a href="https://www.linkedin.com/in/noya-adivi/"><img src="https://img.shields.io/badge/LinkedIn-DAD5FF?style=for-the-badge&logo=data:image/svg%2bxml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCI+PHBhdGggZmlsbD0iIzU1NDhDOCIgZD0iTTIwLjQ1IDIwLjQ1aC0zLjU2di01LjU3YzAtMS4zMy0uMDMtMy4wNC0xLjg1LTMuMDQtMS44NiAwLTIuMTQgMS40NS0yLjE0IDIuOTR2NS42N0g5LjM1VjloMy40MXYxLjU2aC4wNWMuNDgtLjkgMS42NC0xLjg1IDMuMzctMS44NSAzLjYgMCA0LjI3IDIuMzcgNC4yNyA1LjQ2djYuMjh6TTUuMzQgNy40M2EyLjA2IDIuMDYgMCAxIDEgMC00LjEzIDIuMDYgMi4wNiAwIDAgMSAwIDQuMTN6TTcuMTIgMjAuNDVIMy41NlY5aDMuNTZ2MTEuNDV6TTIyLjIyIDBIMS43N0MuNzkgMCAwIC43NyAwIDEuNzN2MjAuNTRDMCAyMy4yMy43OSAyNCAxLjc3IDI0aDIwLjQ1Yy45OCAwIDEuNzgtLjc3IDEuNzgtMS43M1YxLjczQzI0IC43NyAyMy4yIDAgMjIuMjIgMHoiLz48L3N2Zz4=" alt="LinkedIn"></a>
  <a href="https://noyaadivi.github.io/noya-website"><img src="https://img.shields.io/badge/תיק_עבודות-D9F3E7?style=for-the-badge&logo=githubpages&logoColor=1F7350" alt="תיק עבודות"></a>
  <a href="https://github.com/NoyaAdivi"><img src="https://img.shields.io/badge/עוד_פרויקטים-FBD5E0?style=for-the-badge&logo=github&logoColor=A03A5C" alt="עוד פרויקטים"></a>
</p>

</div>

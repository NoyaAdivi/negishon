window.NOYA_FAQ = {
  title: { he: 'יש שאלה על Negishon? יש תשובה', en: 'Questions about Negishon? Answered' },
  topics: [
    { id: 'check', icon: '🔍', he: 'הבדיקה', en: 'The check' },
    { id: 'law', icon: '⚖️', he: 'החוק', en: 'The law' },
    { id: 'data', icon: '🔒', he: 'פרטיות', en: 'Privacy' }
  ],
  items: [
    { t: 'check', he: ['מה Negishon בודק?', '24 כללים מהתקן הישראלי ת״י 5568 (WCAG 2.0 ברמה AA): הצהרת נגישות, טקסט חלופי לתמונות, תוויות לשדות, שמות לכפתורים ולקישורים, ניגודיות צבעים, הגדלה בטלפון, כותרות, שפה וכיווניות, מקלדת ופוקוס, מדיה ותנועה.'], en: ['What does Negishon check?', '24 rules from the Israeli standard SI 5568 (WCAG 2.0 level AA): accessibility statement, alt text, field labels, button and link names, color contrast, phone zoom, headings, language and direction, keyboard and focus, media and motion.'] },
    { t: 'check', he: ['למה הבדיקה של כתובת נכשלה?', 'יש אתרים שחוסמים קריאה מבחוץ. במקרה כזה פותחים את האתר, לוחצים Ctrl+U, מעתיקים את כל הקוד ומדביקים בלשונית "הדבקת קוד".'], en: ['Why did the address check fail?', 'Some sites block outside reading. In that case open the site, press Ctrl+U, copy all the code and paste it in the "Paste code" tab.'] },
    { t: 'check', he: ['האתר שלי בנוי ב־React, זה משנה?', 'כן. הבדיקה מרנדרת את העמוד בלי להריץ סקריפטים, כדי שתהיה בטוחה. באתר שנבנה ב־JavaScript כדאי לפתוח F12, ללחוץ על התגית html בלשונית Elements, לבחור Copy outerHTML ולהדביק.'], en: ['My site is built with React, does it matter?', 'Yes. The check renders the page without running scripts, to keep it safe. For a JavaScript site open F12, right click the html tag in Elements, choose Copy outerHTML and paste it.'] },
    { t: 'check', he: ['מה אומר הציון?', 'הציון מתחיל ב־100 ויורד לפי חומרת הבעיות וכמה פעמים כל אחת מופיעה. בעיה קריטית או חמורה אחת מספיקה כדי שהאתר לא יעמוד בתקן.'], en: ['What does the score mean?', 'It starts at 100 and drops by how severe each issue is and how often it appears. One critical or serious issue is enough to fail the standard.'] },
    { t: 'law', he: ['על מי חלה החובה?', 'על רוב העסקים ונותני השירות בישראל שיש להם אתר, לפי תקנות שוויון זכויות לאנשים עם מוגבלות (התאמות נגישות לשירות). יש פטורים לעסקים קטנים מאוד, כדאי לבדוק מול אתר הנציבות.'], en: ['Who must comply?', 'Most businesses and service providers in Israel with a website, under the Equal Rights for Persons with Disabilities regulations. Very small businesses may be exempt, check with the Commission site.'] },
    { t: 'law', he: ['אם עברתי את כל הבדיקות, האתר נגיש?', 'לא בהכרח. בדיקה אוטומטית מוצאת בערך 40% מהבעיות. צריך גם לעבור על האתר עם מקלדת וקורא מסך, ולהעזר במורשה נגישות.'], en: ['If I pass every check, is my site accessible?', 'Not always. Automatic checks find about 40% of issues. Also go through the site with a keyboard and a screen reader, and work with an accessibility expert.'] },
    { t: 'data', he: ['הקוד שלי נשלח לשרת?', 'קוד שמדביקים או קובץ שבוחרים נבדקים רק בדפדפן. בבדיקת כתובת, העמוד מובא דרך שירות קטן של Negishon כי דפדפנים חוסמים קריאה ישירה של אתרים אחרים. השירות רק מעביר את העמוד ולא שומר כלום.'], en: ['Is my code sent to a server?', 'Pasted code or a chosen file is checked only in your browser. For an address, the page is fetched through Negishon\'s own small fetcher because browsers block reading other sites directly. It only passes the page along and keeps nothing.'] }
  ]
};

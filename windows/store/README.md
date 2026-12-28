# Steam ו־Epic Games

`bash build.sh` יוצר את `dist/NightChase-Setup.exe` (התקנה רגילה) ואת `dist/win-unpacked` (התיקייה שמעלים לחנויות).

## Steam
1. פותחים חשבון Steamworks ומשלמים את דמי ההגשה. Steam נותנים App ID ו־Depot ID.
2. ב־Installation → General מגדירים את `Night Chase.exe` כקובץ ההפעלה.
3. בהישגים מזינים את השורות של `achievements.csv`. עמודת `api_name` היא השם הפנימי וחייבת להישאר זהה.
4. ב־Steam Cloud → Auto-Cloud: שורש `WinAppDataRoaming`, תת־תיקייה `Night Chase`, תבנית `save.json`.
5. בתמיכה בקונטרולרים מסמנים תמיכה מלאה.
6. `bash store/steam/upload.sh <app id> <depot id> <account>` מעלה את המשחק ומדליק בו את החיבור להישגים.

## Epic Games
1. פותחים חשבון ב־Epic Developer Portal, משלמים את דמי ההגשה ויוצרים מוצר ו־Artifact.
2. `EPIC_CLIENT_SECRET=... bash store/epic/upload.sh ...` מעלה את המשחק. פירוט הערכים נמצא בראש הקובץ.
3. שמירה בענן: `{AppData}/../Roaming/Night Chase/save.json`.
4. הישגים ב־Epic עובדים דרך Epic Online Services, ועדיין לא מחוברים. החיבור דורש את המזהים מהפורטל. אם המשחק יוצא עם הישגים ב־Steam, ייתכן ש־Epic ידרשו אותם גם אצלם.

## מה עוד החנויות מבקשות
צילומי מסך, תמונות נושא בגדלים קבועים, דירוג גיל, מחיר ומדיניות פרטיות. המשחק מתחבר לשרת רק למשחק אונליין, לטבלת המובילים ולמסלול היומי. נשמרים שם שם התצוגה, מזהה אקראי, התוצאות והקלטות הנסיעה שלהן, וזה מה שצריך לציין במדיניות הפרטיות ובטופס בטיחות הנתונים. התמונות והסרטון נוצרים מ־`game/promo` (ההסבר בראש `make.js`). טקסטים לדף החנות נמצאים ב־`page.md`.

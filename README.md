# מרדף לילה

משחק מרדף מכוניות תלת־ממדי לטלפון, בעברית ובאנגלית. JavaScript ו־Three.js, עם עטיפה קטנה לאנדרואיד. בלי שרת.

<img src="icon-512.png" width="160" alt="אייקון המשחק">

## מתקינים ומשחקים

- **אנדרואיד:** מורידים את [`night-chase.apk`](night-chase.apk) ופותחים בטלפון (אנדרואיד 8 ומעלה).
- **דפדפן:** פותחים את `game/index.html`. מרוץ בין טלפונים עובד רק באפליקציה.
- **מרוץ בין טלפונים:** 2 עד 4 טלפונים קרובים, דרך אותו Wi‑Fi (או נקודה חמה) או דרך Bluetooth. בלי אינטרנט ובלי שרת.

## מה יש כאן

| תיקייה | תוכן |
|---|---|
| `game/` | המשחק עצמו. `index.html` טוען את כל הקבצים |
| `game/promo/` | סרטון התדמית, מצויר במנוע של המשחק |
| `android/` | האפליקציה ו־`build.sh` שבונה את ה־APK |

## בונים APK

צריך Java, Python 3 ו־Android SDK (build-tools 34.0.0 ו־android-34). הסקריפט מחפש אותם ב־`/opt/asdk`.

```
bash android/build.sh
```

מפתח החתימה (`key.jks` ו־`key.pass`) לא נמצא כאן בכוונה. כדי שעדכון יותקן מעל גרסה קיימת צריך לשים את שניהם בתיקייה `android/`. בלעדיהם נוצר מפתח חדש.

## Google Play Games

הקוד מוכן, וחסרים רק המזהים:

1. ב־Play Console יוצרים את המשחק ומפעילים Play Games Services.
2. מוסיפים credential לאנדרואיד: חבילה `game.nightchase` וה־SHA‑1 של מפתח החתימה.
3. יוצרים את ההישגים לפי [`android/play/ACHIEVEMENTS.md`](android/play/ACHIEVEMENTS.md).
4. ממלאים את המזהים ב־`android/play-games.properties` ובונים מחדש.

כל עוד `app` ריק, ה־APK נבנה בלי הספרייה של גוגל וההישגים נשמרים בטלפון.

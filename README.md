# دروس في العقيدة والتوحيد

تطبيق تعليمي متدرّج في العقيدة والتوحيد على منهج أهل السنة والجماعة. يعمل على الويب (PWA) وأندرويد، من إنتاج أنوبيسلاند.

- **النسخة على الويب:** https://aqeedah.elwazir.org/ (ونسخة احتياطية على https://anubisland.github.io/aqeedah/)
- **ملف APK:** من صفحة الإصدارات (Releases)

## المستويات

| المستوى | المصادر الرئيسية |
|---|---|
| التأسيسي | ثلاثة الأصول، القواعد الأربع، أعلام السنة المنشورة |
| المتوسط | كتاب التوحيد (فتح المجيد، القول المفيد)، العقيدة الواسطية، لمعة الاعتقاد |
| المتقدم | شرح الطحاوية لابن أبي العز، معارج القبول، سلسلة العقيدة للأشقر |

## هيكل المستودع

```
aqeedah-app/            تطبيق Expo (React Native + expo-router)
  app/                  الشاشات
  data/curriculum.ts    المستويات والوحدات والكتب
  data/lessons/*.json   الدروس (درس لكل ملف)
  data/evidence.json    مخزن الأدلة المشترك
  scripts/validate-content.js   فحص سلامة المحتوى
docs/                   توثيق المحتوى ومراجعته
PLAN.md                 خطة المشروع وهيكل البيانات
```

## إضافة درس

1. أنشئ `aqeedah-app/data/lessons/<id>.json` على نمط الدروس الموجودة، بحالة `"review": { "status": "draft" }`.
2. أضف معرّفه في `lessonIds` للوحدة في `data/curriculum.ts`، واستورده في `data/index.ts`.
3. أضف أي دليل جديد في `data/evidence.json`.
4. شغّل `npm run validate` داخل `aqeedah-app`.

## التشغيل محلياً

```bash
cd aqeedah-app
npm ci --legacy-peer-deps
npm run validate
npx expo start --web
```

## البناء

```bash
cd aqeedah-app
BASE_PATH=/ npx expo export -p web   # للنطاق الخاص؛ دون BASE_PATH يُبنى للمسار /aqeedah
```

ملف APK الموقّع يُبنى تلقائياً عند الدفع إلى `main` عبر `.github/workflows/build-android.yml` ويُنشر في Releases إن تغيّر رقم الإصدار.

## المنهج العلمي

نصوص المتون تُنقل حرفياً من المكتبة الشاملة. والشرح يُكتب ملخّصاً بأسلوب التطبيق مع الإحالة إلى الشروح المعتمدة، ولا يُنسخ نصاً. كل درس يبدأ «مسودة» ويظهر عليه تنبيه حتى يراجعه أهل العلم.

## Hosting

Also served at https://aqeedah.elwazir.org (root path). Deploy with `scripts/deploy_elwazir.sh`, which builds with `BASE_PATH=/` and rsyncs the export to the server. GitHub Pages builds keep the default `/aqeedah` base.

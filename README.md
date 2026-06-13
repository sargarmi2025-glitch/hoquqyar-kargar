# حقوق یار کارگر

اپلیکیشن مدیریت حقوق و دستمزد کارگران با پشتیبانی کامل از تقویم شمسی

## ویژگی‌ها

- رابط کاربری کاملا فارسی و راست‌چین (RTL)
- تقویم شمسی (جلالی) برای همه تاریخ‌ها
- فونت وزیرمتن فارسی
- ذخیره‌سازی محلی (کار آفلاین)
- محاسبات خودکار حقوق و مزایا

### صفحات

1. **خانه**: نمایش خلاصه وضعیت ماه جاری
2. **ورود/خروج**: ثبت ساعات کار روزانه
3. **اضافه‌کاری**: انواع اضافه‌کاری (۱، ۲، شب‌کاری، جمعه‌کاری، تعطیل‌کاری)
4. **مرخصی**: انواع مرخصی (استحقاقی، استعلاجی، بدون حقوق، ساعتی)
5. **مأموریت**: ثبت مأموریت‌های کاری
6. **حقوق**: نمایش جزئیات حقوق و کسورات
7. **آرشیو**: آرشیو ماهانه و سالانه
8. **تنظیمات**: تنظیم حقوق پایه، نرخ‌ها و کسورات

## ساخت APK

### روش ۱: EAS Build (توصیه شده)

```bash
# نصب EAS CLI
npm install -g eas-cli

# ورود به حساب Expo
eas login

# ساخت APK پیش‌نمایش
eas build --platform android --profile preview

# یا ساخت نسخه نهایی
eas build --platform android --profile production
```

### روش ۲: بیلد محلی با Android Studio

```bash
# خروجی گرفتن برای Android
npx expo export --platform android

# سپس فایل‌های خروجی را در Android Studio باز کنید
```

### روش ۳: Expo Development Build

```bash
# نصب Dev Client
npx expo install expo-dev-client

# ساخت development build
eas build --platform android --profile development
```

## اجرا در محیط توسعه

```bash
# نصب وابستگی‌ها
npm install

# اجرای سرور توسعه
npm start
# یا
npx expo start

# اجرای وب
npm run web

# اجرای Android (نیاز به emulator)
npm run android

# اجرای iOS (نیاز به Mac)
npm run ios
```

## ساخت نسخه وب

```bash
npm run build:web
```

خروجی در پوشه `dist` قرار می‌گیرد.

## بررسی خطاها

```bash
npm run typecheck
```

## ساختار پروژه

```
app/
├── (tabs)/           # صفحات تب‌دار
│   ├── index.tsx     # صفحه خانه
│   ├── entries.tsx   # ورود/خروج
│   ├── overtime.tsx  # اضافه‌کاری
│   ├── leave.tsx     # مرخصی
│   ├── mission.tsx   # مأموریت
│   ├── salary.tsx    # حقوق
│   ├── archive.tsx   # آرشیو
│   └── settings.tsx  # تنظیمات
├── _layout.tsx       # تنظیمات اصلی اپ
components/
└── ui/               # کامپوننت‌های UI
services/
├── storageService.ts # ذخیره‌سازی
└── salaryService.ts  # محاسبات حقوق
utils/
├── dateUtils.ts      # توابع تاریخ شمسی
└── theme.ts          # تم و استایل‌ها
types/
└── index.ts          # تایپ‌های TypeScript
```

## تکنولوژی‌ها

- React Native / Expo
- TypeScript
- jalaali-js (تقویم شمسی)
- @react-native-async-storage/async-storage
- Vazirmatn Font

## لایسنس

MIT

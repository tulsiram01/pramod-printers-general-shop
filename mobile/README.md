# Pramod Printers Android v1.0

Requires Node 20+, JDK 21 and Android Studio with Android SDK. Copy `.env.example` to `.env.local` and configure the existing Supabase URL and public anon key (never service-role key).

```sh
npm install
npm run build
npm run android:add
npm run android:sync
npm run android:open
```

Generate a debug APK with `cd android && ./gradlew assembleDebug` (Windows: `gradlew.bat assembleDebug`). Release signing and AAB are separate Android Studio steps. Existing gallery and admin URL-based CRUD are reused. Native uploads, push notifications, secure session storage, and device testing are pending. Verify RLS and admin membership before production. Android native project is generated locally and not yet committed.

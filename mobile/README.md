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

## Phase 03
Apply supabase/mobile-storage.sql after database.sql. Public design bucket is not suitable for private images; uploads may remain orphaned if a design is not saved. Configure repository Actions variable VITE_SUPABASE_URL and secret VITE_SUPABASE_ANON_KEY (public anon/publishable key only). Without them the APK builds in unconfigured mode. Workflow builds debug APK, not signed release. Original logo is used by capacitor-assets. Camera, gallery preview and upload require physical device verification.

## Phase 04
Admin membership is rechecked on restored sessions; foreground idle logout after 15 minutes. Server RLS remains mandatory. Public gallery metadata cache lasts 24 hours; images are not guaranteed offline and unpublished designs may remain visible until expiry. Push registration requires Firebase Android app com.pramodprinters.app and ANDROID_GOOGLE_SERVICES_JSON Actions secret; no notification sender or token registry is deployed. Manual workflow release input produces unsigned AAB; sign with your own upload key before Play submission. Do not commit keystores. Verify on device before release.

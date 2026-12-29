# Android 1.3.0 · version code 8

The mobile-app branch packages the bilingual storefront, its sample artwork and fonts locally. The package ID is unchanged. The customer dock, gallery, favourites and receipts use device storage. Only published designs are read. The 24-hour gallery cache is a best-effort fallback.

## Connect the shared inbox

Install mobile/supabase/studio-requests.sql once in the existing Supabase project with public.is_admin() configured. This is the same migration as the design-studio-orders website branch. No service-role key belongs in the mobile app. Check the admin dashboard → Studio inbox for orders, messages and booking requests. Status changes are internal. Staff must separately confirm pricing and time slots.

If the new function is missing (PGRST202), a mobile-number request can use the previous pp_submit_request function. Printing requests then appear in Printing orders. Booking and contact requests appear in Enquiries. Email-only replies require the studio migration. Network errors and denied requests do not trigger a second submission via the old endpoint.

## Release checks

Build in mobile with npm install and npm run build. The Android workflow verifies the debug APK on push and builds a release-signed APK only if the existing signing secrets are configured. A debug build is for testing. Use a matching signing certificate for an in-place update. Keep the previous installation and data until signature compatibility is confirmed. The mobile_releases update feed is independent of GitHub Actions artifacts.

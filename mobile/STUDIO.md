# Android 1.4.0 · version code 9

The mobile-app branch packages the bilingual storefront, its sample artwork and fonts locally. The package ID is unchanged. The customer dock, gallery, favourites and receipts use device storage. Only published designs are read. The 24-hour gallery cache is a best-effort fallback.

## Connect the shared inbox

Install mobile/supabase/studio-requests.sql once in the existing Supabase project with public.is_admin() configured. This is the same migration as the design-studio-orders website branch. No service-role key belongs in the mobile app. Check the admin dashboard → Studio inbox for orders, messages and booking requests. Status changes are internal. Staff must separately confirm pricing and time slots.

If the new function is missing (PGRST202), a mobile-number request can use the previous pp_submit_request function. Printing requests then appear in Printing orders. Booking and contact requests appear in Enquiries. Email-only replies require the studio migration. Network errors and denied requests do not trigger a second submission via the old endpoint.

## Release checks

Build in mobile with npm install and npm run build. The Android workflow verifies the debug APK on push and builds a release-signed APK only if the existing signing secrets are configured. A debug build is for testing. Use a matching signing certificate for an in-place update. Keep the previous installation and data until signature compatibility is confirmed. The mobile_releases update feed is independent of GitHub Actions artifacts.

## Admin and blog

On a project with studio-requests.sql installed, apply supabase/studio-cms.sql once for both clients. Use the existing admin account. If installing both scripts, run studio-cms.sql last because studio-requests.sql resets write permissions. Check the storage policies for any existing broad grants on other buckets.

Open Menu → Admin → Requests (Studio inbox on Android) to add or edit an order, booking or message. Search by PP reference. Open Blog posts → Write post, place the cursor in a paragraph and choose Insert image. Review the caption, preview, then save a draft or publish. Test with an anonymous session that the draft and its images stay private. The Blog menu lists published posts. Unpublish to draft to hide an article. Unused uploaded images remain in the private studio-blog bucket. Remove unused files only after checking references in both drafts and published posts.

# Pramod Printers storefront

The existing Pages workflow builds the React shop under /pramod-printers-general-shop/react-preview-live/ and keeps the admin, legal and developer pages in the parent directory. The root entry forwards visitors and known section links to this build. Use GitHub Actions as the Pages source. A raw copy of this branch alone does not contain the compiled storefront.

## Connect the shop

1. Use the existing Supabase project with database.sql already installed and an authorized test admin. Review and apply supabase/studio-requests.sql in the SQL Editor. It adds an inbox and a submission function. Do not rerun database.sql on an existing project just to install this feature.
2. Test an order, booking and contact request before switching the public site. In the storefront menu → Admin → Requests, verify the matching PP reference, customer details and status change. Public request submission does not grant read access. Status updates are internal. The operator contacts customers separately and confirms times manually. No payment, email or WhatsApp notification is sent.
3. For deployment, build with the existing Pages workflow after the migration is verified. Check the root, mobile menu, Hindi toggle, gallery, admin and legal pages. The old public number can still exist in previously published files, caches and Git history.
4. The visitor history is device-local and stores receipt metadata only. Clear site data to forget it. The sample artwork is illustrative. Confirm available finishes and appointment windows before taking real orders. The database limits repeated requests per reply address. Monitor spam and add additional abuse controls as needed.

## Local build

Run npm ci and npm run build inside react-preview with Node 22 or newer. For the combined site, copy the dist contents to a sibling react-preview-live directory in a staging copy of the repo and serve its parent with the project path above. Test with a staging Supabase project using public client credentials only. Run python tests/quality_checks.py from the repository root.

## Admin and blog

On a project with studio-requests.sql installed, apply supabase/studio-cms.sql once for both clients. Use the existing admin account. If installing both scripts, run studio-cms.sql last because studio-requests.sql resets write permissions. Check the storage policies for any existing broad grants on other buckets.

Open Menu → Admin → Requests (Studio inbox on Android) to add or edit an order, booking or message. Search by PP reference. Open Blog posts → Write post, place the cursor in a paragraph and choose Insert image. Review the caption, preview, then save a draft or publish. Test with an anonymous session that the draft and its images stay private. The Blog menu lists published posts. Unpublish to draft to hide an article. Unused uploaded images remain in the private studio-blog bucket. Remove unused files only after checking references in both drafts and published posts.

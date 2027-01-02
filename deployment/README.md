# Vercel hosting

Connect the same GitHub repository to Vercel. Use Node.js 22 and the build command in `vercel.json`; leave the output-directory override empty. Nitro builds the full TanStack Start server, not a static-only SPA.

`public-cloud.json` contains publishable connection settings only. Vercel keeps using the same Lovable Cloud data and sessions. Admin roles, orders and redeem records do not live in GitHub.

The Vercel rewrites serve imported Lovable assets and forward privileged services and website image delivery to the published Lovable app. Publish the current Lovable changes before redeploying Vercel. This avoids copying inaccessible managed private credentials to Vercel. Keep the Lovable app published while Vercel uses these rewrites.

Add the Vercel production origin to the application's allowed auth redirects in Lovable Cloud. Verify email and Google login on that origin before moving traffic; do not loosen account confirmation or role checks.

Admin uploads go to private image buckets, with admin-only writes and existing visitor-readable image policies. The media endpoint uses anonymous RLS to create short-lived image links; it cannot access arbitrary buckets or non-image files.

Payment, AI, customer-email and WhatsApp providers still need their own real credentials/configuration on Lovable Cloud. This deployment does not activate missing providers or import records from the original website.
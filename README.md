
  # CS THESIS CONDINIUM UNITS

  This is the NCR Condominium Population Monitoring System code bundle.

  New to the project? Follow [the Windows setup guide](GUIDE_FOR_GROUPMATES.md).
  After setup, double-click `START_SYSTEM.cmd` to open the system.

  ## Running the code

  Run `npm i` to install the dependencies.

  Create `.env.local` in the project root, then add the online Supabase values:

  ```env
  VITE_SUPABASE_URL=https://your-project-ref.supabase.co
  VITE_SUPABASE_PUBLISHABLE_KEY=your-supabase-anon-or-publishable-key
  ```

  Run `npm run dev` to start the development server.

  ## Account registration

  In Supabase **Authentication → Sign In / Providers**, turn on **Allow new
  users to sign up** and **Confirm email**. In **Authentication → Emails →
  Confirm sign up**, set the subject to `Your signup verification
  code` and replace the body with:

  ```html
  <h2>Verify your email</h2>
  <p>Enter this code on the NCR Condominium Monitor signup page.</p>
  <p><strong>{{ .Token }}</strong></p>
  ```

  Users select **Sign up**, enter the emailed code, and are signed in after
  Supabase verifies it. Apply the data-access SQL below so Supabase can create
  their regular-user profile when their email is confirmed. Regular users can
  view saved tower records. The source catalog is restricted to administrators.

  Configure [custom SMTP in Supabase](https://supabase.com/docs/guides/auth/auth-smtp)
  before enabling **Confirm email** for public signup. Supabase's built-in
  mailer sends only to authorized project addresses. While **Confirm email**
  is off, Supabase signs new users in immediately.

  To also support administrator-issued invitations, set **Site URL** to the
  public production origin in **Authentication → URL Configuration**. After
  deploying the app and applying the data-access SQL
  below, set the link in the **Invite user** email template to:

  ```html
  <a href="{{ .SiteURL }}/accept-invite#token_hash={{ .TokenHash }}">Accept invitation</a>
  ```

  Send invitations from **Authentication → Users → Add user → Send
  invitation**. The app verifies the link and lets the recipient set a
  password.

  ## Password reset links on other devices

  Deploy the app to a public HTTPS address, such as `https://your-app.vercel.app`.
  In Supabase **Authentication → URL Configuration**, set **Site URL** to that
  address and add its exact `/reset-password` URL to **Redirect URLs**. If the
  Reset Password email template is customized, use `{{ .ConfirmationURL }}`
  as the link target so Supabase can verify the recovery token and redirect.

  The app uses the current site address for reset links by default. To use the
  public address even when requesting a reset from a local copy or another
  deployment address, set `VITE_SITE_URL=https://your-app.vercel.app` in
  `.env.local` or in the hosting project's build environment. Use the same
  public address configured in Supabase, then restart Vite or redeploy. Request
  a fresh reset email after saving these settings.

  ## Tower management

  Apply `supabase/harden_data_access.sql` in Supabase after
  `admin_profile_access.sql` and `tower_suggestions.sql` if using suggestions.
  It replaces the app's table access rules and creates regular-user profiles
  from Supabase Auth.
  If the source catalog is available, run the local
  `supabase/private/tower_catalog_import.sql` in the same project to load it.
  Keep the source JSON and its import file out of version control and public
  assets. The app reads the catalog from Supabase when an administrator opens
  Add Tower. Manual entry remains available if the catalog has not been loaded.

  Add Tower includes a searchable catalog of 272 entries from the eight supplied
  2020–2026 city documents. Select an entry to fill its name, city, unit capacity,
  and estimated occupancy. Review the estimate year shown in the selector:
  these are historical/source-year estimates, not verified current occupancy.
  Selecting an entry fills Data Year from its estimate year. Data Year identifies
  the year represented by the database record and occupancy estimate. Lifecycle
  and attribution columns are excluded. Addresses and floors for all 272 entries
  are matched from `DATA SETS CONDINIUM UNITS NCR.docx` by city, data year, and
  normalized tower name, with reviewed aliases for abbreviated names. The catalog
  source file keeps matched source names in `detailsSourceNames`. Selecting a
  catalog entry fills address and floors automatically. Unit counts and
  occupancy estimates remain from the original city documents; missing
  capacity stays blank.
  The existing database column `year_built` is retained
  for compatibility and mapped to `dataYear` in the app. Existing saved year
  values are preserved; use Edit Tower to correct records previously entered
  with a construction year.

  Occupancy can be entered as a whole occupied-unit count or a percentage
  (0–100), or marked Not reported. Percentages are rounded to whole occupied
  units for storage, so the displayed percentage can differ slightly afterward.
  The existing towers table stores one occupancy count, not annual history.
  To allow Not reported, apply `supabase/make_occupied_units_optional.sql` if
  it has not already been applied.

  Tower deletion uses an in-app confirmation and checks the database returned
  the deleted row before removing it from the list. Database permissions or
  linked records can still prevent deletion; the dialog shows those errors.

  Run `node --test tests/towers.test.mjs` (Node 24+) for tower regression tests.

  If another device shows a white screen, check that `.env.local` exists on that device. This file is intentionally ignored by git, so it must be copied or recreated after downloading the project.
  

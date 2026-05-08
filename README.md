
  # CS THESIS CONDINIUM UNITS

  This is the NCR Condominium Population Monitoring System code bundle.

  ## Running the code

  Run `npm i` to install the dependencies.

  Create `.env.local` in the project root, then add the online Supabase values:

  ```env
  VITE_SUPABASE_URL=https://your-project-ref.supabase.co
  VITE_SUPABASE_PUBLISHABLE_KEY=your-supabase-anon-or-publishable-key
  ```

  Run `npm run dev` to start the development server.

  If another device shows a white screen, check that `.env.local` exists on that device. This file is intentionally ignored by git, so it must be copied or recreated after downloading the project.
  

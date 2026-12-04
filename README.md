# Osidura Food

Online menu and ordering website for Osidura Food, built with Next.js, React, Tailwind CSS, and Supabase.

## Local development

1. Install dependencies:

   ```bash
   npm install
   ```

2. Copy `.env.example` to `.env.local` and add the Supabase Project URL and Publishable Key from **Project Settings → API**.
3. Run the development server:

   ```bash
   npm run dev
   ```

   Open [http://localhost:3000](http://localhost:3000).

## Supabase setup

1. Create a Supabase project and configure `.env.local` with:

   ```env
   NEXT_PUBLIC_SUPABASE_URL=your-project-url
   NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=your-publishable-key
   ```

   The database password and service-role key are not needed by the website. Never put either in a `NEXT_PUBLIC_*` variable or commit them.

2. In the Supabase SQL Editor, run `supabase/schema.sql`, then `supabase/seed.sql`. The seed initializes the store settings, six categories, and 23 menu items. Re-running it will not overwrite existing catalog edits.
3. In **Authentication → Users**, create an admin user with email and password. Self sign-up is not exposed by this app.
4. Copy the user's UUID and email, then run this in the SQL Editor:

   ```sql
   insert into public.admin_users (user_id, email)
   values ('AUTH_USER_UUID', 'admin@example.com');
   ```

5. Open `/admin` and sign in. The dashboard can edit store settings, products, categories, and discount rules. Changes are shared with all visitors through Supabase.

Row Level Security allows public reads of storefront data and reserves all writes for users registered in `admin_users`.

### Existing Supabase project

After updating an existing project, run `supabase/migrations/20261204_discounts.sql` in the SQL Editor. It creates the discount rules table and clears legacy per-product promo prices. Discounts do not stack: product rules take priority over category rules, which take priority over store-wide rules.

## Checks

```bash
npm run lint
npm run build
```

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
   SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
   ```

   The service-role key is used only by the server-side admin-assisted password reset. Keep it private: never put it in a `NEXT_PUBLIC_*` variable or commit it. The database password is not needed by the website.

2. In the Supabase SQL Editor, run `supabase/schema.sql`, then `supabase/seed.sql`. The seed initializes the store settings, six categories, and 23 menu items. Re-running it will not overwrite existing catalog edits.
3. In **Authentication → Users**, create an admin user with email and password. Customer self-registration is available at `/account`; admin self-registration is not exposed.
4. Copy the user's UUID and email, then run this in the SQL Editor:

   ```sql
   insert into public.admin_users (user_id, email)
   values ('AUTH_USER_UUID', 'admin@example.com');
   ```

5. To allow customer registration without SMS, enable the Phone provider and disable phone confirmation in Supabase Auth. Customers register and sign in with a phone number and password; their phone number is not verified. The optional email is stored only as contact information.
6. Open `/admin` and sign in. The dashboard can edit store settings, products, categories, and discount rules. In the Customers tab, ask the customer directly for an email address they can access. The dashboard issues a one-time temporary password and prepares email text to copy and send manually; email is not sent automatically or stored. The customer must change the temporary password after signing in.

Row Level Security allows public reads of storefront data, reserves catalog and settings writes for users registered in `admin_users`, lets signed-in users manage only their own likes, and limits customer-profile reads to the matching customer or an admin.

### Existing Supabase project

After updating an existing project, run these migrations in the SQL Editor:

1. `supabase/migrations/20261204_discounts.sql` creates the discount rules table and clears legacy per-product promo prices.
2. `supabase/migrations/20261204_product_likes.sql` creates global menu likes.
3. `supabase/migrations/20261204_customer_profiles.sql` creates customer profiles, backfills existing phone accounts, and syncs profile data from Supabase Auth. It is required for the admin customer list and password reset.

Enable anonymous sign-ins in Supabase Auth so visitors can like menu items without creating an account. Likes are unique per visitor and product, while aggregate counts are public. Discounts do not stack: product rules take priority over category rules, which take priority over store-wide rules.

## Checks

```bash
npm run lint
npm run build
```

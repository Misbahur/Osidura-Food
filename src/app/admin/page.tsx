import type { Metadata } from "next";
import { AdminPanel } from "@/components/admin-panel";
import {
  AdminAccessDenied,
  AdminDatabaseNotice,
  AdminLogin,
  AdminSetupNotice,
} from "@/components/admin-auth";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { getSupabaseServerClient } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Admin",
  robots: { index: false, follow: false },
};

export default async function AdminPage() {
  if (!isSupabaseConfigured) return <AdminSetupNotice />;

  const supabase = await getSupabaseServerClient();
  if (!supabase) return <AdminSetupNotice />;

  const { data: authData } = await supabase.auth.getClaims();
  const userId = authData?.claims.sub;
  if (!userId) return <AdminLogin />;

  const { data: admin, error } = await supabase
    .from("admin_users")
    .select("user_id")
    .eq("user_id", userId)
    .maybeSingle();

  if (error) return <AdminDatabaseNotice />;
  if (!admin) return <AdminAccessDenied />;
  return <AdminPanel />;
}

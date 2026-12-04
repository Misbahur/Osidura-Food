import { randomBytes } from "node:crypto";
import { getSupabaseAdminClient } from "@/lib/supabase/admin";
import { getSupabaseServerClient } from "@/lib/supabase/server";

export const runtime = "nodejs";

const responseHeaders = {
  "Cache-Control": "no-store, max-age=0",
  Pragma: "no-cache",
  "X-Content-Type-Options": "nosniff",
};

function jsonResponse(body: unknown, status = 200) {
  return Response.json(body, { status, headers: responseHeaders });
}

function hasSameOrigin(request: Request) {
  const origin = request.headers.get("origin");
  if (!origin) return false;
  try {
    return new URL(origin).origin === new URL(request.url).origin;
  } catch {
    return false;
  }
}

export async function POST(
  request: Request,
  { params }: { params: Promise<{ userId: string }> },
) {
  if (!hasSameOrigin(request)) return jsonResponse({ error: "forbidden" }, 403);

  const { userId } = await params;
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(userId)) {
    return jsonResponse({ error: "invalid_user" }, 400);
  }

  const supabase = await getSupabaseServerClient();
  if (!supabase) return jsonResponse({ error: "not_configured" }, 503);

  const { data: authData, error: authError } = await supabase.auth.getUser();
  if (authError) {
    console.error("Could not verify admin session for customer password reset.", authError);
    return jsonResponse({ error: "unauthorized" }, 401);
  }
  if (!authData.user) return jsonResponse({ error: "unauthorized" }, 401);

  const { data: admin, error: adminError } = await supabase
    .from("admin_users")
    .select("user_id")
    .eq("user_id", authData.user.id)
    .maybeSingle();

  if (adminError) {
    console.error("Could not verify admin access for customer password reset.", adminError);
    return jsonResponse({ error: "admin_check_failed" }, 500);
  }
  if (!admin) return jsonResponse({ error: "forbidden" }, 403);
  if (authData.user.id === userId) return jsonResponse({ error: "invalid_target" }, 400);

  const adminClient = getSupabaseAdminClient();
  if (!adminClient) return jsonResponse({ error: "reset_not_configured" }, 503);

  const { data: profile, error: profileError } = await supabase
    .from("customer_profiles")
    .select("user_id")
    .eq("user_id", userId)
    .maybeSingle();

  if (profileError) {
    console.error("Could not verify customer profile for password reset.", profileError);
    return jsonResponse({ error: "profile_check_failed" }, 500);
  }
  if (!profile) return jsonResponse({ error: "customer_not_found" }, 404);

  const { data: targetData, error: targetError } = await adminClient.auth.admin.getUserById(userId);
  if (targetError) {
    console.error("Could not load customer account for password reset.", targetError);
    return jsonResponse({ error: "customer_not_found" }, 404);
  }

  const customer = targetData.user;
  if (!customer || customer.is_anonymous || !customer.phone || customer.email) {
    return jsonResponse({ error: "customer_not_found" }, 404);
  }

  const temporaryPassword = randomBytes(18).toString("base64url");
  const { error: resetError } = await adminClient.auth.admin.updateUserById(userId, {
    password: temporaryPassword,
    app_metadata: {
      ...(customer.app_metadata ?? {}),
      password_reset_required: true,
    },
  });

  if (resetError) {
    console.error("Could not reset customer password.", resetError);
    return jsonResponse({ error: "reset_failed" }, 500);
  }

  return jsonResponse({ temporaryPassword });
}

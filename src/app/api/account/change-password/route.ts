import { getSupabaseAdminClient } from "@/lib/supabase/admin";
import { getSupabaseServerClient } from "@/lib/supabase/server";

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

export async function POST(request: Request) {
  if (!hasSameOrigin(request)) return jsonResponse({ error: "forbidden" }, 403);
  if (!request.headers.get("content-type")?.startsWith("application/json")) {
    return jsonResponse({ error: "invalid_content_type" }, 415);
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return jsonResponse({ error: "invalid_body" }, 400);
  }

  const password =
    typeof body === "object" && body !== null && "password" in body ? body.password : null;
  if (typeof password !== "string" || password.length < 8 || password.length > 128) {
    return jsonResponse({ error: "invalid_password" }, 400);
  }

  const supabase = await getSupabaseServerClient();
  if (!supabase) return jsonResponse({ error: "not_configured" }, 503);

  const { data: authData, error: authError } = await supabase.auth.getUser();
  if (authError) {
    console.error("Could not verify customer session for password change.", authError);
    return jsonResponse({ error: "unauthorized" }, 401);
  }
  if (!authData.user) return jsonResponse({ error: "unauthorized" }, 401);
  if (authData.user.app_metadata.password_reset_required !== true) {
    return jsonResponse({ error: "password_change_not_required" }, 409);
  }

  const adminClient = getSupabaseAdminClient();
  if (!adminClient) return jsonResponse({ error: "reset_not_configured" }, 503);

  const { data: accountData, error: accountError } = await adminClient.auth.admin.getUserById(
    authData.user.id,
  );
  if (accountError) {
    console.error("Could not load account for required password change.", accountError);
    return jsonResponse({ error: "account_load_failed" }, 500);
  }

  const account = accountData.user;
  if (!account || account.app_metadata.password_reset_required !== true) {
    return jsonResponse({ error: "password_change_not_required" }, 409);
  }

  const { error: updateError } = await adminClient.auth.admin.updateUserById(account.id, {
    password,
    app_metadata: {
      ...(account.app_metadata ?? {}),
      password_reset_required: false,
    },
  });

  if (updateError) {
    console.error("Could not complete required customer password change.", updateError);
    return jsonResponse({ error: "password_change_failed" }, 500);
  }

  return jsonResponse({ ok: true });
}

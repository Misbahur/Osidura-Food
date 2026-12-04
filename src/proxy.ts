import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import type { Database } from "@/lib/supabase/database.types";
import { isSupabaseConfigured, supabaseConfig } from "@/lib/supabase/config";

export async function proxy(request: NextRequest) {
  if (!isSupabaseConfigured) return NextResponse.next({ request });

  let response = NextResponse.next({ request });
  const supabase = createServerClient<Database>(
    supabaseConfig.url!,
    supabaseConfig.publishableKey!,
    {
      cookies: {
        getAll: () => request.cookies.getAll(),
        setAll: (cookiesToSet, headers) => {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
          response = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) => {
            response.cookies.set(name, value, options);
          });
          Object.entries(headers).forEach(([name, value]) => {
            response.headers.set(name, value);
          });
        },
      },
    },
  );

  const { data: authData, error } = await supabase.auth.getClaims();
  const appMetadata = authData?.claims.app_metadata;
  const mustChangePassword =
    !error &&
    typeof appMetadata === "object" &&
    appMetadata !== null &&
    "password_reset_required" in appMetadata &&
    appMetadata.password_reset_required === true;

  if (
    mustChangePassword &&
    request.nextUrl.pathname !== "/account" &&
    request.nextUrl.pathname !== "/api/account/change-password"
  ) {
    return NextResponse.redirect(new URL("/account", request.url));
  }

  return response;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\..*).*)"],
};

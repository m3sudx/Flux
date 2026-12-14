import { NextResponse, type NextRequest } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { getSafeRedirectPath } from "@/features/auth/types/auth.types";

export async function GET(request: NextRequest) {
  const { searchParams, origin } = request.nextUrl;
  const code = searchParams.get("code");
  const nextParam = searchParams.get("next") ?? searchParams.get("redirect");
  const safeNext = getSafeRedirectPath(nextParam) ?? "/workspaces";

  const forwardedHost = request.headers.get("x-forwarded-host");
  const isLocalEnv = process.env.NODE_ENV === "development";
  const baseUrl =
    !isLocalEnv && forwardedHost ? `https://${forwardedHost}` : origin;

  if (code) {
    const supabase = await createServerSupabaseClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);

    if (!error) {
      return NextResponse.redirect(`${baseUrl}${safeNext}`);
    }
  }

  const loginUrl = new URL("/login", baseUrl);
  loginUrl.searchParams.set("error", "auth_callback_failed");
  if (safeNext !== "/workspaces") {
    loginUrl.searchParams.set("redirect", safeNext);
  }

  return NextResponse.redirect(loginUrl);
}

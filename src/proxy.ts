import { getSessionCookie } from "better-auth/cookies";
import { NextResponse, type NextRequest } from "next/server";

const AUTH_PAGES = ["/login", "/cadastro", "/recuperar-senha", "/redefinir-senha"];

/**
 * Optimistic redirects only. Every page and server action re-validates the
 * session server-side; this proxy never authorizes data access.
 */
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const sessionCookie = getSessionCookie(request);
  const isAuthPage = AUTH_PAGES.some(
    (page) => pathname === page || pathname.startsWith(`${page}/`)
  );
  const isPublic = pathname === "/" || isAuthPage;

  if (!sessionCookie && !isPublic) {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  if (sessionCookie && isAuthPage) {
    return NextResponse.redirect(new URL("/dashboard", request.url));
  }

  return NextResponse.next();
}

export const config = {
  // Everything except auth API, Next internals, public quotation links and assets.
  matcher: ["/((?!api|_next|p/|.*\\..*).*)"],
};

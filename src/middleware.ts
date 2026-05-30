import NextAuth from "next-auth";
import { authConfig } from "@/lib/auth.config";
import { canAccessRoute, ROLE_HOME } from "@/lib/rbac";
import { NextResponse } from "next/server";

const { auth } = NextAuth(authConfig);

export default auth((req) => {
  const { pathname } = req.nextUrl;
  const session = req.auth;
  const isAuthPage = pathname === "/login" || pathname === "/register";

  if (isAuthPage && session?.user) {
    return NextResponse.redirect(new URL(ROLE_HOME[session.user.role], req.url));
  }

  const isProtected =
    pathname.startsWith("/admin") ||
    pathname.startsWith("/vendor") ||
    pathname.startsWith("/customer");

  if (isProtected && !session?.user) {
    const loginUrl = new URL("/login", req.url);
    loginUrl.searchParams.set("callbackUrl", pathname);
    return NextResponse.redirect(loginUrl);
  }

  if (session?.user && isProtected && !canAccessRoute(session.user.role, pathname)) {
    return NextResponse.redirect(new URL(ROLE_HOME[session.user.role], req.url));
  }

  return NextResponse.next();
});

export const config = {
  matcher: ["/admin/:path*", "/vendor/:path*", "/customer/:path*", "/login", "/register"],
};

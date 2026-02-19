import NextAuth from "next-auth";

/**
 * Edge-compatible auth config (no Prisma, no bcrypt, no Node.js modules).
 * Only JWT session check — the full config with DB/adapter is in lib/auth/config.ts
 */
const { auth } = NextAuth({
  providers: [], // providers not needed for token verification in middleware
  session: { strategy: "jwt" },
  secret: process.env.NEXTAUTH_SECRET,
  callbacks: {
    authorized({ auth: session, request: { nextUrl } }) {
      const isLoggedIn = !!session?.user;
      const isProtected =
        nextUrl.pathname.startsWith("/dashboard") ||
        nextUrl.pathname.startsWith("/trips") ||
        nextUrl.pathname.startsWith("/favorites");

      if (isProtected && !isLoggedIn) {
        return Response.redirect(new URL("/", nextUrl));
      }
      return true;
    },
  },
});

export default auth;

export const config = {
  matcher: ["/dashboard/:path*", "/trips/:path*", "/favorites/:path*"],
};

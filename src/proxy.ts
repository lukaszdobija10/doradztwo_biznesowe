import NextAuth from "next-auth";
import { NextResponse } from "next/server";

import { authConfig } from "@/lib/auth.config";

// Next.js 16 zastąpił konwencję `middleware` konwencją `proxy` — ten sam
// mechanizm, wykonywany zanim żądanie dotrze do aplikacji.
//
// Kod działa w środowisku Edge, dlatego korzysta wyłącznie z konfiguracji bez
// dostępu do bazy: sprawdza jedynie podpis tokenu sesji. Właściwa kontrola
// dostępu (czy adres nadal jest na liście PANEL_EMAILS) odbywa się po stronie
// serwera w src/lib/sesja.ts.
const { auth } = NextAuth(authConfig);

export default auth((req) => {
  const { pathname, search } = req.nextUrl;
  const zalogowany = Boolean(req.auth?.user);

  if (zalogowany && pathname === "/logowanie") {
    return NextResponse.redirect(new URL("/panel", req.nextUrl));
  }

  if (!zalogowany && pathname !== "/logowanie") {
    const ekranLogowania = new URL("/logowanie", req.nextUrl);
    // Po zalogowaniu wracamy tam, gdzie użytkownik chciał wejść.
    ekranLogowania.searchParams.set("powrot", `${pathname}${search}`);
    return NextResponse.redirect(ekranLogowania);
  }

  return NextResponse.next();
});

export const config = {
  // Tylko panel, planer i logowanie. Auth.js ustawia cookies przy każdym żądaniu, które
  // przez niego przechodzi, a odwiedzający stronę nie powinni ich dostawać.
  matcher: ["/panel/:path*", "/planer", "/logowanie"],
};

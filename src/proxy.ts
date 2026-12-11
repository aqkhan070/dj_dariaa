import { NextResponse, type NextRequest } from "next/server";

/** Fast gate: no admin cookie → login page (the page itself verifies the signature). */
export function proxy(request: NextRequest) {
  if (!request.cookies.get("dd_admin")) {
    return NextResponse.redirect(new URL("/admin/login", request.url));
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/admin"],
};

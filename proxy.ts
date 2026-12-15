import { NextResponse, type NextRequest } from "next/server";

/**
 * Demonstration safety boundary.
 *
 * Unless the server is explicitly started in connected mode
 * (DATA_BACKEND=firestore), every state-changing API request is rejected
 * before it reaches a route handler. This guarantees the public demo cannot
 * store personal information, upload files or call external providers,
 * even if a client-side check is bypassed.
 */
const SAFE_METHODS = new Set(["GET", "HEAD", "OPTIONS"]);

export function proxy(request: NextRequest) {
  const connected = process.env.DATA_BACKEND === "firestore";
  if (!connected && !SAFE_METHODS.has(request.method)) {
    return NextResponse.json(
      {
        error:
          "This is an unofficial software demonstration. Submissions are disabled and nothing is stored or sent.",
        demo: true,
      },
      { status: 403 },
    );
  }
  return NextResponse.next();
}

export const config = {
  matcher: "/api/:path*",
};

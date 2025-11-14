import { NextRequest, NextResponse } from "next/server";

const DEFAULT_TARGET = "https://ooad-slow-api.onrender.com/api/v1";
const API_PROXY_TARGET =
  process.env.API_PROXY_TARGET ??
  process.env.OOAD_API_BASE_URL ??
  process.env.NEXT_PUBLIC_API_BASE_URL ??
  DEFAULT_TARGET;

const normalizeBase = (value: string) => value.replace(/\/$/, "");
const targetBase = normalizeBase(API_PROXY_TARGET);

const forwardRequest = async (
  request: NextRequest,
  params: { path?: string[] }
) => {
  const pathname = params.path?.join("/") ?? "";
  const search = request.nextUrl.search;
  const targetUrl = `${targetBase}/${pathname}${search}`;

  const headers = new Headers(request.headers);
  headers.delete("host");
  headers.delete("origin");
  headers.delete("referer");

  const hasBody = !["GET", "HEAD"].includes(request.method);
  let body: ArrayBuffer | undefined;
  if (hasBody) {
    body = await request.arrayBuffer();
    headers.set("content-length", body.byteLength.toString());
  } else {
    headers.delete("content-length");
  }

  const upstreamResponse = await fetch(targetUrl, {
    method: request.method,
    headers,
    body: body ? Buffer.from(body) : undefined,
    redirect: "manual",
    cache: "no-store",
  } as RequestInit);

  const responseHeaders = new Headers(upstreamResponse.headers);
  responseHeaders.delete("content-encoding");
  responseHeaders.delete("access-control-allow-origin");
  responseHeaders.delete("access-control-allow-credentials");

  return new NextResponse(upstreamResponse.body, {
    status: upstreamResponse.status,
    headers: responseHeaders,
  });
};

const handler = async (
  request: NextRequest,
  context: { params: Promise<{ path?: string[] }> }
) => {
  if (!targetBase) {
    return NextResponse.json(
      { message: "API proxy target is not configured" },
      { status: 500 }
    );
  }
  const params = await context.params;
  return forwardRequest(request, params);
};

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export { handler as GET };
export { handler as POST };
export { handler as PUT };
export { handler as PATCH };
export { handler as DELETE };
export { handler as OPTIONS };

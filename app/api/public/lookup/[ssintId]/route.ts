import { NextResponse } from "next/server";
import { lookupRegistry, normalizeRegistryId } from "../../../../lib/public-registry";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const storefrontOrigins = [
  "https://ssintgrading.com",
  "https://www.ssintgrading.com",
  "https://6c7ce5-2.myshopify.com",
];

function approvedOrigin(origin: string): boolean {
  if (storefrontOrigins.includes(origin)) return true;
  if (!origin.startsWith("https://")) return false;
  return (process.env.SSINT_LOOKUP_ALLOWED_ORIGINS || "").split(",").some((value) => value.trim() === origin);
}

function headersFor(origin: string | null): Headers {
  const headers = new Headers({
    "Cache-Control": "no-store",
    "X-Content-Type-Options": "nosniff",
    Vary: "Origin",
  });
  if (origin && approvedOrigin(origin)) {
    headers.set("Access-Control-Allow-Origin", origin);
    headers.set("Access-Control-Allow-Methods", "GET, OPTIONS");
  }
  return headers;
}

export function OPTIONS(request: Request): Response {
  const origin = request.headers.get("origin");
  return new Response(null, { status: origin && !approvedOrigin(origin) ? 403 : 204, headers: headersFor(origin) });
}

export async function GET(request: Request, context: { params: Promise<{ ssintId: string }> }): Promise<Response> {
  const origin = request.headers.get("origin");
  const headers = headersFor(origin);
  const response = (error: string, status: number) => NextResponse.json({ error }, { status, headers });

  if (origin && !approvedOrigin(origin)) return response("Origin not allowed", 403);
  const { ssintId } = await context.params;
  const id = normalizeRegistryId(ssintId);
  if (!id) return response("Enter a valid SSINT ID", 400);

  try {
    const match = await lookupRegistry(id);
    if (!match.certificate && match.report.status === "unknown") {
      return response("The SSINT Registry is temporarily unavailable", 503);
    }
    if (!match.certificate && match.report.status !== "available") return response("SSINT ID not found", 404);
    return NextResponse.json(match, { headers });
  } catch {
    return response("The SSINT Registry is temporarily unavailable", 503);
  }
}

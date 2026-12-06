import { NextResponse } from "next/server";
import { getReportForPage, normalizeRegistryId } from "../../../lib/public-registry";

export const dynamic = "force-dynamic";

export async function GET(_request: Request, { params }: { params: Promise<{ ssintId: string }> }) {
  const id = normalizeRegistryId((await params).ssintId);
  if (!id) return NextResponse.json({ certDetails: null }, { status: 400 });
  try {
    const certDetails = await getReportForPage(id);
    return NextResponse.json({ certDetails }, {
      status: certDetails ? 200 : 404,
      headers: { "Cache-Control": "no-store" },
    });
  } catch {
    return NextResponse.json({ certDetails: null }, { status: 503 });
  }
}

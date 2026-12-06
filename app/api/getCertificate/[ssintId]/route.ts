import { NextResponse } from "next/server";
import { getCertificateForPage, normalizeRegistryId } from "../../../lib/public-registry";

export const dynamic = "force-dynamic";

export async function GET(_request: Request, { params }: { params: Promise<{ ssintId: string }> }) {
  const id = normalizeRegistryId((await params).ssintId);
  if (!id) return NextResponse.json({ certDetails: null });
  try {
    const certDetails = await getCertificateForPage(id);
    return NextResponse.json({ certDetails }, { headers: { "Cache-Control": "no-store" } });
  } catch {
    return NextResponse.json({ certDetails: null }, { status: 503 });
  }
}

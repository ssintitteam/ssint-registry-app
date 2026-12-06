import { notFound } from "next/navigation";
import CertificateViewer from "../../allpages/certificateViewer";
import { getCertificateForPage, normalizeRegistryId } from "../../lib/public-registry";

export const dynamic = "force-dynamic";

export default async function CertificateById({ params }: { params: Promise<{ ssintId: string }> }) {
  const id = normalizeRegistryId((await params).ssintId);
  if (!id) notFound();
  const certDetails = await getCertificateForPage(id);
  if (!certDetails) notFound();
  return <CertificateViewer certDetails={certDetails} />;
}

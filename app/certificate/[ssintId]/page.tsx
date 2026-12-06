
import Link from "next/link";
import CertificateViewer from "../../allpages/certificateViewer";
import { lookupRegistry, normalizeRegistryId } from "../../lib/public-registry";
import { RegistryHeader, RegistryMessage } from "../../registry-chrome";
import styles from "../../registry-theme.module.css";

export const dynamic = "force-dynamic";

export default async function CertificatePage({params}: {params: Promise<{ssintId: string}>}) {
  const id = normalizeRegistryId((await params).ssintId);
  if (!id) return <RegistryMessage title="Check the SSINT ID" description="Use the ID printed on the label of your slab." />;
  let result;
  try {
    result = await lookupRegistry(id);
  } catch {
    return <RegistryMessage title="Verification temporarily unavailable" description="Please try again in a moment. No certificate has been verified." />;
  }
  const reportPath = result.report.status === "available" && result.report.url ? new URL(result.report.url).pathname : null;
  if (result.certificate) return <CertificateViewer certDetails={{
    ...result.certificate,
    reportPath,
    hasReport: result.report.status === "unknown" ? null : result.report.status === "available",
  }} />;
  if (reportPath) {
    return (
      <div className={styles.shell}>
        <RegistryHeader />
        <section className={styles.surface}>
          <div className={styles.panel}>
            <p className={styles.eyebrow}>SSINT ID · {id}</p>
            <h1 className={styles.certTitle}>Grading report available</h1>
            <p className={styles.bodyText}>A report is available for this ID, but there is no slab certificate on record.</p>
            <div className={styles.actions} style={{marginTop: 18}}>
              <Link className={styles.btn} href={reportPath}>View full grading report</Link>
            </div>
          </div>
        </section>
      </div>
    );
  }
  if (result.report.status === "unknown") return <RegistryMessage title="Verification temporarily unavailable" description="Please try again in a moment. No certificate has been verified." />;
  return <RegistryMessage title="Certificate not found" description="No certificate or grading report was found for this ID. Double-check the ID printed on your slab." />;
}

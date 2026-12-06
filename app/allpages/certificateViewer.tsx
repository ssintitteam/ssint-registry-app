
import Image from "next/image";
import Link from "next/link";
import { RegistryHeader } from "../registry-chrome";
import styles from "../registry-theme.module.css";

export type CertificateView = {
  ssintId: string;
  cardName?: string | null;
  cardNumber?: string | number | null;
  cardSet?: string | null;
  cardYear?: string | number | null;
  cardPublisher?: string | null;
  grade?: string | number | null;
  population?: string | number | null;
  popHigher?: string | number | null;
  frontImageUrl?: string | null;
  backImageUrl?: string | null;
  reportPath?: string | null;
  hasReport?: boolean | null;
};

function CardPhoto({url, side}: {url?: string | null; side: "Front" | "Back"}) {
  return <figure>
    <div className={styles.imageBox}>
      {url ? <Image src={url} alt={side + " of graded trading card"} fill sizes="(max-width: 799px) 44vw, 216px" /> : <span>{side} photo unavailable</span>}
    </div>
    <figcaption>{side}</figcaption>
  </figure>;
}

export default function CertificateViewer({certDetails}: {certDetails: CertificateView}) {
  const id = certDetails.ssintId;
  const facts = [
    ["SSINT ID", id],
    ["Card number", certDetails.cardNumber],
    ["Set", certDetails.cardSet],
    ["Year", certDetails.cardYear],
    ["Publisher", certDetails.cardPublisher],
    ["Label Type", "Aluminium Laser Engraved"],
    ["Population", certDetails.population],
    ["Population graded higher", certDetails.popHigher],
  ].filter(([,value]) => value != null && value !== "");
  return (
    <div className={styles.shell}>
      <RegistryHeader />
      <section className={styles.surface} aria-label="Card verification result">
        <article className={styles.cert}>
          <div className={styles.certHero}>
            <div>
              <p className={styles.eyebrow}>Certificate verified · {id}</p>
              <h1 className={styles.certTitle}>{certDetails.cardName || "SSINT-graded card"}</h1>
            </div>
            {certDetails.grade != null && certDetails.grade !== "" && <div className={styles.grade}><small>SSINT Grade</small><strong>{certDetails.grade}</strong></div>}
          </div>
          <div className={styles.photos}>
            <CardPhoto url={certDetails.frontImageUrl} side="Front" />
            <CardPhoto url={certDetails.backImageUrl} side="Back" />
          </div>
          <section className={styles.panel}>
            <h2>Certificate details</h2>
            <dl className={styles.details}>{facts.map(([name,value]) => <div key={name}><dt>{name}</dt><dd>{value}</dd></div>)}</dl>
          </section>
          <div className={styles.actions}>
            {certDetails.hasReport === true && certDetails.reportPath && <Link className={styles.btn} href={certDetails.reportPath}>View full grading report</Link>}
            <Link className={styles.secondary} href="/#verify-a-card">Verify another card</Link>
            {certDetails.hasReport === false && <p className={styles.help}>No digital defect report is available for this certificate.</p>}
            {certDetails.hasReport == null && <p className={styles.help}>Report availability could not be confirmed.</p>}
          </div>
        </article>
      </section>
    </div>
  );
}

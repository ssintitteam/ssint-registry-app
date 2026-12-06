
"use client";

import { useState } from "react";
import type { FormEvent } from "react";
import { useRouter } from "next/navigation";
import FeedbackModal from "../allpages/feedbackModal";
import { RegistryHeader } from "../registry-chrome";
import styles from "../registry-theme.module.css";

const ID_PATTERN = /^[A-Z0-9]+(?:-[A-Z0-9]+)*$/;

export default function HomePage() {
  const router = useRouter();
  const [ssintId, setSsintId] = useState("");
  const [error, setError] = useState("");
  const [isFeedbackOpen, setIsFeedbackOpen] = useState(false);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const id = ssintId.trim().toUpperCase();
    if (id.length > 40 || !ID_PATTERN.test(id)) {
      setError("Enter the letters and numbers printed on your slab, for example AIG1270.");
      return;
    }
    setError("");
    router.push("/certificate/" + encodeURIComponent(id));
  }

  return (
    <div className={styles.shell}>
      <RegistryHeader />
      <section className={styles.hero} aria-labelledby="registry-title">
        <div className={styles.heroInner}>
          <div>
            <p className={styles.eyebrow}>SSINT / UK grading lab</p>
            <h1 id="registry-title">Verify your slab.</h1>
            <p className={styles.lead}>Look up an SSINT certificate, see the card and grade, and open its detailed grading report where available.</p>
          </div>
          <section id="verify-a-card" className={styles.panel} aria-labelledby="verify-title">
            <p className={styles.eyebrow}>Certificate and report lookup</p>
            <h2 id="verify-title">Verify a Card</h2>
            <form onSubmit={handleSubmit}>
              <label className={styles.label} htmlFor="registry-id">SSINT ID</label>
              <div className={styles.entry}>
                <input id="registry-id" type="text" autoCapitalize="characters" autoComplete="off" spellCheck={false} maxLength={40} value={ssintId} placeholder="e.g. AIG1270" required aria-describedby="registry-help" onChange={(event) => {setSsintId(event.target.value);if (error) setError("");}}/>
                <button type="submit" className={styles.btn}>Verify</button>
              </div>
              <p id="registry-help" className={styles.help}>Use the SSINT ID printed on your label.</p>
              {error && <p role="alert" className={styles.help}>{error}</p>}
            </form>
          </section>
        </div>
      </section>
      <section className={styles.feedbackWrap} aria-label="Registry support">
        <div className={styles.feedback}>
          <p>Older slabs may have a certificate without a digital grading report.</p>
          <button type="button" className={styles.minorButton} onClick={() => setIsFeedbackOpen(true)}>Share feedback</button>
        </div>
      </section>
      <FeedbackModal isOpen={isFeedbackOpen} onClose={() => setIsFeedbackOpen(false)} />
    </div>
  );
}

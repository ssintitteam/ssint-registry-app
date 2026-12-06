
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
      <main>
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
        <section className={styles.surface} aria-labelledby="ssint-about">
          <p className={styles.eyebrow}>About SSINT Grading</p>
          <h2 id="ssint-about" className={styles.certTitle}>See how your card earned its grade.</h2>
          <p className={styles.bodyText}>SSINT is a UK trading card grading company for Pokémon, Yu-Gi-Oh!, One Piece, sports cards and more. Collectors can use the unique ID on a slab to look up its certificate and, where available, the detailed grading report.</p>

          <div style={{display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 240px), 1fr))", gap: 12, marginTop: 24}}>
            <article className={styles.panel}>
              <p className={styles.eyebrow}>01 / The AI Grader</p>
              <h3>More than a number</h3>
              <p className={styles.bodyText}>Our AI grading system assesses the corners, edges, surface and centring on both sides of the card. The digital report shows the breakdown behind the grade.</p>
              <a className={styles.secondary} href="https://ssintgrading.com/pages/ai-grader-r">See how the AI Grader works</a>
            </article>
            <article className={styles.panel}>
              <p className={styles.eyebrow}>02 / The SSINT slab</p>
              <h3>Made to protect and display</h3>
              <p className={styles.bodyText}>Fully graded cards are sealed in a UV-protective case with a laser-engraved aluminium label. The SSINT ID links the physical slab to its Registry record.</p>
              <a className={styles.secondary} href="https://ssintgrading.com/pages/about-r">Why collectors choose SSINT</a>
            </article>
          </div>

          <section className={styles.panel} style={{marginTop: 24}} aria-labelledby="ssint-submit">
            <p className={styles.eyebrow}>Your collection</p>
            <h2 id="ssint-submit">Have a card you’d like to grade?</h2>
            <p className={styles.bodyText}>Compare prices and turnaround times, then see how to register and post your cards.</p>
            <div className={styles.actions}>
              <a className={styles.btn} href="https://ssintgrading.com/pages/ukgrading">Compare grading services</a>
              <a className={styles.secondary} href="https://ssintgrading.com/pages/submission-guide-r">How to submit</a>
            </div>
          </section>
        </section>
      </main>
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

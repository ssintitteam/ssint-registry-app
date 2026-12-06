"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, useTransition } from "react";
import type { FormEvent } from "react";
import { ArrowUpRight, Fingerprint, ScanLine, ShieldCheck } from "lucide-react";
import FeedbackModal from "../allpages/feedbackModal";
import { RegistryHeader } from "../registry-chrome";
import styles from "../registry-theme.module.css";

const ID_PATTERN = /^[A-Z0-9]+(?:-[A-Z0-9]+)*$/;
const SHOP = "https://ssintgrading.com";
const SPECIMEN = "https://cloud.appwrite.io/v1/storage/buckets/6775a4990027d4965a7d/files/6b0970d6001745f392f0/view?project=67756cb000335c15693f";

const benefits = [
  { icon: ScanLine, label: "01 / THE AI GRADER", title: "See what shaped your grade", body: "See how the corners, edges, surface and centring each contributed to the grade, on both sides of the card.", path: "/pages/ai-grader-r", link: "Explore the AI Grader" },
  { icon: Fingerprint, label: "02 / THE ENGRAVING", title: "Laser-engraved aluminium", body: "The card name and unique SSINT ID are engraved into the aluminium label. We can engrave card names in their original script.", path: "/pages/about-r", link: "Explore the SSINT slab" },
  { icon: ShieldCheck, label: "03 / THE CASE", title: "Sealed in a UV-protective case", body: "Fully graded cards are sealed in a clear, ultrasonically welded case so you can see both sides while keeping the card protected.", path: "/pages/ukgrading", link: "Compare grading services" },
];

export default function HomePage() {
  const router = useRouter();
  const [ssintId, setSsintId] = useState("");
  const [error, setError] = useState("");
  const [isFeedbackOpen, setIsFeedbackOpen] = useState(false);
  const [checking, startLookup] = useTransition();
  const specimenRef = useRef<HTMLElement>(null);
  const [specimenIsSeen, setSpecimenIsSeen] = useState(false);

  useEffect(() => {
    const target = specimenRef.current;
    if (!target || !("IntersectionObserver" in window)) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setSpecimenIsSeen(true);
        observer.disconnect();
      }
    }, { threshold: 0.25 });
    observer.observe(target);
    return () => observer.disconnect();
  }, []);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const id = ssintId.trim().toUpperCase();
    if (id.length > 40 || !ID_PATTERN.test(id)) {
      setError("Enter the letters and numbers printed on your slab, for example AIG3105.");
      return;
    }
    setError("");
    startLookup(() => router.push("/certificate/" + encodeURIComponent(id)));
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
              <p className={styles.lead}>Enter the SSINT ID to see the card, its grade and the official certificate. Open the detailed grading report where available.</p>
            </div>
            <section id="verify-a-card" className={`${styles.panel} ${styles.lookupPanel}`} aria-labelledby="verify-title">
              <p className={styles.eyebrow}>Certificate and report lookup</p>
              <h2 id="verify-title">Verify a Card</h2>
              <form onSubmit={handleSubmit}>
                <label className={styles.label} htmlFor="registry-id">SSINT ID</label>
                <div className={styles.entry}>
                  <input id="registry-id" type="text" autoCapitalize="characters" autoComplete="off" spellCheck={false} maxLength={40} value={ssintId} placeholder="e.g. AIG3105" required aria-invalid={!!error} aria-describedby={error ? "registry-help registry-error" : "registry-help"} onChange={(event) => {setSsintId(event.target.value);if (error) setError("");}}/>
                  <button type="submit" className={styles.btn} disabled={checking}>{checking ? "Checking…" : "Verify"}</button>
                </div>
                <p id="registry-help" className={styles.help}>Use the SSINT ID printed on your slab label.</p>
                {error && <p id="registry-error" role="alert" className={styles.help}>{error}</p>}
              </form>
            </section>
          </div>
        </section>

        <section className={`${styles.surface} ${styles.registryStory}`} aria-labelledby="ssint-about">
          <p className={styles.eyebrow}>Why collectors choose SSINT</p>
          <h2 id="ssint-about" className={styles.storyHeading}>More than a grade.</h2>
          <p className={styles.bodyText}>UK-based grading for Pokémon, Yu-Gi-Oh!, One Piece, sports cards and more. See what sets an SSINT slab apart and what you can check in the Registry.</p>
          <div className={styles.benefitGrid}>
            {benefits.map(({icon: Icon, label, title, body, path, link}) => (
              <article className={styles.benefit} key={label}>
                <Icon aria-hidden="true" className={styles.benefitIcon} size={23} strokeWidth={1.7}/>
                <p className={styles.eyebrow}>{label}</p>
                <h3>{title}</h3>
                <p className={styles.bodyText}>{body}</p>
                <a className={styles.storyLink} href={SHOP + path}>{link} <ArrowUpRight aria-hidden="true" size={15}/></a>
              </article>
            ))}
          </div>

          <section ref={specimenRef} data-motion-ready={specimenIsSeen || undefined} className={styles.specimen} aria-labelledby="registry-example">
            <div className={styles.specimenMedia}>
              <div className={styles.slabFrame}>
                <Image src={SPECIMEN} width={240} height={342} sizes="(max-width: 680px) 145px, 178px" alt="Franco Colapinto trading card in an SSINT slab with its silver engraved label"/>
              </div>
            </div>
            <div className={styles.specimenCopy}>
              <p className={styles.eyebrow}>From the Registry · AIG3105</p>
              <h2 id="registry-example">Franco Colapinto</h2>
              <p className={styles.bodyText}>See a real SSINT grade 10 certificate, then open its report to see the breakdown behind the grade.</p>
              <div className={styles.storyActions}>
                <Link className={styles.secondary} href="/certificate/AIG3105">View example certificate</Link>
                <Link className={styles.storyLink} href="/final-report/AIG3105">View example report <ArrowUpRight aria-hidden="true" size={15}/></Link>
              </div>
            </div>
          </section>

          <section className={styles.submission} aria-labelledby="ssint-submit">
            <div>
              <p className={styles.eyebrow}>Your collection</p>
              <h2 id="ssint-submit">Have a card you’d like to grade?</h2>
              <p className={styles.bodyText}>Choose a service, then see how to register and post your cards.</p>
            </div>
            <div className={styles.storyActions}>
              <a className={styles.btn} href={SHOP + "/pages/ukgrading"}>See prices &amp; turnaround times</a>
              <a className={styles.secondary} href={SHOP + "/pages/submission-guide-r"}>How to submit</a>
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

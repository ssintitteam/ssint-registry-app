
import Link from "next/link";
import styles from "./registry-theme.module.css";

export function RegistryHeader() {
  return (
    <header className={styles.mast}>
      <div className={styles.mastInner}>
        <Link href="/" className={styles.brand}>ssint.<span>Registry</span></Link>
        <nav className={styles.mastNav} aria-label="Registry">
          <Link href="/#verify-a-card">Verify a Card</Link>
          <a href="https://ssintgrading.com/">SSINT Grading</a>
        </nav>
      </div>
    </header>
  );
}

export function RegistryMessage({title, description}: {title: string; description: string}) {
  return (
    <div className={styles.shell}>
      <RegistryHeader />
      <section className={styles.surface} aria-label="Verification status">
        <div className={styles.panel}>
          <p className={styles.eyebrow}>SSINT Registry</p>
          <h1 className={styles.certTitle}>{title}</h1>
          <p className={styles.bodyText}>{description}</p>
          <div className={styles.actions} style={{marginTop: 18}}>
            <Link href="/#verify-a-card" className={styles.btn}>Verify another card</Link>
          </div>
        </div>
      </section>
    </div>
  );
}

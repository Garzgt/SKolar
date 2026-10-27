import Button from "@/shared/components/Button";
import PeriodStatusBanner from "./PeriodStatusBanner";
import styles from "./HeroSection.module.css";

export default function HeroSection({ banner }) {
  return (
    <section id="home" className={styles.hero}>
      <div className={styles.inner}>
        <h1 className={styles.title}>SK Sta. Lucia Scholarship Program</h1>
        <p className={styles.tagline}>Apply. Track. Get paid.</p>

        <PeriodStatusBanner banner={banner} />

        <div className={styles.actions}>
          <Button href="/register" variant="primary" disabled={!banner.applyEnabled}>
            Apply Now
          </Button>
          <Button href="#requirements" variant="outline">
            View Requirements
          </Button>
        </div>
      </div>
    </section>
  );
}

"use client";

import { useState } from "react";
import styles from "./FaqSection.module.css";

const FAQS = [
  {
    q: "Who can apply for the SK scholarship?",
    a: "Youth residents of Barangay Sta. Lucia, Masantol, Pampanga who are currently enrolled and can present a Barangay Certificate of Indigency.",
  },
  {
    q: "I'm not a registered voter yet. Can I still apply?",
    a: "Yes. Submit a Certificate of Residency from the barangay instead of a Voter's ID or Certification.",
  },
  {
    q: "How will I know if I'm approved?",
    a: "You'll see your status on your dashboard and get an email at every step: submitted, under review, for interview, and approved or rejected.",
  },
  {
    q: "What happens if one of my documents is unclear?",
    a: "It will be marked \"Needs Re-upload\" with a note on what to fix. Re-uploading keeps your original place in the queue.",
  },
  {
    q: "How are applicants selected if there are more applicants than slots?",
    a: "Complete and verified applications are approved on a first-come, first-served basis by submission time, with an interview as a final check.",
  },
  {
    q: "Do I need to apply again next semester?",
    a: "Yes. Submit a renewal application each semester with updated documents to keep receiving the stipend.",
  },
];

export default function FaqSection() {
  const [openIndex, setOpenIndex] = useState(null);

  return (
    <section id="faqs" className={styles.section}>
      <div className={styles.inner}>
        <h2 className={styles.heading}>Frequently asked questions</h2>

        <div className={styles.list}>
          {FAQS.map((faq, index) => {
            const isOpen = openIndex === index;
            return (
              <div key={faq.q} className={styles.item}>
                <button
                  type="button"
                  className={styles.question}
                  aria-expanded={isOpen}
                  onClick={() => setOpenIndex(isOpen ? null : index)}
                >
                  {faq.q}
                  <span
                    className={`${styles.icon} ${isOpen ? styles.iconOpen : ""}`}
                    aria-hidden="true"
                  >
                    +
                  </span>
                </button>
                <div className={`${styles.answer} ${isOpen ? styles.answerOpen : ""}`}>
                  <p className={styles.answerText}>{faq.a}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

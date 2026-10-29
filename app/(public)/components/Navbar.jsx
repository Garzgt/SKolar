"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Logo from "@/shared/components/Logo";
import ThemeToggle from "@/shared/components/ThemeToggle";
import styles from "./Navbar.module.css";

const LINKS = [
  { href: "#home", label: "Home" },
  { href: "#eligibility", label: "Scholarship Info" },
  { href: "#requirements", label: "Requirements" },
  { href: "#faqs", label: "FAQs" },
];

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header className={`${styles.navbar} ${scrolled ? styles.scrolled : ""}`}>
      <div className={styles.inner}>
        <Link href="/" className={styles.brand} onClick={() => setOpen(false)}>
          <Logo onDark size="md" />
        </Link>

        <div className={styles.actions}>
          <nav className={`${styles.links} ${open ? styles.linksOpen : ""}`}>
            {LINKS.map((link) => (
              <a key={link.href} href={link.href} className={styles.link} onClick={() => setOpen(false)}>
                {link.label}
              </a>
            ))}
            <Link href="/login" className={styles.link} onClick={() => setOpen(false)}>
              Login
            </Link>
            <Link href="/register" className={styles.registerLink} onClick={() => setOpen(false)}>
              Register
            </Link>
          </nav>

          <ThemeToggle />

          <button
            type="button"
            className={styles.toggle}
            aria-label="Toggle navigation menu"
            aria-expanded={open}
            onClick={() => setOpen((v) => !v)}
          >
            <span className={styles.toggleBar} />
            <span className={styles.toggleBar} />
            <span className={styles.toggleBar} />
          </button>
        </div>
      </div>
    </header>
  );
}

"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import Logo from "@/shared/components/Logo";
import ThemeToggle from "@/shared/components/ThemeToggle";
import {
  HomeIcon,
  FileTextIcon,
  FolderIcon,
  ClipboardCheckIcon,
  CreditCardIcon,
  BellIcon,
  UserIcon,
  LogOutIcon,
  MenuIcon,
  XIcon,
} from "@/shared/components/Icons";
import { logout } from "@/shared/services/authService";
import styles from "./ScholarSidebar.module.css";

const LINKS = [
  { href: "/scholar/dashboard", label: "Dashboard", Icon: HomeIcon },
  { href: "/scholar/application", label: "My Application", Icon: FileTextIcon },
  { href: "/scholar/documents", label: "Documents", Icon: FolderIcon },
  { href: "/scholar/status", label: "Application Status", Icon: ClipboardCheckIcon },
  { href: "/scholar/payments", label: "Payments", Icon: CreditCardIcon },
  { href: "/scholar/notifications", label: "Notifications", Icon: BellIcon },
  { href: "/scholar/profile", label: "Profile", Icon: UserIcon },
];

export default function ScholarSidebar({ name }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  const nav = (
    <nav className={styles.nav}>
      {LINKS.map(({ href, label, Icon }) => {
        const active = pathname === href || pathname?.startsWith(`${href}/`);
        return (
          <Link
            key={href}
            href={href}
            className={`${styles.link} ${active ? styles.linkActive : ""}`}
            onClick={() => setOpen(false)}
          >
            <Icon className={styles.linkIcon} />
            {label}
          </Link>
        );
      })}
    </nav>
  );

  return (
    <>
      <header className={styles.mobileBar}>
        <Link href="/scholar/dashboard" className={styles.mobileBrand}>
          <Logo size="md" />
        </Link>
        <div className={styles.mobileActions}>
          <ThemeToggle />
          <button
            type="button"
            className={styles.mobileToggle}
            aria-label="Toggle menu"
            aria-expanded={open}
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <XIcon /> : <MenuIcon />}
          </button>
        </div>
      </header>

      {open && <div className={styles.backdrop} onClick={() => setOpen(false)} />}

      <aside className={`${styles.sidebar} ${open ? styles.sidebarOpen : ""}`}>
        <div className={styles.brand}>
          <Logo size="md" />
          <ThemeToggle />
        </div>

        {name && (
          <p className={styles.greeting}>
            Hi, <strong>{name}</strong>
          </p>
        )}

        {nav}

        <form action={logout} className={styles.logoutForm}>
          <button type="submit" className={styles.logoutButton}>
            <LogOutIcon className={styles.linkIcon} />
            Logout
          </button>
        </form>
      </aside>
    </>
  );
}

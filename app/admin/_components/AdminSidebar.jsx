"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import Logo from "@/shared/components/Logo";
import ThemeToggle from "@/shared/components/ThemeToggle";
import {
  HomeIcon,
  ClipboardCheckIcon,
  CalendarIcon,
  WalletIcon,
  MegaphoneIcon,
  LogOutIcon,
  MenuIcon,
  XIcon,
} from "@/shared/components/Icons";
import { logout } from "@/shared/services/authService";
import styles from "./AdminSidebar.module.css";

const LINKS = [
  { href: "/admin/dashboard", label: "Dashboard", Icon: HomeIcon },
  { href: "/admin/applications", label: "Applications", Icon: ClipboardCheckIcon },
  { href: "/admin/periods", label: "Periods", Icon: CalendarIcon },
  { href: "/admin/disbursements", label: "Disbursements", Icon: WalletIcon },
  { href: "/admin/announcements", label: "Announcements", Icon: MegaphoneIcon },
];

export default function AdminSidebar({ name }) {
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
        <Link href="/admin/dashboard" className={styles.mobileBrand}>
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

        <span className={styles.badge}>Super Admin</span>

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

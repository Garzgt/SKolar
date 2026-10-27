"use client";

import { useEffect, useState } from "react";
import { SunIcon, MoonIcon } from "./Icons";
import styles from "./ThemeToggle.module.css";

const STORAGE_KEY = "skolar-theme";
const THEME_EVENT = "skolar-theme-change";

function readTheme() {
  return document.documentElement.getAttribute("data-theme") === "dark" ? "dark" : "light";
}

export default function ThemeToggle({ className = "" }) {
  const [theme, setTheme] = useState("light");
  const [animate, setAnimate] = useState(false);

  useEffect(() => {
    const sync = () => setTheme(readTheme());
    sync();
    window.addEventListener(THEME_EVENT, sync);
    const id = requestAnimationFrame(() => setAnimate(true));
    return () => {
      window.removeEventListener(THEME_EVENT, sync);
      cancelAnimationFrame(id);
    };
  }, []);

  const toggleTheme = () => {
    const next = readTheme() === "dark" ? "light" : "dark";
    document.documentElement.setAttribute("data-theme", next);
    window.localStorage.setItem(STORAGE_KEY, next);
    window.dispatchEvent(new Event(THEME_EVENT));
  };

  const isDark = theme === "dark";
  const settle = animate ? "" : styles.noTransition;

  return (
    <button
      type="button"
      role="switch"
      aria-checked={isDark}
      aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
      className={`${styles.track} ${isDark ? styles.trackDark : ""} ${settle} ${className}`}
      onClick={toggleTheme}
    >
      <span className={`${styles.knob} ${isDark ? styles.knobDark : ""} ${settle}`}>
        <SunIcon className={`${styles.icon} ${styles.sun}`} />
        <MoonIcon className={`${styles.icon} ${styles.moon}`} />
      </span>
    </button>
  );
}

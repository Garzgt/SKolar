"use client";

import Link from "next/link";
import styles from "./Button.module.css";

const VARIANT_CLASS = {
  primary: styles.primary,
  outline: styles.outline,
  ghost: styles.ghost,
};

export default function Button({
  href,
  variant = "primary",
  fullWidth = false,
  disabled = false,
  type = "button",
  className = "",
  children,
  ...rest
}) {
  const classes = [
    styles.button,
    VARIANT_CLASS[variant],
    fullWidth ? styles.fullWidth : "",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  if (href && !disabled) {
    return (
      <Link href={href} className={classes} {...rest}>
        {children}
      </Link>
    );
  }

  return (
    <button type={type} className={classes} disabled={disabled} {...rest}>
      {children}
    </button>
  );
}

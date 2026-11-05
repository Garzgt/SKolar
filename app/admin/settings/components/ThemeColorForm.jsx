"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { isValidHexColor } from "@/shared/lib/color";
import { updateThemeColor, resetThemeColor } from "../services/settingsService";
import styles from "./ThemeColorForm.module.css";

const DEFAULT_COLOR = "#1e3a8a";

export default function ThemeColorForm({ currentColor }) {
  const router = useRouter();
  const [color, setColor] = useState(currentColor || DEFAULT_COLOR);
  const [error, setError] = useState(null);
  const [saved, setSaved] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isResetting, setIsResetting] = useState(false);

  const previewValid = isValidHexColor(color);

  const handleSave = async () => {
    setError(null);
    setSaved(false);
    if (!previewValid) {
      setError("Enter a valid color (e.g. #1E3A8A).");
      return;
    }
    setIsSaving(true);
    const result = await updateThemeColor(color);
    setIsSaving(false);
    if (result?.error) {
      setError(result.error);
      return;
    }
    setSaved(true);
    router.refresh();
  };

  const handleReset = async () => {
    setError(null);
    setSaved(false);
    setIsResetting(true);
    const result = await resetThemeColor();
    setIsResetting(false);
    if (result?.error) {
      setError(result.error);
      return;
    }
    setColor(DEFAULT_COLOR);
    setSaved(true);
    router.refresh();
  };

  return (
    <div className={styles.card}>
      <h2 className={styles.cardHeading}>System Theme Color</h2>
      <p className={styles.hint}>
        Pick the primary color used across the entire system - for every scholar, Kagawad, and the public
        site. Light and dark mode each get their own shade derived from this color.
      </p>

      <div className={styles.pickerRow}>
        <input
          type="color"
          className={styles.colorInput}
          value={previewValid ? color : DEFAULT_COLOR}
          onChange={(e) => setColor(e.target.value)}
          aria-label="Pick a color"
        />
        <input
          type="text"
          className={styles.hexInput}
          value={color}
          onChange={(e) => setColor(e.target.value)}
          placeholder="#1E3A8A"
          maxLength={7}
        />
      </div>

      <div className={styles.previewRow}>
        <span className={styles.previewLabel}>Preview</span>
        <div className={styles.previewSamples}>
          <span
            className={styles.previewBadge}
            style={{ color: previewValid ? color : DEFAULT_COLOR, background: `${previewValid ? color : DEFAULT_COLOR}22` }}
          >
            Sample badge
          </span>
          <button
            type="button"
            className={styles.previewButton}
            style={{ background: previewValid ? color : DEFAULT_COLOR }}
            disabled
          >
            Sample button
          </button>
        </div>
      </div>

      {error && (
        <p className={styles.error} role="alert">
          {error}
        </p>
      )}
      {saved && !error && (
        <p className={styles.success} role="status">
          Theme color updated.
        </p>
      )}

      <div className={styles.actions}>
        <button type="button" className={styles.resetButton} onClick={handleReset} disabled={isResetting || isSaving}>
          {isResetting ? "Resetting…" : "Reset to Default"}
        </button>
        <button type="button" className={styles.saveButton} onClick={handleSave} disabled={isSaving || isResetting}>
          {isSaving ? "Saving…" : "Save Color"}
        </button>
      </div>
    </div>
  );
}

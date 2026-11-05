// Small HSL color-math helpers for the Chairman's theme-color picker.
// No npm dependency - this app only ever needs darken/lighten/retint, which
// is a handful of lines of arithmetic.

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

function hexToRgb(hex) {
  let h = hex.replace("#", "");
  if (h.length === 3) {
    h = h.split("").map((c) => c + c).join("");
  }
  const int = parseInt(h, 16);
  return { r: (int >> 16) & 255, g: (int >> 8) & 255, b: int & 255 };
}

function rgbToHex({ r, g, b }) {
  const toHex = (v) => clamp(Math.round(v), 0, 255).toString(16).padStart(2, "0");
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
}

function rgbToHsl({ r, g, b }) {
  const rN = r / 255;
  const gN = g / 255;
  const bN = b / 255;
  const max = Math.max(rN, gN, bN);
  const min = Math.min(rN, gN, bN);
  const l = (max + min) / 2;
  const delta = max - min;

  let h = 0;
  let s = 0;
  if (delta !== 0) {
    s = delta / (1 - Math.abs(2 * l - 1));
    switch (max) {
      case rN:
        h = ((gN - bN) / delta) % 6;
        break;
      case gN:
        h = (bN - rN) / delta + 2;
        break;
      default:
        h = (rN - gN) / delta + 4;
    }
    h *= 60;
    if (h < 0) h += 360;
  }

  return { h, s: s * 100, l: l * 100 };
}

function hslToRgb({ h, s, l }) {
  const sN = s / 100;
  const lN = l / 100;
  const c = (1 - Math.abs(2 * lN - 1)) * sN;
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
  const m = lN - c / 2;

  let r = 0;
  let g = 0;
  let b = 0;
  if (h < 60) [r, g, b] = [c, x, 0];
  else if (h < 120) [r, g, b] = [x, c, 0];
  else if (h < 180) [r, g, b] = [0, c, x];
  else if (h < 240) [r, g, b] = [0, x, c];
  else if (h < 300) [r, g, b] = [x, 0, c];
  else [r, g, b] = [c, 0, x];

  return { r: (r + m) * 255, g: (g + m) * 255, b: (b + m) * 255 };
}

function hexToHsl(hex) {
  return rgbToHsl(hexToRgb(hex));
}

function hslToHex(hsl) {
  return rgbToHex(hslToRgb(hsl));
}

export function toRgba(hex, alpha) {
  const { r, g, b } = hexToRgb(hex);
  return `rgba(${Math.round(r)}, ${Math.round(g)}, ${Math.round(b)}, ${alpha})`;
}

export function isValidHexColor(value) {
  return typeof value === "string" && /^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/.test(value.trim());
}

// A Chairman picks ONE color. Light and dark mode each get their own
// derivation against their own fixed background, rather than mirroring the
// same shade into both - today's actual defaults aren't lightness mirrors
// of each other either (light primary is a navy #1e3a8a at L~34%, dark
// primary is a distinctly brighter #4c7dff at L~65%, a deliberate contrast
// choice against the dark background). Lightness is clamped into a safe
// band so a near-white or near-black pick can't produce an illegible shade.
export function deriveThemeColors(primaryHex) {
  const base = hexToHsl(primaryHex);

  const lightPrimaryL = clamp(base.l, 20, 55);
  const lightPrimary = hslToHex({ h: base.h, s: base.s, l: lightPrimaryL });
  const lightPrimaryDark = hslToHex({ h: base.h, s: base.s, l: clamp(lightPrimaryL - 12, 10, 45) });
  const lightPrimaryLight = hslToHex({ h: base.h, s: Math.min(base.s, 70), l: 92 });

  const darkPrimaryL = clamp(base.l + 30, 55, 75);
  const darkPrimary = hslToHex({ h: base.h, s: Math.max(base.s, 60), l: darkPrimaryL });
  const darkPrimaryLight = toRgba(darkPrimary, 0.16);

  return {
    light: { primary: lightPrimary, primaryDark: lightPrimaryDark, primaryLight: lightPrimaryLight },
    dark: { primary: darkPrimary, primaryDark: lightPrimaryDark, primaryLight: darkPrimaryLight },
  };
}

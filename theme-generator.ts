import themeJson from "@/theme.json"
import type { Theme } from "@/types/theme"

const theme = themeJson as Theme

/* ----------------------------------------
   HEX → HSL
---------------------------------------- */
function hexToHsl(hex: string) {
  hex = hex.replace("#", "")
  const r = parseInt(hex.substring(0, 2), 16) / 255
  const g = parseInt(hex.substring(2, 4), 16) / 255
  const b = parseInt(hex.substring(4, 6), 16) / 255

  const max = Math.max(r, g, b)
  const min = Math.min(r, g, b)
  let h = 0
  let s = 0
  const l = (max + min) / 2

  if (max !== min) {
    const d = max - min
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min)

    switch (max) {
      case r:
        h = (g - b) / d + (g < b ? 6 : 0)
        break
      case g:
        h = (b - r) / d + 2
        break
      case b:
        h = (r - g) / d + 4
        break
    }
    h *= 60
  }

  return {
    h: Math.round(h),
    s: Math.round(s * 100),
    l: Math.round(l * 100)
  }
}

/* ----------------------------------------
   HSL helpers
---------------------------------------- */
function hsl(h: number, s: number, l: number) {
  return `hsl(${h} ${s}% ${l}%)`
}

function hsla(h: number, s: number, l: number, a: number) {
  return `hsla(${h}, ${s}%, ${l}%, ${a})`
}

function clamp(value: number) {
  return Math.max(0, Math.min(100, value))
}

/* ----------------------------------------
   APPLY THEME
---------------------------------------- */
export function applyTheme() {
  const root = document.documentElement

  const primary = hexToHsl(theme.colors.primary)
  const secondary = hexToHsl(theme.colors.secondary)

  const tokens: Record<string, string> = {
    /* ---------- PRIMARY ---------- */
    "--primary": hsl(primary.h, primary.s, primary.l),
    "--primary-hover": hsl(primary.h, primary.s, clamp(primary.l - 8)),
    "--primary-bg": hsl(primary.h, primary.s, clamp(primary.l + 35)),
    "--primary-border": hsl(primary.h, primary.s, clamp(primary.l - 15)),
    "--primary-foreground": hsl(primary.h, primary.s, clamp(primary.l + 45)),
    "--primary-ring": hsla(primary.h, primary.s, primary.l, 0.4),

    /* ---------- SECONDARY ---------- */
    "--secondary": hsl(secondary.h, secondary.s, secondary.l),
    "--secondary-hover": hsl(secondary.h, secondary.s, clamp(secondary.l + 6)),
    "--secondary-bg": hsl(secondary.h, secondary.s, clamp(secondary.l + 30)),
    "--secondary-border": hsl(secondary.h, secondary.s, clamp(secondary.l + 12)),
    "--secondary-ring": hsla(secondary.h, secondary.s, secondary.l, 0.35),

    /* ---------- TYPOGRAPHY ---------- */
    "--font-family": theme.typography.fontFamily,
    "--heading-font": theme.typography.headingFont,

    /* ---------- SURFACE ---------- */
    "--background": "hsl(0 0% 100%)",
    "--surface": "hsl(210 40% 98%)",

    /* ---------- TEXT ---------- */
    "--text": "hsl(222 47% 11%)",
    "--text-muted": "hsl(215 16% 47%)",
    "--text-primary-dark": hsl(primary.h, primary.s, clamp(primary.l - 20)),
    "--text-primary-medium": hsl(primary.h, primary.s, primary.l),
    "--text-primary-light": hsl(primary.h, primary.s, clamp(primary.l + 10))
  }

  Object.entries(tokens).forEach(([key, value]) => {
    root.style.setProperty(key, value)
  })
}

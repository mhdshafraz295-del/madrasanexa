import type { MadrasaThemeTokens } from '../../services/api';

/**
 * MadrasaNexa — Clean Institutional Royal Blue & Pure White Public Theme Tokens.
 * Modern, clean presentation with flat royal blue (#1D63ED), crisp dark navy (#0F172A),
 * and pure white / soft light surfaces.
 */
export const DEFAULT_PUBLIC_THEME: MadrasaThemeTokens = {
  // Page & Backgrounds
  pageBg: '#ffffff',              // Pure White matching navbar & public canvas
  navbarBg: '#ffffff',            // Pure White
  heroOverlay: '#0F172A',         // Crisp Dark Navy Scrim Overlay
  heroOverlayOpacity: 0.85,
  sectionBg: '#ffffff',           // Pure White
  footerBg: '#0F172A',            // Crisp Dark Navy Footer
  cardBg: '#ffffff',              // Pure White

  // Typography
  headingColor: '#0F172A',        // Crisp Dark Navy
  sectionHeadingColor: '#0F172A', // Crisp Dark Navy
  bodyTextColor: '#334155',       // Balanced Slate Charcoal
  mutedTextColor: '#64748B',      // Slate Muted Text
  linkColor: '#1D63ED',           // Royal/Cobalt Blue
  linkHoverColor: '#174ec7',      // Darker Royal Blue
  heroTextColor: '#ffffff',       // Pure White
  footerTextColor: '#F8FAFC',     // Soft Light Slate

  // Buttons
  primaryBtnBg: '#1D63ED',        // Royal/Cobalt Blue
  primaryBtnText: '#ffffff',
  primaryBtnHoverBg: '#174ec7',   // Darker Royal Blue Hover
  secondaryBtnBg: '#ffffff',      // Pure White
  secondaryBtnText: '#0F172A',    // Crisp Dark Navy
  secondaryBtnBorder: '#E2E8F0',  // Crisp Light Border

  // Cards & Borders
  cardBorderColor: '#E2E8F0',     // Crisp Light Border
  cardShadowIntensity: 'subtle',
  dividerColor: '#E2E8F0',        // Crisp Light Border
  borderRadius: 'xl',

  // Form Controls
  inputBg: '#ffffff',
  inputBorderColor: '#E2E8F0',
  inputFocusBorder: '#1D63ED',
  inputText: '#0F172A',
  inputPlaceholder: '#94A3B8',
};

/**
 * Resolves the effective theme tokens for a public madrasa portal:
 * 1. If the madrasa has a valid published custom theme, merge it with defaults (ensures no missing keys).
 * 2. If no published custom theme exists, render the canonical Royal Blue & Clean White default.
 */
export function resolvePublicTheme(publishedTheme?: MadrasaThemeTokens | null): MadrasaThemeTokens {
  if (!publishedTheme) {
    return DEFAULT_PUBLIC_THEME;
  }
  const merged: MadrasaThemeTokens = {
    ...DEFAULT_PUBLIC_THEME,
    ...publishedTheme,
  };

  // If the stored theme still has legacy warm ivory background or olive tones, map to pure white / royal blue
  if (merged.pageBg && (merged.pageBg.toLowerCase() === '#f7f6f0' || merged.pageBg.toLowerCase() === '#faf8f3')) {
    merged.pageBg = '#ffffff';
  }

  // Ensure navbar background always matches the active page background
  if (!merged.navbarBg || merged.navbarBg.toLowerCase() === '#f7f6f0' || merged.navbarBg.toLowerCase() === '#faf8f3') {
    merged.navbarBg = merged.pageBg || '#ffffff';
  }

  return merged;
}

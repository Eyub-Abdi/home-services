import 'package:flutter/material.dart';

/// The Zanzibar Premium palette — the Material 3 token set from the mobile
/// design system.
///
/// A near-black navy `primary` carries CTAs and dark surfaces; a muted ochre
/// `secondary` (Zanzibar stone/gold) is reserved for prices, featured badges,
/// links and focus. Cool blue-tinted surface containers give calm depth. The
/// historical field names are preserved so existing screens keep working; the
/// values now point at the new tokens, and the full token set is exposed for
/// new UI.
class AppColors {
  const AppColors._();

  // ── Legacy field names (re-pointed to new tokens) ───────────────────────
  // Neutrals / surfaces
  static const background = Color(0xFFF8F9FF); // cool off-white
  static const surface = Color(0xFFFFFFFF); // cards/panels — surface-container-lowest
  static const surfaceAlt = Color(0xFFEFF4FF); // subtle raised fill — surface-container-low
  static const border = Color(0xFFC5C6CD); // hairline — outline-variant

  // Ink
  static const foreground = Color(0xFF0B1C30); // on-surface
  static const mutedForeground = Color(0xFF44474D); // on-surface-variant

  // Brand
  static const primary = Color(0xFF000614); // near-black navy (CTAs, headings)
  static const onPrimary = Color(0xFFFFFFFF);
  static const sidebar = Color(0xFF0F1828); // deep navy panel (fundi shell)
  static const sidebarHover = Color(0xFF121F33);

  // Accent (ochre / gold) — Zanzibar stone/earth → design token `secondary`
  static const accent = Color(0xFF755A26); // prices, featured, links, focus
  static const accentDark = Color(0xFF5B4310); // pressed / stronger link
  static const onAccent = Color(0xFFFFFFFF);

  // Semantic status
  static const success = Color(0xFF439458); // active / approved / accepted
  static const slate = Color(0xFF6B727E); // sold / neutral / completed
  static const warning = Color(0xFFCD9130); // pending
  static const destructive = Color(0xFFBA1A1A); // rejected / cancelled / errors — `error`

  // ── Full Material 3 token set (for new UI) ──────────────────────────────
  static const onPrimaryContainer = Color(0xFF7A879F);
  static const primaryContainer = Color(0xFF121F33);
  static const primaryFixed = Color(0xFFD6E3FE);
  static const primaryFixedDim = Color(0xFFBAC7E1);
  static const onPrimaryFixed = Color(0xFF0F1C30);
  static const onPrimaryFixedVariant = Color(0xFF3B475D);

  static const secondary = Color(0xFF755A26);
  static const onSecondary = Color(0xFFFFFFFF);
  static const secondaryContainer = Color(0xFFFDD897);
  static const onSecondaryContainer = Color(0xFF785D28);
  static const secondaryFixed = Color(0xFFFFDEA7);
  static const secondaryFixedDim = Color(0xFFE5C283);
  static const onSecondaryFixed = Color(0xFF271900);
  static const onSecondaryFixedVariant = Color(0xFF5B4310);

  static const tertiary = Color(0xFF00070C);
  static const onTertiary = Color(0xFFFFFFFF);
  static const tertiaryContainer = Color(0xFF00222F);
  static const onTertiaryContainer = Color(0xFF6D8B9B);
  static const tertiaryFixed = Color(0xFFC8E7FA);
  static const tertiaryFixedDim = Color(0xFFACCBDD);
  static const onTertiaryFixed = Color(0xFF001E2B);
  static const onTertiaryFixedVariant = Color(0xFF2C4A59);

  static const errorContainer = Color(0xFFFFDAD6);
  static const onErrorContainer = Color(0xFF93000A);

  static const outline = Color(0xFF75777D);
  static const outlineVariant = Color(0xFFC5C6CD);

  static const inverseSurface = Color(0xFF213145);
  static const inverseOnSurface = Color(0xFFEAF1FF);
  static const inversePrimary = Color(0xFFBAC7E1);

  // Surface containers (cool, blue-tinted elevation ramp)
  static const surfaceContainerLowest = Color(0xFFFFFFFF);
  static const surfaceContainerLow = Color(0xFFEFF4FF);
  static const surfaceContainer = Color(0xFFE5EEFF);
  static const surfaceContainerHigh = Color(0xFFDCE9FF);
  static const surfaceContainerHighest = Color(0xFFD3E4FE);
  static const surfaceDim = Color(0xFFCBDBF5);
  static const surfaceBright = Color(0xFFF8F9FF);

  // ── Dark theme parity (kept minimal; light is primary) ──────────────────
  static const darkBackground = Color(0xFF0F1828);
  static const darkSurface = Color(0xFF161F30);
  static const darkBorder = Color(0xFF263248);
  static const darkForeground = Color(0xFFECEEF2);
  static const darkMuted = Color(0xFF9AA1AE);
}

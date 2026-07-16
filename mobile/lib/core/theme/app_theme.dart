import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:google_fonts/google_fonts.dart';

import 'app_colors.dart';
import 'app_spacing.dart';

/// Builds the app [ThemeData] from the Zanzibar Premium design system.
///
/// Two families — EB Garamond for display/headline (editorial serif) and
/// Hanken Grotesk for titles/body/labels — over the Material 3 token palette.
/// Tabular figures on numeric-heavy contexts, and every interactive element
/// themed for its full set of states. Light is primary; a dark parity theme
/// is provided.
class AppTheme {
  const AppTheme._();

  static ThemeData get light => _build(Brightness.light);
  static ThemeData get dark => _build(Brightness.dark);

  static ThemeData _build(Brightness brightness) {
    final isDark = brightness == Brightness.dark;

    final bg = isDark ? AppColors.darkBackground : AppColors.background;
    final surface = isDark ? AppColors.darkSurface : AppColors.surface;
    final fg = isDark ? AppColors.darkForeground : AppColors.foreground;
    final muted = isDark ? AppColors.darkMuted : AppColors.mutedForeground;
    final border = isDark ? AppColors.darkBorder : AppColors.border;

    final scheme = ColorScheme(
      brightness: brightness,
      primary: isDark ? AppColors.onPrimary : AppColors.primary,
      onPrimary: isDark ? AppColors.primary : AppColors.onPrimary,
      primaryContainer: AppColors.primaryContainer,
      onPrimaryContainer: AppColors.onPrimaryContainer,
      secondary: AppColors.secondary,
      onSecondary: AppColors.onSecondary,
      secondaryContainer: AppColors.secondaryContainer,
      onSecondaryContainer: AppColors.onSecondaryContainer,
      tertiary: AppColors.tertiaryContainer,
      onTertiary: AppColors.onTertiary,
      tertiaryContainer: AppColors.tertiaryFixed,
      onTertiaryContainer: AppColors.onTertiaryFixed,
      error: AppColors.destructive,
      onError: Colors.white,
      errorContainer: AppColors.errorContainer,
      onErrorContainer: AppColors.onErrorContainer,
      surface: surface,
      onSurface: fg,
      onSurfaceVariant: muted,
      surfaceContainerLowest: isDark ? AppColors.darkBackground : AppColors.surfaceContainerLowest,
      surfaceContainerLow: isDark ? AppColors.darkSurface : AppColors.surfaceContainerLow,
      surfaceContainer: isDark ? AppColors.darkSurface : AppColors.surfaceContainer,
      surfaceContainerHigh: isDark ? AppColors.sidebarHover : AppColors.surfaceContainerHigh,
      surfaceContainerHighest: isDark ? AppColors.sidebarHover : AppColors.surfaceContainerHighest,
      inverseSurface: isDark ? AppColors.inverseOnSurface : AppColors.inverseSurface,
      inversePrimary: AppColors.inversePrimary,
      outline: isDark ? AppColors.darkBorder : AppColors.outline,
      outlineVariant: border,
    );

    final baseText = GoogleFonts.hankenGroteskTextTheme();
    final textTheme = _textTheme(baseText, fg, muted);

    return ThemeData(
      useMaterial3: true,
      brightness: brightness,
      colorScheme: scheme,
      scaffoldBackgroundColor: bg,
      canvasColor: bg,
      textTheme: textTheme,
      primaryColor: AppColors.primary,
      dividerColor: border,
      dividerTheme: DividerThemeData(color: border, thickness: 1, space: 1),
      splashFactory: InkRipple.splashFactory,

      appBarTheme: AppBarTheme(
        backgroundColor: bg,
        surfaceTintColor: Colors.transparent,
        foregroundColor: fg,
        elevation: 0,
        scrolledUnderElevation: 0.5,
        centerTitle: false,
        titleTextStyle: textTheme.titleLarge,
        systemOverlayStyle: isDark
            ? SystemUiOverlayStyle.light
            : SystemUiOverlayStyle.dark,
      ),

      cardTheme: CardThemeData(
        color: surface,
        surfaceTintColor: Colors.transparent,
        elevation: isDark ? 0 : 6,
        // Soft, low, navy-tinted shadow — depth without heaviness.
        shadowColor: const Color(0xFF0F1828).withValues(alpha: 0.10),
        margin: EdgeInsets.zero,
        shape: RoundedRectangleBorder(
          borderRadius: BorderRadius.circular(AppSpacing.radiusMd),
          side: BorderSide(color: isDark ? border : border.withValues(alpha: 0.7)),
        ),
      ),

      // Primary CTA — near-black navy, per the design system.
      filledButtonTheme: FilledButtonThemeData(
        style: FilledButton.styleFrom(
          backgroundColor: AppColors.primary,
          foregroundColor: AppColors.onPrimary,
          disabledBackgroundColor: AppColors.primary.withValues(alpha: 0.4),
          disabledForegroundColor: Colors.white.withValues(alpha: 0.8),
          minimumSize: const Size.fromHeight(52),
          textStyle: textTheme.labelLarge,
          shape: RoundedRectangleBorder(
            borderRadius: BorderRadius.circular(AppSpacing.radiusMd),
          ),
        ),
      ),

      elevatedButtonTheme: ElevatedButtonThemeData(
        style: ElevatedButton.styleFrom(
          backgroundColor: AppColors.primary,
          foregroundColor: AppColors.onPrimary,
          elevation: 0,
          minimumSize: const Size.fromHeight(52),
          textStyle: textTheme.labelLarge,
          shape: RoundedRectangleBorder(
            borderRadius: BorderRadius.circular(AppSpacing.radiusMd),
          ),
        ),
      ),

      outlinedButtonTheme: OutlinedButtonThemeData(
        style: OutlinedButton.styleFrom(
          foregroundColor: fg,
          side: BorderSide(color: border),
          minimumSize: const Size.fromHeight(52),
          textStyle: textTheme.labelLarge,
          shape: RoundedRectangleBorder(
            borderRadius: BorderRadius.circular(AppSpacing.radiusMd),
          ),
        ),
      ),

      textButtonTheme: TextButtonThemeData(
        style: TextButton.styleFrom(
          foregroundColor: AppColors.accentDark,
          textStyle: textTheme.labelLarge,
        ),
      ),

      inputDecorationTheme: InputDecorationTheme(
        filled: true,
        fillColor: surface,
        contentPadding: const EdgeInsets.symmetric(
          horizontal: AppSpacing.lg,
          vertical: AppSpacing.lg,
        ),
        hintStyle: textTheme.bodyMedium?.copyWith(color: muted),
        labelStyle: textTheme.bodyMedium?.copyWith(color: muted),
        floatingLabelStyle: textTheme.labelLarge?.copyWith(color: AppColors.accentDark),
        border: OutlineInputBorder(
          borderRadius: BorderRadius.circular(AppSpacing.radiusMd),
          borderSide: BorderSide(color: border),
        ),
        enabledBorder: OutlineInputBorder(
          borderRadius: BorderRadius.circular(AppSpacing.radiusMd),
          borderSide: BorderSide(color: border),
        ),
        focusedBorder: OutlineInputBorder(
          borderRadius: BorderRadius.circular(AppSpacing.radiusMd),
          borderSide: const BorderSide(color: AppColors.accent, width: 2),
        ),
        errorBorder: OutlineInputBorder(
          borderRadius: BorderRadius.circular(AppSpacing.radiusMd),
          borderSide: const BorderSide(color: AppColors.destructive),
        ),
        focusedErrorBorder: OutlineInputBorder(
          borderRadius: BorderRadius.circular(AppSpacing.radiusMd),
          borderSide: const BorderSide(color: AppColors.destructive, width: 2),
        ),
      ),

      chipTheme: ChipThemeData(
        backgroundColor: isDark ? AppColors.sidebarHover : AppColors.surfaceContainerHigh,
        selectedColor: AppColors.primaryContainer,
        side: BorderSide(color: isDark ? border : Colors.transparent),
        labelStyle: textTheme.labelMedium?.copyWith(color: muted),
        secondaryLabelStyle:
            textTheme.labelMedium?.copyWith(color: AppColors.onPrimaryContainer),
        shape: RoundedRectangleBorder(
          borderRadius: BorderRadius.circular(AppSpacing.radiusPill),
        ),
        padding: const EdgeInsets.symmetric(horizontal: AppSpacing.md, vertical: AppSpacing.sm),
      ),

      bottomNavigationBarTheme: BottomNavigationBarThemeData(
        backgroundColor: surface,
        selectedItemColor: AppColors.accentDark,
        unselectedItemColor: muted,
        type: BottomNavigationBarType.fixed,
        elevation: 0,
        selectedLabelStyle: textTheme.labelSmall,
        unselectedLabelStyle: textTheme.labelSmall,
      ),

      navigationBarTheme: NavigationBarThemeData(
        backgroundColor: surface,
        surfaceTintColor: Colors.transparent,
        // Active destination = filled primary-container pill.
        indicatorColor: isDark ? AppColors.sidebarHover : AppColors.primaryContainer,
        indicatorShape: RoundedRectangleBorder(
          borderRadius: BorderRadius.circular(AppSpacing.radiusMd),
        ),
        elevation: 0,
        height: 66,
        labelTextStyle: WidgetStateProperty.resolveWith(
          (states) => textTheme.labelSmall?.copyWith(
            color: states.contains(WidgetState.selected)
                ? (isDark ? AppColors.primaryFixed : AppColors.onPrimaryContainer)
                : muted,
            fontWeight: states.contains(WidgetState.selected)
                ? FontWeight.w600
                : FontWeight.w500,
          ),
        ),
        iconTheme: WidgetStateProperty.resolveWith(
          (states) => IconThemeData(
            color: states.contains(WidgetState.selected)
                ? (isDark ? AppColors.primaryFixed : AppColors.onPrimaryContainer)
                : muted,
          ),
        ),
      ),

      snackBarTheme: SnackBarThemeData(
        behavior: SnackBarBehavior.floating,
        backgroundColor: AppColors.primary,
        contentTextStyle: textTheme.bodyMedium?.copyWith(color: AppColors.onPrimary),
        shape: RoundedRectangleBorder(
          borderRadius: BorderRadius.circular(AppSpacing.radiusMd),
        ),
      ),

      dialogTheme: DialogThemeData(
        backgroundColor: surface,
        surfaceTintColor: Colors.transparent,
        shape: RoundedRectangleBorder(
          borderRadius: BorderRadius.circular(AppSpacing.radiusMd),
        ),
        titleTextStyle: textTheme.titleMedium,
        contentTextStyle: textTheme.bodyMedium?.copyWith(color: muted),
      ),

      progressIndicatorTheme: const ProgressIndicatorThemeData(
        color: AppColors.accent,
      ),

      listTileTheme: ListTileThemeData(
        iconColor: muted,
        textColor: fg,
      ),
    );
  }

  static TextTheme _textTheme(TextTheme base, Color fg, Color muted) {
    const tabular = [FontFeature.tabularFigures()];

    // Editorial serif (EB Garamond) for the display + headline tiers.
    TextStyle serif({
      required double size,
      required double height,
      double letterSpacing = 0,
      FontWeight weight = FontWeight.w500,
      Color? color,
    }) =>
        GoogleFonts.ebGaramond(
          textStyle: TextStyle(
            fontSize: size,
            height: height / size,
            letterSpacing: letterSpacing,
            fontWeight: weight,
            color: color ?? fg,
          ),
        );

    return base.copyWith(
      // ── Display / headline — EB Garamond ──────────────────────────────
      // display-lg: 48/56, -0.02em
      displayLarge: serif(size: 48, height: 56, letterSpacing: -0.96),
      // display-sm: 36/44, -0.01em
      displayMedium: serif(size: 36, height: 44, letterSpacing: -0.36),
      // headline-lg: 30/38 — numeric-friendly for stats/prices
      displaySmall: serif(size: 30, height: 38).copyWith(fontFeatures: tabular),
      headlineLarge: serif(size: 30, height: 38),
      headlineMedium: serif(size: 24, height: 32),
      // Page title (h1) — headline-lg-mobile: 24/32
      headlineSmall: serif(size: 24, height: 32),

      // ── Title / body / label — Hanken Grotesk ─────────────────────────
      // title-lg: 20/28 / 600
      titleLarge: base.titleLarge?.copyWith(
        fontSize: 20, height: 28 / 20, fontWeight: FontWeight.w600, color: fg),
      // Section (h2): 18 / 600
      titleMedium: base.titleMedium?.copyWith(
        fontSize: 18, fontWeight: FontWeight.w600, color: fg),
      titleSmall: base.titleSmall?.copyWith(
        fontSize: 15, fontWeight: FontWeight.w600, color: fg),
      // body-lg: 18/28 / 400
      bodyLarge: base.bodyLarge?.copyWith(fontSize: 18, height: 28 / 18, color: fg),
      // body-md: 16/24 / 400
      bodyMedium: base.bodyMedium?.copyWith(fontSize: 16, height: 24 / 16, color: fg),
      bodySmall: base.bodySmall?.copyWith(fontSize: 14, color: muted, height: 1.4),
      // label-md: 14/20 / 600 / 0.05em
      labelLarge: base.labelLarge?.copyWith(
        fontSize: 14, height: 20 / 14, fontWeight: FontWeight.w600, letterSpacing: 0.7),
      labelMedium: base.labelMedium?.copyWith(
        fontSize: 14, height: 20 / 14, fontWeight: FontWeight.w600,
        letterSpacing: 0.7, color: fg),
      labelSmall: base.labelSmall?.copyWith(
        fontSize: 12, fontWeight: FontWeight.w500),
    );
  }
}

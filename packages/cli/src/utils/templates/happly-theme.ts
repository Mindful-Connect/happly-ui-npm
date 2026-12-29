/**
 * HapplyUI Design Token CSS Templates
 *
 * These templates are written to user projects as `happly-theme.css`.
 * Based on the align-ui design system.
 */

/**
 * Tailwind CSS v4 theme template.
 * Uses @theme {} for registering design tokens as Tailwind utilities.
 */
export const HAPPLY_THEME_V4 = `/* HapplyUI Design Tokens — https://ui.happly.cloud */
/* Canonical design tokens — shared by Storybook and docs site */
/* Colors are authored in oklch() (perceptual lightness, stable hue); the sRGB hex sources live in git history before 2026-09-03. */

@theme {
  /* HapplyUI Raw Colors */
  --color-gray-950: oklch(0.205 0 0);
  --color-gray-900: oklch(0.226 0 0);
  --color-gray-800: oklch(0.269 0 0);
  --color-gray-700: oklch(0.321 0 0);
  --color-gray-600: oklch(0.475 0 0);
  --color-gray-500: oklch(0.583 0 0);
  --color-gray-400: oklch(0.715 0 0);
  --color-gray-300: oklch(0.861 0 0);
  --color-gray-200: oklch(0.94 0 0);
  --color-gray-100: oklch(0.97 0 0);
  --color-gray-50: oklch(0.976 0 0);
  --color-gray-0: oklch(1 0 0);
  --color-gray-alpha-24: oklch(0.715 0 0 / 0.24);
  --color-gray-alpha-16: oklch(0.715 0 0 / 0.16);
  --color-gray-alpha-10: oklch(0.715 0 0 / 0.1);

  --color-slate-950: oklch(0.183 0.02 265.901);
  --color-slate-900: oklch(0.224 0.02 271.699);
  --color-slate-800: oklch(0.266 0.021 272.978);
  --color-slate-700: oklch(0.309 0.021 265.9);
  --color-slate-600: oklch(0.46 0.024 267.038);
  --color-slate-500: oklch(0.569 0.021 265.87);
  --color-slate-400: oklch(0.705 0.022 264.425);
  --color-slate-300: oklch(0.853 0.014 262.375);
  --color-slate-200: oklch(0.943 0.006 264.532);
  --color-slate-100: oklch(0.969 0.005 247.877);
  --color-slate-50: oklch(0.975 0.005 258.325);
  --color-slate-0: oklch(1 0 0);
  --color-slate-alpha-24: oklch(0.705 0.022 264.425 / 0.24);
  --color-slate-alpha-16: oklch(0.705 0.022 264.425 / 0.16);
  --color-slate-alpha-10: oklch(0.705 0.022 264.425 / 0.1);

  --color-blue-950: oklch(0.294 0.122 267.322);
  --color-blue-900: oklch(0.355 0.155 266.831);
  --color-blue-800: oklch(0.414 0.184 266.759);
  --color-blue-700: oklch(0.471 0.213 266.518);
  --color-blue-600: oklch(0.531 0.221 267.254);
  --color-blue-500: oklch(0.555 0.245 266.681);
  --color-blue-400: oklch(0.636 0.195 264.293);
  --color-blue-300: oklch(0.789 0.106 263.433);
  --color-blue-200: oklch(0.871 0.063 264.173);
  --color-blue-100: oklch(0.912 0.042 266.321);
  --color-blue-50: oklch(0.958 0.02 267.289);
  --color-blue-alpha-24: oklch(0.591 0.222 268.05 / 0.24);
  --color-blue-alpha-16: oklch(0.591 0.222 268.05 / 0.16);
  --color-blue-alpha-10: oklch(0.591 0.222 268.05 / 0.1);

  --color-orange-950: oklch(0.399 0.101 48.316);
  --color-orange-900: oklch(0.486 0.126 47.846);
  --color-orange-800: oklch(0.56 0.147 47.403);
  --color-orange-700: oklch(0.611 0.162 47.433);
  --color-orange-600: oklch(0.651 0.174 46.946);
  --color-orange-500: oklch(0.706 0.187 47.139);
  --color-orange-400: oklch(0.798 0.132 53.127);
  --color-orange-300: oklch(0.857 0.09 55.291);
  --color-orange-200: oklch(0.911 0.054 55.248);
  --color-orange-100: oklch(0.941 0.036 56.461);
  --color-orange-50: oklch(0.971 0.017 56.195);
  --color-orange-alpha-24: oklch(0.706 0.187 47.139 / 0.24);
  --color-orange-alpha-16: oklch(0.706 0.187 47.139 / 0.16);
  --color-orange-alpha-10: oklch(0.706 0.187 47.139 / 0.1);

  --color-red-950: oklch(0.34 0.119 22.445);
  --color-red-900: oklch(0.415 0.149 22.795);
  --color-red-800: oklch(0.486 0.176 23.14);
  --color-red-700: oklch(0.556 0.204 23.58);
  --color-red-600: oklch(0.614 0.214 22.342);
  --color-red-500: oklch(0.647 0.229 22.467);
  --color-red-400: oklch(0.71 0.184 17.958);
  --color-red-300: oklch(0.787 0.125 14.778);
  --color-red-200: oklch(0.866 0.073 13.387);
  --color-red-100: oklch(0.909 0.047 13.202);
  --color-red-50: oklch(0.956 0.022 14.062);
  --color-red-alpha-24: oklch(0.647 0.229 22.467 / 0.24);
  --color-red-alpha-16: oklch(0.647 0.229 22.467 / 0.16);
  --color-red-alpha-10: oklch(0.647 0.229 22.467 / 0.1);

  --color-green-950: oklch(0.349 0.079 154.791);
  --color-green-900: oklch(0.446 0.1 155.105);
  --color-green-800: oklch(0.498 0.114 154.365);
  --color-green-700: oklch(0.564 0.136 153.547);
  --color-green-600: oklch(0.664 0.163 153.128);
  --color-green-500: oklch(0.714 0.176 153.079);
  --color-green-400: oklch(0.804 0.181 154.67);
  --color-green-300: oklch(0.863 0.125 158.943);
  --color-green-200: oklch(0.928 0.064 161.762);
  --color-green-100: oklch(0.944 0.037 168.375);
  --color-green-50: oklch(0.958 0.026 161.944);
  --color-green-alpha-24: oklch(0.714 0.176 153.079 / 0.24);
  --color-green-alpha-16: oklch(0.714 0.176 153.079 / 0.16);
  --color-green-alpha-10: oklch(0.714 0.176 153.079 / 0.1);

  --color-yellow-950: oklch(0.429 0.074 85.303);
  --color-yellow-900: oklch(0.529 0.096 83.72);
  --color-yellow-800: oklch(0.622 0.114 84.074);
  --color-yellow-700: oklch(0.712 0.132 83.916);
  --color-yellow-600: oklch(0.77 0.154 80.945);
  --color-yellow-500: oklch(0.812 0.162 81.39);
  --color-yellow-400: oklch(0.882 0.134 86.394);
  --color-yellow-300: oklch(0.916 0.097 87.443);
  --color-yellow-200: oklch(0.947 0.06 87.414);
  --color-yellow-100: oklch(0.956 0.049 86.351);
  --color-yellow-50: oklch(0.985 0.02 91.579);
  --color-yellow-alpha-24: oklch(0.853 0.148 84.851 / 0.24);
  --color-yellow-alpha-16: oklch(0.853 0.148 84.851 / 0.16);
  --color-yellow-alpha-10: oklch(0.853 0.148 84.851 / 0.1);

  --color-purple-950: oklch(0.319 0.144 289.084);
  --color-purple-900: oklch(0.348 0.161 289.053);
  --color-purple-800: oklch(0.406 0.191 288.422);
  --color-purple-700: oklch(0.461 0.221 287.917);
  --color-purple-600: oklch(0.516 0.229 287.659);
  --color-purple-500: oklch(0.577 0.229 289.43);
  --color-purple-400: oklch(0.639 0.191 289.189);
  --color-purple-300: oklch(0.734 0.148 289.747);
  --color-purple-200: oklch(0.838 0.088 291.662);
  --color-purple-100: oklch(0.892 0.058 292.836);
  --color-purple-50: oklch(0.949 0.027 295.052);
  --color-purple-alpha-24: oklch(0.562 0.229 289.038 / 0.24);
  --color-purple-alpha-16: oklch(0.562 0.229 289.038 / 0.16);
  --color-purple-alpha-10: oklch(0.562 0.229 289.038 / 0.1);

  --color-sky-950: oklch(0.392 0.075 236.055);
  --color-sky-900: oklch(0.48 0.093 235.814);
  --color-sky-800: oklch(0.562 0.111 236.066);
  --color-sky-700: oklch(0.642 0.128 236.607);
  --color-sky-600: oklch(0.709 0.135 235.612);
  --color-sky-500: oklch(0.772 0.138 234.449);
  --color-sky-400: oklch(0.807 0.118 232.325);
  --color-sky-300: oklch(0.861 0.085 231.043);
  --color-sky-200: oklch(0.914 0.052 229.66);
  --color-sky-100: oklch(0.942 0.035 229.292);
  --color-sky-50: oklch(0.971 0.017 230.901);
  --color-sky-alpha-24: oklch(0.772 0.138 234.449 / 0.24);
  --color-sky-alpha-16: oklch(0.772 0.138 234.449 / 0.16);
  --color-sky-alpha-10: oklch(0.772 0.138 234.449 / 0.1);

  --color-pink-950: oklch(0.35 0.125 355.629);
  --color-pink-900: oklch(0.428 0.156 355.931);
  --color-pink-800: oklch(0.501 0.184 356.427);
  --color-pink-700: oklch(0.573 0.213 356.923);
  --color-pink-600: oklch(0.632 0.225 355.629);
  --color-pink-500: oklch(0.685 0.224 354.107);
  --color-pink-400: oklch(0.727 0.198 352.257);
  --color-pink-300: oklch(0.799 0.138 349.335);
  --color-pink-200: oklch(0.874 0.082 347.884);
  --color-pink-100: oklch(0.915 0.054 346.622);
  --color-pink-50: oklch(0.959 0.025 348.503);
  --color-pink-alpha-24: oklch(0.685 0.224 354.107 / 0.24);
  --color-pink-alpha-16: oklch(0.685 0.224 354.107 / 0.16);
  --color-pink-alpha-10: oklch(0.685 0.224 354.107 / 0.1);

  --color-teal-950: oklch(0.356 0.059 181.4);
  --color-teal-900: oklch(0.455 0.074 182.3);
  --color-teal-800: oklch(0.508 0.084 181.839);
  --color-teal-700: oklch(0.577 0.099 181.424);
  --color-teal-600: oklch(0.679 0.117 181.077);
  --color-teal-500: oklch(0.779 0.136 180.353);
  --color-teal-400: oklch(0.815 0.132 182.056);
  --color-teal-300: oklch(0.874 0.099 184.315);
  --color-teal-200: oklch(0.933 0.053 186.012);
  --color-teal-100: oklch(0.956 0.045 186.114);
  --color-teal-50: oklch(0.971 0.024 187.33);
  --color-teal-alpha-24: oklch(0.779 0.136 180.353 / 0.24);
  --color-teal-alpha-16: oklch(0.779 0.136 180.353 / 0.16);
  --color-teal-alpha-10: oklch(0.779 0.136 180.353 / 0.1);

  --color-white-alpha-24: oklch(1 0 0 / 0.24);
  --color-white-alpha-16: oklch(1 0 0 / 0.16);
  --color-white-alpha-10: oklch(1 0 0 / 0.1);

  --color-black-alpha-24: oklch(0.205 0 0 / 0.24);
  --color-black-alpha-16: oklch(0.205 0 0 / 0.16);
  --color-black-alpha-10: oklch(0.205 0 0 / 0.1);

  /* HapplyUI Dynamic Neutral Colors */
  --color-neutral-950: var(--color-slate-950);
  --color-neutral-900: var(--color-slate-900);
  --color-neutral-800: var(--color-slate-800);
  --color-neutral-700: var(--color-slate-700);
  --color-neutral-600: var(--color-slate-600);
  --color-neutral-500: var(--color-slate-500);
  --color-neutral-400: var(--color-slate-400);
  --color-neutral-300: var(--color-slate-300);
  --color-neutral-200: var(--color-slate-200);
  --color-neutral-100: var(--color-slate-100);
  --color-neutral-50: var(--color-slate-50);
  --color-neutral-0: var(--color-slate-0);
  --color-neutral-alpha-24: var(--color-slate-alpha-24);
  --color-neutral-alpha-16: var(--color-slate-alpha-16);
  --color-neutral-alpha-10: var(--color-slate-alpha-10);

  /* HapplyUI Dynamic Primary Colors */
  --color-primary-50: var(--color-purple-50);
  --color-primary-100: var(--color-purple-100);
  --color-primary-200: var(--color-purple-200);
  --color-primary-300: var(--color-purple-300);
  --color-primary-400: var(--color-purple-400);
  --color-primary-500: var(--color-purple-500);
  --color-primary-600: var(--color-purple-600);
  --color-primary-700: var(--color-purple-700);
  --color-primary-800: var(--color-purple-800);
  --color-primary-900: var(--color-purple-900);
  --color-primary-950: var(--color-purple-950);
  --color-primary-dark: var(--color-purple-800);
  --color-primary-darker: var(--color-purple-700);
  --color-primary-base: var(--color-purple-500);
  /* Hover fill under primary-contrast text. ThemeProvider sets it per brand. */
  --color-primary-hover: var(--color-primary-darker);
  --color-primary-light: var(--color-purple-100);
  --color-primary-lighter: var(--color-purple-50);
  --color-primary-alpha-24: var(--color-purple-alpha-24);
  --color-primary-alpha-16: var(--color-purple-alpha-16);
  --color-primary-alpha-10: var(--color-purple-alpha-10);
  --color-primary-contrast: oklch(1 0 0);

  /* HapplyUI Social Colors */
  --color-social-apple: oklch(0 0 0);
  --color-social-twitter: oklch(0.067 0 0);
  --color-social-github: oklch(0.279 0.013 253.036);
  --color-social-notion: oklch(0.25 0.01 248.212);
  --color-social-tidal: oklch(0 0 0);
  --color-social-amazon: oklch(0.359 0.02 248.375);
  --color-social-zendesk: oklch(0.191 0.014 94.016);

  /* HapplyUI Overlay Colors */
  --color-overlay-gray: oklch(0.321 0 0 / 0.24);
  --color-overlay-slate: oklch(0.309 0.021 265.9 / 0.24);
  /* One overlay for every dialog: rgba(14, 18, 27, 0.24) (HW-756 U39). */
  --color-overlay: oklch(0.183 0.02 265.901 / 0.24);

  /* HapplyUI Semantic Colors */
  --color-static-black: var(--color-neutral-950);
  --color-static-white: var(--color-neutral-0);

  /* 1px hairline on images. Pure black/white only — a tinted neutral picks up
     the surface underneath and reads as dirt on the image edge. Declared as a
     token because Tailwind's \`dark:\` variant here is class-based, so
     \`dark:outline-white/10\` never fires under \`prefers-color-scheme\` alone. */
  --color-image-outline: oklch(0 0 0 / 0.1);

  --color-bg-strong-950: var(--color-neutral-950);
  --color-bg-surface-800: var(--color-neutral-800);
  --color-bg-sub-300: var(--color-neutral-300);
  --color-bg-soft-200: var(--color-neutral-200);
  --color-bg-weak-50: var(--color-neutral-50);
  --color-bg-weak-25: var(--color-neutral-50);
  --color-bg-white-0: var(--color-neutral-0);

  --color-text-strong-950: var(--color-neutral-950);
  --color-text-sub-600: var(--color-neutral-600);
  --color-text-soft-400: var(--color-neutral-400);
  /* #717784, not #CACFD8 (1.46:1 on #F5F7FA): disabled text must still
     read (HW-756 U29). Decoration uses soft-400, not this token. */
  --color-text-disabled-300: var(--color-neutral-500);
  --color-text-white-0: var(--color-neutral-0);

  --color-stroke-strong-950: var(--color-neutral-950);
  --color-stroke-sub-300: var(--color-neutral-300);
  --color-stroke-soft-200: var(--color-neutral-200);
  --color-stroke-white-0: var(--color-neutral-0);

  --color-faded-dark: var(--color-neutral-800);
  --color-faded-base: var(--color-neutral-500);
  --color-faded-light: var(--color-neutral-200);
  --color-faded-lighter: var(--color-neutral-100);

  --color-information-dark: var(--color-blue-950);
  --color-information-base: var(--color-blue-500);
  --color-information-light: var(--color-blue-200);
  --color-information-lighter: var(--color-blue-50);

  --color-warning-dark: var(--color-orange-950);
  --color-warning-darker: var(--color-orange-700);
  --color-warning-base: var(--color-orange-500);
  --color-warning-light: var(--color-orange-200);
  --color-warning-lighter: var(--color-orange-50);
  --color-warning-alpha-10: var(--color-orange-alpha-10);

  --color-error-dark: var(--color-red-950);
  --color-error-darker: var(--color-red-700);
  --color-error-base: var(--color-red-500);
  --color-error-light: var(--color-red-200);
  --color-error-lighter: var(--color-red-50);
  --color-error-alpha-10: var(--color-red-alpha-10);

  --color-success-dark: var(--color-green-950);
  --color-success-darker: var(--color-green-700);
  --color-success-base: var(--color-green-500);
  --color-success-light: var(--color-green-200);
  --color-success-lighter: var(--color-green-50);
  /* The "done" marker: a filled circle carrying a glyph, so it answers to the
     3:1 icon floor — which \`success-base\` cannot give a white glyph (2.36:1 in
     light, 2.86:1 in dark). Light uses a deeper green under a white glyph
     (4.30:1); dark uses a lighter green under a dark glyph (10.89:1), which is
     how this theme already handles accents in dark mode. Unlike the
     \`-contrast\` pair above, this one is deliberately theme-aware: it is a
     dedicated surface rather than a label sitting on \`-base\`. */
  --color-success-solid: var(--color-green-700);
  --color-success-solid-contrast: var(--color-static-white);
  --color-success-alpha-10: var(--color-green-alpha-10);

  --color-away-dark: var(--color-yellow-950);
  --color-away-base: var(--color-yellow-500);
  --color-away-light: var(--color-yellow-200);
  --color-away-lighter: var(--color-yellow-50);

  --color-feature-dark: var(--color-purple-950);
  --color-feature-base: var(--color-purple-500);
  --color-feature-light: var(--color-purple-200);
  --color-feature-lighter: var(--color-purple-50);

  --color-verified-dark: var(--color-sky-950);
  --color-verified-base: var(--color-sky-500);
  --color-verified-light: var(--color-sky-200);
  --color-verified-lighter: var(--color-sky-50);

  --color-highlighted-dark: var(--color-pink-950);
  --color-highlighted-base: var(--color-pink-500);
  --color-highlighted-light: var(--color-pink-200);
  --color-highlighted-lighter: var(--color-pink-50);

  --color-stable-dark: var(--color-teal-950);
  --color-stable-base: var(--color-teal-500);
  --color-stable-light: var(--color-teal-200);
  --color-stable-lighter: var(--color-teal-50);

  /* Label and glyph colour for a *filled* status surface. The fill itself is
     unchanged — only the foreground moves. Orange and green keep white by design
     decision (2026-12-25), knowing it is below the 3:1 floor (warning 2.79:1,
     success 2.36:1). The lightest hues carry the dark label (away 1.82:1, teal
     1.89:1, verified 2.01:1 with white). Theme-invariant on purpose: the choice
     follows the fill's own lightness in both themes. */
  --color-error-contrast: var(--color-static-white);
  --color-information-contrast: var(--color-static-white);
  --color-feature-contrast: var(--color-static-white);
  --color-highlighted-contrast: var(--color-static-white);
  --color-faded-contrast: var(--color-static-white);
  --color-warning-contrast: var(--color-static-white);
  --color-success-contrast: var(--color-static-white);
  --color-away-contrast: var(--color-static-black);
  --color-verified-contrast: var(--color-static-black);
  --color-stable-contrast: var(--color-static-black);

  /* Chart colours, read off the Reporting Figma rather than the purple ramp
     above: these sit at hues 291-304 and no \`purple-*\` step matches them.
     1-5 are the segmented bar's ramp (Organization types, node 1:17110); a
     two-segment gauge pairs 2 and 5, not 1 and 2. 6-8 extend the gauge past
     two segments and have not been checked against a Figma node yet.
     Theme-invariant on purpose: a data colour keeps its meaning across themes. */
  --color-chart-1: oklch(0.388 0.205 291.115);
  --color-chart-2: oklch(0.46 0.228 292.77);
  --color-chart-3: oklch(0.656 0.133 300.933);
  --color-chart-4: oklch(0.769 0.073 302.967);
  --color-chart-5: oklch(0.871 0.031 304.221);
  --color-chart-6: oklch(0.811 0.101 293.571);
  --color-chart-7: oklch(0.894 0.055 293.283);
  --color-chart-8: oklch(0.943 0.028 294.588);
  /* Text on steps 2 to 5 of the segmented bar. Change them with the ramp. */
  --color-chart-2-contrast: var(--color-static-white);
  --color-chart-3-contrast: var(--color-static-white);
  --color-chart-4-contrast: var(--color-chart-1);
  --color-chart-5-contrast: var(--color-chart-1);
  /* The featured bucket's label pill, and the trend line. */
  --color-chart-highlight: var(--color-purple-700);
  --color-chart-highlight-bg: oklch(0.406 0.191 288.422 / 0.16);
  --color-chart-line: var(--color-purple-700);
  /* Unfeatured columns. Figma fills them with bg/weak-50, which disappears
     against the card; the owner portal moved them one step darker, and that
     value is kept here rather than our lighter bg-soft-200. */
  --color-chart-muted: oklch(0.918 0.009 264.52);
  /* KPI sparkline, by the trend's direction. The owner portal's values, which
     differ from Figma's success-base line; kept per the portal. Invariant. */
  --color-chart-trend-up: oklch(0.696 0.149 162.48);
  --color-chart-trend-down: oklch(0.637 0.208 25.331);
  /* #99A0AE, as the owner portal Reporting QA set it (HW-804). */
  --color-chart-trend-flat: var(--color-neutral-400);
  /* Region map, from the owner portal: dotted land, and markers drawn as a
     bg-white-0 disc ringed in stroke-soft-200 around a marker core. Hover
     turns ring and core to marker-active inside a marker-halo. */
  --color-chart-map-land: var(--color-neutral-300);
  --color-chart-marker: var(--color-neutral-400);
  --color-chart-marker-active: var(--color-purple-800);
  --color-chart-marker-halo: var(--color-blue-alpha-24);

  /* HapplyUI Typography System */

  --text-title-h1: 3.5rem;
  --text-title-h1--line-height: 4rem;
  --text-title-h1--letter-spacing: -0.01em;
  --text-title-h1--font-weight: 500;

  --text-title-h2: 3rem;
  --text-title-h2--line-height: 3.5rem;
  --text-title-h2--letter-spacing: -0.01em;
  --text-title-h2--font-weight: 500;

  --text-title-h3: 2.5rem;
  --text-title-h3--line-height: 3rem;
  --text-title-h3--letter-spacing: -0.01em;
  --text-title-h3--font-weight: 500;

  --text-title-h4: 2rem;
  --text-title-h4--line-height: 2.5rem;
  --text-title-h4--letter-spacing: -0.005em;
  --text-title-h4--font-weight: 500;

  --text-title-h5: 1.5rem;
  --text-title-h5--line-height: 2rem;
  --text-title-h5--letter-spacing: 0em;
  --text-title-h5--font-weight: 500;

  --text-title-h6: 1.25rem;
  --text-title-h6--line-height: 1.75rem;
  --text-title-h6--letter-spacing: 0em;
  --text-title-h6--font-weight: 500;

  --text-label-xl: 1.5rem;
  --text-label-xl--line-height: 2rem;
  --text-label-xl--letter-spacing: -0.015em;
  --text-label-xl--font-weight: 500;

  --text-label-lg: 1.125rem;
  --text-label-lg--line-height: 1.5rem;
  --text-label-lg--letter-spacing: -0.015em;
  --text-label-lg--font-weight: 500;

  --text-label-md: 1rem;
  --text-label-md--line-height: 1.5rem;
  --text-label-md--letter-spacing: -0.011em;
  --text-label-md--font-weight: 500;

  --text-label-sm: 0.875rem;
  --text-label-sm--line-height: 1.25rem;
  --text-label-sm--letter-spacing: -0.006em;
  --text-label-sm--font-weight: 500;

  --text-label-xs: 0.75rem;
  --text-label-xs--line-height: 1rem;
  --text-label-xs--letter-spacing: 0em;
  --text-label-xs--font-weight: 500;

  --text-label-2xs: 0.6875rem;
  --text-label-2xs--line-height: 1rem;
  --text-label-2xs--letter-spacing: 0em;
  --text-label-2xs--font-weight: 500;

  --text-paragraph-xl: 1.5rem;
  --text-paragraph-xl--line-height: 2rem;
  --text-paragraph-xl--letter-spacing: -0.015em;
  --text-paragraph-xl--font-weight: 400;

  --text-paragraph-lg: 1.125rem;
  --text-paragraph-lg--line-height: 1.5rem;
  --text-paragraph-lg--letter-spacing: -0.015em;
  --text-paragraph-lg--font-weight: 400;

  --text-paragraph-md: 1rem;
  --text-paragraph-md--line-height: 1.5rem;
  --text-paragraph-md--letter-spacing: -0.011em;
  --text-paragraph-md--font-weight: 400;

  --text-paragraph-sm: 0.875rem;
  --text-paragraph-sm--line-height: 1.25rem;
  --text-paragraph-sm--letter-spacing: -0.006em;
  --text-paragraph-sm--font-weight: 400;

  --text-paragraph-xs: 0.75rem;
  --text-paragraph-xs--line-height: 1rem;
  --text-paragraph-xs--letter-spacing: 0em;
  --text-paragraph-xs--font-weight: 400;

  --text-subheading-md: 1rem;
  --text-subheading-md--line-height: 1.5rem;
  --text-subheading-md--letter-spacing: 0.06em;
  --text-subheading-md--font-weight: 500;

  --text-subheading-sm: 0.875rem;
  --text-subheading-sm--line-height: 1.25rem;
  --text-subheading-sm--letter-spacing: 0.06em;
  --text-subheading-sm--font-weight: 500;

  --text-subheading-xs: 0.75rem;
  --text-subheading-xs--line-height: 1rem;
  --text-subheading-xs--letter-spacing: 0.04em;
  --text-subheading-xs--font-weight: 500;

  --text-subheading-2xs: 0.6875rem;
  --text-subheading-2xs--line-height: 0.75rem;
  --text-subheading-2xs--letter-spacing: 0.02em;
  --text-subheading-2xs--font-weight: 500;

  --text-doc-label: 1.125rem;
  --text-doc-label--line-height: 2rem;
  --text-doc-label--letter-spacing: -0.015em;
  --text-doc-label--font-weight: 500;

  --text-doc-paragraph: 1.125rem;
  --text-doc-paragraph--line-height: 2rem;
  --text-doc-paragraph--letter-spacing: -0.015em;
  --text-doc-paragraph--font-weight: 400;

  /* HapplyUI Shadow System */

  --shadow-regular-xs: 0 1px 2px 0 oklch(0.159 0.016 266.594 / 0.03);
  --shadow-regular-sm: 0 2px 4px oklch(0.226 0.002 247.936 / 0.04);
  --shadow-regular-md: 0 16px 32px -12px oklch(0.183 0.02 265.901 / 0.1);
  --shadow-regular-deep:
    0 0 0 1px oklch(0.183 0.02 265.901 / 0.04),
    0 1px 1px 0.5px oklch(0.183 0.02 265.901 / 0.04),
    0 3px 3px -1.5px oklch(0.183 0.02 265.901 / 0.02),
    0 6px 6px -3px oklch(0.183 0.02 265.901 / 0.04),
    0 12px 12px -6px oklch(0.183 0.02 265.901 / 0.04),
    0 24px 24px -12px oklch(0.183 0.02 265.901 / 0.04),
    0 48px 48px -24px oklch(0.183 0.02 265.901 / 0.04),
    inset 0 -1px 1px -0.5px oklch(0.183 0.02 265.901 / 0.06);

  /* Focus rings: 2px gap + 2px solid ring. Solid colors measure ≥3:1 against
     both page backgrounds (WCAG 1.4.11); the previous alpha-10/16 rings rendered
     at 1.1–1.4:1 and were effectively invisible. */
  --shadow-button-primary-focus:
    0 0 0 2px var(--color-bg-white-0), 0 0 0 4px var(--color-primary-base);
  --shadow-button-important-focus:
    0 0 0 2px var(--color-bg-white-0), 0 0 0 4px var(--color-neutral-500);
  --shadow-button-error-focus:
    0 0 0 2px var(--color-bg-white-0), 0 0 0 4px var(--color-error-base);
  --shadow-button-warning-focus:
    0 0 0 2px var(--color-bg-white-0), 0 0 0 4px var(--color-orange-600);
  --shadow-button-success-focus:
    0 0 0 2px var(--color-bg-white-0), 0 0 0 4px var(--color-green-700);

  --shadow-fancy-buttons-neutral:
    0 1px 2px 0 oklch(0.226 0.002 247.936 / 0.48),
    0 0 0 1px oklch(0.267 0.005 248.005);
  --shadow-fancy-buttons-primary:
    0 1px 2px 0 oklch(0.183 0.02 265.901 / 0.24),
    0 0 0 1px var(--color-primary-base);
  --shadow-fancy-buttons-error:
    0 1px 2px 0 oklch(0.183 0.02 265.901 / 0.24),
    0 0 0 1px var(--color-error-base);
  --shadow-fancy-buttons-stroke:
    0 1px 3px 0 oklch(0.183 0.02 265.901 / 0.12),
    0 0 0 1px var(--color-stroke-soft-200);

  --shadow-toggle-switch:
    0 6px 10px 0 oklch(0.183 0.02 265.901 / 0.06),
    0 2px 4px 0 oklch(0.183 0.02 265.901 / 0.03);
  --shadow-switch-thumb:
    0 4px 8px 0 oklch(0.226 0.002 247.936 / 0.06),
    0 2px 4px 0 oklch(0.183 0.02 265.901 / 0.08);
  --shadow-tooltip:
    0 12px 24px 0 oklch(0.183 0.02 265.901 / 0.06),
    0 1px 2px 0 oklch(0.183 0.02 265.901 / 0.03);

  --shadow-custom-xs:
    0 0 0 1px oklch(0.321 0 0 / 0.04), 0 4px 8px -2px oklch(0.321 0 0 / 0.06),
    0 2px 4px oklch(0.321 0 0 / 0.04), 0 1px 2px oklch(0.321 0 0 / 0.04),
    inset 0 -1px 1px -0.5px oklch(0.321 0 0 / 0.06);
  --shadow-custom-sm:
    0 0 0 1px oklch(0.321 0 0 / 0.04), 0 16px 8px -8px oklch(0.321 0 0 / 0.01),
    0 12px 6px -6px oklch(0.321 0 0 / 0.02),
    0 5px 5px -2.5px oklch(0.321 0 0 / 0.08),
    0 1px 3px -1.5px oklch(0.321 0 0 / 0.16),
    inset 0 -0.5px 0.5px oklch(0.321 0 0 / 0.08);
  --shadow-custom-md:
    0 0 0 1px oklch(0.321 0 0 / 0.04), 0 1px 1px 0.5px oklch(0.321 0 0 / 0.04),
    0 3px 3px -1.5px oklch(0.321 0 0 / 0.02),
    0 6px 6px -3px oklch(0.321 0 0 / 0.04),
    0 12px 12px -6px oklch(0.321 0 0 / 0.04),
    0 24px 24px -12px oklch(0.321 0 0 / 0.04),
    0 48px 48px -24px oklch(0.321 0 0 / 0.04),
    inset 0 -1px 1px -0.5px oklch(0.321 0 0 / 0.06);
  --shadow-custom-lg:
    0 0 0 1px oklch(0.321 0 0 / 0.04), 0 1px 1px 0.5px oklch(0.321 0 0 / 0.04),
    0 3px 3px -1.5px oklch(0.321 0 0 / 0.02),
    0 6px 6px -3px oklch(0.321 0 0 / 0.04),
    0 12px 12px -6px oklch(0.321 0 0 / 0.04),
    0 24px 24px -12px oklch(0.321 0 0 / 0.04),
    0 48px 48px -24px oklch(0.321 0 0 / 0.04),
    0 96px 96px -32px oklch(0.321 0 0 / 0.06),
    inset 0 -1px 1px -0.5px oklch(0.321 0 0 / 0.06);

  --shadow-complex-12:
    0 80px 80px -40px oklch(0.205 0 0 / 0.04),
    0 48px 48px -24px oklch(0.205 0 0 / 0.04);
  --shadow-complex:
    0 20px 20px -10px oklch(0.205 0 0 / 0.04),
    0 10px 10px -5px oklch(0.205 0 0 / 0.04),
    0 6px 6px -3px oklch(0.205 0 0 / 0.04),
    0 3px 3px -1.5px oklch(0.205 0 0 / 0.04),
    0 1px 1px -0.5px oklch(0.205 0 0 / 0.04), 0 0 0 1px oklch(0.205 0 0 / 0.08),
    0 -1px 1px -0.5px oklch(0.205 0 0 / 0.06) inset;
  --shadow-complex-2:
    0 10px 10px -5px oklch(0.205 0 0 / 0.02),
    0 6px 6px -3px oklch(0.205 0 0 / 0.04),
    0 3px 3px -1.5px oklch(0.205 0 0 / 0.04),
    0 1px 1px -0.5px oklch(0.205 0 0 / 0.04), 0 0 0 1px oklch(0.205 0 0 / 0.02);
  --shadow-complex-4:
    0 3px 3px -1.5px oklch(0.205 0 0 / 0.04),
    0 1px 1px -0.5px oklch(0.205 0 0 / 0.04), 0 0 0 1px oklch(0.205 0 0 / 0.02);
  --shadow-complex-5:
    0 0 6px 0 oklch(1 0 0 / 0.24) inset,
    0 40px 40px -20px oklch(0.205 0 0 / 0.06),
    0 10px 10px -5px oklch(0.205 0 0 / 0.06),
    0 6px 6px -3px oklch(0.205 0 0 / 0.04),
    0 3px 3px -1.5px oklch(0.205 0 0 / 0.04),
    0 1px 1px -0.5px oklch(0.205 0 0 / 0.04);
  --shadow-complex-6:
    0 40px 40px -20px oklch(0.205 0 0 / 0.06),
    0 10px 10px -5px oklch(0.205 0 0 / 0.06),
    0 6px 6px -3px oklch(0.205 0 0 / 0.04),
    0 3px 3px -1.5px oklch(0.205 0 0 / 0.04),
    0 1px 1px -0.5px oklch(0.205 0 0 / 0.04),
    0 0 6px 0 oklch(1 0 0 / 0.24) inset;
  --shadow-complex-7:
    0 1px 2px 0 oklch(0.183 0.02 265.901 / 0.24),
    0 0 0 1px var(--color-primary-base);
  --shadow-complex-8:
    0 20px 20px -10px oklch(0.205 0 0 / 0),
    0 10px 10px -5px oklch(0.205 0 0 / 0), 0 6px 6px -3px oklch(0.205 0 0 / 0),
    0 3px 3px -1.5px oklch(0.205 0 0 / 0),
    0 1px 1px -0.5px oklch(0.205 0 0 / 0), 0 0 0 1px oklch(0.205 0 0 / 0.08),
    0 -1px 1px -0.5px oklch(0.205 0 0 / 0.06) inset;
  --shadow-complex-9:
    0 80px 40px -20px oklch(0.205 0 0 / 0.06),
    0 40px 40px -20px oklch(0.205 0 0 / 0.06),
    0 10px 10px -5px oklch(0.205 0 0 / 0.06),
    0 6px 6px -3px oklch(0.205 0 0 / 0.04),
    0 3px 3px -1.5px oklch(0.205 0 0 / 0.04),
    0 1px 1px -0.5px oklch(0.205 0 0 / 0.04),
    0 0 6px 0 oklch(1 0 0 / 0.04) inset;
  --shadow-complex-10:
    0 3px 3px -1.5px oklch(0.205 0 0 / 0.04),
    0 1px 1px -0.5px oklch(0.205 0 0 / 0.04);
  --shadow-complex-11:
    0 -1px 1px -0.5px oklch(0.205 0 0 / 0.06) inset,
    0 20px 20px -10px oklch(0.205 0 0 / 0.04),
    0 10px 10px -5px oklch(0.205 0 0 / 0.04),
    0 6px 6px -3px oklch(0.205 0 0 / 0.04),
    0 3px 3px -1.5px oklch(0.205 0 0 / 0.04),
    0 1px 1px -0.5px oklch(0.205 0 0 / 0.04), 0 0 0 1px oklch(0.205 0 0 / 0.04);

  --shadow-custom-input:
    0 3px 3px -1.5px oklch(0.205 0 0 / 0.04),
    0 1px 1px -0.5px oklch(0.205 0 0 / 0.04), 0 0 0 1px oklch(0.205 0 0 / 0.08);
  --shadow-custom-input-2:
    0 3px 3px -1.5px oklch(0.205 0 0 / 0.04),
    0 1px 1px -0.5px oklch(0.205 0 0 / 0.04), 0 0 0 1px var(--color-bg-soft-200);
  --shadow-custom-input-4:
    0 3px 3px -1.5px oklch(0.205 0 0 / 0.06),
    0 1px 1px -0.5px oklch(0.205 0 0 / 0.06), 0 0 0 1px oklch(0.205 0 0 / 0.02);
  --shadow-custom-input-active:
    0 6px 6px -3px oklch(0.205 0 0 / 0.02),
    0 3px 3px -1.5px oklch(0.205 0 0 / 0.04),
    0 1px 1px -0.5px oklch(0.205 0 0 / 0.04),
    0 0 0 1.4px var(--color-primary-base);

  --shadow-gray-shadow: 0 0 0 1px oklch(0.205 0 0 / 0.08);

  /* Raised card (info-card): hairline ring + two depth layers on pure black */
  --shadow-card-raised:
    0 2px 5px -1px oklch(0 0 0 / 0.04), 0 12px 40px -8px oklch(0 0 0 / 0.08),
    0 0 0 1px var(--color-bg-white-0), 0 0 0 1.5px var(--color-neutral-alpha-10);

  /* Drop shadows (filter), for non-rectangular shapes such as status dots */
  --drop-shadow-regular-sm: 0 2px 4px oklch(0.226 0.002 247.936 / 0.04);

  /* HapplyUI Border Radius System */
  --radius-10: 0.625rem;
  --radius-20: 1.25rem;

  /* HapplyUI Animation System */
  --animate-accordion-down: accordion-down 0.2s ease-out;
  --animate-accordion-up: accordion-up 0.2s ease-out;
  --animate-shimmer: shimmer 2s infinite linear;
  --animate-indeterminate-slide: indeterminate-slide 2s linear infinite;
  /* Enter for a single item arriving on its own (a chat message, a new row).
     opacity + blur + translateY together, per better-ui/enter-exit.md — the
     blur is what stops it reading as a jump cut. */
  --animate-item-in: item-in 400ms ease-out both;
}

/* Dark Mode — prefers-color-scheme */
@media (prefers-color-scheme: dark) {
  /* \`.light\` opts out so an explicit light choice (e.g. next-themes) wins over the OS setting */
  :root:not(.light) {
    --color-bg-strong-950: var(--color-neutral-0);
    --color-bg-surface-800: var(--color-neutral-200);
    --color-bg-sub-300: var(--color-neutral-600);
    --color-bg-soft-200: var(--color-neutral-700);
    --color-bg-weak-50: var(--color-neutral-800);
    --color-bg-weak-25: var(--color-neutral-900);
    --color-bg-white-0: var(--color-neutral-950);

    --color-text-strong-950: var(--color-neutral-0);
    --color-text-sub-600: var(--color-neutral-400);
    --color-text-soft-400: var(--color-neutral-500);
    --color-text-disabled-300: var(--color-neutral-600);
    --color-text-white-0: var(--color-neutral-950);

    --color-stroke-strong-950: var(--color-neutral-0);
    --color-stroke-sub-300: var(--color-neutral-600);
    --color-stroke-soft-200: var(--color-neutral-800);
    --color-stroke-white-0: var(--color-neutral-950);
    --color-image-outline: oklch(1 0 0 / 0.1);
    --color-image-outline: oklch(1 0 0 / 0.1);

    --color-faded-dark: var(--color-neutral-300);
    --color-faded-base: var(--color-neutral-500);
    --color-faded-light: var(--color-neutral-alpha-24);
    --color-faded-lighter: var(--color-neutral-alpha-10);

    --color-information-dark: var(--color-blue-400);
    --color-information-base: var(--color-blue-500);
    --color-information-light: var(--color-blue-alpha-24);
    --color-information-lighter: var(--color-blue-alpha-16);

    --color-warning-dark: var(--color-orange-400);
    --color-warning-base: var(--color-orange-600);
    --color-warning-light: var(--color-orange-alpha-24);
    --color-warning-lighter: var(--color-orange-alpha-16);

    --color-error-dark: var(--color-red-400);
    --color-error-darker: var(--color-red-300);
    --color-error-base: var(--color-red-600);
    --color-error-light: var(--color-red-alpha-24);
    --color-error-lighter: var(--color-red-alpha-16);
    --color-error-alpha-10: var(--color-red-alpha-10);

    --color-success-dark: var(--color-green-400);
    --color-success-base: var(--color-green-600);
    --color-success-light: var(--color-green-alpha-16);
    --color-success-lighter: var(--color-green-alpha-10);
    --color-success-solid: var(--color-green-400);
    --color-success-solid-contrast: var(--color-static-black);

    --color-away-dark: var(--color-yellow-400);
    --color-away-base: var(--color-yellow-600);
    --color-away-light: var(--color-yellow-alpha-24);
    --color-away-lighter: var(--color-yellow-alpha-16);

    --color-feature-dark: var(--color-purple-400);
    --color-feature-base: var(--color-purple-500);
    --color-feature-light: var(--color-purple-alpha-24);
    --color-feature-lighter: var(--color-purple-alpha-16);

    --color-verified-dark: var(--color-sky-400);
    --color-verified-base: var(--color-sky-600);
    --color-verified-light: var(--color-sky-alpha-24);
    --color-verified-lighter: var(--color-sky-alpha-16);

    --color-highlighted-dark: var(--color-pink-400);
    --color-highlighted-base: var(--color-pink-600);
    --color-highlighted-light: var(--color-pink-alpha-24);
    --color-highlighted-lighter: var(--color-pink-alpha-16);

    --color-stable-dark: var(--color-teal-400);
    --color-stable-base: var(--color-teal-600);
    --color-stable-light: var(--color-teal-alpha-24);
    --color-stable-lighter: var(--color-teal-alpha-16);

    /* Dark mode keeps the purple accent (previously pointed at blue-400, which
       flipped the brand hue and left hover on purple-700). White label on
       purple-500 measures 4.79:1; hover purple-600 measures 6.24:1. */
    --color-primary-dark: var(--color-purple-700);
    --color-primary-darker: var(--color-purple-600);
    --color-primary-base: var(--color-purple-500);
    --color-primary-hover: var(--color-primary-darker);
    --color-primary-light: var(--color-purple-alpha-16);
    --color-primary-lighter: var(--color-purple-alpha-10);
    --color-primary-contrast: oklch(1 0 0);

    /* purple-700 measures 2.36:1 on the dark card: the pill label moves to
       purple-300 (6.00:1 on its pill) and the line to purple-400 (5.18:1). */
    --color-chart-highlight: var(--color-purple-300);
    --color-chart-highlight-bg: var(--color-purple-alpha-24);
    --color-chart-line: var(--color-purple-400);
    --color-chart-muted: var(--color-neutral-700);
    --color-chart-map-land: var(--color-neutral-700);
    --color-chart-marker: var(--color-neutral-500);
    --color-chart-marker-active: var(--color-purple-300);

    --color-overlay-gray: oklch(0.321 0 0 / 0.56);
    --color-overlay-slate: oklch(0.309 0.021 265.9 / 0.56);
    --color-overlay: var(--color-overlay-gray);

    --color-social-apple: oklch(1 0 0);
    --color-social-twitter: oklch(1 0 0);
    --color-social-github: oklch(1 0 0);
    --color-social-notion: oklch(1 0 0);
    --color-social-tidal: oklch(1 0 0);
    --color-social-amazon: oklch(1 0 0);
    --color-social-zendesk: oklch(1 0 0);

    --shadow-complex-12:
      0 80px 80px -40px oklch(0.205 0 0 / 0),
      0 48px 48px -24px oklch(0.205 0 0 / 0);
    --shadow-complex:
      0 20px 20px -10px oklch(0.205 0 0 / 0),
      0 10px 10px -5px oklch(0.205 0 0 / 0),
      0 6px 6px -3px oklch(0.205 0 0 / 0),
      0 3px 3px -1.5px oklch(0.205 0 0 / 0),
      0 1px 1px -0.5px oklch(0.205 0 0 / 0), 0 0 0 1px oklch(0.269 0 0),
      0 -1px 1px -0.5px oklch(0.205 0 0 / 0.04) inset;
    --shadow-complex-2:
      0 10px 10px -5px oklch(0.205 0 0 / 0),
      0 6px 6px -3px oklch(0.205 0 0 / 0),
      0 3px 3px -1.5px oklch(0.205 0 0 / 0),
      0 1px 1px -0.5px oklch(0.205 0 0 / 0), 0 0 0 1px oklch(0.205 0 0 / 0);
    --shadow-complex-4:
      0 3px 3px -1.5px oklch(0.205 0 0 / 0.04),
      0 1px 1px -0.5px oklch(0.205 0 0 / 0.04),
      0 0 0 1px oklch(0.205 0 0 / 0.02);
    --shadow-complex-5:
      0 0 6px 0 oklch(1 0 0 / 0.24) inset,
      0 40px 40px -20px oklch(0.205 0 0 / 0.04),
      0 10px 10px -5px oklch(0.205 0 0 / 0.04),
      0 6px 6px -3px oklch(0.205 0 0 / 0),
      0 3px 3px -1.5px oklch(0.205 0 0 / 0),
      0 1px 1px -0.5px oklch(0.205 0 0 / 0);
    --shadow-complex-6:
      0 40px 40px -20px oklch(0.205 0 0 / 0.04),
      0 10px 10px -5px oklch(0.205 0 0 / 0.04),
      0 6px 6px -3px oklch(0.205 0 0 / 0),
      0 3px 3px -1.5px oklch(0.205 0 0 / 0),
      0 1px 1px -0.5px oklch(0.205 0 0 / 0), 0 0 6px 0 oklch(1 0 0 / 0.24) inset;
    --shadow-complex-7:
      0 1px 2px 0 oklch(0.183 0.02 265.901 / 0.24),
      0 0 0 1px var(--color-primary-base);
    --shadow-complex-8:
      0 20px 20px -10px oklch(0.205 0 0 / 0.04),
      0 10px 10px -5px oklch(0.205 0 0 / 0.04),
      0 6px 6px -3px oklch(0.205 0 0 / 0.04),
      0 3px 3px -1.5px oklch(0.205 0 0 / 0.04),
      0 1px 1px -0.5px oklch(0.205 0 0 / 0.04),
      0 0 0 1px oklch(0.205 0 0 / 0.08),
      0 -1px 1px -0.5px oklch(0.205 0 0 / 0.06) inset;
    --shadow-complex-9:
      0 80px 40px -20px oklch(0.205 0 0 / 0.04),
      0 40px 40px -20px oklch(0.205 0 0 / 0.04),
      0 10px 10px -5px oklch(0.205 0 0 / 0.04),
      0 6px 6px -3px oklch(0.205 0 0 / 0),
      0 3px 3px -1.5px oklch(0.205 0 0 / 0),
      0 1px 1px -0.5px oklch(0.205 0 0 / 0), 0 0 6px 0 oklch(1 0 0 / 0.04) inset;
    --shadow-complex-10:
      0 3px 3px -1.5px oklch(0.205 0 0 / 0),
      0 1px 1px -0.5px oklch(0.205 0 0 / 0);
    --shadow-complex-11:
      0 -1px 1px -0.5px oklch(0.205 0 0 / 0.04) inset,
      0 20px 20px -10px oklch(0.205 0 0 / 0),
      0 10px 10px -5px oklch(0.205 0 0 / 0),
      0 6px 6px -3px oklch(0.205 0 0 / 0),
      0 3px 3px -1.5px oklch(0.205 0 0 / 0),
      0 1px 1px -0.5px oklch(0.205 0 0 / 0), 0 0 0 1px oklch(0.205 0 0 / 0);
    --shadow-custom-input:
      0 3px 3px -1.5px oklch(0.205 0 0 / 0),
      0 1px 1px -0.5px oklch(0.205 0 0 / 0), 0 0 0 1px oklch(0.269 0 0);
    --shadow-custom-input-2:
      0 3px 3px -1.5px oklch(0.205 0 0 / 0),
      0 1px 1px -0.5px oklch(0.205 0 0 / 0), 0 0 0 1px oklch(0.269 0 0);
    --shadow-custom-input-4:
      0 3px 3px -1.5px oklch(0.205 0 0 / 0.04),
      0 1px 1px -0.5px oklch(0.205 0 0 / 0.04), 0 0 0 1px oklch(0.205 0 0 / 0);
    --shadow-custom-input-active:
      0 6px 6px -3px oklch(0.205 0 0 / 0.02),
      0 3px 3px -1.5px oklch(0.205 0 0 / 0.04),
      0 1px 1px -0.5px oklch(0.205 0 0 / 0.04),
      0 0 0 1.4px var(--color-primary-base);
    --shadow-gray-shadow: 0 0 0 1px oklch(0.269 0 0);
  }
}

/* Class-based Dark Mode Support */
.dark {
  --color-bg-strong-950: var(--color-neutral-0);
  --color-bg-surface-800: var(--color-neutral-200);
  --color-bg-sub-300: var(--color-neutral-600);
  --color-bg-soft-200: var(--color-neutral-700);
  --color-bg-weak-50: var(--color-neutral-800);
  --color-bg-weak-25: var(--color-neutral-900);
  --color-bg-white-0: var(--color-neutral-950);

  --color-text-strong-950: var(--color-neutral-0);
  --color-text-sub-600: var(--color-neutral-400);
  --color-text-soft-400: var(--color-neutral-500);
  --color-text-disabled-300: var(--color-neutral-600);
  --color-text-white-0: var(--color-neutral-950);

  --color-stroke-strong-950: var(--color-neutral-0);
  --color-stroke-sub-300: var(--color-neutral-600);
  --color-stroke-soft-200: var(--color-neutral-800);
  --color-stroke-white-0: var(--color-neutral-950);
  --color-image-outline: oklch(1 0 0 / 0.1);

  --color-faded-dark: var(--color-neutral-300);
  --color-faded-base: var(--color-neutral-500);
  --color-faded-light: var(--color-neutral-alpha-24);
  --color-faded-lighter: var(--color-neutral-alpha-10);

  --color-information-dark: var(--color-blue-400);
  --color-information-base: var(--color-blue-500);
  --color-information-light: var(--color-blue-alpha-24);
  --color-information-lighter: var(--color-blue-alpha-16);

  --color-warning-dark: var(--color-orange-400);
  --color-warning-base: var(--color-orange-600);
  --color-warning-light: var(--color-orange-alpha-24);
  --color-warning-lighter: var(--color-orange-alpha-16);

  --color-error-dark: var(--color-red-400);
  --color-error-darker: var(--color-red-300);
  --color-error-base: var(--color-red-600);
  --color-error-light: var(--color-red-alpha-24);
  --color-error-lighter: var(--color-red-alpha-16);
  --color-error-alpha-10: var(--color-red-alpha-10);

  --color-success-dark: var(--color-green-400);
  --color-success-base: var(--color-green-600);
  --color-success-light: var(--color-green-alpha-16);
  --color-success-lighter: var(--color-green-alpha-10);
  --color-success-solid: var(--color-green-400);
  --color-success-solid-contrast: var(--color-static-black);

  --color-away-dark: var(--color-yellow-400);
  --color-away-base: var(--color-yellow-600);
  --color-away-light: var(--color-yellow-alpha-24);
  --color-away-lighter: var(--color-yellow-alpha-16);

  --color-feature-dark: var(--color-purple-400);
  --color-feature-base: var(--color-purple-500);
  --color-feature-light: var(--color-purple-alpha-24);
  --color-feature-lighter: var(--color-purple-alpha-16);

  --color-verified-dark: var(--color-sky-400);
  --color-verified-base: var(--color-sky-600);
  --color-verified-light: var(--color-sky-alpha-24);
  --color-verified-lighter: var(--color-sky-alpha-16);

  --color-highlighted-dark: var(--color-pink-400);
  --color-highlighted-base: var(--color-pink-600);
  --color-highlighted-light: var(--color-pink-alpha-24);
  --color-highlighted-lighter: var(--color-pink-alpha-16);

  --color-stable-dark: var(--color-teal-400);
  --color-stable-base: var(--color-teal-600);
  --color-stable-light: var(--color-teal-alpha-24);
  --color-stable-lighter: var(--color-teal-alpha-16);

  /* Dark mode keeps the purple accent (previously pointed at blue-400, which
     flipped the brand hue and left hover on purple-700). White label on
     purple-500 measures 4.79:1; hover purple-600 measures 6.24:1. */
  --color-primary-dark: var(--color-purple-700);
  --color-primary-darker: var(--color-purple-600);
  --color-primary-base: var(--color-purple-500);
  --color-primary-hover: var(--color-primary-darker);
  --color-primary-light: var(--color-purple-alpha-16);
  --color-primary-lighter: var(--color-purple-alpha-10);
  --color-primary-contrast: oklch(1 0 0);

  /* purple-700 measures 2.36:1 on the dark card: the pill label moves to
     purple-300 (6.00:1 on its pill) and the line to purple-400 (5.18:1). */
  --color-chart-highlight: var(--color-purple-300);
  --color-chart-highlight-bg: var(--color-purple-alpha-24);
  --color-chart-line: var(--color-purple-400);
  --color-chart-muted: var(--color-neutral-700);
  --color-chart-map-land: var(--color-neutral-700);
  --color-chart-marker: var(--color-neutral-500);
  --color-chart-marker-active: var(--color-purple-300);

  --color-overlay-gray: oklch(0.321 0 0 / 0.56);
  --color-overlay-slate: oklch(0.309 0.021 265.9 / 0.56);
  --color-overlay: var(--color-overlay-gray);

  --color-social-apple: oklch(1 0 0);
  --color-social-twitter: oklch(1 0 0);
  --color-social-github: oklch(1 0 0);
  --color-social-notion: oklch(1 0 0);
  --color-social-tidal: oklch(1 0 0);
  --color-social-amazon: oklch(1 0 0);
  --color-social-zendesk: oklch(1 0 0);

  --shadow-complex-12:
    0 80px 80px -40px oklch(0.205 0 0 / 0),
    0 48px 48px -24px oklch(0.205 0 0 / 0);
  --shadow-complex:
    0 20px 20px -10px oklch(0.205 0 0 / 0),
    0 10px 10px -5px oklch(0.205 0 0 / 0), 0 6px 6px -3px oklch(0.205 0 0 / 0),
    0 3px 3px -1.5px oklch(0.205 0 0 / 0),
    0 1px 1px -0.5px oklch(0.205 0 0 / 0), 0 0 0 1px oklch(0.269 0 0),
    0 -1px 1px -0.5px oklch(0.205 0 0 / 0.04) inset;
  --shadow-complex-2:
    0 10px 10px -5px oklch(0.205 0 0 / 0), 0 6px 6px -3px oklch(0.205 0 0 / 0),
    0 3px 3px -1.5px oklch(0.205 0 0 / 0),
    0 1px 1px -0.5px oklch(0.205 0 0 / 0), 0 0 0 1px oklch(0.205 0 0 / 0);
  --shadow-complex-4:
    0 3px 3px -1.5px oklch(0.205 0 0 / 0.04),
    0 1px 1px -0.5px oklch(0.205 0 0 / 0.04), 0 0 0 1px oklch(0.205 0 0 / 0.02);
  --shadow-complex-5:
    0 0 6px 0 oklch(1 0 0 / 0.24) inset,
    0 40px 40px -20px oklch(0.205 0 0 / 0.04),
    0 10px 10px -5px oklch(0.205 0 0 / 0.04),
    0 6px 6px -3px oklch(0.205 0 0 / 0), 0 3px 3px -1.5px oklch(0.205 0 0 / 0),
    0 1px 1px -0.5px oklch(0.205 0 0 / 0);
  --shadow-complex-6:
    0 40px 40px -20px oklch(0.205 0 0 / 0.04),
    0 10px 10px -5px oklch(0.205 0 0 / 0.04),
    0 6px 6px -3px oklch(0.205 0 0 / 0), 0 3px 3px -1.5px oklch(0.205 0 0 / 0),
    0 1px 1px -0.5px oklch(0.205 0 0 / 0), 0 0 6px 0 oklch(1 0 0 / 0.24) inset;
  --shadow-complex-7:
    0 1px 2px 0 oklch(0.183 0.02 265.901 / 0.24),
    0 0 0 1px var(--color-primary-base);
  --shadow-complex-8:
    0 20px 20px -10px oklch(0.205 0 0 / 0.04),
    0 10px 10px -5px oklch(0.205 0 0 / 0.04),
    0 6px 6px -3px oklch(0.205 0 0 / 0.04),
    0 3px 3px -1.5px oklch(0.205 0 0 / 0.04),
    0 1px 1px -0.5px oklch(0.205 0 0 / 0.04), 0 0 0 1px oklch(0.205 0 0 / 0.08),
    0 -1px 1px -0.5px oklch(0.205 0 0 / 0.06) inset;
  --shadow-complex-9:
    0 80px 40px -20px oklch(0.205 0 0 / 0.04),
    0 40px 40px -20px oklch(0.205 0 0 / 0.04),
    0 10px 10px -5px oklch(0.205 0 0 / 0.04),
    0 6px 6px -3px oklch(0.205 0 0 / 0), 0 3px 3px -1.5px oklch(0.205 0 0 / 0),
    0 1px 1px -0.5px oklch(0.205 0 0 / 0), 0 0 6px 0 oklch(1 0 0 / 0.04) inset;
  --shadow-complex-10:
    0 3px 3px -1.5px oklch(0.205 0 0 / 0), 0 1px 1px -0.5px oklch(0.205 0 0 / 0);
  --shadow-complex-11:
    0 -1px 1px -0.5px oklch(0.205 0 0 / 0.04) inset,
    0 20px 20px -10px oklch(0.205 0 0 / 0),
    0 10px 10px -5px oklch(0.205 0 0 / 0), 0 6px 6px -3px oklch(0.205 0 0 / 0),
    0 3px 3px -1.5px oklch(0.205 0 0 / 0),
    0 1px 1px -0.5px oklch(0.205 0 0 / 0), 0 0 0 1px oklch(0.205 0 0 / 0);
  --shadow-custom-input:
    0 3px 3px -1.5px oklch(0.205 0 0 / 0),
    0 1px 1px -0.5px oklch(0.205 0 0 / 0), 0 0 0 1px oklch(0.269 0 0);
  --shadow-custom-input-2:
    0 3px 3px -1.5px oklch(0.205 0 0 / 0),
    0 1px 1px -0.5px oklch(0.205 0 0 / 0), 0 0 0 1px oklch(0.269 0 0);
  --shadow-custom-input-4:
    0 3px 3px -1.5px oklch(0.205 0 0 / 0.04),
    0 1px 1px -0.5px oklch(0.205 0 0 / 0.04), 0 0 0 1px oklch(0.205 0 0 / 0);
  --shadow-custom-input-active:
    0 6px 6px -3px oklch(0.205 0 0 / 0.02),
    0 3px 3px -1.5px oklch(0.205 0 0 / 0.04),
    0 1px 1px -0.5px oklch(0.205 0 0 / 0.04),
    0 0 0 1.4px var(--color-primary-base);
  --shadow-gray-shadow: 0 0 0 1px oklch(0.269 0 0);
}

/* Keyframe Animations */
@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

@keyframes ping {
  75%,
  100% {
    transform: scale(2);
    opacity: 0;
  }
}

@keyframes pulse {
  50% {
    opacity: 0.5;
  }
}

@keyframes bounce {
  0%,
  100% {
    transform: translateY(-25%);
    animation-timing-function: cubic-bezier(0.8, 0, 1, 1);
  }
  50% {
    transform: none;
    animation-timing-function: cubic-bezier(0, 0, 0.2, 1);
  }
}

@property --radix-accordion-content-height {
  syntax: '<length>';
  inherits: false;
  initial-value: 0px;
}

@keyframes accordion-down {
  from {
    height: 0;
    opacity: 0;
  }
  to {
    height: var(--radix-accordion-content-height);
    opacity: 1;
  }
}

@keyframes accordion-up {
  from {
    height: var(--radix-accordion-content-height);
    opacity: 1;
  }
  to {
    height: 0;
    opacity: 0;
  }
}

@keyframes shimmer {
  0% {
    background-position: 200% 0;
  }
  100% {
    background-position: -200% 0;
  }
}

@keyframes item-in {
  from {
    opacity: 0;
    transform: translateY(12px);
    filter: blur(4px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
    filter: blur(0);
  }
}

@keyframes indeterminate-slide {
  0% {
    transform: translateX(-100%);
  }
  100% {
    transform: translateX(250%);
  }
}

/* A button that starts working: its label leaves upwards, the spinner and the
   word follow from below. */
@keyframes btn-label-out {
  from {
    opacity: 1;
    transform: none;
    filter: blur(0);
  }
  to {
    opacity: 0;
    transform: translateY(-70%);
    filter: blur(2px);
  }
}

@keyframes btn-busy-in {
  from {
    opacity: 0;
    transform: translateY(70%);
    filter: blur(2px);
  }
}

/* A digit that rolls up from the ones before it. */
@keyframes roll-in {
  from {
    transform: translateY(var(--roll-from));
  }
}

/* A message that takes its place under a field. */
@keyframes message-in {
  from {
    opacity: 0;
    transform: translateY(-4px);
  }
}

/* The three below are for buttons installed before the loading label changed. */
@keyframes btn-letter-out {
  0% {
    transform: translateY(0);
    opacity: 1;
    filter: blur(0px);
  }
  100% {
    transform: translateY(-80%);
    opacity: 0;
    filter: blur(5px);
  }
}

@keyframes btn-letter-in {
  0% {
    transform: translateY(60%);
    opacity: 0;
    filter: blur(5px);
  }
  100% {
    transform: translateY(0);
    opacity: 1;
    filter: blur(0px);
  }
}

@keyframes btn-fade-in {
  from {
    opacity: 0;
  }
  to {
    opacity: 1;
  }
}

@keyframes btn-dot-1 {
  0%,
  15% {
    opacity: 0;
  }
  20%,
  85% {
    opacity: 1;
  }
  92%,
  100% {
    opacity: 0;
  }
}

@keyframes btn-dot-2 {
  0%,
  35% {
    opacity: 0;
  }
  40%,
  85% {
    opacity: 1;
  }
  92%,
  100% {
    opacity: 0;
  }
}

@keyframes btn-dot-3 {
  0%,
  55% {
    opacity: 0;
  }
  60%,
  85% {
    opacity: 1;
  }
  92%,
  100% {
    opacity: 0;
  }
}

/* Theme switch. Colour transitions exist for pointer feedback, not for
   repainting the whole page: with ~50 surfaces each easing \`background-color\`
   over 200ms, a light/dark flip smears instead of landing. Setting
   \`data-theme-switching\` on <html> for one frame suppresses every transition so
   the new theme paints at once. \`next-themes\` does this itself via
   \`disableTransitionOnChange\`; this is the equivalent for Storybook and for any
   consumer that toggles \`.dark\` by hand — see \`withoutThemeTransitions()\`. */
[data-theme-switching],
[data-theme-switching] *,
[data-theme-switching] *::before,
[data-theme-switching] *::after {
  transition: none !important;
}

/* Reduced motion: users who asked for less motion get instant state changes.
   Durations are near-zero rather than \`none\` so animationend/transitionend
   still fire for code that waits on them. */
@media (prefers-reduced-motion: reduce) {
  *,
  *::before,
  *::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
    scroll-behavior: auto !important;
  }
}

/* HapplyUI Body Styles */
body {
  background: var(--color-bg-white-0);
  color: var(--color-text-strong-950);
  font-family: Inter, Arial, Helvetica, sans-serif;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
  margin: 0;
  padding: 0;
}
`;

/**
 * Tailwind CSS v3 theme template.
 * Defines CSS custom properties on :root (no @theme support in v3).
 * Typography, shadows, and radii are injected via tailwind.config.js extend.
 */
export const HAPPLY_THEME_V3 = `/* HapplyUI Design Tokens — https://ui.happly.cloud */
/* Tailwind CSS v3 theme — uses :root {} for CSS custom properties */
/* Colors are authored in oklch() (perceptual lightness, stable hue); the sRGB hex sources live in git history before 2026-09-03. */

:root {
  /* HapplyUI Raw Colors */
  --color-gray-950: oklch(0.205 0 0);
  --color-gray-900: oklch(0.226 0 0);
  --color-gray-800: oklch(0.269 0 0);
  --color-gray-700: oklch(0.321 0 0);
  --color-gray-600: oklch(0.475 0 0);
  --color-gray-500: oklch(0.583 0 0);
  --color-gray-400: oklch(0.715 0 0);
  --color-gray-300: oklch(0.861 0 0);
  --color-gray-200: oklch(0.94 0 0);
  --color-gray-100: oklch(0.97 0 0);
  --color-gray-50: oklch(0.976 0 0);
  --color-gray-0: oklch(1 0 0);
  --color-gray-alpha-24: oklch(0.715 0 0 / 0.24);
  --color-gray-alpha-16: oklch(0.715 0 0 / 0.16);
  --color-gray-alpha-10: oklch(0.715 0 0 / 0.1);

  --color-slate-950: oklch(0.183 0.02 265.901);
  --color-slate-900: oklch(0.224 0.02 271.699);
  --color-slate-800: oklch(0.266 0.021 272.978);
  --color-slate-700: oklch(0.309 0.021 265.9);
  --color-slate-600: oklch(0.46 0.024 267.038);
  --color-slate-500: oklch(0.569 0.021 265.87);
  --color-slate-400: oklch(0.705 0.022 264.425);
  --color-slate-300: oklch(0.853 0.014 262.375);
  --color-slate-200: oklch(0.943 0.006 264.532);
  --color-slate-100: oklch(0.969 0.005 247.877);
  --color-slate-50: oklch(0.975 0.005 258.325);
  --color-slate-0: oklch(1 0 0);
  --color-slate-alpha-24: oklch(0.705 0.022 264.425 / 0.24);
  --color-slate-alpha-16: oklch(0.705 0.022 264.425 / 0.16);
  --color-slate-alpha-10: oklch(0.705 0.022 264.425 / 0.1);

  --color-blue-950: oklch(0.294 0.122 267.322);
  --color-blue-900: oklch(0.355 0.155 266.831);
  --color-blue-800: oklch(0.414 0.184 266.759);
  --color-blue-700: oklch(0.471 0.213 266.518);
  --color-blue-600: oklch(0.531 0.221 267.254);
  --color-blue-500: oklch(0.555 0.245 266.681);
  --color-blue-400: oklch(0.636 0.195 264.293);
  --color-blue-300: oklch(0.789 0.106 263.433);
  --color-blue-200: oklch(0.871 0.063 264.173);
  --color-blue-100: oklch(0.912 0.042 266.321);
  --color-blue-50: oklch(0.958 0.02 267.289);
  --color-blue-alpha-24: oklch(0.591 0.222 268.05 / 0.24);
  --color-blue-alpha-16: oklch(0.591 0.222 268.05 / 0.16);
  --color-blue-alpha-10: oklch(0.591 0.222 268.05 / 0.1);

  --color-orange-950: oklch(0.399 0.101 48.316);
  --color-orange-900: oklch(0.486 0.126 47.846);
  --color-orange-800: oklch(0.56 0.147 47.403);
  --color-orange-700: oklch(0.611 0.162 47.433);
  --color-orange-600: oklch(0.651 0.174 46.946);
  --color-orange-500: oklch(0.706 0.187 47.139);
  --color-orange-400: oklch(0.798 0.132 53.127);
  --color-orange-300: oklch(0.857 0.09 55.291);
  --color-orange-200: oklch(0.911 0.054 55.248);
  --color-orange-100: oklch(0.941 0.036 56.461);
  --color-orange-50: oklch(0.971 0.017 56.195);
  --color-orange-alpha-24: oklch(0.706 0.187 47.139 / 0.24);
  --color-orange-alpha-16: oklch(0.706 0.187 47.139 / 0.16);
  --color-orange-alpha-10: oklch(0.706 0.187 47.139 / 0.1);

  --color-red-950: oklch(0.34 0.119 22.445);
  --color-red-900: oklch(0.415 0.149 22.795);
  --color-red-800: oklch(0.486 0.176 23.14);
  --color-red-700: oklch(0.556 0.204 23.58);
  --color-red-600: oklch(0.614 0.214 22.342);
  --color-red-500: oklch(0.647 0.229 22.467);
  --color-red-400: oklch(0.71 0.184 17.958);
  --color-red-300: oklch(0.787 0.125 14.778);
  --color-red-200: oklch(0.866 0.073 13.387);
  --color-red-100: oklch(0.909 0.047 13.202);
  --color-red-50: oklch(0.956 0.022 14.062);
  --color-red-alpha-24: oklch(0.647 0.229 22.467 / 0.24);
  --color-red-alpha-16: oklch(0.647 0.229 22.467 / 0.16);
  --color-red-alpha-10: oklch(0.647 0.229 22.467 / 0.1);

  --color-green-950: oklch(0.349 0.079 154.791);
  --color-green-900: oklch(0.446 0.1 155.105);
  --color-green-800: oklch(0.498 0.114 154.365);
  --color-green-700: oklch(0.564 0.136 153.547);
  --color-green-600: oklch(0.664 0.163 153.128);
  --color-green-500: oklch(0.714 0.176 153.079);
  --color-green-400: oklch(0.804 0.181 154.67);
  --color-green-300: oklch(0.863 0.125 158.943);
  --color-green-200: oklch(0.928 0.064 161.762);
  --color-green-100: oklch(0.944 0.037 168.375);
  --color-green-50: oklch(0.958 0.026 161.944);
  --color-green-alpha-24: oklch(0.714 0.176 153.079 / 0.24);
  --color-green-alpha-16: oklch(0.714 0.176 153.079 / 0.16);
  --color-green-alpha-10: oklch(0.714 0.176 153.079 / 0.1);

  --color-yellow-950: oklch(0.429 0.074 85.303);
  --color-yellow-900: oklch(0.529 0.096 83.72);
  --color-yellow-800: oklch(0.622 0.114 84.074);
  --color-yellow-700: oklch(0.712 0.132 83.916);
  --color-yellow-600: oklch(0.77 0.154 80.945);
  --color-yellow-500: oklch(0.812 0.162 81.39);
  --color-yellow-400: oklch(0.882 0.134 86.394);
  --color-yellow-300: oklch(0.916 0.097 87.443);
  --color-yellow-200: oklch(0.947 0.06 87.414);
  --color-yellow-100: oklch(0.956 0.049 86.351);
  --color-yellow-50: oklch(0.985 0.02 91.579);
  --color-yellow-alpha-24: oklch(0.853 0.148 84.851 / 0.24);
  --color-yellow-alpha-16: oklch(0.853 0.148 84.851 / 0.16);
  --color-yellow-alpha-10: oklch(0.853 0.148 84.851 / 0.1);

  --color-purple-950: oklch(0.319 0.144 289.084);
  --color-purple-900: oklch(0.348 0.161 289.053);
  --color-purple-800: oklch(0.406 0.191 288.422);
  --color-purple-700: oklch(0.461 0.221 287.917);
  --color-purple-600: oklch(0.516 0.229 287.659);
  --color-purple-500: oklch(0.577 0.229 289.43);
  --color-purple-400: oklch(0.639 0.191 289.189);
  --color-purple-300: oklch(0.734 0.148 289.747);
  --color-purple-200: oklch(0.838 0.088 291.662);
  --color-purple-100: oklch(0.892 0.058 292.836);
  --color-purple-50: oklch(0.949 0.027 295.052);
  --color-purple-alpha-24: oklch(0.562 0.229 289.038 / 0.24);
  --color-purple-alpha-16: oklch(0.562 0.229 289.038 / 0.16);
  --color-purple-alpha-10: oklch(0.562 0.229 289.038 / 0.1);

  --color-sky-950: oklch(0.392 0.075 236.055);
  --color-sky-900: oklch(0.48 0.093 235.814);
  --color-sky-800: oklch(0.562 0.111 236.066);
  --color-sky-700: oklch(0.642 0.128 236.607);
  --color-sky-600: oklch(0.709 0.135 235.612);
  --color-sky-500: oklch(0.772 0.138 234.449);
  --color-sky-400: oklch(0.807 0.118 232.325);
  --color-sky-300: oklch(0.861 0.085 231.043);
  --color-sky-200: oklch(0.914 0.052 229.66);
  --color-sky-100: oklch(0.942 0.035 229.292);
  --color-sky-50: oklch(0.971 0.017 230.901);
  --color-sky-alpha-24: oklch(0.772 0.138 234.449 / 0.24);
  --color-sky-alpha-16: oklch(0.772 0.138 234.449 / 0.16);
  --color-sky-alpha-10: oklch(0.772 0.138 234.449 / 0.1);

  --color-pink-950: oklch(0.35 0.125 355.629);
  --color-pink-900: oklch(0.428 0.156 355.931);
  --color-pink-800: oklch(0.501 0.184 356.427);
  --color-pink-700: oklch(0.573 0.213 356.923);
  --color-pink-600: oklch(0.632 0.225 355.629);
  --color-pink-500: oklch(0.685 0.224 354.107);
  --color-pink-400: oklch(0.727 0.198 352.257);
  --color-pink-300: oklch(0.799 0.138 349.335);
  --color-pink-200: oklch(0.874 0.082 347.884);
  --color-pink-100: oklch(0.915 0.054 346.622);
  --color-pink-50: oklch(0.959 0.025 348.503);
  --color-pink-alpha-24: oklch(0.685 0.224 354.107 / 0.24);
  --color-pink-alpha-16: oklch(0.685 0.224 354.107 / 0.16);
  --color-pink-alpha-10: oklch(0.685 0.224 354.107 / 0.1);

  --color-teal-950: oklch(0.356 0.059 181.4);
  --color-teal-900: oklch(0.455 0.074 182.3);
  --color-teal-800: oklch(0.508 0.084 181.839);
  --color-teal-700: oklch(0.577 0.099 181.424);
  --color-teal-600: oklch(0.679 0.117 181.077);
  --color-teal-500: oklch(0.779 0.136 180.353);
  --color-teal-400: oklch(0.815 0.132 182.056);
  --color-teal-300: oklch(0.874 0.099 184.315);
  --color-teal-200: oklch(0.933 0.053 186.012);
  --color-teal-100: oklch(0.956 0.045 186.114);
  --color-teal-50: oklch(0.971 0.024 187.33);
  --color-teal-alpha-24: oklch(0.779 0.136 180.353 / 0.24);
  --color-teal-alpha-16: oklch(0.779 0.136 180.353 / 0.16);
  --color-teal-alpha-10: oklch(0.779 0.136 180.353 / 0.1);

  --color-white-alpha-24: oklch(1 0 0 / 0.24);
  --color-white-alpha-16: oklch(1 0 0 / 0.16);
  --color-white-alpha-10: oklch(1 0 0 / 0.1);

  --color-black-alpha-24: oklch(0.205 0 0 / 0.24);
  --color-black-alpha-16: oklch(0.205 0 0 / 0.16);
  --color-black-alpha-10: oklch(0.205 0 0 / 0.1);

  /* HapplyUI Dynamic Neutral Colors */
  --color-neutral-950: var(--color-slate-950);
  --color-neutral-900: var(--color-slate-900);
  --color-neutral-800: var(--color-slate-800);
  --color-neutral-700: var(--color-slate-700);
  --color-neutral-600: var(--color-slate-600);
  --color-neutral-500: var(--color-slate-500);
  --color-neutral-400: var(--color-slate-400);
  --color-neutral-300: var(--color-slate-300);
  --color-neutral-200: var(--color-slate-200);
  --color-neutral-100: var(--color-slate-100);
  --color-neutral-50: var(--color-slate-50);
  --color-neutral-0: var(--color-slate-0);
  --color-neutral-alpha-24: var(--color-slate-alpha-24);
  --color-neutral-alpha-16: var(--color-slate-alpha-16);
  --color-neutral-alpha-10: var(--color-slate-alpha-10);

  /* HapplyUI Dynamic Primary Colors */
  --color-primary-50: var(--color-purple-50);
  --color-primary-100: var(--color-purple-100);
  --color-primary-200: var(--color-purple-200);
  --color-primary-300: var(--color-purple-300);
  --color-primary-400: var(--color-purple-400);
  --color-primary-500: var(--color-purple-500);
  --color-primary-600: var(--color-purple-600);
  --color-primary-700: var(--color-purple-700);
  --color-primary-800: var(--color-purple-800);
  --color-primary-900: var(--color-purple-900);
  --color-primary-950: var(--color-purple-950);
  --color-primary-dark: var(--color-purple-800);
  --color-primary-darker: var(--color-purple-700);
  --color-primary-base: var(--color-purple-500);
  /* Hover fill under primary-contrast text. ThemeProvider sets it per brand. */
  --color-primary-hover: var(--color-primary-darker);
  --color-primary-light: var(--color-purple-100);
  --color-primary-lighter: var(--color-purple-50);
  --color-primary-alpha-24: var(--color-purple-alpha-24);
  --color-primary-alpha-16: var(--color-purple-alpha-16);
  --color-primary-alpha-10: var(--color-purple-alpha-10);
  --color-primary-contrast: oklch(1 0 0);

  /* HapplyUI Social Colors */
  --color-social-apple: oklch(0 0 0);
  --color-social-twitter: oklch(0.067 0 0);
  --color-social-github: oklch(0.279 0.013 253.036);
  --color-social-notion: oklch(0.25 0.01 248.212);
  --color-social-tidal: oklch(0 0 0);
  --color-social-amazon: oklch(0.359 0.02 248.375);
  --color-social-zendesk: oklch(0.191 0.014 94.016);

  /* HapplyUI Overlay Colors */
  --color-overlay-gray: oklch(0.321 0 0 / 0.24);
  --color-overlay-slate: oklch(0.309 0.021 265.9 / 0.24);
  /* One overlay for every dialog: rgba(14, 18, 27, 0.24) (HW-756 U39). */
  --color-overlay: oklch(0.183 0.02 265.901 / 0.24);

  /* HapplyUI Semantic Colors */
  --color-static-black: var(--color-neutral-950);
  --color-static-white: var(--color-neutral-0);

  /* 1px hairline on images. Pure black/white only — a tinted neutral picks up
     the surface underneath and reads as dirt on the image edge. Declared as a
     token because Tailwind's \`dark:\` variant here is class-based, so
     \`dark:outline-white/10\` never fires under \`prefers-color-scheme\` alone. */
  --color-image-outline: oklch(0 0 0 / 0.1);

  --color-bg-strong-950: var(--color-neutral-950);
  --color-bg-surface-800: var(--color-neutral-800);
  --color-bg-sub-300: var(--color-neutral-300);
  --color-bg-soft-200: var(--color-neutral-200);
  --color-bg-weak-50: var(--color-neutral-50);
  --color-bg-weak-25: var(--color-neutral-50);
  --color-bg-white-0: var(--color-neutral-0);

  --color-text-strong-950: var(--color-neutral-950);
  --color-text-sub-600: var(--color-neutral-600);
  --color-text-soft-400: var(--color-neutral-400);
  /* #717784, not #CACFD8 (1.46:1 on #F5F7FA): disabled text must still
     read (HW-756 U29). Decoration uses soft-400, not this token. */
  --color-text-disabled-300: var(--color-neutral-500);
  --color-text-white-0: var(--color-neutral-0);

  --color-stroke-strong-950: var(--color-neutral-950);
  --color-stroke-sub-300: var(--color-neutral-300);
  --color-stroke-soft-200: var(--color-neutral-200);
  --color-stroke-white-0: var(--color-neutral-0);

  --color-faded-dark: var(--color-neutral-800);
  --color-faded-base: var(--color-neutral-500);
  --color-faded-light: var(--color-neutral-200);
  --color-faded-lighter: var(--color-neutral-100);

  --color-information-dark: var(--color-blue-950);
  --color-information-base: var(--color-blue-500);
  --color-information-light: var(--color-blue-200);
  --color-information-lighter: var(--color-blue-50);

  --color-warning-dark: var(--color-orange-950);
  --color-warning-darker: var(--color-orange-700);
  --color-warning-base: var(--color-orange-500);
  --color-warning-light: var(--color-orange-200);
  --color-warning-lighter: var(--color-orange-50);
  --color-warning-alpha-10: var(--color-orange-alpha-10);

  --color-error-dark: var(--color-red-950);
  --color-error-darker: var(--color-red-700);
  --color-error-base: var(--color-red-500);
  --color-error-light: var(--color-red-200);
  --color-error-lighter: var(--color-red-50);
  --color-error-alpha-10: var(--color-red-alpha-10);

  --color-success-dark: var(--color-green-950);
  --color-success-darker: var(--color-green-700);
  --color-success-base: var(--color-green-500);
  --color-success-light: var(--color-green-200);
  --color-success-lighter: var(--color-green-50);
  /* The "done" marker: a filled circle carrying a glyph, so it answers to the
     3:1 icon floor — which \`success-base\` cannot give a white glyph (2.36:1 in
     light, 2.86:1 in dark). Light uses a deeper green under a white glyph
     (4.30:1); dark uses a lighter green under a dark glyph (10.89:1), which is
     how this theme already handles accents in dark mode. Unlike the
     \`-contrast\` pair above, this one is deliberately theme-aware: it is a
     dedicated surface rather than a label sitting on \`-base\`. */
  --color-success-solid: var(--color-green-700);
  --color-success-solid-contrast: var(--color-static-white);
  --color-success-alpha-10: var(--color-green-alpha-10);

  --color-away-dark: var(--color-yellow-950);
  --color-away-base: var(--color-yellow-500);
  --color-away-light: var(--color-yellow-200);
  --color-away-lighter: var(--color-yellow-50);

  --color-feature-dark: var(--color-purple-950);
  --color-feature-base: var(--color-purple-500);
  --color-feature-light: var(--color-purple-200);
  --color-feature-lighter: var(--color-purple-50);

  --color-verified-dark: var(--color-sky-950);
  --color-verified-base: var(--color-sky-500);
  --color-verified-light: var(--color-sky-200);
  --color-verified-lighter: var(--color-sky-50);

  --color-highlighted-dark: var(--color-pink-950);
  --color-highlighted-base: var(--color-pink-500);
  --color-highlighted-light: var(--color-pink-200);
  --color-highlighted-lighter: var(--color-pink-50);

  --color-stable-dark: var(--color-teal-950);
  --color-stable-base: var(--color-teal-500);
  --color-stable-light: var(--color-teal-200);
  --color-stable-lighter: var(--color-teal-50);

  /* Label and glyph colour for a *filled* status surface. The fill itself is
     unchanged — only the foreground moves. Orange and green keep white by design
     decision (2026-12-25), knowing it is below the 3:1 floor (warning 2.79:1,
     success 2.36:1). The lightest hues carry the dark label (away 1.82:1, teal
     1.89:1, verified 2.01:1 with white). Theme-invariant on purpose: the choice
     follows the fill's own lightness in both themes. */
  --color-error-contrast: var(--color-static-white);
  --color-information-contrast: var(--color-static-white);
  --color-feature-contrast: var(--color-static-white);
  --color-highlighted-contrast: var(--color-static-white);
  --color-faded-contrast: var(--color-static-white);
  --color-warning-contrast: var(--color-static-white);
  --color-success-contrast: var(--color-static-white);
  --color-away-contrast: var(--color-static-black);
  --color-verified-contrast: var(--color-static-black);
  --color-stable-contrast: var(--color-static-black);

  /* Chart colours, read off the Reporting Figma rather than the purple ramp
     above: these sit at hues 291-304 and no \`purple-*\` step matches them.
     1-5 are the segmented bar's ramp (Organization types, node 1:17110); a
     two-segment gauge pairs 2 and 5, not 1 and 2. 6-8 extend the gauge past
     two segments and have not been checked against a Figma node yet.
     Theme-invariant on purpose: a data colour keeps its meaning across themes. */
  --color-chart-1: oklch(0.388 0.205 291.115);
  --color-chart-2: oklch(0.46 0.228 292.77);
  --color-chart-3: oklch(0.656 0.133 300.933);
  --color-chart-4: oklch(0.769 0.073 302.967);
  --color-chart-5: oklch(0.871 0.031 304.221);
  --color-chart-6: oklch(0.811 0.101 293.571);
  --color-chart-7: oklch(0.894 0.055 293.283);
  --color-chart-8: oklch(0.943 0.028 294.588);
  /* Text on steps 2 to 5 of the segmented bar. Change them with the ramp. */
  --color-chart-2-contrast: var(--color-static-white);
  --color-chart-3-contrast: var(--color-static-white);
  --color-chart-4-contrast: var(--color-chart-1);
  --color-chart-5-contrast: var(--color-chart-1);
  /* The featured bucket's label pill, and the trend line. */
  --color-chart-highlight: var(--color-purple-700);
  --color-chart-highlight-bg: oklch(0.406 0.191 288.422 / 0.16);
  --color-chart-line: var(--color-purple-700);
  /* Unfeatured columns. Figma fills them with bg/weak-50, which disappears
     against the card; the owner portal moved them one step darker, and that
     value is kept here rather than our lighter bg-soft-200. */
  --color-chart-muted: oklch(0.918 0.009 264.52);
  /* KPI sparkline, by the trend's direction. The owner portal's values, which
     differ from Figma's success-base line; kept per the portal. Invariant. */
  --color-chart-trend-up: oklch(0.696 0.149 162.48);
  --color-chart-trend-down: oklch(0.637 0.208 25.331);
  /* #99A0AE, as the owner portal Reporting QA set it (HW-804). */
  --color-chart-trend-flat: var(--color-neutral-400);
  /* Region map, from the owner portal: dotted land, and markers drawn as a
     bg-white-0 disc ringed in stroke-soft-200 around a marker core. Hover
     turns ring and core to marker-active inside a marker-halo. */
  --color-chart-map-land: var(--color-neutral-300);
  --color-chart-marker: var(--color-neutral-400);
  --color-chart-marker-active: var(--color-purple-800);
  --color-chart-marker-halo: var(--color-blue-alpha-24);
}

.dark {
  --color-bg-strong-950: var(--color-neutral-0);
  --color-bg-surface-800: var(--color-neutral-200);
  --color-bg-sub-300: var(--color-neutral-600);
  --color-bg-soft-200: var(--color-neutral-700);
  --color-bg-weak-50: var(--color-neutral-800);
  --color-bg-weak-25: var(--color-neutral-900);
  --color-bg-white-0: var(--color-neutral-950);

  --color-text-strong-950: var(--color-neutral-0);
  --color-text-sub-600: var(--color-neutral-400);
  --color-text-soft-400: var(--color-neutral-500);
  --color-text-disabled-300: var(--color-neutral-600);
  --color-text-white-0: var(--color-neutral-950);

  --color-stroke-strong-950: var(--color-neutral-0);
  --color-stroke-sub-300: var(--color-neutral-600);
  --color-stroke-soft-200: var(--color-neutral-800);
  --color-stroke-white-0: var(--color-neutral-950);
  --color-image-outline: oklch(1 0 0 / 0.1);

  --color-faded-dark: var(--color-neutral-300);
  --color-faded-base: var(--color-neutral-500);
  --color-faded-light: var(--color-neutral-alpha-24);
  --color-faded-lighter: var(--color-neutral-alpha-10);

  --color-information-dark: var(--color-blue-400);
  --color-information-base: var(--color-blue-500);
  --color-information-light: var(--color-blue-alpha-24);
  --color-information-lighter: var(--color-blue-alpha-16);

  --color-warning-dark: var(--color-orange-400);
  --color-warning-base: var(--color-orange-600);
  --color-warning-light: var(--color-orange-alpha-24);
  --color-warning-lighter: var(--color-orange-alpha-16);

  --color-error-dark: var(--color-red-400);
  --color-error-darker: var(--color-red-300);
  --color-error-base: var(--color-red-600);
  --color-error-light: var(--color-red-alpha-24);
  --color-error-lighter: var(--color-red-alpha-16);
  --color-error-alpha-10: var(--color-red-alpha-10);

  --color-success-dark: var(--color-green-400);
  --color-success-base: var(--color-green-600);
  --color-success-light: var(--color-green-alpha-16);
  --color-success-lighter: var(--color-green-alpha-10);
  --color-success-solid: var(--color-green-400);
  --color-success-solid-contrast: var(--color-static-black);

  --color-away-dark: var(--color-yellow-400);
  --color-away-base: var(--color-yellow-600);
  --color-away-light: var(--color-yellow-alpha-24);
  --color-away-lighter: var(--color-yellow-alpha-16);

  --color-feature-dark: var(--color-purple-400);
  --color-feature-base: var(--color-purple-500);
  --color-feature-light: var(--color-purple-alpha-24);
  --color-feature-lighter: var(--color-purple-alpha-16);

  --color-verified-dark: var(--color-sky-400);
  --color-verified-base: var(--color-sky-600);
  --color-verified-light: var(--color-sky-alpha-24);
  --color-verified-lighter: var(--color-sky-alpha-16);

  --color-highlighted-dark: var(--color-pink-400);
  --color-highlighted-base: var(--color-pink-600);
  --color-highlighted-light: var(--color-pink-alpha-24);
  --color-highlighted-lighter: var(--color-pink-alpha-16);

  --color-stable-dark: var(--color-teal-400);
  --color-stable-base: var(--color-teal-600);
  --color-stable-light: var(--color-teal-alpha-24);
  --color-stable-lighter: var(--color-teal-alpha-16);

  /* Dark mode keeps the purple accent and a white label (4.79:1 on purple-500,
     6.24:1 on the purple-600 hover); matches happly-theme.css. */
  --color-primary-dark: var(--color-purple-700);
  --color-primary-darker: var(--color-purple-600);
  --color-primary-base: var(--color-purple-500);
  --color-primary-hover: var(--color-primary-darker);
  --color-primary-light: var(--color-purple-alpha-16);
  --color-primary-lighter: var(--color-purple-alpha-10);
  --color-primary-contrast: oklch(1 0 0);

  /* purple-700 measures 2.36:1 on the dark card: the pill label moves to
     purple-300 (6.00:1 on its pill) and the line to purple-400 (5.18:1). */
  --color-chart-highlight: var(--color-purple-300);
  --color-chart-highlight-bg: var(--color-purple-alpha-24);
  --color-chart-line: var(--color-purple-400);
  --color-chart-muted: var(--color-neutral-700);
  --color-chart-map-land: var(--color-neutral-700);
  --color-chart-marker: var(--color-neutral-500);
  --color-chart-marker-active: var(--color-purple-300);

  --color-overlay-gray: oklch(0.321 0 0 / 0.56);
  --color-overlay-slate: oklch(0.309 0.021 265.9 / 0.56);
  --color-overlay: var(--color-overlay-gray);

  --color-social-apple: oklch(1 0 0);
  --color-social-twitter: oklch(1 0 0);
  --color-social-github: oklch(1 0 0);
  --color-social-notion: oklch(1 0 0);
  --color-social-tidal: oklch(1 0 0);
  --color-social-amazon: oklch(1 0 0);
  --color-social-zendesk: oklch(1 0 0);
}

@property --radix-accordion-content-height {
  syntax: '<length>';
  inherits: false;
  initial-value: 0px;
}

@keyframes accordion-down {
  from {
    height: 0;
    opacity: 0;
  }
  to {
    height: var(--radix-accordion-content-height);
    opacity: 1;
  }
}

@keyframes accordion-up {
  from {
    height: var(--radix-accordion-content-height);
    opacity: 1;
  }
  to {
    height: 0;
    opacity: 0;
  }
}

@keyframes item-in {
  from {
    opacity: 0;
    transform: translateY(12px);
    filter: blur(4px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
    filter: blur(0);
  }
}

@keyframes shimmer {
  0% {
    background-position: 200% 0;
  }
  100% {
    background-position: -200% 0;
  }
}

/* A button that starts working: its label leaves upwards, the spinner and the
   word follow from below. */
@keyframes btn-label-out {
  from {
    opacity: 1;
    transform: none;
    filter: blur(0);
  }
  to {
    opacity: 0;
    transform: translateY(-70%);
    filter: blur(2px);
  }
}

@keyframes btn-busy-in {
  from {
    opacity: 0;
    transform: translateY(70%);
    filter: blur(2px);
  }
}

/* A digit that rolls up from the ones before it. */
@keyframes roll-in {
  from {
    transform: translateY(var(--roll-from));
  }
}

/* A message that takes its place under a field. */
@keyframes message-in {
  from {
    opacity: 0;
    transform: translateY(-4px);
  }
}

/* The three below are for buttons installed before the loading label changed. */
@keyframes btn-letter-out {
  0% {
    transform: translateY(0);
    opacity: 1;
    filter: blur(0px);
  }
  100% {
    transform: translateY(-80%);
    opacity: 0;
    filter: blur(5px);
  }
}

@keyframes btn-letter-in {
  0% {
    transform: translateY(60%);
    opacity: 0;
    filter: blur(5px);
  }
  100% {
    transform: translateY(0);
    opacity: 1;
    filter: blur(0px);
  }
}

@keyframes btn-fade-in {
  from {
    opacity: 0;
  }
  to {
    opacity: 1;
  }
}

@keyframes btn-dot-1 {
  0%,
  15% {
    opacity: 0;
  }
  20%,
  85% {
    opacity: 1;
  }
  92%,
  100% {
    opacity: 0;
  }
}

@keyframes btn-dot-2 {
  0%,
  35% {
    opacity: 0;
  }
  40%,
  85% {
    opacity: 1;
  }
  92%,
  100% {
    opacity: 0;
  }
}

@keyframes btn-dot-3 {
  0%,
  55% {
    opacity: 0;
  }
  60%,
  85% {
    opacity: 1;
  }
  92%,
  100% {
    opacity: 0;
  }
}

/* Theme switch. Colour transitions exist for pointer feedback, not for
   repainting the whole page: with ~50 surfaces each easing \`background-color\`
   over 200ms, a light/dark flip smears instead of landing. Setting
   \`data-theme-switching\` on <html> for one frame suppresses every transition so
   the new theme paints at once. \`next-themes\` does this itself via
   \`disableTransitionOnChange\`; this is the equivalent for Storybook and for any
   consumer that toggles \`.dark\` by hand — see \`withoutThemeTransitions()\`. */
[data-theme-switching],
[data-theme-switching] *,
[data-theme-switching] *::before,
[data-theme-switching] *::after {
  transition: none !important;
}

/* Reduced motion: users who asked for less motion get instant state changes.
   Durations are near-zero rather than \`none\` so animationend/transitionend
   still fire for code that waits on them. */
@media (prefers-reduced-motion: reduce) {
  *,
  *::before,
  *::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
    scroll-behavior: auto !important;
  }
}

body {
  background: var(--color-bg-white-0);
  color: var(--color-text-strong-950);
  font-family: Inter, Arial, Helvetica, sans-serif;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
  margin: 0;
  padding: 0;
}
`;

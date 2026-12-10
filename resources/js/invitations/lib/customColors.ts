import type { CustomColors } from '../types/invitation';

/**
 * Applies the colors the admin picked for an invitation (the `colors` of its `invitation` prop) to the page. A custom
 * primary gives the root element a data-custom-colors attribute and the --brand and --brand-foreground variables, from
 * which styles/custom-colors.css derives every template's primary and its shades; a custom tone of the dark bands gives
 * it data-custom-dark and --brand-dark, from which the same file derives --dark-from, --dark-to and the envelope's
 * background. On <html> they reach every page of the invitation (the printables too) without each template's wrapper
 * knowing about them. Pages without an invitation (404, 410) clear them.
 */
export function applyCustomColors(pageProps: Record<string, unknown>) {
  const colors = (pageProps.invitation as { colors?: CustomColors | null } | undefined)?.colors;
  const root = document.documentElement;

  if (colors?.primary && colors.primaryForeground) {
    root.dataset.customColors = '';
    root.style.setProperty('--brand', colors.primary);
    root.style.setProperty('--brand-foreground', colors.primaryForeground);
  } else {
    delete root.dataset.customColors;
    root.style.removeProperty('--brand');
    root.style.removeProperty('--brand-foreground');
  }

  if (colors?.dark) {
    root.dataset.customDark = '';
    root.style.setProperty('--brand-dark', colors.dark);
  } else {
    delete root.dataset.customDark;
    root.style.removeProperty('--brand-dark');
  }
}

/**
 * Adds a template's Google Fonts stylesheet to the page, once. The root view only loads the fonts of the page it was
 * rendered for (see InvitationFontService), so a visit within the app to another template's page loads its own first.
 */
export function loadTemplateFonts(url: string) {
  const isLoaded = [...document.querySelectorAll<HTMLLinkElement>('link[rel="stylesheet"]')].some((link) => link.href === url);

  if (isLoaded) return;

  const link = document.createElement('link');
  link.rel = 'stylesheet';
  link.href = url;
  document.head.appendChild(link);
}

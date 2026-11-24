export type SiteLang = 'VI' | 'EN' | 'SCN';

export const SITE_LANG_ORDER: readonly SiteLang[] = ['VI', 'EN', 'SCN'];

export function isSiteLang(value: unknown): value is SiteLang {
  return value === 'VI' || value === 'EN' || value === 'SCN';
}

export function getNextSiteLang(current: SiteLang): SiteLang {
  const idx = SITE_LANG_ORDER.indexOf(current);
  return SITE_LANG_ORDER[(idx + 1) % SITE_LANG_ORDER.length];
}

export function getSiteLangSwitchTitle(current: SiteLang): string {
  const next = getNextSiteLang(current);
  if (next === 'EN') return 'Switch to English';
  if (next === 'SCN') return 'Switch to Simplified Chinese (SCN)';
  return 'Chuyển sang Tiếng Việt';
}

/**
 * Fallback UI language for sections that only have VI / EN copy:
 * SCN falls back to EN while keeping SCN active for supported story content.
 */
export function toUiLang(lang: SiteLang): 'VI' | 'EN' {
  return lang === 'VI' ? 'VI' : 'EN';
}

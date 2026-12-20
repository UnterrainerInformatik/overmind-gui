// The GUI language in one place (openspec change
// `accessible-controls-and-locale`, design decision 6): the i18n locale, the
// language of Vuetify's built-in texts, the document's `lang` and the stored
// choice always change together.

export const LANGUAGE_STORAGE_KEY = 'languageKey'
export const DEFAULT_LANGUAGE = 'de'

interface I18nLike {
  locale: string;
  messages?: Record<string, unknown>;
}

interface VuetifyLike {
  framework: { lang: { current: string } };
}

let i18nRef: I18nLike | null = null
let vuetifyRef: VuetifyLike | null = null

/** Called once in main.ts, before the app is mounted. */
export function bindLanguage (i18n: I18nLike, vuetify: VuetifyLike): void {
  i18nRef = i18n
  vuetifyRef = vuetify
}

function storage (): Storage | null {
  try {
    return window.localStorage
  } catch (e) {
    return null
  }
}

/** The stored language, or `de` when none is stored or it is unknown. */
export function storedLanguage (): string {
  const store = storage()
  const lang = store ? store.getItem(LANGUAGE_STORAGE_KEY) : null
  if (lang && (!i18nRef || !i18nRef.messages || lang in i18nRef.messages)) {
    return lang
  }
  return DEFAULT_LANGUAGE
}

/** Sets the GUI language everywhere; `store` false only applies it. */
export function setLanguage (lang: string, store = true): void {
  if (i18nRef) {
    i18nRef.locale = lang
  }
  if (vuetifyRef) {
    vuetifyRef.framework.lang.current = lang
  }
  if (typeof document !== 'undefined') {
    document.documentElement.lang = lang
  }
  if (store) {
    const s = storage()
    if (s) {
      s.setItem(LANGUAGE_STORAGE_KEY, lang)
    }
  }
}

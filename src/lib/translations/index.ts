import { defineI18n } from 'sveltekit-i18n/kit'

export const config = {
  initLocale: 'en',
  fallbackLocale: 'en',
  loaders: [
    {
      locale: ['en', 'fr'],
      namespace: 'common',
      loader: async ({ locale }: { locale: string }) =>
        (await import(`./locales/${locale}.json`)).default
    }
  ]
}

function queryLanguage(url: URL): string | null {
  try {
    return url.searchParams.get('queryLanguage')
  } catch {
    // SvelteKit throws on searchParams for prerendered pages, in dev as well as at build time.
    return null
  }
}

// Resolution order: ?queryLanguage → `lang` cookie → Accept-Language → initLocale.
export const { handle, load, use, get } = defineI18n(config, {
  preferredLocale: (event) => queryLanguage(event.url) ?? event.cookies?.get('lang')
})

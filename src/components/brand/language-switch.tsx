import { GlobeIcon } from 'lucide-react'
import { useI18n } from '@/lib/i18n'
import { cn } from '@/lib/utils'
import type { Locale } from '@/types'

const LOCALES: Locale[] = ['en', 'rw']

interface LanguageSwitchProps {
  /**
   * full (default): a pill with the globe and both codes, the current one gold-soft and bold.
   * compact: one 40px pill with the globe and the current code; a tap switches to the other
   * language (mobile headers, tablet top nav).
   */
  variant?: 'full' | 'compact'
  className?: string
}

/** EN/RW switch. Writes the locale to the persisted store through the i18n provider. */
function LanguageSwitch({ variant = 'full', className }: LanguageSwitchProps) {
  const { t, locale, setLocale } = useI18n()
  const switchLabel = (target: Locale) =>
    target === 'en' ? t('shell.language.switchToEnglish') : t('shell.language.switchToKinyarwanda')

  if (variant === 'compact') {
    const other: Locale = locale === 'en' ? 'rw' : 'en'
    return (
      <button
        type="button"
        data-slot="language-switch"
        onClick={() => setLocale(other)}
        aria-label={switchLabel(other)}
        className={cn(
          'relative inline-flex h-10 shrink-0 cursor-pointer items-center gap-1.5 rounded-btn bg-surface px-3 text-sm font-semibold text-ink-2 shadow-xs ring-1 ring-line-strong ring-inset',
          'transition-colors duration-100 ease-linear hover:bg-surface-2 hover:text-ink',
          'after:absolute after:inset-x-0 after:-inset-y-0.5',
          className,
        )}
      >
        <GlobeIcon aria-hidden="true" strokeWidth={2} className="size-4 text-gray-400" />
        <span lang={locale}>{t(`common.languageShort.${locale}`)}</span>
      </button>
    )
  }

  return (
    <div
      role="group"
      aria-label={t('a11y.selectLanguage')}
      data-slot="language-switch"
      className={cn(
        'inline-flex h-10 shrink-0 items-center gap-0.5 rounded-btn bg-surface p-1 pl-2.5 shadow-xs ring-1 ring-line-strong ring-inset',
        className,
      )}
    >
      <GlobeIcon aria-hidden="true" strokeWidth={2} className="mr-0.5 size-4 text-gray-400" />
      {LOCALES.map((code) => {
        const current = code === locale
        return (
          <button
            key={code}
            type="button"
            lang={code}
            aria-pressed={current}
            aria-label={switchLabel(code)}
            onClick={() => setLocale(code)}
            className={cn(
              'relative inline-flex h-8 min-w-10 cursor-pointer items-center justify-center rounded-md px-2 text-sm font-semibold',
              'transition-colors duration-100 ease-linear after:absolute after:inset-x-0 after:-inset-y-1.5',
              current
                ? 'bg-solid text-white'
                : 'text-ink-3 hover:bg-surface-2 hover:text-ink',
            )}
          >
            {t(`common.languageShort.${code}`)}
          </button>
        )
      })}
    </div>
  )
}

export { LanguageSwitch, type LanguageSwitchProps }

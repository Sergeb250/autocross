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
          'relative inline-flex h-10 shrink-0 items-center gap-1.5 rounded-full border border-line bg-surface px-3 text-small font-bold text-ink',
          'transition-colors duration-200 ease-out hover:border-gold active:bg-gold-soft',
          'after:absolute after:inset-x-0 after:-inset-y-0.5',
          className,
        )}
      >
        <GlobeIcon aria-hidden="true" strokeWidth={1.75} className="size-4 text-gold-ink" />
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
        'inline-flex h-10 shrink-0 items-center gap-0.5 rounded-full border border-line bg-surface pr-0.75 pl-2.5',
        className,
      )}
    >
      <GlobeIcon aria-hidden="true" strokeWidth={1.75} className="mr-0.5 size-4 text-gold-ink" />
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
              'relative inline-flex h-8 min-w-10 items-center justify-center rounded-full border px-2 text-small',
              'transition-colors duration-200 ease-out after:absolute after:inset-x-0 after:-inset-y-1.5',
              current
                ? 'border-gold bg-gold-soft font-bold text-gold-ink'
                : 'border-transparent font-semibold text-muted hover:text-ink active:bg-gold-soft',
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

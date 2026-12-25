import PageHeader from '../../components/ui/PageHeader'
import type { CurrencyCode } from '../../domain/money/money.types'
import type { Preferences, ThemePreference } from '../../domain/preferences/preferences.types'

interface SettingsPageProps {
  preferences: Preferences
  currency: CurrencyCode | null
  warning: string | null
  onThemeChange: (theme: ThemePreference) => Promise<boolean>
}

const themeOptions: { value: ThemePreference; label: string; description: string }[] = [
  {
    value: 'light',
    label: 'Light',
    description: 'Always use the light appearance.',
  },
  {
    value: 'dark',
    label: 'Dark',
    description: 'Always use the dark appearance.',
  },
  {
    value: 'system',
    label: 'System',
    description: 'Follow your operating system appearance.',
  },
]

function SettingsPage({ preferences, currency, warning, onThemeChange }: SettingsPageProps) {
  return (
    <div className="mx-auto max-w-6xl space-y-8">
      <PageHeader title="Settings" description="Manage your application preferences." />

      <section
        aria-labelledby="appearance-heading"
        className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900"
      >
        <h3
          id="appearance-heading"
          className="text-lg font-semibold text-slate-900 dark:text-slate-100"
        >
          Appearance
        </h3>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Choose how Budget Tracker looks.
        </p>

        <fieldset className="mt-5 space-y-4">
          <legend className="text-sm font-medium text-slate-700 dark:text-slate-300">
            Theme preference
          </legend>

          {themeOptions.map((option) => (
            <label key={option.value} className="flex cursor-pointer items-start gap-3">
              <input
                type="radio"
                name="theme"
                value={option.value}
                checked={preferences.theme === option.value}
                onChange={() => void onThemeChange(option.value)}
                className="mt-1 h-4 w-4 accent-slate-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-500 dark:accent-slate-100 dark:focus-visible:outline-slate-400"
              />

              <span>
                <span className="block text-sm font-medium text-slate-900 dark:text-slate-100">
                  {option.label}
                </span>
                <span className="block text-sm text-slate-500 dark:text-slate-400">
                  {option.description}
                </span>
              </span>
            </label>
          ))}
        </fieldset>
      </section>

      <section
        aria-labelledby="currency-heading"
        className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900"
      >
        <h3
          id="currency-heading"
          className="text-lg font-semibold text-slate-900 dark:text-slate-100"
        >
          Currency
        </h3>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Your application uses one shared currency across all accounts.
        </p>

        <div className="mt-5">
          <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
            Application currency
          </p>
          <p className="mt-1 text-base font-semibold text-slate-900 dark:text-slate-100">
            {currency ?? 'Not established'}
          </p>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            {currency !== null
              ? 'The first account established this currency. It is shared by all accounts and cannot currently be changed.'
              : 'Your currency will be established when you create your first account.'}
          </p>
        </div>
      </section>

      {warning !== null && (
        <p role="status" className="text-sm text-amber-700">
          {warning}
        </p>
      )}
    </div>
  )
}

export default SettingsPage

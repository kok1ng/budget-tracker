import { useState } from 'react'

import AppLayout from '../components/layout/AppLayout'
import DashboardPage from '../features/dashboard/DashboardPage'
import TransactionsPage from '../features/transactions/TransactionsPage'
import CategoriesPage from '../features/categories/CategoriesPage'
import BudgetsPage from '../features/budgets/BudgetsPage'
import SettingsPage from '../features/settings/SettingsPage'
import AccountsPage from '../features/accounts/AccountsPage'

import { useFinancialData } from '../hooks/useFinancialData'
import { usePreferences } from '../hooks/usePreferences'
import { useTheme } from '../hooks/useTheme'

import type { Page } from './types'

function App() {
  const [activePage, setActivePage] = useState<Page>('dashboard')
  const {
    preferences,
    isLoading: preferencesLoading,
    warning: preferencesWarning,
    saveThemePreference,
  } = usePreferences()

  useTheme({
    theme: preferences.theme,
    isLoading: preferencesLoading,
  })

  const {
    accounts,
    transactions,
    categories,
    budgets,
    isLoading,
    loadError,
    createAccount,
    updateAccount,
    deleteAccount,
    archiveAccount,
    restoreAccount,
    createTransaction,
    updateTransaction,
    deleteTransaction,
    createCategory,
    updateCategory,
    deleteCategory,
    createBudget,
    updateBudget,
    deleteBudget,
  } = useFinancialData()

  function renderPage() {
    switch (activePage) {
      case 'dashboard':
        return (
          <DashboardPage
            accounts={accounts}
            transactions={transactions}
            categories={categories}
            onPageChange={setActivePage}
          />
        )
      case 'transactions':
        return (
          <TransactionsPage
            transactions={transactions}
            accounts={accounts}
            categories={categories}
            onCreateTransaction={createTransaction}
            onUpdateTransaction={updateTransaction}
            onDeleteTransaction={deleteTransaction}
          />
        )
      case 'accounts':
        return (
          <AccountsPage
            accounts={accounts}
            transactions={transactions}
            onCreateAccount={createAccount}
            onUpdateAccount={updateAccount}
            onDeleteAccount={deleteAccount}
            onArchiveAccount={archiveAccount}
            onRestoreAccount={restoreAccount}
          />
        )
      case 'categories':
        return (
          <CategoriesPage
            categories={categories}
            onCreateCategory={createCategory}
            onUpdateCategory={updateCategory}
            onDeleteCategory={deleteCategory}
          />
        )
      case 'budgets':
        return (
          <BudgetsPage
            budgets={budgets}
            categories={categories}
            transactions={transactions}
            currency={accounts[0]?.currency ?? null}
            onCreateBudget={createBudget}
            onUpdateBudget={updateBudget}
            onDeleteBudget={deleteBudget}
          />
        )
      case 'settings':
        return (
          <SettingsPage
            preferences={preferences}
            currency={accounts[0]?.currency ?? null}
            warning={preferencesWarning}
            onThemeChange={saveThemePreference}
          />
        )
    }
  }

  return (
    <AppLayout activePage={activePage} onPageChange={setActivePage}>
      {isLoading ? (
        <p role="status">Loading financial data...</p>
      ) : loadError !== null ? (
        <section role="alert">
          <h2>Unable to load your financial data</h2>
          <p>{loadError.message}</p>
          {loadError.code && <p>Error code: {loadError.code}</p>}
        </section>
      ) : (
        renderPage()
      )}
    </AppLayout>
  )
}

export default App

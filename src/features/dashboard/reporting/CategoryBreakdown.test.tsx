import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { CategoryBreakdown } from './CategoryBreakdown'
import type { CategoryBreakdownItem } from './reporting.categories'

const items: CategoryBreakdownItem[] = [
  {
    categoryId: 'food',
    categoryName: 'Food',
    amountMinor: 7500,
    percentage: 75,
  },
  {
    categoryId: null,
    categoryName: 'Uncategorized',
    amountMinor: 2500,
    percentage: 25,
  },
]

describe('CategoryBreakdown', () => {
  it('displays the title and category amounts', () => {
    render(<CategoryBreakdown title="Expenses by category" items={items} currency="USD" />)

    expect(screen.getByText('Expenses by category')).toBeInTheDocument()
    expect(screen.getByText('Food')).toBeInTheDocument()
    expect(screen.getByText('Uncategorized')).toBeInTheDocument()
    expect(screen.getByText('$75.00')).toBeInTheDocument()
    expect(screen.getByText('$25.00')).toBeInTheDocument()
  })

  it('displays category percentages', () => {
    render(<CategoryBreakdown title="Income by category" items={items} currency="USD" />)

    expect(screen.getByText('75.00%')).toBeInTheDocument()
    expect(screen.getByText('25.00%')).toBeInTheDocument()
  })

  it('renders a progress bar for each category', () => {
    render(<CategoryBreakdown title="Expenses by category" items={items} currency="USD" />)

    const progressBars = screen.getAllByRole('progressbar')

    expect(progressBars).toHaveLength(2)
    expect(progressBars[0]).toHaveAttribute('aria-valuenow', '75')
    expect(progressBars[1]).toHaveAttribute('aria-valuenow', '25')
  })

  it('displays an empty state when there are no categories', () => {
    render(<CategoryBreakdown title="Income by category" items={[]} currency="USD" />)

    expect(screen.getByText('No transactions in this period.')).toBeInTheDocument()
  })

  it('formats amounts without a currency when currency is null', () => {
    render(<CategoryBreakdown title="Expenses by category" items={items} currency={null} />)

    expect(screen.getByText('75.00')).toBeInTheDocument()
    expect(screen.getByText('25.00')).toBeInTheDocument()
  })
})

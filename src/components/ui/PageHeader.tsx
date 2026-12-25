import type { ReactNode } from 'react'

type PageHeaderProps = {
  title: string
  description?: string
  actions?: ReactNode
  below?: ReactNode
}

function PageHeader({ title, description, actions, below }: PageHeaderProps) {
  return (
    <section className="space-y-4">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h2 className="text-2xl font-semibold">{title}</h2>

          {description && (
            <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">{description}</p>
          )}
        </div>

        {actions && <div className="shrink-0">{actions}</div>}
      </div>

      {below}
    </section>
  )
}

export default PageHeader

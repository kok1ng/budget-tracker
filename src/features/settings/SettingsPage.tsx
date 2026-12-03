import PageHeader from '../../components/ui/PageHeader'

function SettingsPage() {
  return (
    <div className="mx-auto max-w-6xl space-y-8">
      <PageHeader
        title="Settings"
        description="Application settings will be available in a future update."
      />

      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="py-10 text-center">
          <p className="text-sm text-slate-500">Settings are not available yet.</p>
          <p className="mt-1 text-sm text-slate-400">Application preferences will appear here.</p>
        </div>
      </div>
    </div>
  )
}

export default SettingsPage

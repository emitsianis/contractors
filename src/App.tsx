import { ContractorsPage } from './contractors/ContractorsPage.tsx'

export default function App() {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-5xl px-6 py-4 font-semibold">Payroll</div>
      </header>
      <main className="mx-auto max-w-5xl px-6 py-8">
        <ContractorsPage />
      </main>
    </div>
  )
}

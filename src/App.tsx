import { useState } from 'react'
import { ContractorsPage } from './contractors/ContractorsPage.tsx'
import { ContractsPage } from './contracts/ContractsPage.tsx'
import { PaymentsPage } from './payments/PaymentsPage.tsx'

// Simple tabs for now. Feature 3 moves this into the URL.
export default function App() {
  const [page, setPage] = useState<'contractors' | 'contracts' | 'payments'>('contractors')
  const tab = (name: typeof page) =>
    `text-sm capitalize ${page === name ? 'font-medium text-indigo-600' : 'text-slate-500 hover:text-slate-900'}`

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <header className="border-b border-slate-200 bg-white">
        <nav className="mx-auto flex max-w-5xl items-center gap-6 px-6 py-4">
          <span className="font-semibold">Payroll</span>
          <button className={tab('contractors')} onClick={() => setPage('contractors')}>
            contractors
          </button>
          <button className={tab('contracts')} onClick={() => setPage('contracts')}>
            contracts
          </button>
          <button className={tab('payments')} onClick={() => setPage('payments')}>
            payments
          </button>
        </nav>
      </header>
      <main className="mx-auto max-w-5xl px-6 py-8">
        {page === 'contractors' && <ContractorsPage />}
        {page === 'contracts' && <ContractsPage />}
        {page === 'payments' && <PaymentsPage />}
      </main>
    </div>
  )
}

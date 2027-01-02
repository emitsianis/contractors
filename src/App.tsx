import { useState } from 'react'
import { ContractorsPage } from './contractors/ContractorsPage.tsx'
import { ContractorPage } from './contractors/ContractorPage.tsx'
import { ContractsPage } from './contracts/ContractsPage.tsx'
import { PaymentsPage } from './payments/PaymentsPage.tsx'
import { PayrollPage } from './payroll/PayrollPage.tsx'

export default function App() {
  const [page, setPage] = useState<'contractors' | 'contracts' | 'payments' | 'payroll'>('contractors')
  const [contractorId, setContractorId] = useState<number | null>(null)
  const tab = (name: typeof page) =>
    `text-sm capitalize ${page === name ? 'font-medium text-indigo-600' : 'text-slate-500 hover:text-slate-900'}`

  function goToContractors() {
    setPage('contractors')
    setContractorId(null)
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <header className="border-b border-slate-200 bg-white">
        <nav className="mx-auto flex max-w-5xl items-center gap-6 px-6 py-4">
          <span className="font-semibold">Payroll</span>
          <button className={tab('contractors')} onClick={goToContractors}>
            contractors
          </button>
          <button className={tab('contracts')} onClick={() => { setPage('contracts'); setContractorId(null) }}>
            contracts
          </button>
          <button className={tab('payments')} onClick={() => setPage('payments')}>
            payments
          </button>
          <button className={tab('payroll')} onClick={() => setPage('payroll')}>
            payroll
          </button>
        </nav>
      </header>
      <main className="mx-auto max-w-5xl px-6 py-8">
        {page === 'contractors' && contractorId === null && (
          <ContractorsPage onSelect={setContractorId} />
        )}
        {page === 'contractors' && contractorId !== null && (
          <ContractorPage id={contractorId} onBack={goToContractors} />
        )}
        {page === 'contracts' && <ContractsPage />}
        {page === 'payments' && <PaymentsPage />}
        {page === 'payroll' && <PayrollPage />}
      </main>
    </div>
  )
}

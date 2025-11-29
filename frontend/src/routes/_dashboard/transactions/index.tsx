import { BankConnectionCard, TransactionList } from '@/components/transactions'
import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/_dashboard/transactions/')({
  head: () => ({
    meta: [
      {
        title: 'Transactions - SpendLens',
      },
      {
        name: 'description',
        content: 'Manage your transactions - view, create, edit, and sync transactions from your bank accounts',
      },
    ],
  }),
  component: TransactionsPage,
})

function TransactionsPage() {
  return (
    <div className='space-y-8'>
      {/* Bank Connections - Collapsible */}
      <BankConnectionCard />

      {/* Unified Transaction Management */}
      <TransactionList />
    </div>
  )
}

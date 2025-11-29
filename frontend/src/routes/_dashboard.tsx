import { createFileRoute, HeadContent, Outlet, Scripts } from '@tanstack/react-router'
import Sidebar from '@/components/Sidebar'

export const Route = createFileRoute('/_dashboard')({
  head: () => ({
    title: 'Dashboard - SpendLens',
    meta: [
      {
        name: 'description',
        content: 'SpendLens Dashboard - View your financial overview, transactions, and analytics',
      },
    ],
  }),
  component: DashboardLayout,
})

function DashboardLayout() {
  return (
    <div className='flex h-screen bg-gray-50'>
      <HeadContent />
      <Sidebar />
      <div className='flex-1 flex flex-col overflow-hidden'>
        {/* Main Content */}
        <main className='flex-1 overflow-y-auto'>
          <div className='p-6'>
            <Outlet />
          </div>
        </main>
      </div>
      <Scripts />
    </div>
  )
}

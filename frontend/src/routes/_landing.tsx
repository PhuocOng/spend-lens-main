import { createFileRoute, HeadContent, Outlet, Scripts } from '@tanstack/react-router'
import Header from '@/components/Header'
import Footer from '@/components/Footer'

export const Route = createFileRoute('/_landing')({
  head: () => ({
    meta: [
      {
        title: 'SpendLens - Personal Finance Management',
      },
      {
        charSet: 'utf-8',
      },
      {
        name: 'viewport',
        content: 'width=device-width, initial-scale=1',
      },
      {
        name: 'description',
        content:
          'SpendLens - Modern personal finance management application to track your spending and manage your money',
      },
      {
        name: 'keywords',
        content: 'finance, money, spending, budget, personal finance, expense tracker',
      },
    ],
  }),
  component: LandingLayout,
})

function LandingLayout() {
  return (
    <>
      <HeadContent />
      <Header />
      <Outlet />
      <Footer />
      <Scripts />
    </>
  )
}

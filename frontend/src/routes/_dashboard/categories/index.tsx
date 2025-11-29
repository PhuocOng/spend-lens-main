import { createFileRoute } from '@tanstack/react-router'
import { CategoryList } from '@/components/categories'

export const Route = createFileRoute('/_dashboard/categories/')({
  head: () => ({
    meta: [
      {
        title: 'Categories - SpendLens',
      },
      {
        name: 'description',
        content: 'Manage transaction categories - create, edit, and organize your spending categories',
      },
    ],
  }),
  component: CategoriesPage,
})

function CategoriesPage() {
  return (
    <div className='container mx-auto px-4 py-8'>
      <CategoryList />
    </div>
  )
}

import { useState, useEffect } from 'react'
import { Plus, Search, Filter, RefreshCw, Grid, Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Badge } from '@/components/ui/badge'
import { ConfirmDialog } from '@/components/ui/confirm-dialog'
import { useToast } from '@/lib/hooks/use-toast'
import { CategoryCard } from './CategoryCard'
import { CategoryForm } from './CategoryForm'
import { CategoryListSkeleton } from './CategorySkeleton'
import {
  useCategories,
  useCreateCategory,
  useUpdateCategory,
  useToggleCategoryStatus,
  useDeleteCategory,
  useCategory,
} from '@/lib/hooks/use-categories'
import type { Category, GetCategoriesParams } from '@/lib/api/category.api'
import type { CategoryFormData } from '@/lib/schemas/category.schema'

export function CategoryList() {
  const [isFormOpen, setIsFormOpen] = useState(false)
  const [editingCategory, setEditingCategory] = useState<Category | null>(null)
  const [editingCategoryId, setEditingCategoryId] = useState<string | null>(null)
  const [deletingCategory, setDeletingCategory] = useState<Category | null>(null)
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false)
  const [filters, setFilters] = useState<GetCategoriesParams>({
    page: 1,
    limit: 20,
  })

  // API Hooks
  const { data: categoryData, isLoading, refetch, isFetching } = useCategories(filters)
  const { data: editingCategoryData, isLoading: isLoadingEditCategory } = useCategory(editingCategoryId || '')
  const createMutation = useCreateCategory()
  const updateMutation = useUpdateCategory()
  const toggleStatusMutation = useToggleCategoryStatus()
  const deleteMutation = useDeleteCategory()
  const { toast } = useToast()

  const categories = categoryData?.categories || []
  const pagination = categoryData?.pagination

  console.log('categories :>> ', categories)
  console.log('filters :>> ', filters)

  const handleCreateCategory = (data: CategoryFormData) => {
    createMutation.mutate(data, {
      onSuccess: () => {
        setIsFormOpen(false)
        // Force refetch to ensure list is updated
        refetch()
        // Show success toast
        toast({
          title: '✅ Category Created',
          description: `Category "${data.name}" has been created successfully.`,
          variant: 'success',
        })
      },
      onError: () => {
        // Show error toast
        toast({
          title: '❌ Failed to Create Category',
          description: 'An error occurred while creating the category. Please try again.',
          variant: 'destructive',
        })
      },
    })
  }

  const handleUpdateCategory = (data: CategoryFormData) => {
    if (!editingCategory) return

    updateMutation.mutate(
      { id: editingCategory._id, data },
      {
        onSuccess: () => {
          setIsFormOpen(false)
          setEditingCategory(null)
          setEditingCategoryId(null)
          // Force refetch to ensure list is updated
          refetch()
          // Show success toast
          toast({
            title: '✅ Category Updated',
            description: `Category "${data.name}" has been updated successfully.`,
            variant: 'success',
          })
        },
        onError: () => {
          // Show error toast
          toast({
            title: '❌ Failed to Update Category',
            description: 'An error occurred while updating the category. Please try again.',
            variant: 'destructive',
          })
        },
      },
    )
  }

  const handleEdit = (category: Category) => {
    // Set the category ID to fetch fresh data
    setEditingCategoryId(category._id)
    setIsFormOpen(true)
  }

  // Effect to update editing category when fresh data is loaded
  useEffect(() => {
    if (editingCategoryData && editingCategoryId) {
      console.log('Setting editing category with fresh data:', editingCategoryData)
      setEditingCategory(editingCategoryData)
    }
  }, [editingCategoryData, editingCategoryId])

  const handleToggleStatus = (id: string) => {
    const category = categories.find((c) => c._id === id)
    const newStatus = !category?.isActive

    toggleStatusMutation.mutate(id, {
      onSuccess: () => {
        // Force refetch to ensure list is updated
        refetch()
        // Show success toast
        toast({
          title: `✅ Category ${newStatus ? 'Activated' : 'Deactivated'}`,
          description: `Category "${category?.name}" has been ${newStatus ? 'activated' : 'deactivated'} successfully.`,
          variant: 'success',
        })
      },
      onError: () => {
        // Show error toast
        toast({
          title: '❌ Failed to Update Status',
          description: 'An error occurred while updating the category status. Please try again.',
          variant: 'destructive',
        })
      },
    })
  }

  const handleDelete = (id: string) => {
    const category = categories.find((c) => c._id === id)
    if (category) {
      setDeletingCategory(category)
      setIsDeleteDialogOpen(true)
    }
  }

  const handleConfirmDelete = () => {
    if (deletingCategory) {
      const categoryName = deletingCategory.name
      deleteMutation.mutate(deletingCategory._id, {
        onSuccess: () => {
          // Force refetch to ensure list is updated
          refetch()
          // Show success toast
          toast({
            title: '✅ Category Deleted',
            description: `Category "${categoryName}" has been deleted successfully.`,
            variant: 'success',
          })
        },
        onError: () => {
          // Show error toast
          toast({
            title: '❌ Failed to Delete Category',
            description: 'An error occurred while deleting the category. Please try again.',
            variant: 'destructive',
          })
        },
      })
      setDeletingCategory(null)
    }
  }

  const handleDeleteDialogChange = (open: boolean) => {
    setIsDeleteDialogOpen(open)
    if (!open) {
      setDeletingCategory(null)
    }
  }

  const handleFilterChange = (key: keyof GetCategoriesParams, value: any) => {
    setFilters((prev) => ({
      ...prev,
      [key]: value,
      page: 1, // Reset to first page when filtering
    }))
  }

  const handlePageChange = (page: number) => {
    setFilters((prev) => ({ ...prev, page }))
  }

  const clearFilters = () => {
    setFilters({ page: 1, limit: 20 })
  }

  // Calculate stats
  const incomeCategories = categories.filter((c) => c.type === 'income' && c.isActive).length
  const expenseCategories = categories.filter((c) => c.type === 'expense' && c.isActive).length
  const inactiveCategories = categories.filter((c) => !c.isActive).length

  return (
    <div className='min-h-screen bg-white dark:from-gray-900 dark:via-gray-800 dark:to-gray-900'>
      <div className='container mx-auto px-6 py-8 space-y-8'>
        {/* Hero Header */}
        <div className='relative overflow-hidden bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700'>
          <div className='absolute inset-0 bg-gradient-to-r from-blue-50 via-purple-50 to-pink-50 dark:from-blue-600/10 dark:via-purple-600/10 dark:to-pink-600/10' />
          <div className='relative p-8'>
            <div className='flex items-center justify-between'>
              <div className='space-y-2'>
                <div className='flex items-center space-x-3'>
                  <div className='p-3 bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl shadow-lg'>
                    <Grid className='h-6 w-6 text-white' />
                  </div>
                  <div>
                    <h1 className='text-3xl font-bold text-gray-900 dark:text-gray-100'>Category Management</h1>
                    <p className='text-gray-600 dark:text-gray-400 text-lg'>
                      Organize and manage your transaction categories
                    </p>
                  </div>
                </div>

                {/* Quick Stats */}
                <div className='flex items-center space-x-6 mt-6'>
                  <div className='flex items-center space-x-2 px-4 py-2 bg-green-50 dark:bg-green-900/20 rounded-lg border border-green-100 dark:border-green-800'>
                    <div className='w-3 h-3 bg-green-500 rounded-full'></div>
                    <span className='text-sm font-medium text-green-700 dark:text-green-400'>
                      {incomeCategories} Income
                    </span>
                  </div>
                  <div className='flex items-center space-x-2 px-4 py-2 bg-orange-50 dark:bg-orange-900/20 rounded-lg border border-orange-100 dark:border-orange-800'>
                    <div className='w-3 h-3 bg-orange-500 rounded-full'></div>
                    <span className='text-sm font-medium text-orange-700 dark:text-orange-400'>
                      {expenseCategories} Expense
                    </span>
                  </div>
                  {inactiveCategories > 0 && (
                    <div className='flex items-center space-x-2 px-4 py-2 bg-gray-50 dark:bg-gray-900/20 rounded-lg border border-gray-100 dark:border-gray-800'>
                      <div className='w-3 h-3 bg-gray-500 rounded-full'></div>
                      <span className='text-sm font-medium text-gray-700 dark:text-gray-400'>
                        {inactiveCategories} Inactive
                      </span>
                    </div>
                  )}
                </div>
              </div>

              <Button
                onClick={() => setIsFormOpen(true)}
                className='bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105'
                size='lg'
              >
                <Plus className='h-5 w-5 mr-2' />
                Add Category
              </Button>
            </div>
          </div>
        </div>

        {/* Advanced Filters */}
        <div className='bg-gray-50 dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6'>
          <div className='flex flex-col lg:flex-row gap-4'>
            <div className='flex-1'>
              <div className='relative'>
                <Search className='absolute left-4 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400' />
                <Input
                  placeholder='Search categories...'
                  value={filters.search || ''}
                  onChange={(e) => handleFilterChange('search', e.target.value)}
                  className='pl-12 h-11 !bg-white border-gray-700 focus:border-blue-500 focus:ring-blue-500/20 text-gray-900'
                  style={{ backgroundColor: 'white' }}
                />
              </div>
            </div>

            <div className='flex flex-col sm:flex-row gap-3'>
              <Select
                value={filters.type || 'all'}
                onValueChange={(value) => handleFilterChange('type', value === 'all' ? undefined : value)}
              >
                <SelectTrigger
                  className='w-40 h-11 !bg-white border-gray-700 text-gray-900'
                  style={{ backgroundColor: 'white' }}
                >
                  <SelectValue placeholder='Type' />
                </SelectTrigger>
                <SelectContent className='!bg-white'>
                  <SelectItem value='all'>All Types</SelectItem>
                  <SelectItem value='income'>💰 Income</SelectItem>
                  <SelectItem value='expense'>💸 Expense</SelectItem>
                </SelectContent>
              </Select>

              <Select
                value={filters.isActive === undefined ? 'all' : filters.isActive ? 'active' : 'inactive'}
                onValueChange={(value) => {
                  if (value === 'all') {
                    handleFilterChange('isActive', undefined)
                  } else {
                    handleFilterChange('isActive', value === 'active')
                  }
                }}
              >
                <SelectTrigger
                  className='w-40 h-11 !bg-white  border-gray-700 text-gray-900'
                  style={{ backgroundColor: 'white' }}
                >
                  <SelectValue placeholder='Status' />
                </SelectTrigger>
                <SelectContent className='!bg-white'>
                  <SelectItem value='all'>All Status</SelectItem>
                  <SelectItem value='active'>✅ Active</SelectItem>
                  <SelectItem value='inactive'>❌ Inactive</SelectItem>
                </SelectContent>
              </Select>

              <div className='flex space-x-2'>
                <Button
                  variant='outline'
                  size='default'
                  onClick={clearFilters}
                  className='h-11 px-4 !bg-white  border-gray-700 hover:!bg-gray-50  text-gray-900 '
                  style={{ backgroundColor: 'white' }}
                >
                  <Filter className='h-4 w-4 mr-2' />
                  Clear
                </Button>
                <Button
                  variant='outline'
                  size='default'
                  onClick={() => refetch()}
                  disabled={isFetching}
                  className='h-11 px-4 !bg-whiteborder-gray-700 hover:!bg-gray-50 text-gray-900'
                  style={{ backgroundColor: 'white' }}
                >
                  {isFetching ? <Loader2 className='h-4 w-4 animate-spin' /> : <RefreshCw className='h-4 w-4' />}
                </Button>
              </div>
            </div>
          </div>
        </div>

        {/* Results Summary */}
        {pagination && (
          <div className='flex items-center justify-between'>
            <div className='flex items-center space-x-3'>
              <Badge variant='outline' className='px-3 py-1'>
                Total: {pagination.totalItems}
              </Badge>
              <Badge variant='outline' className='px-3 py-1'>
                Page: {pagination.currentPage} of {pagination.totalPages}
              </Badge>
            </div>
          </div>
        )}

        {/* Categories Grid */}
        {isLoading ? (
          <CategoryListSkeleton />
        ) : categories.length > 0 ? (
          <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6'>
            {categories.map((category) => (
              <CategoryCard
                key={category._id}
                category={category}
                onEdit={handleEdit}
                onToggleStatus={handleToggleStatus}
                onDelete={handleDelete}
              />
            ))}
          </div>
        ) : (
          <div className='text-center py-16'>
            <div className='mx-auto w-24 h-24 bg-gray-100 dark:from-gray-800 dark:to-gray-700 rounded-full flex items-center justify-center mb-6 border border-gray-200 dark:border-gray-700'>
              <Grid className='h-10 w-10 text-gray-400' />
            </div>
            <h3 className='text-xl font-semibold text-gray-900 mb-2'>No categories found</h3>
            <p className='text-gray-600 dark:text-gray-400 mb-6 max-w-md mx-auto'>
              {Object.keys(filters).length > 2
                ? 'Try adjusting your filters or create a new category to get started.'
                : 'Get started by creating your first category to organize your transactions.'}
            </p>
            <Button
              onClick={() => setIsFormOpen(true)}
              className='bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white shadow-lg hover:shadow-xl transition-all duration-300'
            >
              <Plus className='h-4 w-4 mr-2' />
              Create Your First Category
            </Button>
          </div>
        )}

        {/* Enhanced Pagination */}
        {pagination && pagination.totalPages > 1 && (
          <div className='bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 p-6'>
            <div className='flex items-center justify-between'>
              <div className='text-sm text-gray-600 dark:text-gray-400'>
                Showing{' '}
                <span className='font-medium'>{(pagination.currentPage - 1) * pagination.itemsPerPage + 1}</span> to{' '}
                <span className='font-medium'>
                  {Math.min(pagination.currentPage * pagination.itemsPerPage, pagination.totalItems)}
                </span>{' '}
                of <span className='font-medium'>{pagination.totalItems}</span> results
              </div>
              <div className='flex space-x-2'>
                <Button
                  variant='outline'
                  onClick={() => handlePageChange(pagination.currentPage - 1)}
                  disabled={!pagination.hasPrev}
                  className='bg-gray-50 dark:bg-gray-900 border-gray-100 dark:border-gray-700 hover:bg-gray-100 dark:hover:bg-gray-800'
                >
                  Previous
                </Button>
                <Button
                  variant='outline'
                  onClick={() => handlePageChange(pagination.currentPage + 1)}
                  disabled={!pagination.hasNext}
                  className='bg-gray-50 dark:bg-gray-900 border-gray-100 dark:border-gray-700 hover:bg-gray-100 dark:hover:bg-gray-800'
                >
                  Next
                </Button>
              </div>
            </div>
          </div>
        )}

        {/* Category Form Modal */}
        <CategoryForm
          open={isFormOpen}
          onOpenChange={(open) => {
            setIsFormOpen(open)
            if (!open) {
              setEditingCategory(null)
              setEditingCategoryId(null)
            }
          }}
          category={editingCategory}
          onSubmit={editingCategory ? handleUpdateCategory : handleCreateCategory}
          loading={createMutation.isPending || updateMutation.isPending || isLoadingEditCategory}
        />

        {/* Delete Confirmation Dialog */}
        <ConfirmDialog
          open={isDeleteDialogOpen}
          onOpenChange={handleDeleteDialogChange}
          title='Delete Category'
          description={`Are you sure you want to delete "${deletingCategory?.name}"? This action cannot be undone and may affect existing transactions.`}
          confirmText='Delete'
          cancelText='Cancel'
          onConfirm={handleConfirmDelete}
          variant='destructive'
        />
      </div>
    </div>
  )
}

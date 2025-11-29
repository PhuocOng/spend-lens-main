import { useState, useEffect } from 'react'
import { Plus, Search, Filter, RefreshCw, CreditCard, TrendingDown, TrendingUp, Download } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'

import { ConfirmDialog } from '@/components/ui/confirm-dialog'
import { useToast } from '@/lib/hooks/use-toast'
import Pagination from '@/components/Pagination'
import { TransactionForm } from './TransactionForm'
import { TransactionCard } from './TransactionCard'
import {
  useTransactions,
  useCreateTransaction,
  useUpdateTransaction,
  useDeleteTransaction,
  useTransaction,
} from '@/lib/hooks/use-transactions'
import { useCategories } from '@/lib/hooks/use-categories'
import type { Transaction, GetTransactionsParams } from '@/types/transaction.type'
import type { TransactionFormData } from '@/lib/schemas/transaction.schema'
import { useTransactionSync } from '@/lib/hooks/use-plaid'

export function TransactionList() {
  const [isFormOpen, setIsFormOpen] = useState(false)
  const [editingTransaction, setEditingTransaction] = useState<Transaction | null>(null)
  const [editingTransactionId, setEditingTransactionId] = useState<string | null>(null)
  const [deletingTransaction, setDeletingTransaction] = useState<Transaction | null>(null)
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false)
  const [filters, setFilters] = useState<GetTransactionsParams>({
    page: 1,
    limit: 12,
  })

  // API Hooks
  const { data: transactionData, isLoading, refetch } = useTransactions(filters)
  const { data: editingTransactionData, isLoading: isLoadingEditTransaction } = useTransaction(
    editingTransactionId || '',
  )
  const { data: categoryData } = useCategories({ limit: 100 })
  const createMutation = useCreateTransaction()
  const updateMutation = useUpdateTransaction()
  const deleteMutation = useDeleteTransaction()
  const syncMutation = useTransactionSync()
  const { toast } = useToast()

  const transactions = transactionData?.transactions || []
  const pagination = transactionData?.pagination
  const categories = categoryData?.categories || []

  console.log('transactions :>> ', transactions)
  console.log('filters :>> ', filters)

  const handleSync = () => {
    syncMutation.mutate()
  }

  const handleExportCsv = async () => {
    try {
      // Create URL params from current filters
      const params = new URLSearchParams()

      if (filters.categoryId) params.append('categoryId', filters.categoryId)
      if (filters.type) params.append('type', filters.type)
      if (filters.source) params.append('source', filters.source)
      if (filters.startDate) params.append('startDate', filters.startDate)
      if (filters.endDate) params.append('endDate', filters.endDate)
      if (filters.search) params.append('search', filters.search)
      if (filters.sortBy) params.append('sortBy', filters.sortBy)
      if (filters.sortOrder) params.append('sortOrder', filters.sortOrder)

      const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001/api'

      // Make request to export endpoint
      const response = await fetch(`${API_BASE_URL}/transactions/export/csv?${params.toString()}`, {
        method: 'GET',
        headers: {
          Authorization: `Bearer ${localStorage.getItem('spend_lens_token')}`,
        },
      })

      if (!response.ok) {
        throw new Error('Failed to export transactions')
      }

      // Create blob and download
      const blob = await response.blob()
      const url = window.URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `transactions_${new Date().toISOString().split('T')[0]}.csv`
      document.body.appendChild(a)
      a.click()
      window.URL.revokeObjectURL(url)
      document.body.removeChild(a)

      toast({
        title: '✅ Export Successful',
        description: 'Transactions have been exported to CSV successfully.',
        variant: 'success',
      })
    } catch (error) {
      console.error('Export failed:', error)
      toast({
        title: '❌ Export Failed',
        description: 'Failed to export transactions. Please try again.',
        variant: 'destructive',
      })
    }
  }

  const handleCreateTransaction = (data: TransactionFormData) => {
    createMutation.mutate(data, {
      onSuccess: () => {
        setIsFormOpen(false)
        refetch()
        toast({
          title: '✅ Transaction Created',
          description: `Transaction "${data.name}" has been created successfully.`,
          variant: 'success',
        })
      },
      onError: () => {
        toast({
          title: '❌ Failed to Create Transaction',
          description: 'An error occurred while creating the transaction. Please try again.',
          variant: 'destructive',
        })
      },
    })
  }

  const handleUpdateTransaction = (data: TransactionFormData) => {
    if (!editingTransaction) return

    updateMutation.mutate(
      { id: editingTransaction._id, data },
      {
        onSuccess: () => {
          setIsFormOpen(false)
          setEditingTransaction(null)
          setEditingTransactionId(null)
          refetch()
          toast({
            title: '✅ Transaction Updated',
            description: `Transaction "${data.name}" has been updated successfully.`,
            variant: 'success',
          })
        },
        onError: () => {
          toast({
            title: '❌ Failed to Update Transaction',
            description: 'An error occurred while updating the transaction. Please try again.',
            variant: 'destructive',
          })
        },
      },
    )
  }

  const handleEdit = (transaction: Transaction) => {
    setEditingTransactionId(transaction._id)
    setIsFormOpen(true)
  }

  // Effect to update editing transaction when fresh data is loaded
  useEffect(() => {
    if (editingTransactionData && editingTransactionId) {
      console.log('Setting editing transaction with fresh data:', editingTransactionData)
      setEditingTransaction(editingTransactionData)
    }
  }, [editingTransactionData, editingTransactionId])

  const handleDelete = (id: string) => {
    const transaction = transactions.find((t) => t._id === id)
    if (transaction) {
      setDeletingTransaction(transaction)
      setIsDeleteDialogOpen(true)
    }
  }

  const handleConfirmDelete = () => {
    if (deletingTransaction) {
      const transactionDescription = deletingTransaction.name
      deleteMutation.mutate(deletingTransaction._id, {
        onSuccess: () => {
          refetch()
          toast({
            title: '✅ Transaction Deleted',
            description: `Transaction "${transactionDescription}" has been deleted successfully.`,
            variant: 'success',
          })
        },
        onError: () => {
          toast({
            title: '❌ Failed to Delete Transaction',
            description: 'An error occurred while deleting the transaction. Please try again.',
            variant: 'destructive',
          })
        },
      })
      setDeletingTransaction(null)
    }
  }

  const handleDeleteDialogChange = (open: boolean) => {
    setIsDeleteDialogOpen(open)
    if (!open) {
      setDeletingTransaction(null)
    }
  }

  const handleFilterChange = (key: keyof GetTransactionsParams, value: any) => {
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
    setFilters({ page: 1, limit: 12 })
  }

  // Calculate stats with Plaid convention (negative = income, positive = expense)
  const incomeTransactions = transactions.filter((t) => t.type === 'income' || (t.source === 'plaid' && t.amount < 0))
  const expenseTransactions = transactions.filter((t) => t.type === 'expense' || (t.source === 'plaid' && t.amount > 0))
  const totalIncome = incomeTransactions.reduce((sum, t) => sum + Math.abs(t.amount), 0)
  const totalExpense = expenseTransactions.reduce((sum, t) => sum + Math.abs(t.amount), 0)
  const netAmount = totalIncome - totalExpense

  return (
    <div className='min-h-screen bg-white'>
      <div className='container mx-auto px-6 py-8 space-y-8'>
        {/* Hero Header */}
        <div className='relative overflow-hidden bg-white rounded-2xl shadow-sm border border-gray-100'>
          <div className='absolute inset-0 bg-gradient-to-r from-green-50 via-blue-50 to-purple-50' />
          <div className='relative p-8'>
            <div className='flex items-center justify-between'>
              <div className='space-y-2'>
                <div className='flex items-center space-x-3'>
                  <div className='p-3 bg-gradient-to-br from-green-500 to-blue-600 rounded-xl shadow-lg'>
                    <CreditCard className='h-6 w-6 text-white' />
                  </div>
                  <div>
                    <h1 className='text-3xl font-bold text-gray-900'>Transaction Management</h1>
                    <p className='text-gray-600 text-lg'>Track and manage your financial transactions</p>
                  </div>
                </div>

                {/* Quick Stats */}
                <div className='flex items-center space-x-6 mt-6'>
                  <div className='flex items-center space-x-2 px-4 py-2 bg-green-50 rounded-lg border border-green-100'>
                    <TrendingUp className='w-4 h-4 text-green-600' />
                    <span className='text-sm font-medium text-green-700'>Income: ${totalIncome.toFixed(2)}</span>
                  </div>
                  <div className='flex items-center space-x-2 px-4 py-2 bg-red-50 rounded-lg border border-red-100'>
                    <TrendingDown className='w-4 h-4 text-red-600' />
                    <span className='text-sm font-medium text-red-700'>Expense: ${totalExpense.toFixed(2)}</span>
                  </div>
                  <div
                    className={`flex items-center space-x-2 px-4 py-2 rounded-lg border ${
                      netAmount >= 0 ? 'bg-blue-50 border-blue-100' : 'bg-orange-50 border-orange-100'
                    }`}
                  >
                    <div className={`w-3 h-3 rounded-full ${netAmount >= 0 ? 'bg-blue-500' : 'bg-orange-500'}`}></div>
                    <span className={`text-sm font-medium ${netAmount >= 0 ? 'text-blue-700' : 'text-orange-700'}`}>
                      Net: ${netAmount.toFixed(2)}
                    </span>
                  </div>
                </div>
              </div>

              <div className='flex gap-3'>
                <Button
                  onClick={() => setIsFormOpen(true)}
                  className='bg-gradient-to-r from-green-600 to-blue-600 hover:from-green-700 hover:to-blue-700 text-white shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105'
                  size='lg'
                >
                  <Plus className='h-4 w-4 mr-2' />
                  Add Transaction
                </Button>
                <Button
                  onClick={handleSync}
                  disabled={syncMutation.isPending}
                  size='lg'
                  className='bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105'
                >
                  {syncMutation.isPending ? (
                    <RefreshCw className='mr-2 h-4 w-4 animate-spin' />
                  ) : (
                    <RefreshCw className='mr-2 h-4 w-4' />
                  )}
                  Sync
                </Button>
                <Button
                  onClick={handleExportCsv}
                  size='lg'
                  className='bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600 text-white shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105'
                >
                  <Download className='h-4 w-4 mr-2' />
                  Export CSV
                </Button>
              </div>
            </div>
          </div>
        </div>

        {/* Advanced Filters */}
        <div className='bg-gray-50 rounded-xl shadow-sm border border-gray-200 p-6'>
          <div className='flex flex-col lg:flex-row gap-4'>
            <div className='flex-1'>
              <div className='relative'>
                <Search className='absolute left-4 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400' />
                <Input
                  placeholder='Search transactions...'
                  value={filters.search || ''}
                  onChange={(e) => handleFilterChange('search', e.target.value)}
                  className='pl-12 h-11 bg-white border-gray-200 focus:border-blue-500 focus:ring-blue-500/20 text-gray-900'
                />
              </div>
            </div>

            <div className='flex flex-col sm:flex-row gap-3'>
              <Select
                value={filters.type || 'all'}
                onValueChange={(value) => handleFilterChange('type', value === 'all' ? undefined : value)}
              >
                <SelectTrigger className='w-40 h-11 bg-white border-gray-200 text-gray-900'>
                  <SelectValue placeholder='Type' />
                </SelectTrigger>
                <SelectContent className='bg-white'>
                  <SelectItem value='all'>All Types</SelectItem>
                  <SelectItem value='income'>💰 Income</SelectItem>
                  <SelectItem value='expense'>💸 Expense</SelectItem>
                </SelectContent>
              </Select>

              <Select
                value={filters.categoryId || 'all'}
                onValueChange={(value) => handleFilterChange('categoryId', value === 'all' ? undefined : value)}
              >
                <SelectTrigger className='w-48 h-11 bg-white border-gray-200 text-gray-900'>
                  <SelectValue placeholder='Category' />
                </SelectTrigger>
                <SelectContent className='bg-white max-h-[200px]'>
                  <SelectItem value='all'>All Categories</SelectItem>
                  {categories.map((category) => (
                    <SelectItem key={category._id} value={category._id}>
                      <div className='flex items-center'>
                        <div className='w-3 h-3 rounded-full mr-2' style={{ backgroundColor: category.color }} />
                        {category.icon} {category.name}
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Select
                value={filters.source || 'all'}
                onValueChange={(value) => handleFilterChange('source', value === 'all' ? undefined : value)}
              >
                <SelectTrigger className='w-40 h-11 bg-white border-gray-200 text-gray-900'>
                  <SelectValue placeholder='Source' />
                </SelectTrigger>
                <SelectContent className='bg-white'>
                  <SelectItem value='all'>All Sources</SelectItem>
                  <SelectItem value='manual'>✏️ Manual</SelectItem>
                  <SelectItem value='plaid'>🏦 Auto-sync</SelectItem>
                </SelectContent>
              </Select>

              <div className='flex space-x-2'>
                <Button
                  variant='outline'
                  size='default'
                  onClick={clearFilters}
                  className='h-11 px-4 bg-white border-gray-200 hover:bg-gray-50 text-gray-900'
                >
                  <Filter className='h-4 w-4 mr-2' />
                  Clear
                </Button>
                <Button
                  variant='outline'
                  size='default'
                  onClick={() => refetch()}
                  className='h-11 px-4 bg-white border-gray-200 hover:bg-gray-50 text-gray-900'
                >
                  <RefreshCw className='h-4 w-4' />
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

        {/* Transactions Grid */}
        {isLoading ? (
          <div className='grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6'>
            {Array.from({ length: 6 }).map((_, i) => (
              <Skeleton key={i} className='h-48 bg-gray-100 rounded-xl border border-gray-100' />
            ))}
          </div>
        ) : transactions.length > 0 ? (
          <div className='grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6'>
            {transactions.map((transaction) => (
              <TransactionCard
                key={transaction._id}
                transaction={transaction}
                onEdit={handleEdit}
                onDelete={handleDelete}
              />
            ))}
          </div>
        ) : (
          <div className='text-center py-16'>
            <div className='mx-auto w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mb-6 border border-gray-200'>
              <CreditCard className='h-10 w-10 text-gray-400' />
            </div>
            <h3 className='text-xl font-semibold text-gray-900 mb-2'>No transactions found</h3>
            <p className='text-gray-600 mb-6 max-w-md mx-auto'>
              {Object.keys(filters).length > 2
                ? 'Try adjusting your filters or create a new transaction to get started.'
                : 'Get started by creating your first transaction to track your finances.'}
            </p>
            <Button
              onClick={() => setIsFormOpen(true)}
              className='bg-gradient-to-r from-green-600 to-blue-600 hover:from-green-700 hover:to-blue-700 text-white shadow-lg hover:shadow-xl transition-all duration-300'
            >
              <Plus className='h-4 w-4 mr-2' />
              Create Your First Transaction
            </Button>
          </div>
        )}

        {/* Enhanced Pagination */}
        {pagination && pagination.totalPages > 1 && (
          <div className='bg-white rounded-xl shadow-sm border border-gray-100 p-6'>
            <div className='flex items-center justify-between'>
              <div className='text-sm text-gray-600'>
                Showing{' '}
                <span className='font-medium'>{(pagination.currentPage - 1) * pagination.itemsPerPage + 1}</span> to{' '}
                <span className='font-medium'>
                  {Math.min(pagination.currentPage * pagination.itemsPerPage, pagination.totalItems)}
                </span>{' '}
                of <span className='font-medium'>{pagination.totalItems}</span> results
              </div>
              <Pagination
                currentPage={pagination.currentPage}
                totalPages={pagination.totalPages}
                hasNext={pagination.hasNext}
                hasPrev={pagination.hasPrev}
                onPageChange={handlePageChange}
              />
            </div>
          </div>
        )}

        {/* Transaction Form Modal */}
        <TransactionForm
          open={isFormOpen}
          onOpenChange={(open) => {
            setIsFormOpen(open)
            if (!open) {
              setEditingTransaction(null)
              setEditingTransactionId(null)
            }
          }}
          transaction={editingTransaction}
          onSubmit={editingTransaction ? handleUpdateTransaction : handleCreateTransaction}
          loading={createMutation.isPending || updateMutation.isPending || isLoadingEditTransaction}
        />

        {/* Delete Confirmation Dialog */}
        <ConfirmDialog
          open={isDeleteDialogOpen}
          onOpenChange={handleDeleteDialogChange}
          title='Delete Transaction'
          description={`Are you sure you want to delete this transaction "${deletingTransaction?.name}"? This action cannot be undone.`}
          confirmText='Delete'
          cancelText='Cancel'
          onConfirm={handleConfirmDelete}
          variant='destructive'
        />
      </div>
    </div>
  )
}

import React, { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import Pagination from '@/components/Pagination'
import {
  CreditCard,
  RefreshCw,
  AlertCircle,
  TrendingDown,
  TrendingUp,
  ShoppingCart,
  Car,
  Coffee,
  Home,
  DollarSign,
} from 'lucide-react'
import { useTransactions, useTransactionSync } from '@/lib/hooks/use-plaid'
import type { Transaction } from '@/lib/api/plaid.api'

const TransactionsList: React.FC = () => {
  const [currentPage, setCurrentPage] = useState(1)
  const [limit] = useState(6)

  const { data: response, isLoading, error, refetch } = useTransactions(limit, currentPage)
  const transactions = response?.transactions || []
  const pagination = response?.pagination

  console.log('transactions :>> ', transactions)

  const syncMutation = useTransactionSync()

  const handleSync = () => {
    syncMutation.mutate()
  }

  const handlePageChange = (page: number) => {
    setCurrentPage(page)
  }

  const getCategoryIcon = (category: string[]) => {
    if (!category || category.length === 0) return DollarSign

    const primaryCategory = category[0]?.toLowerCase()

    switch (primaryCategory) {
      case 'food and drink':
      case 'restaurants':
        return Coffee
      case 'shops':
      case 'shopping':
        return ShoppingCart
      case 'transportation':
        return Car
      case 'payment':
      case 'rent':
        return Home
      default:
        return DollarSign
    }
  }

  const getCategoryColor = (category: string[]) => {
    if (!category || category.length === 0) return 'bg-gray-100 text-gray-600'

    const primaryCategory = category[0]?.toLowerCase()

    switch (primaryCategory) {
      case 'food and drink':
      case 'restaurants':
        return 'bg-orange-100 text-orange-600'
      case 'shops':
      case 'shopping':
        return 'bg-pink-100 text-pink-600'
      case 'transportation':
        return 'bg-blue-100 text-blue-600'
      case 'payment':
      case 'rent':
        return 'bg-purple-100 text-purple-600'
      default:
        return 'bg-gray-100 text-gray-600'
    }
  }

  const formatDate = (dateString: string) => {
    const date = new Date(dateString)
    const today = new Date()
    const yesterday = new Date(today)
    yesterday.setDate(yesterday.getDate() - 1)

    if (date.toDateString() === today.toDateString()) {
      return 'Today'
    } else if (date.toDateString() === yesterday.toDateString()) {
      return 'Yesterday'
    } else {
      return date.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
      })
    }
  }

  const formatAmount = (amount: number) => {
    // Plaid uses positive values for money going out, negative for money coming in
    const absAmount = Math.abs(amount)
    const isExpense = amount > 0

    return {
      value: absAmount,
      isExpense,
      formatted: `${isExpense ? '-' : '+'}$${absAmount.toFixed(2)}`,
    }
  }

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className='flex items-center'>
            <CreditCard className='mr-2 h-5 w-5' />
            Bank Transactions
          </CardTitle>
        </CardHeader>
        <CardContent className='space-y-4'>
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className='flex items-center space-x-4'>
              <Skeleton className='h-10 w-10 rounded-full' />
              <div className='space-y-2 flex-1'>
                <Skeleton className='h-4 w-3/4' />
                <Skeleton className='h-3 w-1/2' />
              </div>
              <Skeleton className='h-4 w-20' />
            </div>
          ))}
        </CardContent>
      </Card>
    )
  }

  if (error) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className='flex items-center text-red-600'>
            <AlertCircle className='mr-2 h-5 w-5' />
            Error Loading Transactions
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className='text-sm text-gray-600 mb-4'>{error.message || 'Failed to load transaction data'}</p>
          <Button onClick={() => refetch()} variant='outline'>
            <RefreshCw className='mr-2 h-4 w-4' />
            Retry
          </Button>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader>
        <div className='flex items-center justify-between'>
          <div>
            <CardTitle className='flex items-center'>
              <CreditCard className='mr-2 h-5 w-5' />
              Bank Transactions
            </CardTitle>
            {pagination && <p className='text-sm text-gray-500 mt-1'>{pagination.total} total transactions</p>}
          </div>
          <div className='flex space-x-2'>
            {/* <Button variant='outline' size='sm'>
              <Filter className='mr-2 h-4 w-4' />
              Filter
            </Button>
            <Button variant='outline' size='sm'>
              <Calendar className='mr-2 h-4 w-4' />
              Date Range
            </Button> */}
            <Button variant='sync' onClick={handleSync} disabled={syncMutation.isPending} size='sm'>
              {syncMutation.isPending ? (
                <RefreshCw className='mr-2 h-4 w-4 animate-spin' />
              ) : (
                <RefreshCw className='mr-2 h-4 w-4' />
              )}
              Sync
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        {transactions && transactions.length > 0 ? (
          <div className='space-y-4'>
            {transactions.map((transaction: Transaction) => {
              const CategoryIcon = getCategoryIcon(transaction.category)
              const categoryColor = getCategoryColor(transaction.category)
              const { formatted: amountFormatted, isExpense } = formatAmount(transaction.amount)

              return (
                <div
                  key={transaction._id}
                  className='flex items-center justify-between p-3 hover:bg-gray-50 rounded-lg transition-colors'
                >
                  <div className='flex items-center space-x-4'>
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center ${categoryColor}`}>
                      <CategoryIcon className='h-5 w-5' />
                    </div>
                    <div>
                      <p className='font-semibold text-gray-900'>{transaction.merchantName || transaction.name}</p>
                      <div className='flex items-center space-x-2 mt-1'>
                        {transaction.category && transaction.category.length > 0 && (
                          <Badge variant='secondary' className='text-xs'>
                            {transaction.category[0]}
                          </Badge>
                        )}
                        <span className='text-xs text-gray-500'>{formatDate(transaction.date)}</span>
                        {transaction.paymentChannel && (
                          <span className='text-xs text-gray-500'>• {transaction.paymentChannel}</span>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className='text-right'>
                    <div
                      className={`flex items-center font-bold text-lg ${isExpense ? 'text-red-600' : 'text-green-600'}`}
                    >
                      {isExpense ? <TrendingDown className='h-4 w-4 mr-1' /> : <TrendingUp className='h-4 w-4 mr-1' />}
                      {amountFormatted}
                    </div>
                  </div>
                </div>
              )
            })}

            {transactions.length > 0 && pagination && (
              <div className='pt-6 border-t border-gray-100'>
                <Pagination
                  currentPage={pagination.page}
                  totalPages={pagination.totalPages}
                  hasNext={pagination.hasNext}
                  hasPrev={pagination.hasPrev}
                  onPageChange={handlePageChange}
                />
                <div className='text-center mt-4 text-sm text-gray-500'>
                  Showing {(pagination.page - 1) * pagination.limit + 1} to{' '}
                  {Math.min(pagination.page * pagination.limit, pagination.total)} of {pagination.total} transactions
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className='text-center py-8'>
            <CreditCard className='h-12 w-12 text-gray-300 mx-auto mb-4' />
            <h3 className='text-lg font-medium text-gray-900 mb-2'>No Transactions Found</h3>
            <p className='text-gray-500 mb-4'>Connect a bank account or sync your transactions to see them here.</p>
            <Button onClick={handleSync} disabled={syncMutation.isPending} variant='sync'>
              {syncMutation.isPending ? (
                <RefreshCw className='mr-2 h-4 w-4 animate-spin' />
              ) : (
                <RefreshCw className='mr-2 h-4 w-4' />
              )}
              Sync Transactions
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  )
}

export default TransactionsList

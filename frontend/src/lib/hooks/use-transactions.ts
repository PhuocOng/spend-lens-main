import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { transactionApi } from '../api/transaction.api'
import type { GetTransactionsParams, TransactionFormData } from '../api/transaction.api'

// Query keys
export const transactionKeys = {
  all: ['transactions'] as const,
  lists: () => [...transactionKeys.all, 'list'] as const,
  list: (params: GetTransactionsParams) => [...transactionKeys.lists(), params] as const,
  details: () => [...transactionKeys.all, 'detail'] as const,
  detail: (id: string) => [...transactionKeys.details(), id] as const,
  stats: {
    byCategory: (startDate?: string, endDate?: string) =>
      ['transactions', 'stats', 'by-category', { startDate, endDate }] as const,
    byType: (startDate?: string, endDate?: string) =>
      ['transactions', 'stats', 'by-type', { startDate, endDate }] as const,
  },
}

// Hooks for transactions list
export function useTransactions(params: GetTransactionsParams = {}) {
  return useQuery({
    queryKey: transactionKeys.list(params),
    queryFn: () => transactionApi.getTransactions(params),
    staleTime: 5 * 60 * 1000, // 5 minutes
  })
}

// Hook for single transaction
export function useTransaction(id: string) {
  return useQuery({
    queryKey: transactionKeys.detail(id),
    queryFn: () => transactionApi.getTransaction(id),
    enabled: !!id,
    staleTime: 5 * 60 * 1000, // 5 minutes
  })
}

// Hook for creating transactions
export function useCreateTransaction() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: transactionApi.createTransaction,
    onSuccess: () => {
      // Invalidate all transaction lists
      queryClient.invalidateQueries({ queryKey: transactionKeys.lists() })
      // Invalidate stats
      queryClient.invalidateQueries({ queryKey: ['transactions', 'stats'] })
    },
  })
}

// Hook for updating transactions
export function useUpdateTransaction() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<TransactionFormData> }) =>
      transactionApi.updateTransaction(id, data),
    onSuccess: (updatedTransaction) => {
      // Update specific transaction in cache
      queryClient.setQueryData(transactionKeys.detail(updatedTransaction._id), updatedTransaction)
      // Invalidate all transaction lists
      queryClient.invalidateQueries({ queryKey: transactionKeys.lists() })
      // Invalidate stats
      queryClient.invalidateQueries({ queryKey: ['transactions', 'stats'] })
    },
  })
}

// Hook for deleting transactions
export function useDeleteTransaction() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: transactionApi.deleteTransaction,
    onSuccess: () => {
      // Invalidate all transaction lists
      queryClient.invalidateQueries({ queryKey: transactionKeys.lists() })
      // Invalidate stats
      queryClient.invalidateQueries({ queryKey: ['transactions', 'stats'] })
    },
  })
}

// Hook for stats by category
export function useTransactionStatsByCategory(startDate?: string, endDate?: string) {
  return useQuery({
    queryKey: transactionKeys.stats.byCategory(startDate, endDate),
    queryFn: () => transactionApi.getStatsByCategory(startDate, endDate),
    staleTime: 10 * 60 * 1000, // 10 minutes
  })
}

// Hook for stats by type
export function useTransactionStatsByType(startDate?: string, endDate?: string) {
  return useQuery({
    queryKey: transactionKeys.stats.byType(startDate, endDate),
    queryFn: () => transactionApi.getTotalsByType(startDate, endDate),
    staleTime: 10 * 60 * 1000, // 10 minutes
  })
}

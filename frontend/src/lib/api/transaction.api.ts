import { apiClient } from './axios.config'
import type {
  Transaction,
  GetTransactionsParams,
  PaginatedTransactionsResponse,
  RecurringGroup,
} from '@/types/transaction.type'
import type { TransactionFormData } from '@/lib/schemas/transaction.schema'

export const transactionApi = {
  // Get all transactions with filtering and pagination
  getTransactions: async (params?: GetTransactionsParams): Promise<PaginatedTransactionsResponse> => {
    const searchParams = new URLSearchParams()

    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined && value !== null && value !== '') {
          searchParams.append(key, value.toString())
        }
      })
    }

    const url = `transactions${searchParams.toString() ? `?${searchParams.toString()}` : ''}`
    const response = await apiClient.get(url)
    return response.data
  },

  // Get single transaction by ID
  getTransaction: async (id: string): Promise<Transaction> => {
    const response = await apiClient.get(`transactions/${id}`)
    return response.data
  },

  // Create new transaction
  createTransaction: async (data: TransactionFormData): Promise<Transaction> => {
    const response = await apiClient.post('transactions', data)
    return response.data
  },

  // Update transaction
  updateTransaction: async (id: string, data: Partial<TransactionFormData>): Promise<Transaction> => {
    const response = await apiClient.patch(`transactions/${id}`, data)
    return response.data
  },

  // Delete transaction
  deleteTransaction: async (id: string): Promise<void> => {
    await apiClient.delete(`transactions/${id}`)
  },

  // Get stats by category
  getStatsByCategory: async (startDate?: string, endDate?: string) => {
    const params = new URLSearchParams()
    if (startDate) params.append('startDate', startDate)
    if (endDate) params.append('endDate', endDate)

    const url = `transactions/stats/by-category${params.toString() ? `?${params.toString()}` : ''}`
    const response = await apiClient.get(url)
    return response.data
  },

  // Get totals by type
  getTotalsByType: async (startDate?: string, endDate?: string) => {
    const params = new URLSearchParams()
    if (startDate) params.append('startDate', startDate)
    if (endDate) params.append('endDate', endDate)

    const url = `transactions/stats/by-type${params.toString() ? `?${params.toString()}` : ''}`
    const response = await apiClient.get(url)
    return response.data
  },

  // Get recurring transactions
  getRecurringTransactions: async (): Promise<Transaction[]> => {
    const response = await apiClient.get('transactions/recurring')
    return response.data
  },

  // Get recurring groups
  getRecurringGroups: async (): Promise<RecurringGroup[]> => {
    const response = await apiClient.get('transactions/recurring/groups')
    return response.data
  },

  // Trigger recurring detection manually
  detectRecurring: async (): Promise<{ message: string }> => {
    const response = await apiClient.post('transactions/recurring/detect')
    return response.data
  },
}

export type { Transaction, GetTransactionsParams, PaginatedTransactionsResponse, RecurringGroup, TransactionFormData }

import type { Category } from '@/lib/api/category.api'

export interface Transaction {
  _id: string
  amount: number // Positive = expense (money out), Negative = income (money in)
  name: string
  date: string
  categoryId: string
  userId: string
  source: 'manual' | 'plaid'

  // Plaid specific fields
  transactionId?: string
  itemId?: string
  accountId?: string
  isoCurrencyCode?: string
  unofficialCurrencyCode?: string
  category: Category
  plaidCategoryId?: string
  type?: string
  subtype?: string
  paymentChannel?: string
  location?: {
    address?: string
    city?: string
    region?: string
    postalCode?: string
    country?: string
    lat?: number
    lon?: number
    storeNumber?: string
  }
  paymentMeta?: any
  accountOwner?: string
  isPending?: boolean
  personalFinanceCategory?: {
    primary?: string
    detailed?: string
  }

  // Manual transaction fields
  notes?: string
  merchantName?: string

  // Recurring expense detection
  isRecurring?: boolean
  recurringGroupId?: string

  // Populated fields
  category_info?: {
    _id: string
    name: string
    type: 'income' | 'expense'
    color: string
    icon: string
  }
  createdAt: string
  updatedAt: string
}

export interface GetTransactionsParams {
  page?: number
  limit?: number
  categoryId?: string
  type?: 'income' | 'expense'
  source?: 'manual' | 'plaid'
  startDate?: string
  endDate?: string
  search?: string
  sortBy?: string
  sortOrder?: 'asc' | 'desc'
}

export interface PaginatedTransactionsResponse {
  transactions: Transaction[]
  pagination: {
    currentPage: number
    totalPages: number
    totalItems: number
    itemsPerPage: number
    hasNext: boolean
    hasPrev: boolean
  }
}

export interface RecurringGroup {
  groupId: string
  merchantName: string
  transactions: Transaction[]
  totalOccurrences: number
  averageAmount: number
  frequency: number // Average days between occurrences
  nextExpectedDate: string
  category?: {
    _id: string
    name: string
    type: 'income' | 'expense'
    color: string
    icon: string
  }
}

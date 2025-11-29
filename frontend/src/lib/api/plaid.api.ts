import { apiClient } from './axios.config'

export interface LinkTokenResponse {
  link_token: string
  expiration: string
}

export interface ExchangeTokenRequest {
  public_token: string
  metadata: {
    institution?: {
      institution_id: string
      name: string
    }
    accounts?: Array<{
      id: string
      name: string
      type: string
      subtype: string
    }>
    link_session_id?: string
  }
}

export interface ExchangeTokenResponse {
  success: boolean
  item_id: string
  institution: {
    id: string
    name: string
  }
  accounts: Array<{
    id: string
    name: string
    type: string
    subtype: string
    balance: number
  }>
  message: string
}

export interface BankConnection {
  _id: string
  userId: string
  itemId: string
  institutionName: string
  status: string
  lastSynced: string
  createdAt: string
}

export interface Account {
  _id: string
  accountId: string
  userId: string
  itemId: string
  name: string
  type: string
  subtype: string
  currentBalance: number
  availableBalance: number
  mask: string
}

export interface Transaction {
  _id: string
  transactionId: string
  userId: string
  accountId: string
  amount: number
  category: string[]
  name: string
  merchantName?: string
  date: string
  paymentChannel: string
}

export interface PaginationInfo {
  page: number
  limit: number
  offset: number
  total: number
  totalPages: number
  hasNext: boolean
  hasPrev: boolean
}

export interface TransactionsResponse {
  transactions: Transaction[]
  pagination: PaginationInfo
}

export const plaidApi = {
  // Create link token for Plaid Link initialization
  createLinkToken: async (): Promise<LinkTokenResponse> => {
    const response = await apiClient.post('/plaid/create-link-token')
    return response.data
  },

  // Exchange public token for access token
  exchangePublicToken: async (data: ExchangeTokenRequest): Promise<ExchangeTokenResponse> => {
    const response = await apiClient.post('/plaid/exchange-public-token', data)
    return response.data
  },

  // Get user's bank connections
  getBankConnections: async (): Promise<BankConnection[]> => {
    const response = await apiClient.get('/plaid/bank-connections')
    return response.data
  },

  // Get user's accounts
  getAccounts: async (): Promise<Account[]> => {
    const response = await apiClient.get('/plaid/accounts')
    return response.data
  },

  // Get user's transactions with pagination
  getTransactions: async (limit = 10, offset = 0, page = 1): Promise<TransactionsResponse> => {
    const response = await apiClient.get('/plaid/transactions', {
      params: { limit, offset, page },
    })
    return response.data
  },

  // Trigger manual transaction sync
  syncTransactions: async (): Promise<{ message: string }> => {
    const response = await apiClient.post('/plaid/sync-transactions')
    return response.data
  },

  // Analytics APIs
  getSpendingByCategory: async (params?: { startDate?: string; endDate?: string }) => {
    const response = await apiClient.get('/plaid/analytics/spending-by-category', {
      params,
    })
    return response.data
  },

  getMonthlyTrends: async (months = 6) => {
    const response = await apiClient.get('/plaid/analytics/monthly-trends', {
      params: { months },
    })
    return response.data
  },

  getAccountBalances: async () => {
    const response = await apiClient.get('/plaid/analytics/account-balances')
    return response.data
  },

  getIncomeExpenses: async (period = 'monthly') => {
    const response = await apiClient.get('/plaid/analytics/income-expenses', {
      params: { period },
    })
    return response.data
  },

  getSummaryStats: async () => {
    const response = await apiClient.get('/plaid/analytics/summary')
    return response.data
  },
}

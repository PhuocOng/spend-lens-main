// Query keys for consistent cache management
export const QUERY_KEYS = {
  AUTH: {
    SIGN_IN: 'signIn',
    SIGN_UP: 'signUp',
    FORGOT_PASSWORD: 'forgotPassword',
    RESET_PASSWORD: 'resetPassword',
    VERIFY_EMAIL: 'verifyEmail',
    REFRESH_TOKEN: 'refreshToken',
    PROFILE: 'profile',
  },

  USERS: {
    PROFILE: 'userProfile',
    LIST: 'userList',
    DETAIL: 'userDetail',
    CREATE: 'userCreate',
    UPDATE: 'userUpdate',
    DELETE: 'userDelete',
    STATISTICS: 'userStatistics',
    SETTINGS: 'userSettings',
  },

  TRANSACTIONS: {
    LIST: 'transactionsList',
    DETAIL: 'transactionsDetail',
    CREATE: 'transactionsCreate',
    UPDATE: 'transactionsUpdate',
    DELETE: 'transactionsDelete',
    STATISTICS: 'transactionsStatistics',
    CATEGORIES: 'transactionsCategories',
  },

  BUDGETS: {
    LIST: 'budgetsList',
    DETAIL: 'budgetsDetail',
    CREATE: 'budgetsCreate',
    UPDATE: 'budgetsUpdate',
    DELETE: 'budgetsDelete',
    STATISTICS: 'budgetsStatistics',
  },

  GOALS: {
    LIST: 'goalsList',
    DETAIL: 'goalsDetail',
    CREATE: 'goalsCreate',
    UPDATE: 'goalsUpdate',
    DELETE: 'goalsDelete',
    PROGRESS: 'goalsProgress',
  },

  CATEGORIES: {
    LIST: 'categoriesList',
    DETAIL: 'categoriesDetail',
    CREATE: 'categoriesCreate',
    UPDATE: 'categoriesUpdate',
    DELETE: 'categoriesDelete',
  },

  REPORTS: {
    SPENDING: 'reportsSpending',
    INCOME: 'reportsIncome',
    TRENDS: 'reportsTrends',
    ANALYTICS: 'reportsAnalytics',
    EXPORT: 'reportsExport',
  },

  ACCOUNTS: {
    LIST: 'accountsList',
    DETAIL: 'accountsDetail',
    CREATE: 'accountsCreate',
    UPDATE: 'accountsUpdate',
    DELETE: 'accountsDelete',
    BALANCE: 'accountsBalance',
  },

  NOTIFICATIONS: {
    LIST: 'notificationsList',
    MARK_READ: 'notificationsMarkRead',
    SETTINGS: 'notificationsSettings',
  },
} as const

// Cache time constants (in milliseconds)
export const CACHE_TIMES = {
  SHORT: 1 * 60 * 1000, // 1 minute
  MEDIUM: 5 * 60 * 1000, // 5 minutes
  LONG: 30 * 60 * 1000, // 30 minutes
  EXTRA_LONG: 60 * 60 * 1000, // 1 hour
} as const

// Default cache settings for different data types
export const CACHE_DEFAULTS = {
  USER: {
    CACHE_TIME: CACHE_TIMES.MEDIUM,
    STALE_TIME: CACHE_TIMES.SHORT,
  },
  TRANSACTIONS: {
    CACHE_TIME: CACHE_TIMES.SHORT,
    STALE_TIME: CACHE_TIMES.SHORT,
  },
  REPORTS: {
    CACHE_TIME: CACHE_TIMES.MEDIUM,
    STALE_TIME: CACHE_TIMES.SHORT,
  },
  STATIC: {
    CACHE_TIME: CACHE_TIMES.EXTRA_LONG,
    STALE_TIME: CACHE_TIMES.LONG,
  },
} as const

// Keys that should be excluded from global loading states
export const EXCLUDED_GLOBAL_LOADING_KEYS = [
  QUERY_KEYS.AUTH.PROFILE,
  QUERY_KEYS.NOTIFICATIONS.LIST,
  QUERY_KEYS.USERS.PROFILE,
] as const

// Helper functions for building query keys
export const buildQueryKey = {
  auth: {
    profile: () => [QUERY_KEYS.AUTH.PROFILE] as const,
    signIn: () => [QUERY_KEYS.AUTH.SIGN_IN] as const,
    signUp: () => [QUERY_KEYS.AUTH.SIGN_UP] as const,
  },

  users: {
    profile: (userId?: string) =>
      userId ? ([QUERY_KEYS.USERS.PROFILE, userId] as const) : ([QUERY_KEYS.USERS.PROFILE] as const),
    list: (filters?: Record<string, any>) => [QUERY_KEYS.USERS.LIST, filters] as const,
    detail: (userId: string) => [QUERY_KEYS.USERS.DETAIL, userId] as const,
  },

  transactions: {
    list: (filters?: Record<string, any>) => [QUERY_KEYS.TRANSACTIONS.LIST, filters] as const,
    detail: (transactionId: string) => [QUERY_KEYS.TRANSACTIONS.DETAIL, transactionId] as const,
    statistics: (filters?: Record<string, any>) => [QUERY_KEYS.TRANSACTIONS.STATISTICS, filters] as const,
    categories: () => [QUERY_KEYS.TRANSACTIONS.CATEGORIES] as const,
  },

  budgets: {
    list: (filters?: Record<string, any>) => [QUERY_KEYS.BUDGETS.LIST, filters] as const,
    detail: (budgetId: string) => [QUERY_KEYS.BUDGETS.DETAIL, budgetId] as const,
    statistics: (filters?: Record<string, any>) => [QUERY_KEYS.BUDGETS.STATISTICS, filters] as const,
  },

  goals: {
    list: (filters?: Record<string, any>) => [QUERY_KEYS.GOALS.LIST, filters] as const,
    detail: (goalId: string) => [QUERY_KEYS.GOALS.DETAIL, goalId] as const,
    progress: (goalId: string) => [QUERY_KEYS.GOALS.PROGRESS, goalId] as const,
  },

  reports: {
    spending: (filters?: Record<string, any>) => [QUERY_KEYS.REPORTS.SPENDING, filters] as const,
    income: (filters?: Record<string, any>) => [QUERY_KEYS.REPORTS.INCOME, filters] as const,
    trends: (filters?: Record<string, any>) => [QUERY_KEYS.REPORTS.TRENDS, filters] as const,
  },
}

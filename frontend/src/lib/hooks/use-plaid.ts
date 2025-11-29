import { useState, useCallback } from 'react'
import { usePlaidLink } from 'react-plaid-link'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { plaidApi, type ExchangeTokenRequest } from '@/lib/api/plaid.api'
import { useToast } from '@/lib/hooks/use-toast'

export const usePlaidIntegration = () => {
  const [isLinkOpen, setIsLinkOpen] = useState(false)
  const { toast } = useToast()
  const queryClient = useQueryClient()

  // Fetch link token
  const {
    data: linkTokenData,
    isLoading: isLoadingLinkToken,
    error: linkTokenError,
  } = useQuery({
    queryKey: ['plaid-link-token'],
    queryFn: plaidApi.createLinkToken,
    retry: 2,
  })

  // Exchange public token mutation
  const exchangeTokenMutation = useMutation({
    mutationFn: plaidApi.exchangePublicToken,
    onSuccess: (data) => {
      toast({
        title: 'Bank Account Connected!',
        description: `Successfully connected to ${data.institution.name}`,
      })

      // Invalidate and refetch related queries
      queryClient.invalidateQueries({ queryKey: ['bank-connections'] })
      queryClient.invalidateQueries({ queryKey: ['accounts'] })
      queryClient.invalidateQueries({ queryKey: ['transactions'] })

      setIsLinkOpen(false)
    },
    onError: (error: any) => {
      console.error('Failed to exchange token:', error)
      toast({
        title: 'Connection Failed',
        description: error.response?.data?.message || 'Failed to connect bank account',
        variant: 'destructive',
      })
    },
  })

  // Plaid Link configuration
  const config = {
    token: linkTokenData?.link_token || null,
    onSuccess: useCallback(
      (public_token: string, metadata: any) => {
        console.log('Plaid Link Success:', { public_token, metadata })

        const exchangeData: ExchangeTokenRequest = {
          public_token,
          metadata: {
            institution: metadata.institution,
            accounts: metadata.accounts,
            link_session_id: metadata.link_session_id,
          },
        }

        exchangeTokenMutation.mutate(exchangeData)
      },
      [exchangeTokenMutation],
    ),

    onExit: useCallback(
      (err: any, metadata: any) => {
        console.log('Plaid Link Exit:', { err, metadata })
        setIsLinkOpen(false)

        if (err) {
          toast({
            title: 'Connection Cancelled',
            description: 'Bank connection was cancelled or failed',
            variant: 'destructive',
          })
        }
      },
      [toast],
    ),

    onEvent: useCallback((eventName: string, metadata: any) => {
      console.log('Plaid Link Event:', eventName, metadata)
    }, []),
  }

  const { open, ready } = usePlaidLink(config)

  const openPlaidLink = useCallback(() => {
    if (ready) {
      setIsLinkOpen(true)
      open()
    } else {
      toast({
        title: 'Please Wait',
        description: 'Plaid Link is still loading...',
      })
    }
  }, [ready, open, toast])

  return {
    openPlaidLink,
    isLinkOpen,
    isReady: ready,
    isLoadingLinkToken,
    linkTokenError,
    isExchangingToken: exchangeTokenMutation.isPending,
    exchangeTokenError: exchangeTokenMutation.error,
  }
}

// Hook to fetch bank connections
export const useBankConnections = () => {
  return useQuery({
    queryKey: ['bank-connections'],
    queryFn: plaidApi.getBankConnections,
  })
}

// Hook to fetch accounts
export const useAccounts = () => {
  return useQuery({
    queryKey: ['accounts'],
    queryFn: plaidApi.getAccounts,
  })
}

// Hook to fetch transactions with pagination
export const useTransactions = (limit = 20, page = 1) => {
  const offset = (page - 1) * limit
  return useQuery({
    queryKey: ['transactions', limit, page],
    queryFn: () => plaidApi.getTransactions(limit, offset, page),
  })
}

// Hook to sync transactions
export const useTransactionSync = () => {
  const queryClient = useQueryClient()
  const { toast } = useToast()

  return useMutation({
    mutationFn: plaidApi.syncTransactions,
    onSuccess: () => {
      toast({
        title: 'Sync Complete',
        description: 'Transactions have been synchronized',
      })

      queryClient.invalidateQueries({ queryKey: ['transactions'] })
      queryClient.invalidateQueries({ queryKey: ['accounts'] })
    },
    onError: (error: any) => {
      toast({
        title: 'Sync Failed',
        description: error.response?.data?.message || 'Failed to sync transactions',
        variant: 'destructive',
      })
    },
  })
}

// Analytics Hooks
export const useSpendingByCategory = (params?: { startDate?: string; endDate?: string }) => {
  return useQuery({
    queryKey: ['analytics', 'spending-by-category', params],
    queryFn: () => plaidApi.getSpendingByCategory(params),
    staleTime: 5 * 60 * 1000, // 5 minutes
  })
}

export const useMonthlyTrends = (months = 6) => {
  return useQuery({
    queryKey: ['analytics', 'monthly-trends', months],
    queryFn: () => plaidApi.getMonthlyTrends(months),
    staleTime: 5 * 60 * 1000, // 5 minutes
  })
}

export const useAccountBalances = () => {
  return useQuery({
    queryKey: ['analytics', 'account-balances'],
    queryFn: plaidApi.getAccountBalances,
    staleTime: 2 * 60 * 1000, // 2 minutes
  })
}

export const useIncomeExpenses = (period = 'monthly') => {
  return useQuery({
    queryKey: ['analytics', 'income-expenses', period],
    queryFn: () => plaidApi.getIncomeExpenses(period),
    staleTime: 5 * 60 * 1000, // 5 minutes
  })
}

export const useSummaryStats = () => {
  return useQuery({
    queryKey: ['analytics', 'summary-stats'],
    queryFn: plaidApi.getSummaryStats,
    staleTime: 2 * 60 * 1000, // 2 minutes
  })
}

import React, { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import {
  Banknote,
  Plus,
  RefreshCw,
  AlertCircle,
  CheckCircle,
  Building2,
  CreditCard,
  ChevronDown,
  ChevronUp,
} from 'lucide-react'
import { usePlaidIntegration, useBankConnections, useAccounts } from '@/lib/hooks/use-plaid'

const BankConnectionCard: React.FC = () => {
  const [isExpanded, setIsExpanded] = useState(false)
  const { openPlaidLink, isReady, isLoadingLinkToken, isExchangingToken, linkTokenError, exchangeTokenError } =
    usePlaidIntegration()

  const { data: bankConnections, isLoading: isLoadingConnections, error: connectionsError } = useBankConnections()

  const { data: accounts, isLoading: isLoadingAccounts, error: accountsError } = useAccounts()

  const handleConnectBank = () => {
    openPlaidLink()
  }

  if (isLoadingConnections || isLoadingAccounts) {
    return (
      <Card className='bg-white shadow-sm border border-gray-100'>
        <CardHeader>
          <CardTitle className='flex items-center text-gray-900'>
            <Building2 className='mr-2 h-5 w-5' />
            Bank Connections
          </CardTitle>
        </CardHeader>
        <CardContent className='space-y-4'>
          <Skeleton className='h-20 w-full bg-gray-100' />
          <Skeleton className='h-20 w-full bg-gray-100' />
        </CardContent>
      </Card>
    )
  }

  if (connectionsError || accountsError) {
    return (
      <Card className='bg-white shadow-sm border border-gray-100'>
        <CardHeader>
          <CardTitle className='flex items-center text-red-600'>
            <AlertCircle className='mr-2 h-5 w-5' />
            Error Loading Bank Data
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className='text-sm text-gray-600 mb-4'>
            {connectionsError?.message || accountsError?.message || 'Failed to load bank information'}
          </p>
          <Button
            onClick={() => window.location.reload()}
            variant='outline'
            className='bg-white border-gray-200 hover:bg-gray-50'
          >
            <RefreshCw className='mr-2 h-4 w-4' />
            Retry
          </Button>
        </CardContent>
      </Card>
    )
  }

  const connectedBanksCount = bankConnections?.length || 0

  return (
    <Card className='bg-white shadow-sm border border-gray-100'>
      <CardHeader>
        <div className='flex items-center justify-between'>
          <div className='flex items-center space-x-3'>
            <CardTitle className='flex items-center text-gray-900'>
              <Building2 className='mr-2 h-5 w-5' />
              Bank Connections
            </CardTitle>
            {connectedBanksCount > 0 && (
              <Badge variant='outline' className='bg-blue-50 text-blue-700 border-blue-200'>
                {connectedBanksCount} connected
              </Badge>
            )}
          </div>
          <div className='flex items-center space-x-2'>
            <Button
              onClick={handleConnectBank}
              disabled={!isReady || isLoadingLinkToken || isExchangingToken}
              size='sm'
              variant='outline'
              className='bg-white border-gray-200 text-gray-700 hover:bg-gray-50'
            >
              {isLoadingLinkToken || isExchangingToken ? (
                <RefreshCw className='mr-2 h-4 w-4 animate-spin' />
              ) : (
                <Plus className='mr-2 h-4 w-4' />
              )}
              Connect Bank
            </Button>
            {connectedBanksCount > 0 && (
              <Button
                onClick={() => setIsExpanded(!isExpanded)}
                size='sm'
                variant='ghost'
                className='p-2 hover:bg-gray-100 text-gray-600'
              >
                {isExpanded ? <ChevronUp className='h-4 w-4' /> : <ChevronDown className='h-4 w-4' />}
              </Button>
            )}
          </div>
        </div>
      </CardHeader>
      <CardContent>
        {linkTokenError && (
          <div className='bg-red-50 border border-red-200 rounded-md p-3 mb-4'>
            <div className='flex'>
              <AlertCircle className='h-4 w-4 text-red-400 mt-0.5 mr-2' />
              <div className='text-sm'>
                <p className='text-red-800 font-medium'>Failed to initialize bank connection</p>
                <p className='text-red-700 mt-1'>{linkTokenError.message}</p>
              </div>
            </div>
          </div>
        )}

        {exchangeTokenError && (
          <div className='bg-red-50 border border-red-200 rounded-md p-3 mb-4'>
            <div className='flex'>
              <AlertCircle className='h-4 w-4 text-red-400 mt-0.5 mr-2' />
              <div className='text-sm'>
                <p className='text-red-800 font-medium'>Failed to connect bank account</p>
                <p className='text-red-700 mt-1'>{exchangeTokenError?.message}</p>
              </div>
            </div>
          </div>
        )}

        {bankConnections && bankConnections.length > 0 ? (
          <>
            {/* Summary view when collapsed */}
            {!isExpanded && (
              <div className='text-sm text-gray-600'>
                <p>
                  You have <strong>{connectedBanksCount}</strong> bank{connectedBanksCount !== 1 ? 's' : ''} connected
                  {accounts && accounts.length > 0 && (
                    <>
                      {' '}
                      with <strong>{accounts.length}</strong> account{accounts.length !== 1 ? 's' : ''}
                    </>
                  )}
                  . Click the expand button to view details.
                </p>
              </div>
            )}

            {/* Detailed view when expanded */}
            {isExpanded && (
              <div className='space-y-4'>
                {bankConnections.map((connection) => {
                  const connectionAccounts = accounts?.filter((acc) => acc.itemId === connection.itemId) || []

                  return (
                    <div
                      key={connection._id}
                      className='border border-gray-200 rounded-xl p-4 bg-gray-50 hover:bg-gray-100 transition-colors'
                    >
                      <div className='flex items-center justify-between mb-3'>
                        <div className='flex items-center'>
                          <div className='w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl flex items-center justify-center mr-3 shadow-sm'>
                            <Building2 className='h-6 w-6 text-white' />
                          </div>
                          <div>
                            <h3 className='font-semibold text-gray-900'>{connection.institutionName}</h3>
                            <p className='text-sm text-gray-500'>
                              Connected {new Date(connection.createdAt).toLocaleDateString()}
                            </p>
                          </div>
                        </div>
                        <Badge
                          variant={connection.status === 'connected' ? 'success' : 'destructive'}
                          className='flex items-center'
                        >
                          {connection.status === 'connected' ? (
                            <CheckCircle className='w-3 h-3 mr-1' />
                          ) : (
                            <AlertCircle className='w-3 h-3 mr-1' />
                          )}
                          {connection.status}
                        </Badge>
                      </div>

                      {connectionAccounts.length > 0 && (
                        <div className='space-y-3 mt-4'>
                          <h4 className='text-sm font-medium text-gray-700 border-b border-gray-200 pb-2'>
                            Connected Accounts
                          </h4>
                          <div className='space-y-2'>
                            {connectionAccounts.map((account) => (
                              <div
                                key={account._id}
                                className='flex items-center justify-between p-3 bg-white rounded-lg border border-gray-200 hover:shadow-sm transition-shadow'
                              >
                                <div className='flex items-center'>
                                  <div className='w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center mr-3'>
                                    <CreditCard className='h-4 w-4 text-blue-600' />
                                  </div>
                                  <div>
                                    <p className='text-sm font-medium text-gray-900'>{account.name}</p>
                                    <p className='text-xs text-gray-500'>
                                      {account.type} • {account.subtype} • ****{account.mask}
                                    </p>
                                  </div>
                                </div>
                                <div className='text-right'>
                                  <p className='text-sm font-semibold text-gray-900'>
                                    ${account.currentBalance?.toFixed(2) || '0.00'}
                                  </p>
                                  {account.availableBalance && (
                                    <p className='text-xs text-gray-500'>
                                      Available: ${account.availableBalance.toFixed(2)}
                                    </p>
                                  )}
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  )
                })}
              </div>
            )}
          </>
        ) : (
          <div className='text-center py-8'>
            <div className='mx-auto w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mb-4 border border-gray-200'>
              <Banknote className='h-8 w-8 text-gray-400' />
            </div>
            <h3 className='text-lg font-medium text-gray-900 mb-2'>No Bank Accounts Connected</h3>
            <p className='text-gray-600 mb-6 max-w-md mx-auto'>
              Connect your bank account to automatically import transactions and track your spending.
            </p>
            <Button
              onClick={handleConnectBank}
              disabled={!isReady || isLoadingLinkToken || isExchangingToken}
              className='bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white shadow-lg hover:shadow-xl transition-all duration-300'
            >
              {isLoadingLinkToken || isExchangingToken ? (
                <RefreshCw className='mr-2 h-4 w-4 animate-spin' />
              ) : (
                <Plus className='mr-2 h-4 w-4' />
              )}
              Connect Your First Bank Account
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  )
}

export default BankConnectionCard

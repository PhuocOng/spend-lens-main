import { useQuery } from '@tanstack/react-query'
import { transactionApi } from '@/lib/api/transaction.api'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { formatCurrency } from '@/lib/utils/common.util'
import { Calendar, TrendingUp, RefreshCw, Store } from 'lucide-react'
import { format } from 'date-fns'

export function RecurringExpenses() {
  const {
    data: recurringGroups,
    isLoading,
    error,
    refetch,
    isFetching,
  } = useQuery({
    queryKey: ['recurring-groups'],
    queryFn: () => transactionApi.getRecurringGroups(),
  })

  const handleDetectRecurring = async () => {
    try {
      await transactionApi.detectRecurring()
      refetch()
    } catch (error) {
      console.error('Error detecting recurring transactions:', error)
    }
  }

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <Skeleton className='h-8 w-64' />
          <Skeleton className='h-4 w-96 mt-2' />
        </CardHeader>
        <CardContent>
          <div className='space-y-4'>
            {[1, 2, 3].map((i) => (
              <Skeleton key={i} className='h-24 w-full' />
            ))}
          </div>
        </CardContent>
      </Card>
    )
  }

  if (error) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Recurring Expenses</CardTitle>
        </CardHeader>
        <CardContent>
          <Alert variant='destructive'>
            <AlertDescription>Failed to load recurring expenses. Please try again later.</AlertDescription>
          </Alert>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader>
        <div className='flex items-center justify-between'>
          <div>
            <CardTitle className='flex items-center gap-2'>
              <TrendingUp className='h-5 w-5' />
              Recurring Expenses
            </CardTitle>
            <CardDescription>Automatically detected recurring transactions (≥3 occurrences, ~monthly)</CardDescription>
          </div>
          <Button variant='outline' size='sm' onClick={handleDetectRecurring} disabled={isFetching}>
            <RefreshCw className={`h-4 w-4 mr-2 ${isFetching ? 'animate-spin' : ''}`} />
            Re-detect
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        {!recurringGroups || recurringGroups.length === 0 ? (
          <div className='text-center py-8 text-muted-foreground'>
            <TrendingUp className='h-12 w-12 mx-auto mb-4 opacity-50' />
            <p className='text-lg font-medium'>No recurring expenses detected</p>
            <p className='text-sm mt-2'>
              Recurring expenses will appear here once you have at least 3 similar transactions from the same merchant
            </p>
          </div>
        ) : (
          <div className='space-y-4'>
            {recurringGroups.map((group) => (
              <div key={group.groupId} className='border rounded-lg p-4 hover:bg-accent/50 transition-colors'>
                <div className='flex items-start justify-between'>
                  <div className='flex-1'>
                    <div className='flex items-center gap-2 mb-2'>
                      <Store className='h-4 w-4 text-muted-foreground' />
                      <h3 className='font-semibold text-lg'>{group.merchantName}</h3>
                      <Badge variant='secondary' className='ml-2'>
                        {group.totalOccurrences}× times
                      </Badge>
                    </div>

                    <div className='grid grid-cols-2 md:grid-cols-4 gap-4 mt-3'>
                      <div>
                        <p className='text-xs text-muted-foreground mb-1'>Average Amount</p>
                        <p className='text-sm font-medium'>{formatCurrency(group.averageAmount)}</p>
                      </div>

                      <div>
                        <p className='text-xs text-muted-foreground mb-1'>Frequency</p>
                        <p className='text-sm font-medium'>Every {group.frequency} days</p>
                      </div>

                      <div>
                        <p className='text-xs text-muted-foreground mb-1'>Next Expected</p>
                        <p className='text-sm font-medium flex items-center gap-1'>
                          <Calendar className='h-3 w-3' />
                          {format(new Date(group.nextExpectedDate), 'MMM dd, yyyy')}
                        </p>
                      </div>

                      {group.category && (
                        <div>
                          <p className='text-xs text-muted-foreground mb-1'>Category</p>
                          <Badge variant='outline' style={{ borderColor: group.category.color }}>
                            <span className='mr-1'>{group.category.icon}</span>
                            {group.category.name}
                          </Badge>
                        </div>
                      )}
                    </div>

                    <div className='mt-3 pt-3 border-t'>
                      <details className='cursor-pointer'>
                        <summary className='text-xs text-muted-foreground hover:text-foreground'>
                          View all transactions ({group.transactions.length})
                        </summary>
                        <div className='mt-2 space-y-1'>
                          {group.transactions.map((transaction) => (
                            <div
                              key={transaction._id}
                              className='text-xs flex justify-between py-1 px-2 rounded bg-muted/50'
                            >
                              <span>{format(new Date(transaction.date), 'MMM dd, yyyy')}</span>
                              <span className='font-medium'>{formatCurrency(transaction.amount)}</span>
                            </div>
                          ))}
                        </div>
                      </details>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  )
}

import { createFileRoute } from '@tanstack/react-router'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { SpendingByCategory, MonthlyTrends, AccountBalances, IncomeExpenses } from '@/components/analytics'
import { useTransactionSync, useSummaryStats } from '@/lib/hooks/use-plaid'
import { RefreshCw, PieChart, TrendingUp, Wallet, TrendingDown, ArrowUp, ArrowDown } from 'lucide-react'
import { useState } from 'react'
import { cn } from '@/lib/utils/common.util'

export const Route = createFileRoute('/_dashboard/analytics/')({
  head: () => ({
    meta: [
      {
        title: 'Analytics - SpendLens',
      },
      {
        name: 'description',
        content: 'Financial analytics and insights - view spending by category, monthly trends, and account balances',
      },
    ],
  }),
  component: RouteComponent,
})

function RouteComponent() {
  const [dateRange, setDateRange] = useState<{ from?: Date; to?: Date }>({
    from: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000), // 30 days ago
    to: new Date(),
  })
  const [selectedDateFilter, setSelectedDateFilter] = useState('30days')

  const { data: summaryData, isLoading: isLoadingSummary } = useSummaryStats()
  const syncMutation = useTransactionSync()

  const handleDateFilterChange = (value: string) => {
    setSelectedDateFilter(value)
    const now = new Date()

    switch (value) {
      case '7days':
        setDateRange({
          from: new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000),
          to: now,
        })
        break
      case '30days':
        setDateRange({
          from: new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000),
          to: now,
        })
        break
      case '90days':
        setDateRange({
          from: new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000),
          to: now,
        })
        break
      case '1year':
        setDateRange({
          from: new Date(now.getTime() - 365 * 24 * 60 * 60 * 1000),
          to: now,
        })
        break
    }
  }

  const handleSync = () => {
    syncMutation.mutate()
  }

  return (
    <div className='space-y-6'>
      {/* Header */}
      <div className='flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4'>
        <div>
          <h1 className='text-3xl font-bold tracking-tight'>Analytics</h1>
          <p className='text-gray-600'>Comprehensive insights into your financial data</p>
        </div>

        <div className='flex flex-col sm:flex-row gap-3'>
          {/* Date Filter */}
          <Select value={selectedDateFilter} onValueChange={handleDateFilterChange}>
            <SelectTrigger className='w-[140px]'>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value='7days'>Last 7 days</SelectItem>
              <SelectItem value='30days'>Last 30 days</SelectItem>
              <SelectItem value='90days'>Last 90 days</SelectItem>
              <SelectItem value='1year'>Last year</SelectItem>
            </SelectContent>
          </Select>

          {/* Custom Date Range */}
          {/* <Popover>
            <PopoverTrigger asChild>
              <Button variant='outline' className='w-[260px] justify-start text-left font-normal'>
                <CalendarIcon className='mr-2 h-4 w-4' />
                {dateRange?.from ? (
                  dateRange.to ? (
                    <>
                      {format(dateRange.from, 'LLL dd, y')} - {format(dateRange.to, 'LLL dd, y')}
                    </>
                  ) : (
                    format(dateRange.from, 'LLL dd, y')
                  )
                ) : (
                  <span>Pick a date range</span>
                )}
              </Button>
            </PopoverTrigger>
            <PopoverContent className='w-auto p-0' align='start'>
              <div className='flex'>
                <Calendar
                  mode='single'
                  selected={dateRange?.from}
                  onSelect={(date) => setDateRange((prev) => ({ ...prev, from: date }))}
                  initialFocus
                />
                <Calendar
                  mode='single'
                  selected={dateRange?.to}
                  onSelect={(date) => setDateRange((prev) => ({ ...prev, to: date }))}
                />
              </div>
            </PopoverContent>
          </Popover> */}

          {/* Sync Button */}
          <Button
            onClick={handleSync}
            disabled={syncMutation.isPending}
            className='flex items-center gap-2'
            variant={'sync'}
          >
            <RefreshCw className={cn('h-4 w-4', syncMutation.isPending && 'animate-spin')} />
            Sync Data
          </Button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className='grid grid-cols-1 md:grid-cols-3 gap-6'>
        {/* Total Income Card */}
        <Card className='border-0 shadow-lg bg-gradient-to-br from-green-50 to-emerald-100'>
          <CardContent className='p-6'>
            {isLoadingSummary ? (
              <div className='flex items-center justify-center h-24'>
                <RefreshCw className='h-6 w-6 animate-spin text-green-600' />
              </div>
            ) : (
              <div className='space-y-2'>
                <div className='flex items-center justify-between'>
                  <div className='flex-1'>
                    <p className='text-sm font-medium text-green-700'>Total Income</p>
                    <p className='text-3xl font-bold text-green-900 mt-1'>
                      ${summaryData?.currentMonth?.income?.toLocaleString() || '0.00'}
                    </p>
                    <div className='flex items-center gap-1 mt-2'>
                      {summaryData?.comparison?.incomeChange !== undefined && (
                        <>
                          {summaryData.comparison.incomeChange >= 0 ? (
                            <ArrowUp className='h-4 w-4 text-green-600' />
                          ) : (
                            <ArrowDown className='h-4 w-4 text-red-600' />
                          )}
                          <span
                            className={`text-sm font-medium ${
                              summaryData.comparison.incomeChange >= 0 ? 'text-green-600' : 'text-red-600'
                            }`}
                          >
                            {Math.abs(summaryData.comparison.incomeChange).toFixed(1)}%
                          </span>
                          <span className='text-sm text-green-700'>vs last month</span>
                        </>
                      )}
                    </div>
                  </div>
                  <div className='w-16 h-16 bg-green-200 rounded-full flex items-center justify-center'>
                    <TrendingUp className='h-8 w-8 text-green-700' />
                  </div>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Total Expenses Card */}
        <Card className='border-0 shadow-lg bg-gradient-to-br from-red-50 to-rose-100'>
          <CardContent className='p-6'>
            {isLoadingSummary ? (
              <div className='flex items-center justify-center h-24'>
                <RefreshCw className='h-6 w-6 animate-spin text-red-600' />
              </div>
            ) : (
              <div className='space-y-2'>
                <div className='flex items-center justify-between'>
                  <div className='flex-1'>
                    <p className='text-sm font-medium text-red-700'>Total Expenses</p>
                    <p className='text-3xl font-bold text-red-900 mt-1'>
                      ${summaryData?.currentMonth?.expenses?.toLocaleString() || '0.00'}
                    </p>
                    <div className='flex items-center gap-1 mt-2'>
                      {summaryData?.comparison?.expensesChange !== undefined && (
                        <>
                          {summaryData.comparison.expensesChange >= 0 ? (
                            <ArrowUp className='h-4 w-4 text-red-600' />
                          ) : (
                            <ArrowDown className='h-4 w-4 text-green-600' />
                          )}
                          <span
                            className={`text-sm font-medium ${
                              summaryData.comparison.expensesChange >= 0 ? 'text-red-600' : 'text-green-600'
                            }`}
                          >
                            {Math.abs(summaryData.comparison.expensesChange).toFixed(1)}%
                          </span>
                          <span className='text-sm text-red-700'>vs last month</span>
                        </>
                      )}
                    </div>
                  </div>
                  <div className='w-16 h-16 bg-red-200 rounded-full flex items-center justify-center'>
                    <TrendingDown className='h-8 w-8 text-red-700' />
                  </div>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Net Savings Card */}
        <Card className='border-0 shadow-lg bg-gradient-to-br from-blue-50 to-indigo-100'>
          <CardContent className='p-6'>
            {isLoadingSummary ? (
              <div className='flex items-center justify-center h-24'>
                <RefreshCw className='h-6 w-6 animate-spin text-blue-600' />
              </div>
            ) : (
              <div className='space-y-2'>
                <div className='flex items-center justify-between'>
                  <div className='flex-1'>
                    <p className='text-sm font-medium text-blue-700'>Net Savings</p>
                    <p className='text-3xl font-bold text-blue-900 mt-1'>
                      ${summaryData?.currentMonth?.net?.toLocaleString() || '0.00'}
                    </p>
                    <div className='flex items-center gap-1 mt-2'>
                      {summaryData?.comparison?.netChange !== undefined && (
                        <>
                          {summaryData.comparison.netChange >= 0 ? (
                            <ArrowUp className='h-4 w-4 text-green-600' />
                          ) : (
                            <ArrowDown className='h-4 w-4 text-red-600' />
                          )}
                          <span
                            className={`text-sm font-medium ${
                              summaryData.comparison.netChange >= 0 ? 'text-green-600' : 'text-red-600'
                            }`}
                          >
                            {Math.abs(summaryData.comparison.netChange).toFixed(1)}%
                          </span>
                          <span className='text-sm text-blue-700'>vs last month</span>
                        </>
                      )}
                    </div>
                  </div>
                  <div className='w-16 h-16 bg-blue-200 rounded-full flex items-center justify-center'>
                    <Wallet className='h-8 w-8 text-blue-700' />
                  </div>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Charts Grid */}
      <div className='grid grid-cols-1 lg:grid-cols-2 gap-6'>
        {/* Spending by Category */}
        <SpendingByCategory startDate={dateRange?.from?.toISOString()} endDate={dateRange?.to?.toISOString()} />

        {/* Monthly Trends */}
        <MonthlyTrends months={6} />

        {/* Account Balances */}
        <AccountBalances />

        {/* Income vs Expenses */}
        <IncomeExpenses />
      </div>

      {/* Additional Insights */}
      <Card>
        <CardHeader>
          <CardTitle className='flex items-center gap-2'>
            <PieChart className='h-5 w-5 text-indigo-600' />
            Financial Insights
          </CardTitle>
        </CardHeader>
        <CardContent>
          {isLoadingSummary ? (
            <div className='flex items-center justify-center h-24'>
              <RefreshCw className='h-6 w-6 animate-spin text-gray-400' />
            </div>
          ) : (
            <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 text-center'>
              <div className='p-4 bg-green-50 rounded-lg border border-green-100'>
                <p className='text-sm text-green-600 font-medium'>Top Spending Category</p>
                <div className='flex items-center justify-center gap-2 mt-2'>
                  {summaryData?.insights?.topSpendingCategory?.color && (
                    <div
                      className='w-3 h-3 rounded-full'
                      style={{ backgroundColor: summaryData.insights.topSpendingCategory.color }}
                    />
                  )}
                  <p className='text-lg font-bold text-green-800'>
                    {summaryData?.insights?.topSpendingCategory?.name || 'None'}
                  </p>
                </div>
                {summaryData?.insights?.topSpendingCategory?.amount > 0 && (
                  <p className='text-sm text-green-600 mt-1'>
                    ${summaryData.insights.topSpendingCategory.amount.toLocaleString()}
                  </p>
                )}
              </div>

              <div className='p-4 bg-purple-50 rounded-lg border border-purple-100'>
                <p className='text-sm text-purple-600 font-medium'>Average Daily Spend</p>
                <p className='text-lg font-bold text-purple-800 mt-2'>
                  ${summaryData?.insights?.avgDailySpend?.toFixed(2) || '0.00'}
                </p>
                <p className='text-xs text-purple-600 mt-1'>This month</p>
              </div>

              <div className='p-4 bg-orange-50 rounded-lg border border-orange-100'>
                <p className='text-sm text-orange-600 font-medium'>Financial Health</p>
                <p className='text-lg font-bold text-orange-800 mt-2'>{summaryData?.insights?.healthLabel || 'N/A'}</p>
                {summaryData?.insights?.healthScore !== undefined && (
                  <div className='mt-2'>
                    <div className='w-full bg-orange-200 rounded-full h-2'>
                      <div
                        className='bg-orange-600 h-2 rounded-full transition-all duration-500'
                        style={{ width: `${summaryData.insights.healthScore}%` }}
                      />
                    </div>
                    <p className='text-xs text-orange-600 mt-1'>{summaryData.insights.healthScore}/100</p>
                  </div>
                )}
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}

import { createFileRoute } from '@tanstack/react-router'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { useAccounts, useTransactions } from '@/lib/hooks/use-plaid'
import {
  DollarSign,
  TrendingUp,
  TrendingDown,
  PlusCircle,
  BarChart3,
  ArrowUpRight,
  ArrowDownRight,
  Wallet,
  Target,
  Calendar,
} from 'lucide-react'
import { BankConnectionCard, TransactionsList } from '@/components/transactions'
import { RecurringExpenses } from '@/components/analytics'

export const Route = createFileRoute('/_dashboard/dashboard/')({
  head: () => ({
    meta: [
      {
        title: 'Dashboard - SpendLens',
      },
      {
        name: 'description',
        content: 'Financial dashboard with account balances, recent transactions, and spending overview',
      },
    ],
  }),
  component: Dashboard,
})

function Dashboard() {
  // Fetch real data
  const { data: accountsResponse, isLoading: isLoadingAccounts } = useAccounts()
  const { data: transactionsResponse, isLoading: isLoadingTransactions } = useTransactions(100, 1) // Get more transactions for analysis

  const accounts = accountsResponse || []
  const transactions = transactionsResponse?.transactions || []

  // Calculate real statistics
  const calculateStats = () => {
    // Total Balance from all accounts
    const totalBalance = accounts.reduce((sum, account) => sum + (account.currentBalance || 0), 0)

    // Current month transactions
    const currentDate = new Date()
    const currentMonth = currentDate.getMonth()
    const currentYear = currentDate.getFullYear()

    const currentMonthTransactions = transactions.filter((t) => {
      const transactionDate = new Date(t.date)
      return transactionDate.getMonth() === currentMonth && transactionDate.getFullYear() === currentYear
    })

    // Previous month for comparison
    const previousMonth = currentMonth === 0 ? 11 : currentMonth - 1
    const previousYear = currentMonth === 0 ? currentYear - 1 : currentYear

    const previousMonthTransactions = transactions.filter((t) => {
      const transactionDate = new Date(t.date)
      return transactionDate.getMonth() === previousMonth && transactionDate.getFullYear() === previousYear
    })

    // Calculate income and expenses (Plaid: positive = money out, negative = money in)
    const currentMonthIncome = currentMonthTransactions
      .filter((t) => t.amount < 0) // negative amounts are income
      .reduce((sum, t) => sum + Math.abs(t.amount), 0)

    const currentMonthExpenses = currentMonthTransactions
      .filter((t) => t.amount > 0) // positive amounts are expenses
      .reduce((sum, t) => sum + t.amount, 0)

    const previousMonthIncome = previousMonthTransactions
      .filter((t) => t.amount < 0)
      .reduce((sum, t) => sum + Math.abs(t.amount), 0)

    const previousMonthExpenses = previousMonthTransactions
      .filter((t) => t.amount > 0)
      .reduce((sum, t) => sum + t.amount, 0)

    // Calculate percentage changes
    const incomeChange =
      previousMonthIncome > 0
        ? (((currentMonthIncome - previousMonthIncome) / previousMonthIncome) * 100).toFixed(1)
        : '0.0'

    const expenseChange =
      previousMonthExpenses > 0
        ? (((currentMonthExpenses - previousMonthExpenses) / previousMonthExpenses) * 100).toFixed(1)
        : '0.0'

    // Savings rate calculation
    const savingsRate =
      currentMonthIncome > 0
        ? (((currentMonthIncome - currentMonthExpenses) / currentMonthIncome) * 100).toFixed(1)
        : '0.0'

    return {
      totalBalance,
      currentMonthIncome,
      currentMonthExpenses,
      incomeChange: parseFloat(incomeChange),
      expenseChange: parseFloat(expenseChange),
      savingsRate: parseFloat(savingsRate),
      transactionCount: currentMonthTransactions.length,
    }
  }

  const stats = calculateStats()

  // Stats configuration with real data
  const statsCards = [
    {
      title: 'Total Balance',
      value: `$${stats.totalBalance.toFixed(2)}`,
      change: '+2.5%', // Could calculate based on historical data
      trend: 'up',
      icon: DollarSign,
      gradient: 'from-emerald-500 to-emerald-600',
      bgGradient: 'from-emerald-50 to-emerald-100',
    },
    {
      title: 'Monthly Income',
      value: `$${stats.currentMonthIncome.toFixed(2)}`,
      change: `${stats.incomeChange >= 0 ? '+' : ''}${stats.incomeChange}%`,
      trend: stats.incomeChange >= 0 ? 'up' : 'down',
      icon: TrendingUp,
      gradient: 'from-blue-500 to-blue-600',
      bgGradient: 'from-blue-50 to-blue-100',
    },
    {
      title: 'Monthly Expenses',
      value: `$${stats.currentMonthExpenses.toFixed(2)}`,
      change: `${stats.expenseChange >= 0 ? '+' : ''}${stats.expenseChange}%`,
      trend: stats.expenseChange <= 0 ? 'up' : 'down', // Lower expenses = good trend
      icon: TrendingDown,
      gradient: 'from-red-500 to-red-600',
      bgGradient: 'from-red-50 to-red-100',
    },
    {
      title: 'Savings Rate',
      value: `${stats.savingsRate}%`,
      change: `${stats.transactionCount} transactions`,
      trend: stats.savingsRate >= 20 ? 'up' : 'down', // 20% savings rate is good
      icon: Target,
      gradient: 'from-purple-500 to-purple-600',
      bgGradient: 'from-purple-50 to-purple-100',
    },
  ]

  // Loading state
  if (isLoadingAccounts || isLoadingTransactions) {
    return (
      <div className='space-y-8'>
        <div className='flex flex-col md:flex-row md:items-center justify-between gap-4'>
          <div>
            <h1 className='text-4xl font-bold bg-gradient-to-r from-gray-900 to-gray-600 bg-clip-text text-transparent'>
              Welcome Back!
            </h1>
            <p className='text-gray-600 mt-2 text-lg'>Loading your financial overview...</p>
          </div>
        </div>

        <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6'>
          {Array.from({ length: 4 }).map((_, i) => (
            <Card key={i} className='border-0 shadow-lg'>
              <CardHeader className='pb-3'>
                <Skeleton className='h-4 w-20' />
              </CardHeader>
              <CardContent className='pt-0'>
                <Skeleton className='h-8 w-24 mb-2' />
                <Skeleton className='h-4 w-16' />
              </CardContent>
            </Card>
          ))}
        </div>

        <div className='grid grid-cols-1 lg:grid-cols-3 gap-8'>
          <div className='lg:col-span-2'>
            <BankConnectionCard />
          </div>
          <Card className='border-0 shadow-lg'>
            <CardHeader>
              <Skeleton className='h-6 w-32' />
            </CardHeader>
            <CardContent>
              <Skeleton className='h-20 w-full' />
            </CardContent>
          </Card>
        </div>
      </div>
    )
  }

  const quickActions = [
    {
      title: 'Add Income',
      description: 'Record new income',
      icon: ArrowUpRight,
      color: 'from-green-500 to-green-600',
      bgColor: 'bg-green-50 hover:bg-green-100',
    },
    {
      title: 'Add Expense',
      description: 'Track new expense',
      icon: ArrowDownRight,
      color: 'from-red-500 to-red-600',
      bgColor: 'bg-red-50 hover:bg-red-100',
    },
    {
      title: 'View Analytics',
      description: 'Detailed insights',
      icon: BarChart3,
      color: 'from-blue-500 to-blue-600',
      bgColor: 'bg-blue-50 hover:bg-blue-100',
    },
    {
      title: 'Set Budget',
      description: 'Manage spending',
      icon: Wallet,
      color: 'from-purple-500 to-purple-600',
      bgColor: 'bg-purple-50 hover:bg-purple-100',
    },
  ]

  return (
    <div className='space-y-8'>
      {/* Header */}
      <div className='flex flex-col md:flex-row md:items-center justify-between gap-4'>
        <div>
          <h1 className='text-4xl font-bold bg-gradient-to-r from-gray-900 to-gray-600 bg-clip-text text-transparent'>
            Welcome Back!
          </h1>
          <p className='text-gray-600 mt-2 text-lg'>Here's your financial overview for today</p>
        </div>
        <div className='flex space-x-3'>
          {/* <Button variant='outline' className='border-gray-200 hover:border-gray-300'>
            <Calendar className='mr-2 h-4 w-4' />
            This Month
          </Button>
          <Button variant='outline' className='border-gray-200 hover:border-gray-300'>
            <Filter className='mr-2 h-4 w-4' />
            Filter
          </Button>
          <Button variant='outline' className='border-gray-200 hover:border-gray-300'>
            <Download className='mr-2 h-4 w-4' />
            Export
          </Button> */}
          <Button variant={'sync'}>
            <PlusCircle className='mr-2 h-4 w-4' />
            Add Transaction
          </Button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6'>
        {statsCards.map((stat, index) => {
          const Icon = stat.icon
          const TrendIcon = stat.trend === 'up' ? ArrowUpRight : ArrowDownRight
          return (
            <Card
              key={index}
              className='border-0 shadow-lg hover:shadow-xl transition-all duration-300 overflow-hidden group'
            >
              <div className={`h-2 bg-gradient-to-r ${stat.gradient}`}></div>
              <CardHeader className='pb-3'>
                <div className='flex items-center justify-between'>
                  <CardTitle className='text-sm font-medium text-gray-600 uppercase tracking-wide'>
                    {stat.title}
                  </CardTitle>
                  <div
                    className={`p-2 rounded-xl bg-gradient-to-r ${stat.bgGradient} group-hover:scale-110 transition-transform duration-200`}
                  >
                    <Icon className={`h-5 w-5 bg-gradient-to-r ${stat.gradient} bg-clip-text text-transparent`} />
                  </div>
                </div>
              </CardHeader>
              <CardContent className='pt-0'>
                <div className='text-3xl font-bold text-gray-900 mb-2'>{stat.value}</div>
                <div className='flex items-center space-x-2'>
                  <div
                    className={`flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                      stat.trend === 'up' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                    }`}
                  >
                    <TrendIcon className='h-3 w-3 mr-1' />
                    {stat.change}
                  </div>
                  <span className='text-xs text-gray-500'>vs last month</span>
                </div>
              </CardContent>
            </Card>
          )
        })}
      </div>

      {/* Additional Stats Row */}
      <div className='grid grid-cols-1 md:grid-cols-3 gap-6'>
        <Card className='border-0 shadow-lg bg-gradient-to-br from-blue-50 to-indigo-100'>
          <CardContent className='p-6'>
            <div className='flex items-center justify-between'>
              <div>
                <p className='text-sm font-medium text-blue-700'>Monthly Budget</p>
                <p className='text-2xl font-bold text-blue-900'>
                  ${stats.currentMonthIncome > 0 ? (stats.currentMonthIncome * 0.8).toFixed(2) : '0.00'}
                </p>
                <p className='text-sm text-blue-600'>
                  $
                  {stats.currentMonthIncome > 0
                    ? Math.max(0, stats.currentMonthIncome * 0.8 - stats.currentMonthExpenses).toFixed(2)
                    : '0.00'}{' '}
                  remaining
                </p>
              </div>
              <div className='w-16 h-16 bg-blue-200 rounded-full flex items-center justify-center'>
                <Target className='h-8 w-8 text-blue-700' />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className='border-0 shadow-lg bg-gradient-to-br from-emerald-50 to-green-100'>
          <CardContent className='p-6'>
            <div className='flex items-center justify-between'>
              <div>
                <p className='text-sm font-medium text-emerald-700'>Connected Accounts</p>
                <p className='text-2xl font-bold text-emerald-900'>{accounts.length}</p>
                <p className='text-sm text-emerald-600'>
                  {accounts.filter((acc) => acc.currentBalance && acc.currentBalance > 0).length} with positive balance
                </p>
              </div>
              <div className='w-16 h-16 bg-emerald-200 rounded-full flex items-center justify-center'>
                <Calendar className='h-8 w-8 text-emerald-700' />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className='border-0 shadow-lg bg-gradient-to-br from-purple-50 to-violet-100'>
          <CardContent className='p-6'>
            <div className='flex items-center justify-between'>
              <div>
                <p className='text-sm font-medium text-purple-700'>Categories</p>
                <p className='text-2xl font-bold text-purple-900'>
                  {[...new Set(transactions.flatMap((t) => t.category || []))].length}
                </p>
                <p className='text-sm text-purple-600'>
                  {Math.round(
                    stats.transactionCount /
                      Math.max(1, [...new Set(transactions.flatMap((t) => t.category || []))].length),
                  )}{' '}
                  avg per category
                </p>
              </div>
              <div className='w-16 h-16 bg-purple-200 rounded-full flex items-center justify-center'>
                <Wallet className='h-8 w-8 text-purple-700' />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className='grid grid-cols-1 lg:grid-cols-3 gap-8'>
        {/* Bank Connections */}
        <div className='lg:col-span-2'>
          <BankConnectionCard />
        </div>

        {/* Quick Actions */}
        <Card className='border-0 shadow-lg'>
          <CardHeader className='border-b border-gray-100'>
            <CardTitle className='flex items-center text-xl font-semibold'>
              <BarChart3 className='mr-3 h-6 w-6 text-purple-600' />
              Quick Actions
            </CardTitle>
          </CardHeader>
          <CardContent className='p-6'>
            <div className='space-y-4'>
              {quickActions.map((action, index) => {
                const Icon = action.icon
                return (
                  <Button
                    key={index}
                    variant='ghost'
                    className={`w-full h-16 justify-start p-4 ${action.bgColor} border-0 hover:scale-105 transition-all duration-200`}
                  >
                    <div
                      className={`w-10 h-10 rounded-lg bg-gradient-to-r ${action.color} flex items-center justify-center mr-4`}
                    >
                      <Icon className='h-5 w-5 text-white' />
                    </div>
                    <div className='text-left'>
                      <p className='font-semibold text-gray-900'>{action.title}</p>
                      <p className='text-sm text-gray-600'>{action.description}</p>
                    </div>
                  </Button>
                )
              })}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Recurring Expenses Section */}
      <div className='mt-8'>
        <RecurringExpenses />
      </div>

      {/* Bank Transactions */}
      <div className='mt-8'>
        <TransactionsList />
      </div>
    </div>
  )
}

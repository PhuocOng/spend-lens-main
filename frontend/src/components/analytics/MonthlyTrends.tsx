import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts'
import { useMonthlyTrends } from '@/lib/hooks/use-plaid'
import { Loader2, TrendingUp } from 'lucide-react'

interface MonthlyTrendsProps {
  months?: number
}

export const MonthlyTrends = ({ months = 6 }: MonthlyTrendsProps) => {
  const { data, isLoading, error } = useMonthlyTrends(months)

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className='bg-white p-3 border rounded-lg shadow-lg'>
          <p className='font-medium'>{label}</p>
          {payload.map((entry: any, index: number) => (
            <p key={index} style={{ color: entry.color }}>
              {entry.dataKey}: ${entry.value.toFixed(2)}
            </p>
          ))}
        </div>
      )
    }
    return null
  }

  if (isLoading) {
    return (
      <Card className='h-[420px]'>
        <CardHeader>
          <CardTitle className='flex items-center gap-2'>
            <TrendingUp className='h-5 w-5 text-blue-600' />
            Monthly Trends
          </CardTitle>
        </CardHeader>
        <CardContent className='flex items-center justify-center h-[300px]'>
          <Loader2 className='h-8 w-8 animate-spin text-gray-400' />
        </CardContent>
      </Card>
    )
  }

  if (error || !data?.data?.length) {
    return (
      <Card className='h-[420px]'>
        <CardHeader>
          <CardTitle className='flex items-center gap-2'>
            <TrendingUp className='h-5 w-5 text-blue-600' />
            Monthly Trends
          </CardTitle>
        </CardHeader>
        <CardContent className='flex items-center justify-center h-[300px]'>
          <p className='text-gray-500'>No trend data available</p>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className='h-[420px]'>
      <CardHeader>
        <CardTitle className='flex items-center gap-2'>
          <TrendingUp className='h-5 w-5 text-blue-600' />
          Monthly Trends
        </CardTitle>
        <p className='text-sm text-gray-600'>Income vs Expenses over {months} months</p>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width='100%' height={300}>
          <LineChart data={data.data}>
            <CartesianGrid strokeDasharray='3 3' />
            <XAxis dataKey='month' />
            <YAxis />
            <Tooltip content={<CustomTooltip />} />
            <Legend />
            <Line type='monotone' dataKey='income' stroke='#10B981' strokeWidth={2} name='Income' />
            <Line type='monotone' dataKey='expenses' stroke='#EF4444' strokeWidth={2} name='Expenses' />
            <Line type='monotone' dataKey='net' stroke='#3B82F6' strokeWidth={2} strokeDasharray='5 5' name='Net' />
          </LineChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  )
}

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts'
import { useIncomeExpenses } from '@/lib/hooks/use-plaid'
import { Loader2, DollarSign } from 'lucide-react'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { useState } from 'react'

export const IncomeExpenses = () => {
  const [period, setPeriod] = useState('monthly')
  const { data, isLoading, error } = useIncomeExpenses(period)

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
          {payload[0]?.payload?.savingsRate !== undefined && (
            <p className='text-blue-600 font-medium'>Savings Rate: {payload[0].payload.savingsRate}%</p>
          )}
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
            <DollarSign className='h-5 w-5 text-emerald-600' />
            Income vs Expenses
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
            <DollarSign className='h-5 w-5 text-emerald-600' />
            Income vs Expenses
          </CardTitle>
        </CardHeader>
        <CardContent className='flex items-center justify-center h-[300px]'>
          <p className='text-gray-500'>No income/expense data available</p>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className='h-[420px]'>
      <CardHeader>
        <div className='flex items-center justify-between'>
          <CardTitle className='flex items-center gap-2'>
            <DollarSign className='h-5 w-5 text-emerald-600' />
            Income vs Expenses
          </CardTitle>
          <Select value={period} onValueChange={setPeriod}>
            <SelectTrigger className='w-32'>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value='weekly'>Weekly</SelectItem>
              <SelectItem value='monthly'>Monthly</SelectItem>
              <SelectItem value='yearly'>Yearly</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <p className='text-sm text-gray-600'>{period.charAt(0).toUpperCase() + period.slice(1)} comparison</p>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width='100%' height={300}>
          <AreaChart data={data.data}>
            <defs>
              <linearGradient id='colorIncome' x1='0' y1='0' x2='0' y2='1'>
                <stop offset='5%' stopColor='#10B981' stopOpacity={0.8} />
                <stop offset='95%' stopColor='#10B981' stopOpacity={0.1} />
              </linearGradient>
              <linearGradient id='colorExpenses' x1='0' y1='0' x2='0' y2='1'>
                <stop offset='5%' stopColor='#EF4444' stopOpacity={0.8} />
                <stop offset='95%' stopColor='#EF4444' stopOpacity={0.1} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray='3 3' />
            <XAxis dataKey='period' />
            <YAxis />
            <Tooltip content={<CustomTooltip />} />
            <Legend />
            <Area
              type='monotone'
              dataKey='income'
              stackId='1'
              stroke='#10B981'
              fill='url(#colorIncome)'
              name='Income'
            />
            <Area
              type='monotone'
              dataKey='expenses'
              stackId='2'
              stroke='#EF4444'
              fill='url(#colorExpenses)'
              name='Expenses'
            />
          </AreaChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  )
}

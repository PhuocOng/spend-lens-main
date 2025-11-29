import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import { useAccountBalances } from '@/lib/hooks/use-plaid'
import { Loader2, Wallet } from 'lucide-react'

export const AccountBalances = () => {
  const { data, isLoading, error } = useAccountBalances()

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload
      return (
        <div className='bg-white p-3 border rounded-lg shadow-lg'>
          <p className='font-medium'>{label}</p>
          <p className='text-blue-600'>Balance: ${payload[0].value.toFixed(2)}</p>
          <p className='text-gray-600 text-sm'>
            {data.type} - {data.subtype}
          </p>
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
            <Wallet className='h-5 w-5 text-purple-600' />
            Account Balances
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
            <Wallet className='h-5 w-5 text-purple-600' />
            Account Balances
          </CardTitle>
        </CardHeader>
        <CardContent className='flex items-center justify-center h-[300px]'>
          <p className='text-gray-500'>No account data available</p>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className='h-[420px]'>
      <CardHeader>
        <CardTitle className='flex items-center gap-2'>
          <Wallet className='h-5 w-5 text-purple-600' />
          Account Balances
        </CardTitle>
        <p className='text-sm text-gray-600'>Total: ${data.total.toFixed(2)}</p>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width='100%' height={300}>
          <BarChart data={data.data} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
            <CartesianGrid strokeDasharray='3 3' />
            <XAxis dataKey='name' angle={-45} textAnchor='end' height={80} fontSize={12} />
            <YAxis />
            <Tooltip content={<CustomTooltip />} />
            <Bar dataKey='balance' fill='#8B5CF6' radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  )
}

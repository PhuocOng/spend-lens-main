import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts'
import { useSpendingByCategory } from '@/lib/hooks/use-plaid'
import { Loader2, DollarSign } from 'lucide-react'

interface SpendingByCategoryProps {
  startDate?: string
  endDate?: string
}

export const SpendingByCategory = ({ startDate, endDate }: SpendingByCategoryProps) => {
  const { data, isLoading, error } = useSpendingByCategory({ startDate, endDate })

  // Generate consistent colors for categories
  const generateCategoryColor = (categoryName: string): string => {
    // Special case for "Other" category
    if (categoryName === 'Other' || categoryName === 'other') {
      return '#B2B2B2' // Gray color for Other
    }

    let hash = 0
    for (let i = 0; i < categoryName.length; i++) {
      hash = categoryName.charCodeAt(i) + ((hash << 5) - hash)
    }

    // Generate vibrant colors using HSL
    const hue = Math.abs(hash) % 360
    const saturation = 65 + (Math.abs(hash) % 25) // 65-90% saturation
    const lightness = 50 + (Math.abs(hash) % 15) // 50-65% lightness

    return `hsl(${hue}, ${saturation}%, ${lightness}%)`
  }

  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload
      return (
        <div className='bg-white p-3 border rounded-lg shadow-lg'>
          <p className='font-medium'>{data.name}</p>
          <p className='text-green-600'>
            ${data.value.toFixed(2)} ({((data.value / (data.total || 1)) * 100).toFixed(1)}%)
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
            <DollarSign className='h-5 w-5 text-green-600' />
            Spending by Category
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
            <DollarSign className='h-5 w-5 text-green-600' />
            Spending by Category
          </CardTitle>
        </CardHeader>
        <CardContent className='flex items-center justify-center h-[300px]'>
          <p className='text-gray-500'>No spending data available</p>
        </CardContent>
      </Card>
    )
  }

  // Generate colors for each category
  const dataWithColors = data.data.map((item: any) => ({
    ...item,
    color: item.color || generateCategoryColor(item.name), // Use category color if available, otherwise generate
  }))

  return (
    <Card className='h-[420px]'>
      <CardHeader>
        <CardTitle className='flex items-center gap-2'>
          <DollarSign className='h-5 w-5 text-green-600' />
          Spending by Category
        </CardTitle>
        <p className='text-sm text-gray-600'>Total: ${data.total.toFixed(2)}</p>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width='100%' height={300}>
          <PieChart>
            <Pie
              data={dataWithColors}
              cx='50%'
              cy='50%'
              labelLine={false}
              outerRadius={80}
              fill='#8884d8'
              dataKey='value'
            >
              {dataWithColors.map((entry: any, index: number) => (
                <Cell key={`cell-${index}`} fill={entry.color} />
              ))}
            </Pie>
            <Tooltip content={<CustomTooltip />} />
            <Legend />
          </PieChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  )
}

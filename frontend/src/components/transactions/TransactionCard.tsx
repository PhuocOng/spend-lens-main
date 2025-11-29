import { MoreHorizontal, TrendingDown, TrendingUp, Edit2, Trash2, MapPin, StickyNote } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent } from '@/components/ui/card'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { format } from 'date-fns'
import type { Transaction } from '@/types/transaction.type'

interface TransactionCardProps {
  transaction: Transaction
  onEdit: (transaction: Transaction) => void
  onDelete: (id: string) => void
}

export function TransactionCard({ transaction, onEdit, onDelete }: TransactionCardProps) {
  // Determine if it's income based on amount (Plaid convention: negative = income, positive = expense)
  const isIncome = transaction.type === 'income' || (transaction.source === 'plaid' && transaction.amount < 0)
  const absoluteAmount = Math.abs(transaction.amount)
  const formattedAmount = `${isIncome ? '+' : '-'}$${absoluteAmount.toFixed(2)}`
  const formattedDate = format(new Date(transaction.date), 'MMM dd, yyyy')

  // Handle location display for Plaid transactions
  const getLocationString = () => {
    if (!transaction.location) return null
    if (typeof transaction.location === 'string') return transaction.location

    const loc = transaction.location
    const parts = [loc.address, loc.city, loc.region, loc.country].filter(Boolean)
    return parts.length > 0 ? parts.join(', ') : null
  }

  const locationString = getLocationString()

  return (
    <Card className='group hover:shadow-lg transition-all duration-300 border border-gray-100 bg-white'>
      <CardContent className='p-5'>
        <div className='relative'>
          {/* Actions Menu - Fixed to top right */}
          <div className='absolute top-0 right-0'>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant='ghost'
                  size='sm'
                  className='h-8 w-8 p-0 opacity-0 group-hover:opacity-100 transition-opacity'
                >
                  <MoreHorizontal className='h-4 w-4' />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align='end' className='bg-white border border-gray-200'>
                <DropdownMenuItem
                  onClick={() => onEdit(transaction)}
                  className='flex items-center text-gray-700 hover:bg-gray-50'
                >
                  <Edit2 className='mr-2 h-4 w-4' />
                  Edit Transaction
                </DropdownMenuItem>
                {transaction.source === 'manual' && (
                  <DropdownMenuItem
                    onClick={() => onDelete(transaction._id)}
                    className='flex items-center text-red-600 hover:bg-red-50'
                  >
                    <Trash2 className='mr-2 h-4 w-4' />
                    Delete Transaction
                  </DropdownMenuItem>
                )}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>

          {/* Main Content - with right margin for dropdown */}
          <div className='flex items-start space-x-4 pr-10'>
            {/* Category Icon & Color */}
            <div
              className='w-12 h-12 rounded-full flex items-center justify-center text-white font-medium shadow-sm flex-shrink-0'
              style={{ backgroundColor: transaction.category_info?.color || '#6B7280' }}
            >
              {transaction.category_info?.icon || '💰'}
            </div>

            {/* Transaction Details */}
            <div className='flex-1 min-w-0'>
              {/* Title */}
              <div className='mb-2'>
                <h3 className='text-lg font-semibold text-gray-900 leading-tight break-words pr-2'>
                  {transaction.name}
                </h3>
              </div>

              {/* Amount - positioned separately */}
              <div className='mb-3'>
                <div className={`flex items-center font-bold text-xl ${isIncome ? 'text-green-600' : 'text-red-600'}`}>
                  {isIncome ? <TrendingUp className='h-5 w-5 mr-1' /> : <TrendingDown className='h-5 w-5 mr-1' />}
                  {formattedAmount}
                </div>
              </div>

              {/* Category & Date */}
              <div className='flex items-center space-x-3 mb-3'>
                <Badge variant='secondary' className='bg-gray-100 text-gray-700 text-sm'>
                  {transaction.category_info?.name || 'Uncategorized'}
                </Badge>
                <span className='text-sm text-gray-500'>{formattedDate}</span>
                {transaction.source === 'plaid' && (
                  <Badge variant='outline' className='text-xs text-blue-600 border-blue-200'>
                    Auto-synced
                  </Badge>
                )}
              </div>

              {/* Optional Details */}
              {(transaction.merchantName || locationString || transaction.notes) && (
                <div className='space-y-1'>
                  {transaction.merchantName && (
                    <div className='flex items-center text-sm text-gray-600'>
                      <span className='font-medium'>🏪 {transaction.merchantName}</span>
                    </div>
                  )}
                  {locationString && (
                    <div className='flex items-center text-sm text-gray-600'>
                      <MapPin className='h-3 w-3 mr-1' />
                      <span>{locationString}</span>
                    </div>
                  )}
                  {transaction.notes && (
                    <div className='flex items-start text-sm text-gray-600'>
                      <StickyNote className='h-3 w-3 mr-1 mt-0.5' />
                      <span className='line-clamp-2'>{transaction.notes}</span>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

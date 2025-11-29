import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { MoreHorizontal, Edit, Eye, EyeOff, Trash2, Calendar, Hash, Loader2 } from 'lucide-react'
import type { Category } from '@/lib/api/category.api'

interface CategoryCardProps {
  category: Category
  onEdit?: (category: Category) => void
  onToggleStatus?: (id: string) => void
  onDelete?: (id: string) => void
  showActions?: boolean
  loading?: {
    toggleStatus?: boolean
    delete?: boolean
  }
}

export function CategoryCard({ category, onEdit, onToggleStatus, onDelete, showActions = true, loading }: CategoryCardProps) {
  const handleEdit = () => onEdit?.(category)
  const handleToggleStatus = () => onToggleStatus?.(category._id)
  const handleDelete = () => onDelete?.(category._id)

  return (
    <Card
      className={`group relative overflow-hidden transition-all duration-300 hover:shadow-lg hover:scale-[1.02] bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 ${
        !category.isActive ? 'opacity-50 hover:opacity-100' : ''
      }`}
    >
      {/* Gradient Background */}
      <div
        className='absolute inset-0 opacity-3 group-hover:opacity-8 transition-opacity duration-300'
        style={{
          background: `linear-gradient(135deg, ${category.color}08 0%, ${category.color}15 100%)`,
        }}
      />

      {/* Animated Border */}
      <div
        className='absolute top-0 left-0 w-full h-1 transition-all duration-300 group-hover:h-2'
        style={{ backgroundColor: category.color }}
      />

      <CardContent className='relative p-6'>
        {/* Header */}
        <div className='flex items-start justify-between mb-4'>
          <div className='flex items-center space-x-3'>
            {/* Icon with animation */}
            <div
              className='w-12 h-12 rounded-xl flex items-center justify-center text-white text-lg font-semibold shadow-md transition-transform duration-300 group-hover:scale-110 group-hover:rotate-3'
              style={{
                backgroundColor: category.color,
                boxShadow: `0 8px 25px -8px ${category.color}60`,
              }}
            >
              {category.icon || '📂'}
            </div>
            <div>
              <h3 className='font-bold text-lg text-gray-900 dark:text-gray-100 group-hover:text-gray-700 dark:group-hover:text-gray-200 transition-colors'>
                {category.name}
              </h3>
              <div className='flex items-center space-x-2 mt-1'>
                <Badge
                  variant={category.type === 'income' ? 'default' : 'secondary'}
                  className='text-xs font-medium border'
                  style={{
                    backgroundColor: category.type === 'income' ? '#ECFDF5' : '#FEF3C7',
                    color: category.type === 'income' ? '#059669' : '#D97706',
                    borderColor: category.type === 'income' ? '#A7F3D0' : '#FCD34D',
                  }}
                >
                  {category.type === 'income' ? '💰 Income' : '💸 Expense'}
                </Badge>
                {category.isDefault && (
                  <Badge
                    variant='outline'
                    className='text-xs bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-300 border-blue-200 dark:border-blue-800'
                  >
                    ⭐ Default
                  </Badge>
                )}
              </div>
            </div>
          </div>

          {showActions && (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant='ghost'
                  size='sm'
                  className='h-8 w-8 p-0 opacity-60 group-hover:opacity-100 transition-opacity duration-300 hover:bg-gray-200 dark:hover:bg-gray-700 bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm border border-gray-200 dark:border-gray-600'
                  disabled={loading?.toggleStatus || loading?.delete}
                >
                  {loading?.toggleStatus || loading?.delete ? (
                    <Loader2 className='h-4 w-4 animate-spin text-gray-700 dark:text-gray-300' />
                  ) : (
                    <MoreHorizontal className='h-4 w-4 text-gray-700 dark:text-gray-300' />
                  )}
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent
                align='end'
                className='w-56 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 shadow-lg rounded-lg p-2'
              >
                <DropdownMenuItem
                  onClick={handleEdit}
                  className='cursor-pointer hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-md p-3 transition-colors'
                >
                  <Edit className='mr-3 h-4 w-4 text-blue-500' />
                  <div className='flex flex-col'>
                    <span className='font-medium text-gray-900 dark:text-gray-100'>Edit Category</span>
                    <span className='text-xs text-gray-500 dark:text-gray-400'>Modify name, color, and settings</span>
                  </div>
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={handleToggleStatus}
                  className='cursor-pointer hover:bg-orange-50 dark:hover:bg-orange-900/20 rounded-md p-3 transition-colors'
                  disabled={loading?.toggleStatus}
                >
                  {loading?.toggleStatus ? (
                    <Loader2 className='mr-3 h-4 w-4 animate-spin text-orange-500' />
                  ) : category.isActive ? (
                    <EyeOff className='mr-3 h-4 w-4 text-orange-500' />
                  ) : (
                    <Eye className='mr-3 h-4 w-4 text-green-500' />
                  )}
                  <div className='flex flex-col'>
                    <span className='font-medium text-gray-900 dark:text-gray-100'>
                      {category.isActive ? 'Deactivate' : 'Activate'} Category
                    </span>
                    <span className='text-xs text-gray-500 dark:text-gray-400'>
                      {category.isActive ? 'Hide from transaction forms' : 'Show in transaction forms'}
                    </span>
                  </div>
                </DropdownMenuItem>
                {!category.isDefault && (
                  <>
                    <DropdownMenuSeparator className='my-2 bg-gray-200 dark:bg-gray-600' />
                    <DropdownMenuItem
                      onClick={handleDelete}
                      className='text-red-600 dark:text-red-400 cursor-pointer hover:bg-red-50 dark:hover:bg-red-900/20 rounded-md p-3 transition-colors'
                      disabled={loading?.delete}
                    >
                      {loading?.delete ? (
                        <Loader2 className='mr-3 h-4 w-4 animate-spin' />
                      ) : (
                        <Trash2 className='mr-3 h-4 w-4' />
                      )}
                      <div className='flex flex-col'>
                        <span className='font-medium'>Delete Category</span>
                        <span className='text-xs text-red-400 dark:text-red-500'>Permanently remove this category</span>
                      </div>
                    </DropdownMenuItem>
                  </>
                )}
              </DropdownMenuContent>
            </DropdownMenu>
          )}
        </div>

        {/* Description */}
        <div className='mb-4 min-h-[20px]'>
          {category.description ? (
            <p className='text-sm text-gray-600 dark:text-gray-400 line-clamp-2 leading-relaxed'>
              {category.description}
            </p>
          ) : (
            <div className='h-5'></div>
          )}
        </div>

        {/* Status Badge */}
        {!category.isActive && (
          <div className='mb-4'>
            <Badge
              variant='destructive'
              className='text-xs bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-300 border border-red-200 dark:border-red-800'
            >
              🚫 Inactive
            </Badge>
          </div>
        )}

        {/* Footer Info */}
        <div className='flex items-center justify-between pt-4 border-t border-gray-50 dark:border-gray-800'>
          <div className='flex items-center space-x-2 text-xs text-gray-500 dark:text-gray-400'>
            <Hash className='h-3 w-3' />
            <span>Order {category.sortOrder}</span>
          </div>
          <div className='flex items-center space-x-3'>
            <div className='flex items-center space-x-2 text-xs text-gray-500 dark:text-gray-400'>
              <Calendar className='h-3 w-3' />
              <span>{new Date(category.createdAt).toLocaleDateString()}</span>
            </div>
            {/* Quick Actions */}
            <div className='flex items-center space-x-1 opacity-0 group-hover:opacity-100 transition-opacity duration-300'>
              <Button
                variant='ghost'
                size='sm'
                onClick={handleEdit}
                className='h-6 w-6 p-0 hover:bg-blue-100 dark:hover:bg-blue-900/20'
                title='Quick Edit'
              >
                <Edit className='h-3 w-3 text-blue-500' />
              </Button>
              <Button
                variant='ghost'
                size='sm'
                onClick={handleToggleStatus}
                className='h-6 w-6 p-0 hover:bg-orange-100 dark:hover:bg-orange-900/20'
                title={category.isActive ? 'Deactivate' : 'Activate'}
              >
                {category.isActive ? (
                  <EyeOff className='h-3 w-3 text-orange-500' />
                ) : (
                  <Eye className='h-3 w-3 text-green-500' />
                )}
              </Button>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

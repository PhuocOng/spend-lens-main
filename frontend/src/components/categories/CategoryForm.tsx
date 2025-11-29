import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Switch } from '@/components/ui/switch'
import { categoryFormSchema, type CategoryFormData } from '@/lib/schemas/category.schema'
import type { Category } from '@/lib/api/category.api'

interface CategoryFormProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  category?: Category | null
  onSubmit: (data: CategoryFormData) => void
  loading?: boolean
}

const predefinedColors = [
  '#3B82F6',
  '#EF4444',
  '#10B981',
  '#F59E0B',
  '#8B5CF6',
  '#EC4899',
  '#06B6D4',
  '#84CC16',
  '#F97316',
  '#6B7280',
]

const predefinedIcons = [
  '🏠',
  '🍔',
  '🚗',
  '💡',
  '🛒',
  '🎬',
  '💊',
  '📚',
  '✈️',
  '🎮',
  '👕',
  '⛽',
  '🍕',
  '☕',
  '🎵',
  '🏋️',
  '💰',
  '💼',
  '🎁',
  '🔧',
]

export function CategoryForm({ open, onOpenChange, category, onSubmit, loading = false }: CategoryFormProps) {
  const isEdit = !!category

  const form = useForm<CategoryFormData>({
    resolver: zodResolver(categoryFormSchema),
    defaultValues: {
      name: '',
      description: '',
      color: '#3B82F6',
      icon: '🏠',
      type: 'expense',
      isActive: true,
      sortOrder: 0,
    },
  })

  // Reset form when category changes (for edit mode)
  useEffect(() => {
    if (category && open) {
      console.log('Resetting form with category:', category)
      form.reset({
        name: category.name || '',
        description: category.description || '',
        color: category.color || '#3B82F6',
        icon: category.icon || '🏠',
        type: category.type || 'expense',
        isActive: category.isActive ?? true,
        sortOrder: category.sortOrder || 0,
      })
    } else if (!category && open) {
      // Reset to defaults for create mode
      form.reset({
        name: '',
        description: '',
        color: '#3B82F6',
        icon: '🏠',
        type: 'expense',
        isActive: true,
        sortOrder: 0,
      })
    }
  }, [category, open, form])

  const handleSubmit = (data: CategoryFormData) => {
    onSubmit(data)
    if (!isEdit) {
      form.reset()
    }
  }

  const handleClose = () => {
    onOpenChange(false)
    if (!isEdit) {
      form.reset()
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className='sm:max-w-[500px] bg-white border border-gray-200 shadow-xl'>
        <DialogHeader>
          <DialogTitle className='text-gray-900'>{isEdit ? 'Edit Category' : 'Create New Category'}</DialogTitle>
          <DialogDescription className='text-gray-600'>
            {isEdit ? 'Update the category information.' : 'Create a new category to organize your transactions.'}
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(handleSubmit)} className='space-y-4 p-1'>
            <div className='grid grid-cols-2 gap-4'>
              <FormField
                control={form.control}
                name='name'
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className='text-gray-700'>Name *</FormLabel>
                    <FormControl>
                      <Input
                        placeholder='Category name'
                        value={field.value as string}
                        onChange={field.onChange}
                        className='bg-white border-gray-300 text-gray-900'
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name='type'
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className='text-gray-700'>Type *</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value as string}>
                      <FormControl>
                        <SelectTrigger className='bg-white border-gray-300 text-gray-900'>
                          <SelectValue placeholder='Select type' />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent className='bg-white border-gray-300'>
                        <SelectItem value='income' className='text-gray-900'>
                          Income
                        </SelectItem>
                        <SelectItem value='expense' className='text-gray-900'>
                          Expense
                        </SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={form.control}
              name='description'
              render={({ field }) => (
                <FormItem>
                  <FormLabel className='text-gray-700'>Description</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder='Category description (optional)'
                      className='resize-none bg-white border-gray-300 text-gray-900'
                      value={(field.value as string) || ''}
                      onChange={field.onChange}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className='grid grid-cols-2 gap-4'>
              <FormField
                control={form.control}
                name='color'
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className='text-gray-700'>Color *</FormLabel>
                    <FormControl>
                      <div className='space-y-2'>
                        <Input
                          value={field.value as string}
                          onChange={field.onChange}
                          placeholder='#3B82F6'
                          className='bg-white border-gray-300 text-gray-900'
                        />
                        <div className='flex flex-wrap gap-1'>
                          {predefinedColors.map((color) => (
                            <button
                              key={color}
                              type='button'
                              className='w-6 h-6 rounded border-2 border-gray-300 hover:border-gray-500'
                              style={{ backgroundColor: color }}
                              onClick={() => field.onChange(color)}
                            />
                          ))}
                        </div>
                      </div>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name='icon'
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className='text-gray-700'>Icon *</FormLabel>
                    <FormControl>
                      <div className='space-y-2'>
                        <Input
                          value={(field.value as string) || ''}
                          onChange={field.onChange}
                          placeholder='🏠 or icon name'
                          className='bg-white border-gray-300 text-gray-900'
                        />
                        <div className='flex flex-wrap gap-1'>
                          {predefinedIcons.map((icon) => (
                            <button
                              key={icon}
                              type='button'
                              className='w-6 h-6 text-sm hover:bg-gray-100 rounded border border-gray-200'
                              onClick={() => field.onChange(icon)}
                            >
                              {icon}
                            </button>
                          ))}
                        </div>
                      </div>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div className='grid grid-cols-2 gap-4'>
              <FormField
                control={form.control}
                name='sortOrder'
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className='text-gray-700'>Sort Order</FormLabel>
                    <FormControl>
                      <Input
                        type='number'
                        min='0'
                        value={field.value as number}
                        onChange={(e) => field.onChange(parseInt(e.target.value) || 0)}
                        className='bg-white border-gray-300 text-gray-900'
                      />
                    </FormControl>
                    <FormDescription className='text-gray-500'>Lower numbers appear first</FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name='isActive'
                render={({ field }) => (
                  <FormItem className='flex flex-row items-center justify-between rounded-lg border border-gray-300 bg-white p-3'>
                    <div className='space-y-0.5'>
                      <FormLabel className='text-base text-gray-700'>Active</FormLabel>
                      <FormDescription className='text-gray-500'>Make category available for use</FormDescription>
                    </div>
                    <FormControl>
                      <Switch checked={field.value as boolean} onCheckedChange={field.onChange} />
                    </FormControl>
                  </FormItem>
                )}
              />
            </div>

            <DialogFooter className='bg-gray-50 -mx-6 -mb-6 px-6 py-4 rounded-b-lg border-t border-gray-200'>
              <Button
                type='button'
                variant='outline'
                onClick={handleClose}
                className='bg-white text-gray-700 border-gray-300'
              >
                Cancel
              </Button>
              <Button type='submit' disabled={loading} className='bg-blue-600 hover:bg-blue-700 text-white'>
                {loading ? 'Saving...' : isEdit ? 'Update Category' : 'Create Category'}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  )
}

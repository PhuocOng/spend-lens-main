import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form'
import { DollarSign, TrendingDown, TrendingUp } from 'lucide-react'
import { format } from 'date-fns'
import { transactionFormSchema, type TransactionFormData } from '@/lib/schemas/transaction.schema'
import { useCategories } from '@/lib/hooks/use-categories'
import type { Transaction } from '@/types/transaction.type'

interface TransactionFormProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  transaction?: Transaction | null
  onSubmit: (data: TransactionFormData) => void
  loading?: boolean
}

export function TransactionForm({ open, onOpenChange, transaction, onSubmit, loading = false }: TransactionFormProps) {
  const form = useForm<TransactionFormData>({
    resolver: zodResolver(transactionFormSchema),
    defaultValues: {
      amount: 0,
      name: '',
      type: 'expense',
      date: format(new Date(), 'yyyy-MM-dd'),
      categoryId: '',
      notes: '',
      merchantName: '',
      location: '',
    },
  })

  const { data: categoryData } = useCategories({ limit: 100 })
  const categories = categoryData?.categories || []

  // Watch form values for conditional logic
  const watchedType = form.watch('type')

  // Filter categories by transaction type
  const filteredCategories = categories.filter((category) => category.type === watchedType)

  // For editing, also include the current category even if it doesn't match the type
  const currentCategoryId = form.watch('categoryId')
  const currentCategory = categories.find((cat) => cat._id === currentCategoryId)
  const categoriesToShow = [...filteredCategories]

  if (currentCategory && !filteredCategories.find((cat) => cat._id === currentCategory._id)) {
    categoriesToShow.unshift(currentCategory)
  }

  useEffect(() => {
    if (!open) {
      form.reset({
        amount: 0,
        name: '',
        type: 'expense',
        date: format(new Date(), 'yyyy-MM-dd'),
        categoryId: '',
        notes: '',
        merchantName: '',
        location: '',
      })
    } else if (transaction) {
      // Pre-fill form with transaction data for editing
      // Convert transaction data to form format
      const transactionType =
        transaction.type || (transaction.source === 'plaid' && transaction.amount > 0 ? 'expense' : 'income')

      // Handle location from transaction (extract address from object)
      let locationString = ''
      if (transaction.location) {
        if (typeof transaction.location === 'string') {
          locationString = transaction.location
        } else {
          // Extract address field from location object
          locationString = transaction.location.address || ''
        }
      }

      form.reset({
        amount: Math.abs(transaction.amount), // Always positive in form
        name: transaction.name,
        type: transactionType as 'income' | 'expense',
        date: format(new Date(transaction.date), 'yyyy-MM-dd'),
        categoryId: String(transaction.category_info?._id || ''),
        notes: transaction.notes || '',
        merchantName: transaction.merchantName || '',
        location: locationString,
      })
    }
  }, [open, transaction, form])

  const handleSubmit = (data: TransactionFormData) => {
    onSubmit(data)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className='bg-white max-w-2xl max-h-[90vh] overflow-y-auto'>
        <DialogHeader>
          <DialogTitle className='flex items-center text-gray-900'>
            <DollarSign className='mr-2 h-5 w-5 text-blue-600' />
            {transaction ? 'Edit Transaction' : 'Add New Transaction'}
          </DialogTitle>
          <DialogDescription className='text-gray-600'>
            {transaction ? 'Update transaction details below.' : 'Fill in the details to create a new transaction.'}
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(handleSubmit)} className='space-y-6'>
            {/* Transaction Type & Amount Row */}
            <div className='grid grid-cols-1 md:grid-cols-2 gap-4'>
              <FormField
                control={form.control}
                name='type'
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className='text-gray-700 font-medium'>Transaction Type</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value as string}>
                      <FormControl>
                        <SelectTrigger className='bg-white border-gray-200'>
                          <SelectValue placeholder='Select type' />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent className='bg-white'>
                        <SelectItem value='income'>
                          <div className='flex items-center'>
                            <TrendingUp className='mr-2 h-4 w-4 text-green-600' />
                            💰 Income
                          </div>
                        </SelectItem>
                        <SelectItem value='expense'>
                          <div className='flex items-center'>
                            <TrendingDown className='mr-2 h-4 w-4 text-red-600' />
                            💸 Expense
                          </div>
                        </SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name='amount'
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className='text-gray-700 font-medium'>Amount ($)</FormLabel>
                    <FormControl>
                      <Input
                        type='number'
                        step='0.01'
                        min='0.01'
                        placeholder='0.00'
                        className='bg-white border-gray-200'
                        name={field.name}
                        value={typeof field.value === 'boolean' ? '' : field.value}
                        onBlur={field.onBlur}
                        onChange={(e) => field.onChange(e.target.value === '' ? 0 : parseFloat(e.target.value))}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            {/* Description & Category Row */}
            <div className='grid grid-cols-1 md:grid-cols-2 gap-4'>
              <FormField
                control={form.control}
                name='name'
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className='text-gray-700 font-medium'>Transaction Name</FormLabel>
                    <FormControl>
                      <Input placeholder='Transaction name' className='bg-white border-gray-200' {...(field as any)} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name='categoryId'
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className='text-gray-700 font-medium'>Category</FormLabel>
                    <Select
                      onValueChange={(value: string) => field.onChange(value)}
                      value={field.value ? String(field.value) : undefined}
                    >
                      <FormControl>
                        <SelectTrigger className='bg-white border-gray-200'>
                          <SelectValue placeholder='Select category' />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent className='bg-white max-h-[200px]'>
                        {categoriesToShow.map((category) => (
                          <SelectItem key={category._id} value={category._id}>
                            <div className='flex items-center'>
                              <div className='w-3 h-3 rounded-full mr-2' style={{ backgroundColor: category.color }} />
                              {category.icon} {category.name}
                              {category.type !== watchedType && (
                                <span className='ml-2 text-xs text-gray-500'>({category.type})</span>
                              )}
                            </div>
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            {/* Date & Merchant Row */}
            <div className='grid grid-cols-1 md:grid-cols-2 gap-4'>
              <FormField
                control={form.control}
                name='date'
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className='text-gray-700 font-medium'>Date</FormLabel>
                    <FormControl>
                      <Input type='date' className='bg-white border-gray-200' {...(field as any)} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name='merchantName'
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className='text-gray-700 font-medium'>Merchant (Optional)</FormLabel>
                    <FormControl>
                      <Input
                        placeholder='Store or merchant name'
                        className='bg-white border-gray-200'
                        {...(field as any)}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            {/* Location & Notes */}
            <div className='grid grid-cols-1 md:grid-cols-2 gap-4'>
              <FormField
                control={form.control}
                name='location'
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className='text-gray-700 font-medium'>Location (Optional)</FormLabel>
                    <FormControl>
                      <Input
                        placeholder='Transaction location'
                        className='bg-white border-gray-200'
                        {...(field as any)}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name='notes'
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className='text-gray-700 font-medium'>Notes (Optional)</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder='Additional notes'
                        className='bg-white border-gray-200 resize-none'
                        rows={3}
                        {...(field as any)}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            {/* Form Actions */}
            <div className='flex justify-end space-x-3 pt-6 border-t border-gray-100'>
              <Button
                type='button'
                variant='outline'
                onClick={() => onOpenChange(false)}
                disabled={loading}
                className='bg-white border-gray-200 text-gray-700 hover:bg-gray-50'
              >
                Cancel
              </Button>
              <Button
                type='submit'
                disabled={loading}
                className='bg-blue-600 hover:bg-blue-700 text-white min-w-[120px]'
              >
                {loading ? 'Saving...' : transaction ? 'Update Transaction' : 'Create Transaction'}
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  )
}

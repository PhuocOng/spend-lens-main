import { z } from 'zod'

export const transactionFormSchema = z.object({
  amount: z
    .number({
      required_error: 'Amount is required',
      invalid_type_error: 'Amount must be a number',
    })
    .refine((val) => val !== 0, { message: 'Amount cannot be zero' }),
  name: z
    .string()
    .min(1, { message: 'Transaction name is required' })
    .max(255, { message: 'Name must be less than 255 characters' }),
  type: z
    .enum(['income', 'expense'], {
      required_error: 'Transaction type is required',
    })
    .default('expense'),
  date: z.string().min(1, { message: 'Date is required' }),
  categoryId: z.string().min(1, { message: 'Category is required' }),
  notes: z.string().max(500, { message: 'Notes must be less than 500 characters' }).optional(),
  merchantName: z.string().max(100, { message: 'Merchant name must be less than 100 characters' }).optional(),
  location: z.string().max(200, { message: 'Location must be less than 200 characters' }).optional(),
})

export type TransactionFormData = z.infer<typeof transactionFormSchema>

import { z } from 'zod'

export const categoryFormSchema = z.object({
  name: z.string().min(1, 'Category name is required').max(50, 'Category name must not exceed 50 characters').trim(),
  description: z.string().max(200, 'Description must not exceed 200 characters').optional(),
  color: z
    .string()
    .min(1, 'Color is required')
    .regex(/^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/, 'Please enter a valid hex color')
    .default('#3B82F6'),
  icon: z.string().min(1, 'Icon is required').max(50, 'Icon name must not exceed 50 characters'),
  type: z.enum(['income', 'expense'], {
    required_error: 'Please select a category type',
  }),
  isActive: z.boolean().default(true),
  sortOrder: z.number().int().min(0).default(0),
})

export type CategoryFormData = z.infer<typeof categoryFormSchema>

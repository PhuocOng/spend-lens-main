import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import categoryApi from '@/lib/api/category.api'
import type {
  Category,
  CreateCategoryRequest,
  UpdateCategoryRequest,
  GetCategoriesParams,
  CategoryListResponse,
} from '@/lib/api/category.api'

// Query keys for categories
export const categoryKeys = {
  all: ['categories'] as const,
  lists: () => [...categoryKeys.all, 'list'] as const,
  list: (params?: GetCategoriesParams) => [...categoryKeys.lists(), params] as const,
  details: () => [...categoryKeys.all, 'detail'] as const,
  detail: (id: string) => [...categoryKeys.details(), id] as const,
  stats: () => [...categoryKeys.all, 'stats'] as const,
}

// Hook to get categories with filtering and pagination
export const useCategories = (params?: GetCategoriesParams) => {
  console.log('useCategories params:', params)
  return useQuery({
    queryKey: categoryKeys.list(params),
    queryFn: () => categoryApi.getCategories(params),
  })
}

// Hook to get category stats
export function useCategoryStats() {
  return useQuery({
    queryKey: categoryKeys.stats(),
    queryFn: () => categoryApi.getStats(),
    staleTime: 5 * 60 * 1000,
    gcTime: 10 * 60 * 1000,
  })
}

// Hook to get a single category
export function useCategory(id: string) {
  return useQuery({
    queryKey: categoryKeys.detail(id),
    queryFn: () => categoryApi.getCategory(id),
    enabled: !!id,
    staleTime: 5 * 60 * 1000,
    gcTime: 10 * 60 * 1000,
  })
}

// Hook to create a new category
export function useCreateCategory() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (data: CreateCategoryRequest) => categoryApi.createCategory(data),
    onSuccess: (data) => {
      // Invalidate and refetch all category lists
      queryClient.invalidateQueries({ queryKey: categoryKeys.all })

      // Force refetch to ensure immediate update
      queryClient.refetchQueries({ queryKey: categoryKeys.lists() })

      toast.success(`Category "${data.name}" created successfully!`)
    },
    onError: (error: any) => {
      const message = error?.response?.data?.message || 'Failed to create category'
      toast.error(message)
    },
  })
}

// Hook to update a category
export function useUpdateCategory() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateCategoryRequest }) => categoryApi.updateCategory(id, data),
    onSuccess: (data, variables) => {
      // Update the specific category in cache
      queryClient.setQueryData(categoryKeys.detail(variables.id), data)

      // Invalidate and refetch all category-related queries
      queryClient.invalidateQueries({ queryKey: categoryKeys.all })

      // Force refetch to ensure immediate update
      queryClient.refetchQueries({ queryKey: categoryKeys.lists() })

      toast.success(`Category "${data.name}" updated successfully!`)
    },
    onError: (error: any) => {
      const message = error?.response?.data?.message || 'Failed to update category'
      toast.error(message)
    },
  })
}

// Hook to toggle category status
export function useToggleCategoryStatus() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (id: string) => categoryApi.toggleStatus(id),
    onSuccess: (data, id) => {
      // Update the specific category in cache
      queryClient.setQueryData(categoryKeys.detail(id), data)

      // Invalidate and refetch all category-related queries
      queryClient.invalidateQueries({ queryKey: categoryKeys.all })
      queryClient.refetchQueries({ queryKey: categoryKeys.lists() })

      const status = data.isActive ? 'activated' : 'deactivated'
      toast.success(`Category "${data.name}" ${status} successfully!`)
    },
    onError: (error: any) => {
      const message = error?.response?.data?.message || 'Failed to toggle category status'
      toast.error(message)
    },
  })
}

// Hook to delete a category
export function useDeleteCategory() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (id: string) => categoryApi.deleteCategory(id),
    onSuccess: (data, id) => {
      // Remove from cache
      queryClient.removeQueries({ queryKey: categoryKeys.detail(id) })

      // Invalidate and refetch all category-related queries
      queryClient.invalidateQueries({ queryKey: categoryKeys.all })
      queryClient.refetchQueries({ queryKey: categoryKeys.lists() })

      toast.success(data.message || 'Category deleted successfully!')
    },
    onError: (error: any) => {
      const message = error?.response?.data?.message || 'Failed to delete category'
      toast.error(message)
    },
  })
}

// Hook to reorder categories
export function useReorderCategories() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (categoryIds: string[]) => categoryApi.reorderCategories(categoryIds),
    onSuccess: (data) => {
      // Invalidate lists to refetch with new order
      queryClient.invalidateQueries({ queryKey: categoryKeys.lists() })

      toast.success(data.message || 'Categories reordered successfully!')
    },
    onError: (error: any) => {
      const message = error?.response?.data?.message || 'Failed to reorder categories'
      toast.error(message)
    },
  })
}

// Hook for optimistic updates when creating categories
export function useOptimisticCategory() {
  const queryClient = useQueryClient()

  const addOptimisticCategory = (category: Partial<Category>) => {
    const tempId = `temp-${Date.now()}`
    const optimisticCategory: Category = {
      _id: tempId,
      name: category.name || '',
      description: category.description,
      color: category.color || '#3B82F6',
      icon: category.icon,
      type: category.type || 'expense',
      userId: 'current-user',
      isActive: category.isActive !== false,
      isDefault: false,
      sortOrder: category.sortOrder || 0,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }

    // Add to cache optimistically
    queryClient.setQueryData(categoryKeys.list(), (old: CategoryListResponse | undefined) => {
      if (!old) return old

      return {
        ...old,
        categories: [optimisticCategory, ...old.categories],
        pagination: {
          ...old.pagination,
          totalItems: old.pagination.totalItems + 1,
        },
      }
    })

    return tempId
  }

  const removeOptimisticCategory = (tempId: string) => {
    queryClient.setQueryData(categoryKeys.list(), (old: CategoryListResponse | undefined) => {
      if (!old) return old

      return {
        ...old,
        categories: old.categories.filter((cat) => cat._id !== tempId),
        pagination: {
          ...old.pagination,
          totalItems: old.pagination.totalItems - 1,
        },
      }
    })
  }

  return {
    addOptimisticCategory,
    removeOptimisticCategory,
  }
}

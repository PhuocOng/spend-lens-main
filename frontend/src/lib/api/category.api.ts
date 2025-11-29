import { apiClient } from './axios.config'

export interface Category {
  _id: string
  name: string
  description?: string
  color: string
  icon?: string
  type: 'income' | 'expense'
  userId: string
  isActive: boolean
  isDefault: boolean
  sortOrder: number
  createdAt: string
  updatedAt: string
}

export interface CreateCategoryRequest {
  name: string
  description?: string
  color?: string
  icon?: string
  type: 'income' | 'expense'
  isActive?: boolean
  sortOrder?: number
}

export interface UpdateCategoryRequest {
  name?: string
  description?: string
  color?: string
  icon?: string
  type?: 'income' | 'expense'
  isActive?: boolean
  sortOrder?: number
}

export interface GetCategoriesParams {
  type?: 'income' | 'expense'
  isActive?: boolean
  search?: string
  page?: number
  limit?: number
}

export interface CategoryListResponse {
  categories: Category[]
  pagination: {
    currentPage: number
    totalPages: number
    totalItems: number
    itemsPerPage: number
    hasNext: boolean
    hasPrev: boolean
  }
}

export interface CategoryStats {
  total: number
  income: number
  expense: number
}

export interface ApiResponse<T> {
  data: T
  message?: string
}

export const categoryApi = {
  // Get all categories for current user
  getCategories: async (params?: GetCategoriesParams): Promise<CategoryListResponse> => {
    const response = await apiClient.get<CategoryListResponse>('/categories', { params })
    return response.data
  },

  // Get category stats
  getStats: async (): Promise<CategoryStats> => {
    const response = await apiClient.get<CategoryStats>('/categories/stats')
    return response.data
  },

  // Get single category
  getCategory: async (id: string): Promise<Category> => {
    const response = await apiClient.get<Category>(`/categories/${id}`)
    return response.data
  },

  // Create new category
  createCategory: async (data: CreateCategoryRequest): Promise<Category> => {
    const response = await apiClient.post<Category>('/categories', data)
    return response.data
  },

  // Update category
  updateCategory: async (id: string, data: UpdateCategoryRequest): Promise<Category> => {
    const response = await apiClient.patch<Category>(`/categories/${id}`, data)
    return response.data
  },

  // Toggle category status (active/inactive)
  toggleStatus: async (id: string): Promise<Category> => {
    const response = await apiClient.patch<Category>(`/categories/${id}/toggle`)
    return response.data
  },

  // Delete category
  deleteCategory: async (id: string): Promise<{ message: string }> => {
    const response = await apiClient.delete<{ message: string }>(`/categories/${id}`)
    return response.data
  },

  // Reorder categories
  reorderCategories: async (categoryIds: string[]): Promise<{ message: string }> => {
    const response = await apiClient.post<{ message: string }>('/categories/reorder', {
      categoryIds,
    })
    return response.data
  },
}

export default categoryApi

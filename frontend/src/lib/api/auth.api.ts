import apiClient from './axios.config'
import type { LoginFormData, SignUpFormData } from '@/lib/schemas/auth.schema'

// Auth API Response Types
export interface AuthResponse {
  user: {
    id: string
    email: string
    firstName: string
    lastName: string
    createdAt: string
    updatedAt: string
  }
  token: {
    accessToken: string
    refreshToken: string
  }
}

export interface UserProfile {
  id: string
  email: string
  firstName: string
  lastName: string
  avatar?: string
  emailVerified: boolean
  settings: {
    currency: string
    timezone: string
    language: string
    notifications: {
      email: boolean
      push: boolean
      budgetAlerts: boolean
    }
  }
  createdAt: string
  updatedAt: string
}

export interface ApiError {
  status: number
  message: string
  data?: any
}

export interface SignUpResponse {
  message: string
  success: boolean
}

// Auth API Functions
export const authAPI = {
  /**
   * Sign in user with email and password
   */
  signIn: async (data: LoginFormData): Promise<AuthResponse> => {
    const response = await apiClient.post<AuthResponse>('/auth/signin', data)
    return response.data
  },

  /**
   * Sign up new user
   */
  signUp: async (data: SignUpFormData): Promise<SignUpResponse> => {
    const response = await apiClient.post<SignUpResponse>('/auth/signup', data)
    return response.data
  },

  /**
   * Sign out user
   */
  signOut: async (): Promise<void> => {
    await apiClient.post('/auth/signout')
  },

  /**
   * Refresh access token
   */
  refreshToken: async (refreshToken: string): Promise<AuthResponse['token']> => {
    const response = await apiClient.post<AuthResponse['token']>('/auth/refresh', {
      refreshToken,
    })
    return response.data
  },

  /**
   * Request password reset
   */
  forgotPassword: async (email: string): Promise<{ message: string }> => {
    const response = await apiClient.post<{ message: string }>('/auth/forgot-password', {
      email,
    })
    return response.data
  },

  /**
   * Reset password with token
   */
  resetPassword: async (data: {
    token: string
    password: string
    confirmPassword: string
  }): Promise<{ message: string }> => {
    const response = await apiClient.post<{ message: string }>('/auth/reset-password', data)
    return response.data
  },

  /**
   * Verify OTP for account verification
   */
  verifyOtp: async (data: { email: string; otp: string }): Promise<{ message: string; success: boolean }> => {
    const response = await apiClient.post<{ message: string; success: boolean }>('/auth/verify-otp', data)
    return response.data
  },

  /**
   * Resend email verification
   */
  resendVerification: async (email: string): Promise<{ message: string }> => {
    const response = await apiClient.post<{ message: string }>('/auth/resend-verification', { email })
    return response.data
  },

  /**
   * Get current user profile
   */
  getProfile: async (): Promise<UserProfile> => {
    const response = await apiClient.get<UserProfile>('/auth/profile')
    return response.data
  },

  /**
   * Update user profile
   */
  updateProfile: async (data: Partial<UserProfile>): Promise<UserProfile> => {
    const response = await apiClient.patch<UserProfile>('/auth/profile', data)
    return response.data
  },

  /**
   * Change password
   */
  changePassword: async (data: {
    currentPassword: string
    newPassword: string
    confirmPassword: string
  }): Promise<{ message: string }> => {
    const response = await apiClient.post<{ message: string }>('/auth/change-password', data)
    return response.data
  },

  /**
   * Delete user account
   */
  deleteAccount: async (password: string): Promise<{ message: string }> => {
    const response = await apiClient.delete<{ message: string }>('/auth/account', {
      data: { password },
    })
    return response.data
  },

  /**
   * Upload user avatar
   */
  uploadAvatar: async (file: File): Promise<{ avatarUrl: string }> => {
    const formData = new FormData()
    formData.append('avatar', file)

    const response = await apiClient.post<{ avatarUrl: string }>('/auth/avatar', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    })
    return response.data
  },

  /**
   * Remove user avatar
   */
  removeAvatar: async (): Promise<{ message: string }> => {
    const response = await apiClient.delete<{ message: string }>('/auth/avatar')
    return response.data
  },
}

// Export individual functions for convenience
export const {
  signIn,
  signUp,
  signOut,
  refreshToken,
  forgotPassword,
  resetPassword,
  verifyOtp,
  resendVerification,
  getProfile,
  updateProfile,
  changePassword,
  deleteAccount,
  uploadAvatar,
  removeAvatar,
} = authAPI

export default authAPI

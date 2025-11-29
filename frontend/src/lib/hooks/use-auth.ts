import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import type { UseQueryOptions, UseMutationOptions } from '@tanstack/react-query'
import { authAPI, type AuthResponse, type SignUpResponse, type UserProfile, type ApiError } from '@/lib/api/auth.api'
import { buildQueryKey, CACHE_DEFAULTS } from '@/lib/constants/query-keys'
import { tokenManager } from '@/lib/api/axios.config'
import { useAuthStore, type AuthUser } from '@/app/stores/auth-store'
import type { LoginFormData, SignUpFormData } from '@/lib/schemas/auth.schema'

// Transform API user to store user
const transformUserData = (apiUser: any): AuthUser => ({
  id: apiUser.id,
  email: apiUser.email,
  firstName: apiUser.firstName || '',
  lastName: apiUser.lastName || '',
  avatar: apiUser.avatar,
  emailVerified: apiUser.emailVerified || false,
})

// ==== QUERY HOOKS ====

/**
 * Get user profile query
 */
export const useProfile = (options: Omit<UseQueryOptions<UserProfile, ApiError>, 'queryKey' | 'queryFn'> = {}) => {
  const tokens = useAuthStore((state) => state.tokens)

  return useQuery({
    queryKey: buildQueryKey.auth.profile(),
    queryFn: authAPI.getProfile,
    staleTime: CACHE_DEFAULTS.USER.STALE_TIME,
    retry: 1,
    enabled: !!tokens?.accessToken,
    ...options,
  })
}

// ==== MUTATION HOOKS ====

/**
 * Sign in mutation
 */
export const useSignIn = (
  options: Omit<UseMutationOptions<AuthResponse, ApiError, LoginFormData>, 'mutationFn'> = {},
) => {
  const queryClient = useQueryClient()
  const { signIn, setLoading } = useAuthStore()

  return useMutation({
    mutationFn: authAPI.signIn,
    onMutate: () => {
      setLoading(true)
    },
    onSuccess: (data) => {
      // Transform and store user data
      const userData = transformUserData(data.user)

      // Update Zustand store
      signIn(data.token, userData)

      // Store tokens in localStorage
      tokenManager.setToken(data.token.accessToken)
      tokenManager.setRefreshToken(data.token.refreshToken)

      // Cache user profile
      queryClient.setQueryData(buildQueryKey.auth.profile(), data.user)

      setLoading(false)
    },
    onError: (error) => {
      console.error('Sign in error:', error)
      tokenManager.removeToken()
      setLoading(false)
    },
    ...options,
  })
}

/**
 * Sign up mutation
 */
export const useSignUp = (
  options: Omit<UseMutationOptions<SignUpResponse, ApiError, SignUpFormData>, 'mutationFn'> = {},
) => {
  const { setLoading } = useAuthStore()

  return useMutation({
    mutationFn: authAPI.signUp,
    onMutate: () => {
      setLoading(true)
    },
    onSuccess: (data) => {
      console.log('Signup success:', data.message)
      setLoading(false)
    },
    onError: (error) => {
      console.error('Sign up error:', error)
      setLoading(false)
    },
    ...options,
  })
}

/**
 * Sign out mutation
 */
export const useSignOut = (options: Omit<UseMutationOptions<void, ApiError, void>, 'mutationFn'> = {}) => {
  const queryClient = useQueryClient()
  const { signOut, setLoading } = useAuthStore()

  return useMutation({
    mutationFn: authAPI.signOut,
    onMutate: () => {
      setLoading(true)
    },
    onSettled: () => {
      // Always clear auth state, even on error
      signOut()
      tokenManager.removeToken()
      queryClient.clear()
      setLoading(false)
    },
    ...options,
  })
}

/**
 * Update profile mutation
 */
export const useUpdateProfile = (
  options: Omit<UseMutationOptions<UserProfile, ApiError, Partial<UserProfile>>, 'mutationFn'> = {},
) => {
  const queryClient = useQueryClient()
  const { updateUser } = useAuthStore()

  return useMutation({
    mutationFn: authAPI.updateProfile,
    onSuccess: (data) => {
      const userData = transformUserData(data)
      updateUser(userData)
      queryClient.setQueryData(buildQueryKey.auth.profile(), data)
    },
    ...options,
  })
}

/**
 * Change password mutation
 */
export const useChangePassword = (
  options: Omit<
    UseMutationOptions<
      { message: string },
      ApiError,
      { currentPassword: string; newPassword: string; confirmPassword: string }
    >,
    'mutationFn'
  > = {},
) => {
  return useMutation({
    mutationFn: authAPI.changePassword,
    ...options,
  })
}

/**
 * Forgot password mutation
 */
export const useForgotPassword = (
  options: Omit<UseMutationOptions<{ message: string }, ApiError, string>, 'mutationFn'> = {},
) => {
  return useMutation({
    mutationFn: authAPI.forgotPassword,
    ...options,
  })
}

/**
 * Reset password mutation
 */
export const useResetPassword = (
  options: Omit<
    UseMutationOptions<{ message: string }, ApiError, { token: string; password: string; confirmPassword: string }>,
    'mutationFn'
  > = {},
) => {
  return useMutation({
    mutationFn: authAPI.resetPassword,
    ...options,
  })
}

/**
 * Verify OTP mutation
 */
export const useVerifyOtp = (
  options: Omit<
    UseMutationOptions<{ message: string; success: boolean }, ApiError, { email: string; otp: string }>,
    'mutationFn'
  > = {},
) => {
  const queryClient = useQueryClient()
  const { updateUser } = useAuthStore()

  return useMutation({
    mutationFn: authAPI.verifyOtp,
    onSuccess: () => {
      // Update user email verification status
      updateUser({ emailVerified: true })
      queryClient.invalidateQueries({ queryKey: buildQueryKey.auth.profile() })
    },
    ...options,
  })
}

/**
 * Resend verification mutation
 */
export const useResendVerification = (
  options: Omit<UseMutationOptions<{ message: string }, ApiError, string>, 'mutationFn'> = {},
) => {
  return useMutation({
    mutationFn: authAPI.resendVerification,
    ...options,
  })
}

// ==== UTILITY HOOKS ====

/**
 * Combined auth state and actions hook
 */
export const useAuth = () => {
  const store = useAuthStore()
  const {
    data: profile,
    isLoading: profileLoading,
    error,
  } = useProfile({
    retry: false,
    refetchOnWindowFocus: false,
  })

  const signInMutation = useSignIn()
  const signOutMutation = useSignOut()

  return {
    // State from store
    user: store.user,
    tokens: store.tokens,
    isAuthenticated: store.isAuthenticated,

    // Combined loading states
    isLoading: store.isLoading || profileLoading,

    // Errors
    error: error || signInMutation.error,

    // Actions
    signIn: signInMutation.mutateAsync,
    signOut: signOutMutation.mutateAsync,

    // Mutation states
    isSigningIn: signInMutation.isPending,
    isSigningOut: signOutMutation.isPending,

    // Profile data (fresh from API)
    profile,
  }
}

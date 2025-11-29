import type { IAuthTokens } from '@/types/auth.type'
import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'

// User interface
export interface AuthUser {
  id: string
  email: string
  firstName: string
  lastName: string
  avatar?: string
  emailVerified: boolean
}

// Auth Store Interface
interface IAuthStore {
  // State
  user: AuthUser | null
  tokens: IAuthTokens | null
  isAuthenticated: boolean
  isLoading: boolean
  pendingEmail: string | null // Email during signup flow

  // Actions
  setUser: (user: AuthUser | null) => void
  setTokens: (tokens: IAuthTokens | null) => void
  setLoading: (loading: boolean) => void
  setPendingEmail: (email: string | null) => void
  signIn: (tokens: IAuthTokens, user: AuthUser) => void
  signOut: () => void
  updateUser: (updates: Partial<AuthUser>) => void
}

// Create Zustand store
export const useAuthStore = create<IAuthStore>()(
  persist(
    (set, get) => ({
      // Initial state
      user: null,
      tokens: null,
      isAuthenticated: false,
      isLoading: false,
      pendingEmail: null,

      // Basic setters
      setUser: (user) => {
        set({
          user,
          isAuthenticated: !!user,
        })
      },

      setTokens: (tokens) => {
        set({ tokens })
      },

      setLoading: (isLoading) => {
        set({ isLoading })
      },

      setPendingEmail: (email) => {
        set({ pendingEmail: email })
      },

      // Authentication actions
      signIn: (tokens, user) => {
        set({
          user,
          tokens,
          isAuthenticated: true,
          isLoading: false,
        })
      },

      signOut: () => {
        set({
          user: null,
          tokens: null,
          isAuthenticated: false,
          isLoading: false,
          pendingEmail: null, // Clear pending email on signout
        })
      },

      updateUser: (updates) => {
        const currentUser = get().user
        if (!currentUser) return

        const updatedUser = { ...currentUser, ...updates }
        set({
          user: updatedUser,
          isAuthenticated: true,
        })
      },
    }),
    {
      name: 'auth-storage',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        user: state.user,
        tokens: state.tokens,
        isAuthenticated: state.isAuthenticated,
      }),
      version: 1,
    },
  ),
)

// Computed selectors as hooks
export const useAuthSelectors = () => {
  const user = useAuthStore((state) => state.user)

  return {
    userDisplayName: user ? `${user.firstName || ''} ${user.lastName || ''}`.trim() || user.email : '',
    userInitials: user
      ? user.firstName && user.lastName
        ? `${user.firstName[0]}${user.lastName[0]}`.toUpperCase()
        : user.email[0]?.toUpperCase() || 'U'
      : '',
  }
}

// Selector hooks for better performance
export const useAuthUser = () => useAuthStore((state) => state.user)
export const useAuthTokens = () => useAuthStore((state) => state.tokens)
export const useIsAuthenticated = () => useAuthStore((state) => state.isAuthenticated)
export const useAuthLoading = () => useAuthStore((state) => state.isLoading)

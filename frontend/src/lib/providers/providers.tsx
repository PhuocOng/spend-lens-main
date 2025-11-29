import { useEffect } from 'react'
import { QueryProvider } from '@/lib/providers/query-provider'
import { useAuthStore } from '@/app/stores/auth-store'
import { tokenManager } from '@/lib/api/axios.config'

interface ProvidersProps {
  children: React.ReactNode
}

function AuthInitializer({ children }: { children: React.ReactNode }) {
  const { tokens, signOut } = useAuthStore()

  useEffect(() => {
    // Sync tokens from localStorage with tokenManager on app init
    const storedToken = tokenManager.getToken()

    // If we have tokens in Zustand but not in tokenManager, sync them
    if (tokens?.accessToken && !storedToken) {
      tokenManager.setToken(tokens.accessToken)
      tokenManager.setRefreshToken(tokens.refreshToken)
    }

    // If tokenManager has tokens but Zustand doesn't, clear tokenManager
    if (storedToken && !tokens?.accessToken) {
      tokenManager.removeToken()
    }
  }, [tokens])

  useEffect(() => {
    // Listen for auth logout events
    const handleLogout = () => {
      signOut()
    }

    window.addEventListener('auth:logout', handleLogout)

    return () => {
      window.removeEventListener('auth:logout', handleLogout)
    }
  }, [signOut])

  return <>{children}</>
}

export function Providers({ children }: ProvidersProps) {
  return (
    <QueryProvider>
      <AuthInitializer>{children}</AuthInitializer>
    </QueryProvider>
  )
}

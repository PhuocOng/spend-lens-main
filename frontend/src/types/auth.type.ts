export interface IAuthPermission {
  id: number
  action: string
  name: string
  description: string
}

export interface IAuthPermissionGroup {
  id: number
  name: string
  description: string
  permissions?: IAuthPermission[] | null
}

export interface IAuthUser {
  id: string
  email: string
  firstName?: string | null
  lastName?: string | null
}

export interface IAuthTokens {
  accessToken: string
  refreshToken: string
}

// Auth state interface
export interface IAuthState {
  // State properties
  user: IAuthUser | null
  tokens: IAuthTokens | null
  isAuthenticated: boolean
  isLoading: boolean

  // Computed properties
  readonly isSuperAdmin: boolean
  readonly isCompanyAdmin: boolean
  readonly userDisplayName: string
  readonly userInitials: string

  // Actions - accept raw GraphQL response
  signIn: (tokens: IAuthTokens, user: any, companyId?: string) => void
  signOut: () => void
  updateUser: (user: Partial<IAuthUser>) => void
  updateTokens: (tokens: IAuthTokens) => void
  setLoading: (loading: boolean) => void

  // Permission checks
  hasPermission: (action: string) => boolean
  hasAnyPermission: (actions: string[]) => boolean
  canAccessCompany: (companyId: string) => boolean
}

// Form types
export type TSignInCredential = {
  email: string
  password: string
}

export type TSignUpCredential = {
  email: string
  password: string
  confirmPassword: string
  firstName: string
  lastName: string
  phone?: string
}

export type TResetPasswordCredential = {
  email: string
}

export type TChangePasswordCredential = {
  currentPassword: string
  newPassword: string
  confirmPassword: string
}

// Auth context types
export interface IAuthContext {
  signOut: () => void
  isLoading: boolean
}

// Auth guard props
export interface IAuthGuardProps {
  children: React.ReactNode
  requireAuth?: boolean
  requiredRole?: string
  requiredPermissions?: string[]
  redirectTo?: string
}

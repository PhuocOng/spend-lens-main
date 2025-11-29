# Authentication Architecture

## Tổng quan

Hệ thống authentication đã được tái thiết kế để rõ ràng và dễ bảo trì hơn, tuân theo nguyên tắc **Separation of Concerns**.

## Cấu trúc

### 1. **Auth Store** (`/app/stores/auth-store.ts`)

**Mục đích**: Quản lý state authentication một cách đơn giản và rõ ràng.

**Chức năng**:

- Lưu trữ user data và tokens
- Cung cấp actions cơ bản: `signIn`, `signOut`, `updateUser`, `setLoading`
- Persist state với localStorage
- Cung cấp selector hooks để optimize performance

**Key Features**:

```typescript
// State
user: AuthUser | null
tokens: IAuthTokens | null
isAuthenticated: boolean
isLoading: boolean

// Actions
signIn(tokens, user)
signOut()
updateUser(updates)
setLoading(loading)

// Selector hooks
useAuthUser()
useAuthTokens()
useIsAuthenticated()
useAuthSelectors()
```

### 2. **Auth Hooks** (`/lib/hooks/use-auth.ts`)

**Mục đích**: Cung cấp TanStack Query mutations/queries và tích hợp với auth store.

**Cấu trúc**:

- **Query hooks**: `useProfile()`
- **Mutation hooks**: `useSignIn()`, `useSignOut()`, `useSignUp()`, etc.
- **Utility hooks**: `useAuth()` - hook tổng hợp

**Key Features**:

```typescript
// Mutations tự động sync với store
const signInMutation = useSignIn({
  onSuccess: () => {
    // Tự động update store + localStorage
    // Redirect sau khi thành công
  },
})

// Combined hook
const { user, isAuthenticated, signIn, signOut } = useAuth()
```

### 3. **API Layer** (`/lib/api/auth.api.ts`)

**Mục đích**: Chứa tất cả API calls, type definitions.

**Không thay đổi** - vẫn giữ nguyên structure.

## Luồng hoạt động

### Sign In Flow:

1. Component gọi `useSignIn()` hook
2. Hook thực hiện API call via `authAPI.signIn()`
3. Khi thành công:
   - Transform user data
   - Update Zustand store via `store.signIn()`
   - Store tokens in localStorage via `tokenManager`
   - Cache profile data in TanStack Query
   - Redirect user

### Sign Out Flow:

1. Component gọi `useSignOut()` hook
2. Hook thực hiện API call (optional)
3. Trong `onSettled` (chạy kể cả lỗi):
   - Clear Zustand store via `store.signOut()`
   - Clear localStorage tokens
   - Clear TanStack Query cache
   - Redirect to sign in

## Cách sử dụng

### Trong Components:

```typescript
// Lấy user data
const user = useAuthUser()
const isAuthenticated = useIsAuthenticated()

// Lấy computed values
const { userDisplayName, userInitials } = useAuthSelectors()

// Authentication actions
const signInMutation = useSignIn({
  onSuccess: () => {
    router.navigate({ to: '/dashboard' })
  },
})

const signOutMutation = useSignOut()

// All-in-one hook
const { user, isAuthenticated, signIn, signOut, isLoading } = useAuth()
```

### Conditional Rendering:

```typescript
const isAuthenticated = useIsAuthenticated()

return (
  <div>
    {isAuthenticated ? (
      <UserDropdown />
    ) : (
      <SignInButtons />
    )}
  </div>
)
```

## Lợi ích của cấu trúc mới

1. **Separation of Concerns**:
   - Store chỉ quản lý state
   - Hooks chỉ quản lý API calls và side effects

2. **Type Safety**:
   - Rõ ràng types cho `AuthUser`
   - Consistent data transformation

3. **Performance**:
   - Selector hooks để tránh unnecessary re-renders
   - Proper caching với TanStack Query

4. **Maintainability**:
   - Logic tập trung, dễ debug
   - Consistent patterns

5. **Testability**:
   - Dễ mock từng layer
   - Logic business rõ ràng

## Migration từ cấu trúc cũ

- **Thay**: `const { user, signIn } = useAuthStore()`
- **Bằng**: `const user = useAuthUser()` + `const signInMutation = useSignIn()`

- **Thay**: Manual token management trong components
- **Bằng**: Tự động sync trong hooks

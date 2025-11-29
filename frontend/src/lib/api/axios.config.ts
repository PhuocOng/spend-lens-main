import axios from 'axios'
import type { AxiosError, AxiosResponse, InternalAxiosRequestConfig } from 'axios'

// API Configuration
export const API_CONFIG = {
  BASE_URL: import.meta.env.VITE_API_URL || 'http://localhost:3001/api',
  TIMEOUT: 30000, // 30 seconds
  RETRY_ATTEMPTS: 3,
  RETRY_DELAY: 1000, // 1 second
} as const

// Extended request config interface
interface ExtendedAxiosRequestConfig extends InternalAxiosRequestConfig {
  metadata?: { startTime: Date }
  _retry?: boolean
}

// Create axios instance
export const apiClient = axios.create({
  baseURL: API_CONFIG.BASE_URL,
  timeout: API_CONFIG.TIMEOUT,
  headers: {
    'Content-Type': 'application/json',
  },
})

// Token management
const TOKEN_KEY = 'spend_lens_token'
const REFRESH_TOKEN_KEY = 'spend_lens_refresh_token'

export const tokenManager = {
  getToken: (): string | null => {
    try {
      return localStorage.getItem(TOKEN_KEY)
    } catch {
      return null
    }
  },

  setToken: (token: string): void => {
    try {
      localStorage.setItem(TOKEN_KEY, token)
    } catch {
      console.warn('Unable to save token to localStorage')
    }
  },

  removeToken: (): void => {
    try {
      localStorage.removeItem(TOKEN_KEY)
      localStorage.removeItem(REFRESH_TOKEN_KEY)
    } catch {
      console.warn('Unable to remove tokens from localStorage')
    }
  },

  getRefreshToken: (): string | null => {
    try {
      return localStorage.getItem(REFRESH_TOKEN_KEY)
    } catch {
      return null
    }
  },

  setRefreshToken: (token: string): void => {
    try {
      localStorage.setItem(REFRESH_TOKEN_KEY, token)
    } catch {
      console.warn('Unable to save refresh token to localStorage')
    }
  },
}

// Request interceptor
apiClient.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    const token = tokenManager.getToken()

    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`
    }

    // Add request timestamp for debugging
    ;(config as ExtendedAxiosRequestConfig).metadata = { startTime: new Date() }

    return config
  },
  (error: AxiosError) => {
    console.error('Request interceptor error:', error)
    return Promise.reject(error)
  },
)

// Response interceptor
apiClient.interceptors.response.use(
  (response: AxiosResponse) => {
    // Log response time for debugging
    const config = response.config as ExtendedAxiosRequestConfig

    if (config.metadata?.startTime) {
      const duration = new Date().getTime() - config.metadata.startTime.getTime()
      console.log(`API Request: ${config.method?.toUpperCase()} ${config.url} - ${duration}ms`)
    }

    return response
  },
  async (error: AxiosError) => {
    const originalRequest = error.config as ExtendedAxiosRequestConfig

    // Handle 401 Unauthorized errors
    if (error.response?.status === 401 && !originalRequest?._retry) {
      if (originalRequest) {
        originalRequest._retry = true
      }

      try {
        const refreshToken = tokenManager.getRefreshToken()

        if (refreshToken && originalRequest) {
          // Attempt to refresh token
          const response = await axios.post(`${API_CONFIG.BASE_URL}/auth/refresh`, {
            refreshToken,
          })

          const { accessToken, refreshToken: newRefreshToken } = response.data

          tokenManager.setToken(accessToken)
          tokenManager.setRefreshToken(newRefreshToken)

          // Retry original request with new token
          if (originalRequest.headers) {
            originalRequest.headers.Authorization = `Bearer ${accessToken}`
          }

          return apiClient(originalRequest)
        }
      } catch (refreshError) {
        console.error('Token refresh failed:', refreshError)

        // Redirect to login or dispatch logout action
        tokenManager.removeToken()

        // You can dispatch a custom event here to handle logout in your app
        window.dispatchEvent(new CustomEvent('auth:logout'))

        return Promise.reject(refreshError)
      }
    }

    // Handle network errors
    if (!error.response) {
      console.error('Network error:', error.message)
      return Promise.reject(new Error('Network error. Please check your connection.'))
    }

    // Handle other HTTP errors
    const { status, data } = error.response
    const message = (data as any)?.message || error.message || 'An unexpected error occurred'

    console.error(`API Error: ${status} - ${message}`)

    return Promise.reject({
      status,
      message,
      data,
    })
  },
)

// Retry logic for failed requests
export const retryRequest = async (
  fn: () => Promise<any>,
  retries: number = API_CONFIG.RETRY_ATTEMPTS,
): Promise<any> => {
  try {
    return await fn()
  } catch (error) {
    if (retries > 0) {
      await new Promise((resolve) => setTimeout(resolve, API_CONFIG.RETRY_DELAY))
      return retryRequest(fn, retries - 1)
    }
    throw error
  }
}

export default apiClient

export interface User {
  id: string
  name: string
  email: string
  role: 'user' | 'admin'
  createdAt?: string
}

export interface AuthResponse {
  data: {
    user: User
    token: string
  }
}

export interface ApiErrorResponse {
  error?: string
  message?: string
}


const API_BASE_URL = 'http://127.0.0.1:8000/api'

export interface MedicineCategory {
  id: number
  name: string
  description: string
  is_active: boolean
  created_at: string
  updated_at: string
}

// Safely read API responses, including empty responses
const readResponse = async (response: Response) => {
  const text = await response.text()

  if (!text) {
    return null
  }

  try {
    return JSON.parse(text)
  } catch {
    return text
  }
}

// Extract useful error messages
const getErrorMessage = (data: any, fallback: string) => {
  if (typeof data === 'string') return data
  if (data?.detail) return data.detail

  if (data && typeof data === 'object') {
    return Object.entries(data)
      .map(([field, messages]) =>
        `${field}: ${Array.isArray(messages) ? messages.join(', ') : messages}`
      )
      .join('; ')
  }

  return fallback
}

// Admin Login
export const loginUser = async (
  username: string,
  password: string
) => {
  const response = await fetch(`${API_BASE_URL}/auth/login/`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ username, password }),
  })

  const data = await readResponse(response)

  if (!response.ok) {
    throw new Error(getErrorMessage(data, 'Login failed'))
  }

  sessionStorage.setItem('accessToken', data.access)
  sessionStorage.setItem('refreshToken', data.refresh)

  return data
}

// Common API Request
export const apiRequest = async (
  endpoint: string,
  options: RequestInit = {}
) => {
  const token = sessionStorage.getItem('accessToken')

  const headers = new Headers(options.headers)

  if (!headers.has('Content-Type') && options.body) {
    headers.set('Content-Type', 'application/json')
  }

  if (token) {
    headers.set('Authorization', `Bearer ${token}`)
  }

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers,
  })

  const data = await readResponse(response)

  if (!response.ok) {
    throw new Error(getErrorMessage(data, 'API request failed'))
  }

  return data
}

// Get Categories
export const getCategories = async (): Promise<MedicineCategory[]> => {
  return apiRequest('/pharmacy/categories/')
}

// Create Category
export const createCategory = async (
  category: Pick<MedicineCategory, 'name' | 'description' | 'is_active'>
) => {
  return apiRequest('/pharmacy/categories/', {
    method: 'POST',
    body: JSON.stringify(category),
  })
}

export const API_URL = 'https://gorest.co.in/public/v2'

export interface ApiResponse<T> {
  body: T
  headers: Headers
}

export class ApiError extends Error {
  readonly status: number
  readonly body: unknown

  constructor(status: number, body: unknown) {
    super(`Request failed with status ${status}`)
    this.status = status
    this.body = body
  }
}

async function request<T>(method: string, endpoint: string, data?: unknown): Promise<ApiResponse<T>> {
  const headers: Record<string, string> = {
    Accept: 'application/json',
    Authorization: `Bearer ${sessionStorage.getItem('token')}`,
  }
  if (data !== undefined) {
    headers['Content-Type'] = 'application/json'
  }

  const response = await fetch(`${API_URL}/${endpoint}`, {
    method,
    headers,
    body: data === undefined ? undefined : JSON.stringify(data),
  })

  const text = await response.text()
  const body = text ? JSON.parse(text) : null

  if (!response.ok) {
    throw new ApiError(response.status, body)
  }
  return { body, headers: response.headers }
}

export const api = {
  get<T>(endpoint: string, params?: Record<string, string>) {
    return request<T>('GET', params ? `${endpoint}?${new URLSearchParams(params)}` : endpoint)
  },
  post<T>(endpoint: string, data: unknown) {
    return request<T>('POST', endpoint, data)
  },
  put<T>(endpoint: string, data: unknown) {
    return request<T>('PUT', endpoint, data)
  },
  delete<T>(endpoint: string) {
    return request<T>('DELETE', endpoint)
  },
}

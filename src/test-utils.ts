import { vi } from 'vitest'
import { API_URL } from '@/services/api'

export interface ApiCall {
  method: string
  path: string
  params: URLSearchParams
  body: unknown
}

type Handler = (call: ApiCall) => Response | Promise<Response>

export function json(body: unknown, status = 200, headers: Record<string, string> = {}) {
  return new Response(JSON.stringify(body), { status, headers })
}

export function mockApi(handler: Handler) {
  const calls: ApiCall[] = []
  vi.spyOn(globalThis, 'fetch').mockImplementation(async (input, init) => {
    const url = new URL(String(input))
    const call = {
      method: init?.method ?? 'GET',
      path: url.href.slice(API_URL.length + 1).split('?')[0]!,
      params: url.searchParams,
      body: init?.body ? JSON.parse(String(init.body)) : undefined,
    }
    calls.push(call)
    return handler(call)
  })
  return calls
}

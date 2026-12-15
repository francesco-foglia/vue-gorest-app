import { describe, expect, it, vi } from 'vitest'
import { json } from '@/test-utils'
import { api, API_URL, ApiError } from './api'

function mockFetch(response: Response) {
  return vi.spyOn(globalThis, 'fetch').mockResolvedValue(response)
}

describe('api', () => {
  it('makes a GET request with the stored token', async () => {
    sessionStorage.setItem('token', 'abc')
    const fetchMock = mockFetch(json({ id: 1 }, 200, { 'X-Pagination-Total': '40' }))

    const { body, headers } = await api.get('example')

    expect(body).toEqual({ id: 1 })
    expect(headers.get('X-Pagination-Total')).toBe('40')
    expect(fetchMock).toHaveBeenCalledWith(
      `${API_URL}/example`,
      expect.objectContaining({
        method: 'GET',
        headers: expect.objectContaining({ Authorization: 'Bearer abc' }),
      }),
    )
  })

  it('encodes special characters in GET parameters', async () => {
    const fetchMock = mockFetch(json([]))

    await api.get('posts', { title: 'a&b=c#d', page: '1' })

    const url = new URL(String(fetchMock.mock.calls[0]![0]))
    expect(url.searchParams.get('title')).toBe('a&b=c#d')
    expect(url.searchParams.get('page')).toBe('1')
    expect(url.hash).toBe('')
  })

  it.each(['post', 'put'] as const)('sends JSON data with %s', async (method) => {
    const fetchMock = mockFetch(json({ id: 1 }))

    const { body } = await api[method]('example', { name: 'John' })

    expect(body).toEqual({ id: 1 })
    expect(fetchMock).toHaveBeenCalledWith(
      `${API_URL}/example`,
      expect.objectContaining({
        method: method.toUpperCase(),
        body: '{"name":"John"}',
        headers: expect.objectContaining({ 'Content-Type': 'application/json' }),
      }),
    )
  })

  it('handles the empty response of a DELETE request', async () => {
    const fetchMock = mockFetch(new Response(null, { status: 204 }))

    const { body } = await api.delete('example')

    expect(body).toBeNull()
    expect(fetchMock).toHaveBeenCalledWith(
      `${API_URL}/example`,
      expect.objectContaining({ method: 'DELETE' }),
    )
  })

  it('rejects with status and body on an HTTP error', async () => {
    mockFetch(json([{ field: 'email', message: 'has already been taken' }], 422))

    const error = await api.post('users', {}).catch((reason) => reason)

    expect(error).toBeInstanceOf(ApiError)
    expect(error).toMatchObject({
      status: 422,
      body: [{ field: 'email', message: 'has already been taken' }],
    })
  })
})

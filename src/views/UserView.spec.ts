import { flushPromises } from '@vue/test-utils'
import { describe, expect, it, vi } from 'vitest'
import { button, field, isSpinnerVisible, json, mockApi, mountApp, snackbarText, type ApiCall } from '@/test-utils'

const user = { id: 7, name: 'John Doe', email: 'john@example.com', gender: 'male', status: 'active' }
const posts = [
  { id: 70, user_id: 7, title: 'First post', body: 'First body' },
  { id: 71, user_id: 7, title: 'Second post', body: 'Second body' },
]
const comments = [{ id: 1, post_id: 70, name: 'Name 1', email: 'email1@email.com', body: 'Comment 1' }]

function respond({ method, path }: ApiCall) {
  if (method === 'POST') return json({}, 201)
  if (path === 'users/7') return json(user)
  if (path === 'users/7/posts') return json(posts)
  return json(comments)
}

describe('UserView', () => {
  it('shows the user and their posts', async () => {
    const calls = mockApi(respond)
    const { wrapper } = await mountApp('/users/7')

    expect(calls.map(({ path }) => path)).toEqual(['users/7', 'users/7/posts'])
    expect(wrapper.text()).toContain('john@example.com')
    expect(wrapper.text()).toContain('Posts (2)')
    expect(wrapper.text()).toContain('Second body')
    expect(isSpinnerVisible(wrapper)).toBe(false)
  })

  it('keeps the spinner until both requests are finished', async () => {
    let resolvePosts!: (response: Response) => void
    mockApi((call) =>
      call.path === 'users/7/posts' ? new Promise((resolve) => (resolvePosts = resolve)) : respond(call),
    )
    const { wrapper } = await mountApp('/users/7')
    expect(wrapper.text()).toContain('John Doe')
    expect(isSpinnerVisible(wrapper)).toBe(true)

    resolvePosts(json([]))
    await flushPromises()
    expect(isSpinnerVisible(wrapper)).toBe(false)
    expect(wrapper.text()).toContain('There are no posts published by this user')
  })

  it.each([
    ['users/7', 'Error getting user'],
    ['users/7/posts', 'Error getting posts'],
  ])('hides the spinner and warns when %s fails', async (failing, message) => {
    mockApi((call) => (call.path === failing ? json({}, 500) : respond(call)))
    const { wrapper } = await mountApp('/users/7')

    expect(snackbarText()).toBe(message)
    expect(isSpinnerVisible(wrapper)).toBe(false)
  })

  it('adds a post and reloads the list', async () => {
    const calls = mockApi(respond)
    const { wrapper } = await mountApp('/users/7')
    calls.length = 0

    await field(wrapper, 'Title *').setValue('New title')
    await field(wrapper, 'Text *').setValue('New text')
    await wrapper.find('form').trigger('submit')
    await flushPromises()

    expect(calls[0]).toMatchObject({
      method: 'POST', path: 'users/7/posts', body: { title: 'New title', body: 'New text' },
    })
    expect(calls[1]).toMatchObject({ method: 'GET', path: 'users/7/posts' })
    expect(snackbarText()).toBe('Post added successfully')
    expect(field(wrapper, 'Title *').element.value).toBe('')
  })

  it('keeps the text when a post cannot be added', async () => {
    mockApi((call) => (call.method === 'POST' ? json([], 422) : respond(call)))
    const { wrapper } = await mountApp('/users/7')

    await field(wrapper, 'Title *').setValue('New title')
    await field(wrapper, 'Text *').setValue('New text')
    await wrapper.find('form').trigger('submit')
    await flushPromises()

    expect(snackbarText()).toBe('Error adding post')
    expect(field(wrapper, 'Title *').element.value).toBe('New title')
  })

  it('opens and closes the comments of a post', async () => {
    mockApi(respond)
    const { wrapper } = await mountApp('/users/7')

    await button(wrapper, 'Show comments').trigger('click')
    await flushPromises()
    expect(wrapper.text()).toContain('Comments (1)')
    expect(button(wrapper, 'Show comments').attributes('disabled')).toBeDefined()

    vi.useFakeTimers()
    await button(wrapper, 'Close comments').trigger('click')
    expect(isSpinnerVisible(wrapper)).toBe(true)
    await vi.advanceTimersByTimeAsync(300)
    expect(wrapper.text()).not.toContain('Comments (1)')
    expect(isSpinnerVisible(wrapper)).toBe(false)
  })

  it('warns when the comments cannot be loaded', async () => {
    mockApi((call) => (call.path === 'posts/70/comments' ? json({}, 500) : respond(call)))
    const { wrapper } = await mountApp('/users/7')

    await button(wrapper, 'Show comments').trigger('click')
    await flushPromises()

    expect(snackbarText()).toBe('Error getting comments')
    expect(isSpinnerVisible(wrapper)).toBe(false)
  })
})

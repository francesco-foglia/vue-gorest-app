import { flushPromises, type VueWrapper } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import { button, field, isSpinnerVisible, json, mockApi, mountApp, snackbarText, type ApiCall } from '@/test-utils'

const posts = [
  { id: 70, user_id: 7, title: 'First post', body: 'First body' },
  { id: 80, user_id: 8, title: 'Second post', body: 'Second body' },
]
const comments = [{ id: 1, post_id: 70, name: 'Name 1', email: 'email1@email.com', body: 'Comment 1' }]

function respond({ method, path }: ApiCall) {
  if (method === 'POST') return json({}, 201)
  if (path === 'posts') return json(posts, 200, { 'X-Pagination-Total': '2' })
  return json(comments)
}

async function openPanel(wrapper: VueWrapper<any>, title: string) {
  await button(wrapper, 'Show comments').trigger('click')
  await flushPromises()
  await wrapper.findAll('.v-expansion-panel-title').find((panel) => panel.text().includes(title))!.trigger('click')
  await flushPromises()
}

async function submitComment(wrapper: VueWrapper<any>) {
  await field(wrapper, 'Name *').setValue('Name 2')
  await field(wrapper, 'Email *').setValue('email2@email.com')
  await field(wrapper, 'Comment *').setValue('Comment 2')
  await wrapper.find('form').trigger('submit')
  await flushPromises()
}

describe('PostsView', () => {
  it('loads and searches posts', async () => {
    const calls = mockApi(respond)
    const { wrapper } = await mountApp('/posts')
    expect(wrapper.text()).toContain('Second post')

    await field(wrapper, 'Search for the post by title').setValue('lorem')
    await field(wrapper, 'Search for the post by text').setValue('ipsum')
    await flushPromises()

    expect(Object.fromEntries(calls.at(-1)!.params)).toEqual({
      title: 'lorem', body: 'ipsum', page: '1', per_page: '20',
    })
  })

  it('hides the spinner and warns when the list cannot be loaded', async () => {
    mockApi(() => json({}, 500))
    const { wrapper } = await mountApp('/posts')

    expect(snackbarText()).toBe('Error getting posts')
    expect(isSpinnerVisible(wrapper)).toBe(false)
  })

  it('adds a post for the author of the open post, then empties both searches', async () => {
    const calls = mockApi(respond)
    const { wrapper } = await mountApp('/posts')
    await field(wrapper, 'Search for the post by title').setValue('a')
    await field(wrapper, 'Search for the post by text').setValue('b')
    await flushPromises()
    await openPanel(wrapper, 'Add Post')
    calls.length = 0

    await field(wrapper, 'Title *').setValue('New title')
    await field(wrapper, 'Text *').setValue('New text')
    await wrapper.find('form').trigger('submit')
    await flushPromises()

    expect(calls.map(({ method, path }) => `${method} ${path}`)).toEqual(['POST users/7/posts', 'GET posts'])
    expect(Object.fromEntries(calls[1]!.params)).toMatchObject({ title: '', body: '' })
    expect(field(wrapper, 'Search for the post by title').element.value).toBe('')
    expect(field(wrapper, 'Search for the post by text').element.value).toBe('')
    expect(snackbarText()).toBe('Post added successfully')
    expect(wrapper.text()).not.toContain('Comments (1)')
  })

  it('adds a comment and reloads the comments', async () => {
    const calls = mockApi(respond)
    const { wrapper } = await mountApp('/posts')
    await openPanel(wrapper, 'Add Comment')
    calls.length = 0

    await submitComment(wrapper)

    expect(calls.map(({ method, path }) => `${method} ${path}`)).toEqual([
      'POST posts/70/comments', 'GET posts/70/comments',
    ])
    expect(calls[0]!.body).toEqual({ name: 'Name 2', email: 'email2@email.com', body: 'Comment 2' })
    expect(snackbarText()).toBe('Comment added successfully')
    expect(field(wrapper, 'Comment *').element.value).toBe('')
  })

  it('keeps the text when a comment cannot be added', async () => {
    mockApi((call) => (call.method === 'POST' ? json([], 422) : respond(call)))
    const { wrapper } = await mountApp('/posts')
    await openPanel(wrapper, 'Add Comment')

    await submitComment(wrapper)

    expect(snackbarText()).toBe('Error adding comment')
    expect(field(wrapper, 'Comment *').element.value).toBe('Comment 2')
  })
})

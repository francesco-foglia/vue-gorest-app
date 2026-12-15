import { flushPromises, type VueWrapper } from '@vue/test-utils'
import { describe, expect, it, vi } from 'vitest'
import {
  button, field, isSpinnerVisible, json, mockApi, mountApp, select, snackbarText, type ApiCall,
} from '@/test-utils'

const users = [
  { id: 1, name: 'John Doe', email: 'john@example.com', gender: 'male', status: 'active' },
  { id: 2, name: 'Jane Doe', email: 'jane@example.com', gender: 'female', status: 'active' },
]
const userList = (body: unknown = users) => json(body, 200, { 'X-Pagination-Total': '95' })

async function fillForm(wrapper: VueWrapper<any>) {
  await field(wrapper, 'Name *').setValue('New User')
  await field(wrapper, 'Email *').setValue('new@example.com')
  await select(wrapper, 'Gender *').setValue('male')
  await select(wrapper, 'Status *').setValue('active')
}

async function submitUser(wrapper: VueWrapper<any>) {
  await fillForm(wrapper)
  await wrapper.find('form').trigger('submit')
  await flushPromises()
}

function query({ params }: ApiCall) {
  return Object.fromEntries(params)
}

describe('UsersView', () => {
  it('loads the first page of users', async () => {
    const calls = mockApi(() => userList())
    const { wrapper } = await mountApp('/users')

    expect(calls).toHaveLength(1)
    expect(query(calls[0]!)).toEqual({ name: '', email: '', page: '1', per_page: '20' })
    expect(wrapper.text()).toContain('John Doe')
    expect(wrapper.text()).toContain('Page: 1 of 5')
    expect(wrapper.find('a[href="/users/2"]').text()).toContain('jane@example.com')
  })

  it('hides the spinner and warns when the list cannot be loaded', async () => {
    mockApi(() => json({}, 500))
    const { wrapper } = await mountApp('/users')

    expect(isSpinnerVisible(wrapper)).toBe(false)
    expect(snackbarText()).toBe('Error getting users')
  })

  it('changes page and number of results', async () => {
    const calls = mockApi(() => userList())
    const { wrapper } = await mountApp('/users')

    await button(wrapper, 'Next page').trigger('click')
    await flushPromises()
    expect(query(calls.at(-1)!)).toMatchObject({ page: '2', per_page: '20' })

    await select(wrapper, 'Items per page:').setValue(40)
    await flushPromises()
    expect(query(calls.at(-1)!)).toMatchObject({ page: '1', per_page: '40' })
  })

  it('goes back to the first page when searching, trimming the text', async () => {
    const calls = mockApi(() => userList())
    const { wrapper } = await mountApp('/users')
    await button(wrapper, 'Last page').trigger('click')
    await flushPromises()

    await field(wrapper, 'Search for the user by name').setValue(' Tom & Co ')
    await flushPromises()
    expect(query(calls.at(-1)!)).toMatchObject({ name: 'Tom & Co', email: '', page: '1' })

    await field(wrapper, 'Search for the user by email').setValue('tom@')
    await flushPromises()
    expect(query(calls.at(-1)!)).toMatchObject({ name: 'Tom & Co', email: 'tom@', page: '1' })
  })

  it('ignores a slow response when a newer search has already finished', async () => {
    let resolveSlow!: (response: Response) => void
    mockApi(({ params }) => {
      if (params.get('name') === 'J') return new Promise((resolve) => (resolveSlow = resolve))
      return userList(params.get('name') === 'Ja' ? [users[1]] : users)
    })
    const { wrapper } = await mountApp('/users')

    await field(wrapper, 'Search for the user by name').setValue('J')
    await field(wrapper, 'Search for the user by name').setValue('Ja')
    await flushPromises()
    resolveSlow(userList([users[0]]))
    await flushPromises()

    expect(wrapper.text()).toContain('Jane Doe')
    expect(wrapper.text()).not.toContain('John Doe')
    expect(isSpinnerVisible(wrapper)).toBe(false)
  })

  it('adds a user, then empties the form and both searches with a single reload', async () => {
    const calls = mockApi(({ method }) => (method === 'POST' ? json({ id: 3 }, 201) : userList()))
    const { wrapper } = await mountApp('/users')
    await field(wrapper, 'Search for the user by name').setValue('a')
    await field(wrapper, 'Search for the user by email').setValue('b')
    await flushPromises()
    calls.length = 0

    await submitUser(wrapper)

    expect(calls.map(({ method }) => method)).toEqual(['POST', 'GET'])
    expect(calls[0]).toMatchObject({
      path: 'users',
      body: { name: 'New User', email: 'new@example.com', gender: 'male', status: 'active' },
    })
    expect(query(calls[1]!)).toEqual({ name: '', email: '', page: '1', per_page: '20' })
    expect(snackbarText()).toBe('User added successfully')
    for (const label of ['Name *', 'Email *', 'Search for the user by name', 'Search for the user by email']) {
      expect(field(wrapper, label).element.value).toBe('')
    }
  })

  it.each([
    ['a taken email', [{ field: 'email', message: 'has already been taken' }], 'User Email has already been taken'],
    ['another error', [{ field: 'name', message: 'is too long' }], 'Error adding user'],
    ['an unexpected body', { message: 'oops' }, 'Error adding user'],
  ])('keeps the form on %s', async (_, body, message) => {
    mockApi(({ method }) => (method === 'POST' ? json(body, 422) : userList()))
    const { wrapper } = await mountApp('/users')

    await submitUser(wrapper)

    expect(snackbarText()).toBe(message)
    expect(field(wrapper, 'Name *').element.value).toBe('New User')
    expect(field(wrapper, 'Email *').element.value).toBe('new@example.com')
    expect(button(wrapper, 'Add user').attributes('disabled')).toBeUndefined()
  })

  it('enables the add button only when the form is valid', async () => {
    mockApi(() => userList())
    const { wrapper } = await mountApp('/users')
    const isDisabled = () => button(wrapper, 'Add user').attributes('disabled') !== undefined

    expect(isDisabled()).toBe(true)
    await fillForm(wrapper)
    expect(isDisabled()).toBe(false)
    await field(wrapper, 'Email *').setValue('wrong')
    expect(isDisabled()).toBe(true)
  })

  it('deletes a user after confirmation', async () => {
    const calls = mockApi(({ method }) =>
      method === 'DELETE' ? new Response(null, { status: 204 }) : userList(),
    )
    const confirm = vi.spyOn(window, 'confirm').mockReturnValue(true)
    const { wrapper } = await mountApp('/users')

    await button(wrapper, 'Delete Jane Doe').trigger('click')
    await flushPromises()

    expect(confirm).toHaveBeenCalledWith('Are you sure you want to delete this user?')
    expect(calls.map(({ method, path }) => `${method} ${path}`)).toEqual([
      'GET users', 'DELETE users/2', 'GET users',
    ])
    expect(snackbarText()).toBe('User deleted successfully')
  })

  it('does not delete without confirmation', async () => {
    const calls = mockApi(() => userList())
    vi.spyOn(window, 'confirm').mockReturnValue(false)
    const { wrapper } = await mountApp('/users')

    await button(wrapper, 'Delete Jane Doe').trigger('click')
    expect(calls).toHaveLength(1)
  })

  it('warns when a user cannot be deleted', async () => {
    mockApi(({ method }) => (method === 'DELETE' ? json({}, 500) : userList()))
    vi.spyOn(window, 'confirm').mockReturnValue(true)
    const { wrapper } = await mountApp('/users')

    await button(wrapper, 'Delete Jane Doe').trigger('click')
    await flushPromises()

    expect(snackbarText()).toBe('Error deleting user')
    expect(button(wrapper, 'Delete Jane Doe').attributes('disabled')).toBeUndefined()
  })
})

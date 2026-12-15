import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import vuetify from '@/plugins/vuetify'
import { button, select } from '@/test-utils'
import PaginationBar from './PaginationBar.vue'

function mountBar(props = {}) {
  return mount(PaginationBar, {
    props: {
      isEmpty: false,
      isLoading: false,
      currentPage: 2,
      pages: 5,
      resultsPerPage: 20,
      total: 95,
      ...props,
    },
    global: { plugins: [vuetify] },
  })
}

describe('PaginationBar', () => {
  it.each([
    [1, '1 - 20 of 95'],
    [2, '21 - 40 of 95'],
    [5, '81 - 95 of 95'],
  ])('shows the results of page %i', (currentPage, expected) => {
    const wrapper = mountBar({ currentPage })
    expect(wrapper.text()).toContain(`Page: ${currentPage} of 5`)
    expect(wrapper.text()).toContain(`Results: ${expected}`)
  })

  it.each([
    ['First page', 1],
    ['Previous page', 1],
    ['Next page', 3],
    ['Last page', 5],
  ])('emits the page to open on "%s"', async (name, expected) => {
    const wrapper = mountBar()
    await button(wrapper, name).trigger('click')
    expect(wrapper.emitted('change-page')).toEqual([[expected]])
  })

  it('disables the buttons that lead nowhere', () => {
    const isDisabled = (wrapper: ReturnType<typeof mountBar>) =>
      ['First page', 'Previous page', 'Next page', 'Last page'].map(
        (name) => button(wrapper, name).attributes('disabled') !== undefined,
      )
    expect(isDisabled(mountBar({ currentPage: 1 }))).toEqual([true, true, false, false])
    expect(isDisabled(mountBar({ currentPage: 5 }))).toEqual([false, false, true, true])
  })

  it('emits the selected number of results per page', () => {
    const wrapper = mountBar()
    select(wrapper, 'Items per page:').vm.$emit('update:modelValue', 40)
    expect(wrapper.emitted('change-results-per-page')).toEqual([[40]])
  })

  it('tells when there are no results, but not while loading', () => {
    expect(mountBar({ isEmpty: true }).text()).toBe('No results found')
    expect(mountBar({ isEmpty: true, isLoading: true }).text()).toBe('')
  })
})

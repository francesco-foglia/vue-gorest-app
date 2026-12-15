import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import vuetify from '@/plugins/vuetify'
import CommentList from './CommentList.vue'

describe('CommentList', () => {
  it('shows the number of comments and their content', () => {
    const wrapper = mount(CommentList, {
      props: {
        comments: [
          { id: 1, post_id: 9, name: 'Name 1', email: 'email1@email.com', body: 'Comment 1' },
          { id: 2, post_id: 9, name: 'Name 2', email: 'email2@email.com', body: 'Comment 2' },
        ],
      },
      global: { plugins: [vuetify] },
    })

    expect(wrapper.text()).toContain('Comments (2)')
    expect(wrapper.text()).toContain('Name 1 - email1@email.com')
    expect(wrapper.text()).toContain('Comment 2')
  })
})

import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import { nextTick } from 'vue'
import vuetify from '@/plugins/vuetify'
import SearchField from './SearchField.vue'

function mountField(modelValue: string) {
  return mount(SearchField, {
    props: { label: 'Search', modelValue },
    global: { plugins: [vuetify] },
  })
}

describe('SearchField', () => {
  it('updates the value and searches while typing', async () => {
    const wrapper = mountField('')
    await wrapper.find('input').setValue('test')
    expect(wrapper.emitted('update:modelValue')).toEqual([['test']])
    expect(wrapper.emitted('search')).toHaveLength(1)
  })

  it('empties the value and searches on clear', async () => {
    const wrapper = mountField('test')
    await wrapper.find('.v-field__clearable .v-icon').trigger('click')
    await nextTick()
    expect(wrapper.emitted('update:modelValue')).toEqual([['']])
    expect(wrapper.emitted('search')).toHaveLength(1)
  })
})

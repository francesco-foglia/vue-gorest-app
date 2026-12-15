import { describe, expect, it } from 'vitest'
import { email, required } from './validators'

describe('validators', () => {
  it('requires a value', () => {
    expect(required('a')).toBe(true)
    expect(required('')).toBe(false)
    expect(required(null)).toBe(false)
  })

  it.each([
    ['john.doe@example.com', true],
    ['john', false],
    ['john@', false],
    ['john doe@example.com', false],
    ['', false],
    [null, false],
  ])('validates the email %s', (value, expected) => {
    expect(email(value)).toBe(expected)
  })
})

import { describe, expect, it } from 'vitest'
import { formatCurrency, statusLabel } from '../src/utils/formatters'

describe('formatters', () => {
  it('memformat rupiah', () => {
    expect(formatCurrency(75000)).toContain('75.000')
  })
  it('menerjemahkan status transaksi', () => {
    expect(statusLabel('approved')).toBe('Disetujui')
    expect(statusLabel('pending')).toBe('Menunggu')
  })
})

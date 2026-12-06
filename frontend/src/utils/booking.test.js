import { describe, expect, it } from 'vitest'
import { sea, tot } from './booking.js'
import { val } from './schedule.js'
import { par } from './format.js'

describe('sea', () => {
  it('membuang kursi tidak valid dan duplikat lalu mengurutkan', () => {
    const que = new URLSearchParams('seat=B10&seat=A2&seat=A2&seat=I1&seat=O3&seat=A31&seat=B2')
    expect(sea(que)).toEqual(['A2', 'B2', 'B10'])
  })

  it('tidak membatasi jumlah kursi', () => {
    const que = new URLSearchParams()
    for (let i = 1; i <= 16; i++) que.append('seat', `A${i}`)
    expect(sea(que)).toHaveLength(16)
  })
})

describe('tot', () => {
  it('biaya layanan hanya satu kali per pesanan', () => {
    expect(tot(0, 50000)).toBe(0)
    expect(tot(1, 50000)).toBe(54200)
    expect(tot(3, 50000)).toBe(154200)
  })

  it('memakai harga jadwal yang dipilih', () => {
    expect(tot(2, 75000)).toBe(154200)
  })
})

describe('val', () => {
  const now = new Date(2026, 10, 30, 12, 0)

  it('menolak jam yang sudah lewat dan format jam yang salah', () => {
    expect(val(par('2026-11-30'), '10:00', now)).toBe(false)
    expect(val(par('2026-11-30'), '25:00', now)).toBe(false)
    expect(val(par('2026-11-29'), '19:00', now)).toBe(false)
    expect(val(null, '19:00', now)).toBe(false)
  })

  it('menerima jadwal yang belum mulai, termasuk jam di luar 4 slot standar', () => {
    expect(val(par('2026-11-30'), '16:00', now)).toBe(true)
    expect(val(par('2026-11-30'), '21:30', now)).toBe(true)
    expect(val(par('2026-12-07'), '10:00', now)).toBe(true)
  })
})

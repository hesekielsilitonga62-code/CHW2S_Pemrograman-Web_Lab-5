import { describe, expect, it } from 'vitest'
import { sea, tot } from './booking.js'
import { val } from './schedule.js'
import { par } from './format.js'

describe('sea', () => {
  it('membuang kursi tidak valid dan duplikat lalu mengurutkan', () => {
    const que = new URLSearchParams('seat=B10&seat=A2&seat=A2&seat=I1&seat=Z9&seat=A17&seat=B2')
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
    expect(tot(0)).toBe(0)
    expect(tot(1)).toBe(54200)
    expect(tot(3)).toBe(154200)
  })
})

describe('val', () => {
  const now = new Date(2026, 10, 30, 12, 0)

  it('menolak jam yang sudah lewat dan jam di luar daftar', () => {
    expect(val(par('2026-11-30'), '10:00', now)).toBe(false)
    expect(val(par('2026-11-30'), '11:11', now)).toBe(false)
  })

  it('menerima jadwal valid dan menolak tanggal di luar 7 hari', () => {
    expect(val(par('2026-11-30'), '16:00', now)).toBe(true)
    expect(val(par('2026-12-07'), '10:00', now)).toBe(false)
    expect(val(par('2026-11-29'), '19:00', now)).toBe(false)
  })
})

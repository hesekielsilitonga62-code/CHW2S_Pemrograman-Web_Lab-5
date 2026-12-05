import { poo } from './db.js'
import { reset } from './reset.js'

try {
  await reset()
  console.log('Database berhasil dibuat ulang dengan data dummy.')
} catch (err) {
  console.error('Gagal membuat database:', err.message)
  process.exitCode = 1
} finally {
  await poo.end()
}

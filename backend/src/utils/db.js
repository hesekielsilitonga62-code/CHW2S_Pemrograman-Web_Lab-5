import 'dotenv/config'
import pg from 'pg'

const url = process.env.DATABASE_URL || 'postgres://postgres:postgres@localhost:5432/tiketan'
const isLocal = url.includes('localhost') || url.includes('127.0.0.1')

export const poo = new pg.Pool({
  connectionString: url,
  ...(isLocal ? {} : { ssl: { rejectUnauthorized: false } }),
})

export const qry = async (txt, par = [], exe = poo) => (await exe.query(txt, par)).rows

export const tra = async (fun) => {
  const cli = await poo.connect()
  try {
    await cli.query('BEGIN')
    const out = await fun(cli)
    await cli.query('COMMIT')
    return out
  } catch (err) {
    await cli.query('ROLLBACK')
    throw err
  } finally {
    cli.release()
  }
}
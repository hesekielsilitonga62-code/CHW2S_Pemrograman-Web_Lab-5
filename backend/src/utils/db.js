import 'dotenv/config'
import pg from 'pg'

const url = process.env.DATABASE_URL || 'postgres://postgres:postgres@localhost:5432/tiketan'

export const poo = new pg.Pool({
  connectionString: url,
  ssl: url.includes('supabase.') ? { rejectUnauthorized: false } : undefined,
})
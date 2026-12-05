import { readFileSync } from 'node:fs'
import { poo } from './db.js'

export const reset = () => poo.query(readFileSync(new URL('../database/tiketan_database.sql', import.meta.url), 'utf8'))

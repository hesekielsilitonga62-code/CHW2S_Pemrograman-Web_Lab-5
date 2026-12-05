import { createContext, useContext, useEffect, useState } from 'react'
import { api, tok } from '../services/api.js'

const Ctx = createContext(null)

export function AuthProvider({ children }) {
  const [usr, setUsr] = useState(null)
  const [bus, setBus] = useState(() => Boolean(tok.get()))

  useEffect(() => {
    if (!tok.get()) return
    api('/auth/me')
      .then((out) => setUsr(out.user))
      .catch((exc) => {
        if (exc.status === 401) tok.del()
      })
      .finally(() => setBus(false))
  }, [])

  const ent = (out, rem = true) => {
    tok.set(out.token, rem)
    setUsr(out.user)
  }

  const login = async (email, password, rem) =>
    ent(await api('/auth/login', { method: 'POST', body: { email, password } }), rem)

  const register = async (name, email, password) =>
    ent(await api('/auth/register', { method: 'POST', body: { name, email, password } }))

  const rename = async (name) => {
    const out = await api('/auth/me', { method: 'PATCH', body: { name } })
    setUsr(out.user)
  }

  const logout = async () => {
    await api('/auth/logout', { method: 'POST' }).catch(() => {})
    tok.del()
    setUsr(null)
  }

  return <Ctx.Provider value={{ user: usr, busy: bus, login, register, rename, logout }}>{children}</Ctx.Provider>
}

export const useAuth = () => useContext(Ctx)

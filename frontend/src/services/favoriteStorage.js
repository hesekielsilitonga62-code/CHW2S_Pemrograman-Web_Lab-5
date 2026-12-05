const kun = 'tiketan_favorites'

export const lis = () => {
  try {
    const raw = localStorage.getItem(kun)
    const dat = raw ? JSON.parse(raw) : []
    return Array.isArray(dat) ? dat : []
  } catch {
    return []
  }
}

export const has = (id) => lis().includes(id)

export const tog = (id) => {
  const nex = has(id) ? lis().filter((term) => term !== id) : [id, ...lis()]
  localStorage.setItem(kun, JSON.stringify(nex))
  return nex.includes(id)
}

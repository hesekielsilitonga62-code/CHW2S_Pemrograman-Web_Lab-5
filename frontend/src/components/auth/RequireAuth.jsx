import { Navigate, useLocation } from 'react-router-dom'
import NotFound from '../../pages/NotFound.jsx'
import { useAuth } from '../../context/AuthContext.jsx'
import Notice from '../ui/Notice.jsx'

export default function RequireAuth({ adm = false, children }) {
  const { user, busy } = useAuth()
  const loc = useLocation()

  if (busy) return <Notice bus />
  if (!user) return <Navigate to="/login" replace state={{ from: loc.pathname + loc.search }} />
  if (adm && user.role !== 'admin') return <NotFound mes="Halaman ini khusus admin" />
  return children
}

import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import AuthButton from '../components/auth/AuthButton.jsx'
import AuthInput from '../components/auth/AuthInput.jsx'
import AuthShell from '../components/auth/AuthShell.jsx'
import useTitle from '../hooks/useTitle.js'
import { useAuth } from '../context/AuthContext.jsx'

export default function SignUp() {
  useTitle('Sign Up')
  const nav = useNavigate()
  const loc = useLocation()
  const { register } = useAuth()
  const [err, setErr] = useState('')
  const [bus, setBus] = useState(false)

  const sub = async (eve) => {
    eve.preventDefault()
    if (bus) return
    const frm = new FormData(eve.currentTarget)
    if (frm.get('password') !== frm.get('confirm')) {
      setErr('Konfirmasi password belum sama.')
      return
    }
    setBus(true)
    setErr('')
    try {
      await register(frm.get('name'), frm.get('email'), frm.get('password'))
      nav(loc.state?.from || '/', { replace: true })
    } catch (exc) {
      setErr(exc.message)
      setBus(false)
    }
  }

  return (
    <AuthShell lab="Sign Up" hea={<>Create Your<br />Account</>}>
      <form onSubmit={sub} className="flex w-full max-w-[532px] flex-col">
        <AuthInput id="name" lab="Nama lengkap" type="text" placeholder="Enter full name" autoComplete="name" minLength={2} required />
        <AuthInput id="email" lab="Email" type="email" placeholder="Enter email" autoComplete="email" required cls="mt-3" />
        <AuthInput
          id="password"
          lab="Password"
          type="password"
          placeholder="Enter password"
          autoComplete="new-password"
          minLength={6}
          required
          cls="mt-3"
        />
        <AuthInput
          id="confirm"
          lab="Konfirmasi password"
          type="password"
          placeholder="Confirm password"
          autoComplete="new-password"
          minLength={6}
          required
          cls="mt-3"
        />
        <p className="mt-2 text-[17px] font-light text-white/90">Password minimal 6 karakter.</p>

        <p role="alert" className="min-h-[28px] text-center text-[19px] text-yellow">
          {err}
        </p>

        <AuthButton bus={bus}>{bus ? 'Memproses...' : 'Sign Up'}</AuthButton>

        <p className="mt-3 text-center text-[21px] text-white">
          Already have an account?{' '}
          <Link to="/login" state={loc.state} className="text-white underline hover:text-yellow">
            Login
          </Link>
        </p>
      </form>
    </AuthShell>
  )
}

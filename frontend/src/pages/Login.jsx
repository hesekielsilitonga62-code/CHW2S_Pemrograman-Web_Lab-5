import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import AuthButton from '../components/auth/AuthButton.jsx'
import AuthInput from '../components/auth/AuthInput.jsx'
import AuthShell from '../components/auth/AuthShell.jsx'
import useTitle from '../hooks/useTitle.js'
import { useAuth } from '../context/AuthContext.jsx'

export default function Login() {
  useTitle('Login')
  const nav = useNavigate()
  const loc = useLocation()
  const { login } = useAuth()
  const [err, setErr] = useState('')
  const [bus, setBus] = useState(false)

  const sub = async (eve) => {
    eve.preventDefault()
    if (bus) return
    const frm = new FormData(eve.currentTarget)
    setBus(true)
    setErr('')
    try {
      await login(frm.get('email'), frm.get('password'), frm.get('remember') === 'on')
      nav(loc.state?.from || '/', { replace: true })
    } catch (exc) {
      setErr(exc.message)
      setBus(false)
    }
  }

  return (
    <AuthShell lab="Login" hea={<>To Explore The Art<br />of Expression</>}>
      <form onSubmit={sub} className="flex w-full max-w-[532px] flex-col">
        <AuthInput id="email" lab="Email" type="email" placeholder="Enter email" autoComplete="email" required />
        <AuthInput
          id="password"
          lab="Password"
          type="password"
          placeholder="Enter password"
          autoComplete="current-password"
          required
          cls="mt-3"
        />

        <div className="mt-3 flex items-center justify-between text-[21px] text-white">
          <label htmlFor="remember" className="flex cursor-pointer items-center gap-2">
            <input id="remember" type="checkbox" name="remember" className="h-[19px] w-[20px] cursor-pointer accent-yellow" />
            Remember me
          </label>
          <Link to="/forgot-password" className="flex min-h-[44px] items-center text-white hover:underline">
            Forgot Password?
          </Link>
        </div>

        <p role="alert" className="min-h-[28px] text-center text-[19px] text-yellow">
          {err}
        </p>

        <AuthButton bus={bus}>{bus ? 'Memproses...' : 'Login'}</AuthButton>

        <p className="mt-3 text-center text-[21px] text-white">
          Don&rsquo;t have any account?{' '}
          <Link to="/signup" state={loc.state} className="text-white underline hover:text-yellow">
            Sign up!
          </Link>
        </p>
      </form>
    </AuthShell>
  )
}

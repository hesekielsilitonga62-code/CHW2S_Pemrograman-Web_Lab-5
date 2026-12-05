import { useState } from 'react'
import { Link } from 'react-router-dom'
import AuthButton from '../components/auth/AuthButton.jsx'
import AuthInput from '../components/auth/AuthInput.jsx'
import AuthShell from '../components/auth/AuthShell.jsx'
import useTitle from '../hooks/useTitle.js'
import { api } from '../services/api.js'

export default function ForgotPassword() {
  useTitle('Lupa Password')
  const [err, setErr] = useState('')
  const [bus, setBus] = useState(false)
  const [don, setDon] = useState('')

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
      const out = await api('/auth/forgot-password', {
        method: 'POST',
        body: { email: frm.get('email'), password: frm.get('password') },
      })
      setDon(out.message)
    } catch (exc) {
      setErr(exc.message)
    }
    setBus(false)
  }

  return (
    <AuthShell lab="Forgot Password" hea={<>Get Back<br />Your Access</>}>
      {don ? (
        <div className="flex w-full max-w-[532px] flex-col items-center gap-3 text-center text-white">
          <p role="status" className="text-[21px]">
            {don}
          </p>
          <Link
            to="/login"
            className="mt-3 flex h-[44px] min-w-[146px] items-center justify-center rounded-lg bg-yellow px-6 text-[21px] text-black transition hover:brightness-95"
          >
            Ke Login
          </Link>
        </div>
      ) : (
        <form onSubmit={sub} className="flex w-full max-w-[532px] flex-col">
          <p className="mb-3 text-center text-[19px] font-light text-white">
            Masukkan email akunmu dan password barunya.
          </p>
          <AuthInput id="email" lab="Email" type="email" placeholder="Enter email" autoComplete="email" required />
          <AuthInput
            id="password"
            lab="Password baru"
            type="password"
            placeholder="New password"
            autoComplete="new-password"
            minLength={6}
            required
            cls="mt-3"
          />
          <AuthInput
            id="confirm"
            lab="Konfirmasi password baru"
            type="password"
            placeholder="Confirm new password"
            autoComplete="new-password"
            minLength={6}
            required
            cls="mt-3"
          />
          <p className="mt-2 text-[17px] font-light text-white/90">Password minimal 6 karakter.</p>

          <p role="alert" className="min-h-[28px] text-center text-[19px] text-yellow">
            {err}
          </p>

          <AuthButton bus={bus}>{bus ? 'Memproses...' : 'Simpan Password'}</AuthButton>

          <p className="mt-3 text-center text-[21px] text-white">
            <Link to="/login" className="text-white underline hover:text-yellow">
              Kembali ke login
            </Link>
          </p>
        </form>
      )}
    </AuthShell>
  )
}

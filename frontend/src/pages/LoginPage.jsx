import { useState } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import { apiRequest } from '../api'
import { useAuth } from '../context/useAuth'

export default function LoginPage() {
  const { token, role, login } = useAuth()
  const navigate = useNavigate()
  const [registering, setRegistering] = useState(false)
  const [form, setForm] = useState({ name: '', email: '', password: '', phone: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  if (token) return <Navigate to={role === 'agent' ? '/agent' : '/my-parcels'} replace />

  function update(event) {
    setForm({ ...form, [event.target.name]: event.target.value })
  }

  async function submit(event) {
    event.preventDefault()
    setError('')
    setLoading(true)
    try {
      if (registering) {
        await apiRequest('/auth/register', {
          method: 'POST',
          body: JSON.stringify(form),
        })
      }
      const data = await apiRequest('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email: form.email, password: form.password }),
      })
      login(data)
      navigate(data.customer.role === 'agent' ? '/agent' : '/my-parcels', { replace: true })
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <section className="login-layout">
      <div className="login-copy">
        <span className="eyebrow">From pickup to doorstep</span>
        <h1>Your parcel,<br />always in motion.</h1>
        <p>Book a delivery in moments and follow every milestone with simple, reliable tracking.</p>
        <div className="feature-list"><span>✓ Secure booking</span><span>✓ Live status updates</span></div>
      </div>
      <form className="panel auth-card" onSubmit={submit}>
        <h2>{registering ? 'Create your account' : 'Welcome back'}</h2>
        <p className="subtitle">{registering ? 'Get started with SwiftParcel today.' : 'Sign in to manage your deliveries.'}</p>
        <div className="auth-fields">
          {registering && (
            <>
              <div className="field"><label htmlFor="name">Full name</label><input id="name" name="name" value={form.name} onChange={update} required autoComplete="name" /></div>
              <div className="field"><label htmlFor="phone">Phone (optional)</label><input id="phone" name="phone" value={form.phone} onChange={update} autoComplete="tel" /></div>
            </>
          )}
          <div className="field"><label htmlFor="email">Email address</label><input id="email" name="email" type="email" value={form.email} onChange={update} required autoComplete="email" /></div>
          <div className="field"><label htmlFor="password">Password</label><input id="password" name="password" type="password" minLength="8" value={form.password} onChange={update} required autoComplete={registering ? 'new-password' : 'current-password'} /></div>
          {error && <p className="feedback error" role="alert">{error}</p>}
          <button className="button" type="submit" disabled={loading}>{loading ? 'Please wait…' : registering ? 'Create account' : 'Sign in'}</button>
        </div>
        <button className="auth-switch" type="button" onClick={() => { setError(''); setRegistering(!registering) }}>
          {registering ? 'Already have an account? Sign in' : 'New to SwiftParcel? Create an account'}
        </button>
      </form>
    </section>
  )
}

import { useCallback, useMemo, useState } from 'react'
import { AuthContext } from './contextValue'

function readSession() {
  try {
    return JSON.parse(localStorage.getItem('swiftparcel-session')) || {}
  } catch {
    return {}
  }
}

export function AuthProvider({ children }) {
  const [session, setSession] = useState(readSession)

  const login = useCallback((data) => {
    const nextSession = {
      customer: data.customer,
      token: data.token,
      role: data.customer.role,
    }
    localStorage.setItem('swiftparcel-session', JSON.stringify(nextSession))
    setSession(nextSession)
  }, [])

  const logout = useCallback(() => {
    localStorage.removeItem('swiftparcel-session')
    setSession({})
  }, [])

  const value = useMemo(() => ({
    customer: session.customer || null,
    token: session.token || null,
    role: session.role || null,
    login,
    logout,
  }), [session, login, logout])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

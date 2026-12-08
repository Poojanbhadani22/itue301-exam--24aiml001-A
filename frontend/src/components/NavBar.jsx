import { Link, NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/useAuth'

export default function NavBar() {
  const { customer, role, logout } = useAuth()
  const navigate = useNavigate()

  function handleLogout() {
    logout()
    navigate('/', { replace: true })
  }

  return (
    <header className="topbar">
      <Link to="/" className="brand" aria-label="SwiftParcel home">
        <span className="brand-mark">S</span>
        <span>swift<span>parcel</span></span>
      </Link>
      <nav className="nav-links" aria-label="Main navigation">
        {customer ? (
          <>
            <NavLink to="/book">Book a parcel</NavLink>
            <NavLink to="/my-parcels">My parcels</NavLink>
            {role === 'agent' && <NavLink to="/agent">Agent tools</NavLink>}
            <span className="nav-user">{customer.name}</span>
            <button type="button" className="logout-link" onClick={handleLogout}>Sign out</button>
          </>
        ) : (
          <span>Reliable delivery. Real-time tracking.</span>
        )}
      </nav>
    </header>
  )
}

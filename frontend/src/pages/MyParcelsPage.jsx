import { useEffect, useMemo, useState } from 'react'
import { Navigate } from 'react-router-dom'
import { apiRequest } from '../api'
import ParcelCard from '../components/ParcelCard'
import { useAuth } from '../context/useAuth'

const FILTERS = ['all', 'booked', 'in-transit', 'out-for-delivery', 'delivered', 'cancelled']

export default function MyParcelsPage() {
  const { token, logout } = useAuth()
  const [parcels, setParcels] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')

  useEffect(() => {
    let active = true
    apiRequest('/parcels/my', { token })
      .then((data) => { if (active) setParcels(data.parcels) })
      .catch((requestError) => {
        if (!active) return
        if (requestError.status === 401) logout()
        setError('Unable to load your parcels. Please try again.')
      })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [token, logout])

  const filteredParcels = useMemo(
    () => parcels.filter((parcel) => statusFilter === 'all' || parcel.status === statusFilter),
    [parcels, statusFilter],
  )

  async function cancelParcel(trackingId) {
    const selected = parcels.find((parcel) => parcel.trackingId === trackingId)
    if (!selected) return
    try {
      const data = await apiRequest(`/parcels/${selected._id}/cancel`, { method: 'PATCH', token })
      setParcels((current) => current.map((parcel) => parcel._id === data.parcel._id ? data.parcel : parcel))
    } catch (requestError) {
      if (requestError.status === 401) logout()
      setError(requestError.message)
    }
  }

  if (!token) return <Navigate to="/" replace />

  return (
    <section>
      <div className="page-heading">
        <div><span className="eyebrow">Your deliveries</span><h1>My parcels</h1><p className="subtitle">Every shipment, all in one place.</p></div>
        <label className="toolbar" htmlFor="statusFilter">Filter
          <select className="filter-select" id="statusFilter" value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}>
            {FILTERS.map((filter) => <option key={filter} value={filter}>{filter === 'all' ? 'All statuses' : filter.replaceAll('-', ' ')}</option>)}
          </select>
        </label>
      </div>
      {error && <p className="feedback error" role="alert">{error}</p>}
      {loading ? <div className="panel loading-panel" role="status">Loading your parcels…</div> : (
        filteredParcels.length ? <div className="parcel-grid">
          {filteredParcels.map((parcel) => (
            <ParcelCard key={parcel._id} {...parcel} destinationCity={parcel.destinationCity} onCancel={cancelParcel} />
          ))}
        </div> : <div className="panel empty-state">{parcels.length ? 'No parcels match this status.' : 'No parcels yet. Book your first delivery to see it here.'}</div>
      )}
    </section>
  )
}

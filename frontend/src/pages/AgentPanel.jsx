import { useCallback, useEffect, useMemo, useState } from 'react'
import { apiRequest } from '../api'
import { useAuth } from '../context/useAuth'

const STATUS_FLOW = ['booked', 'in-transit', 'out-for-delivery', 'delivered']

export default function AgentPanel() {
  const { token, logout } = useAuth()
  const [hubs, setHubs] = useState([])
  const [parcels, setParcels] = useState([])
  const [selectedParcelId, setSelectedParcelId] = useState('')
  const [trackingSearch, setTrackingSearch] = useState('')
  const [parcelLoading, setParcelLoading] = useState(true)
  const [parcelError, setParcelError] = useState('')
  const [statusMessage, setStatusMessage] = useState('')
  const [updatingStatus, setUpdatingStatus] = useState(false)
  const [hubError, setHubError] = useState('')

  const loadHubs = useCallback(async () => {
    try {
      const data = await apiRequest('/hubs')
      setHubs(data.hubs)
      setHubError('')
    } catch (requestError) {
      if (requestError.status === 401) logout()
      setHubError(requestError.message)
    }
  }, [logout])

  useEffect(() => {
    let active = true
    apiRequest('/hubs')
      .then((data) => { if (active) setHubs(data.hubs) })
      .catch((requestError) => {
        if (!active) return
        if (requestError.status === 401) logout()
        setHubError(requestError.message)
      })
    return () => { active = false }
  }, [logout])

  useEffect(() => {
    let active = true
    apiRequest('/parcels', { token })
      .then((data) => {
        if (!active) return
        setParcels(data.parcels)
        setParcelError('')
      })
      .catch((requestError) => {
        if (!active) return
        if (requestError.status === 401) logout()
        setParcelError(requestError.message)
      })
      .finally(() => { if (active) setParcelLoading(false) })
    return () => { active = false }
  }, [token, logout])

  const filteredParcels = useMemo(() => {
    const search = trackingSearch.trim().toLowerCase()
    if (!search) return parcels
    return parcels.filter((parcel) => parcel.trackingId.toLowerCase().includes(search))
  }, [parcels, trackingSearch])

  const selectedParcel = parcels.find((parcel) => parcel._id === selectedParcelId)
  const selectedStatusIndex = selectedParcel ? STATUS_FLOW.indexOf(selectedParcel.status) : -1
  const nextStatus = selectedStatusIndex >= 0 && selectedStatusIndex < STATUS_FLOW.length - 1
    ? STATUS_FLOW[selectedStatusIndex + 1]
    : ''

  async function updateParcelStatus(event) {
    event.preventDefault()
    if (!selectedParcel || !nextStatus) return

    setParcelError('')
    setStatusMessage('')
    setUpdatingStatus(true)
    try {
      const data = await apiRequest(`/parcels/${selectedParcel._id}/status`, {
        method: 'PATCH',
        token,
        body: JSON.stringify({ status: nextStatus }),
      })
      setParcels((current) => current.map((parcel) => (
        parcel._id === data.parcel._id
          ? {
              ...parcel,
              ...data.parcel,
              customerId: parcel.customerId,
              originHubId: parcel.originHubId,
            }
          : parcel
      )))
      setStatusMessage(`${selectedParcel.trackingId} updated to ${data.parcel.status.replaceAll('-', ' ')}.`)
    } catch (requestError) {
      if (requestError.status === 401) logout()
      setParcelError(requestError.message)
    } finally {
      setUpdatingStatus(false)
    }
  }

  async function toggleHub(hubId) {
    try {
      await apiRequest(`/hubs/${hubId}`, { method: 'PATCH', token })
      await loadHubs()
    } catch (requestError) {
      if (requestError.status === 401) logout()
      setHubError(requestError.message)
    }
  }

  return (
    <section>
      <div className="page-heading">
        <div><span className="eyebrow">Operations</span><h1>Agent panel</h1><p className="subtitle">Manage hub availability and delivery operations.</p></div>
      </div>
      <div className="panel form-panel">
        <h2>Hub operations</h2>
        <p className="subtitle">Toggle hubs to control whether new parcels can be booked from them.</p>
        {hubError && <p className="feedback error" role="alert">{hubError}</p>}
        <div className="agent-list">
          {hubs.map((hub) => (
            <div className="panel agent-row" key={hub._id}>
              <div><strong>{hub.name} · {hub.city}</strong><small>{hub.pincode}</small></div>
              <div className="toolbar">
                <span className={`operational ${hub.isOperational ? '' : 'offline'}`}>{hub.isOperational ? 'Operational' : 'Offline'}</span>
                <button type="button" className="button secondary" onClick={() => toggleHub(hub._id)}>Toggle</button>
              </div>
            </div>
          ))}
          {!hubs.length && !hubError && <p className="subtitle">Loading hub tools…</p>}
        </div>
      </div>

      <div className="panel form-panel agent-parcel-panel">
        <div className="agent-parcel-heading">
          <div>
            <h2>Parcel management</h2>
            <p className="subtitle">Search by tracking ID, select a parcel, and advance it to the next valid delivery status.</p>
          </div>
          <div className="field agent-search">
            <label htmlFor="trackingSearch">Search tracking ID</label>
            <input
              id="trackingSearch"
              type="search"
              value={trackingSearch}
              onChange={(event) => setTrackingSearch(event.target.value)}
              placeholder="e.g. SP..."
            />
          </div>
        </div>
        {parcelError && <p className="feedback error" role="alert">{parcelError}</p>}
        {statusMessage && <p className="feedback success" role="status">{statusMessage}</p>}
        {parcelLoading ? (
          <div className="loading-panel" role="status">Loading parcels…</div>
        ) : (
          <div className="agent-parcel-layout">
            <div className="agent-parcel-list" aria-label="Parcels available for management">
              {filteredParcels.map((parcel) => (
                <button
                  type="button"
                  className={`agent-parcel-option ${selectedParcelId === parcel._id ? 'selected' : ''}`}
                  key={parcel._id}
                  onClick={() => { setSelectedParcelId(parcel._id); setStatusMessage(''); setParcelError('') }}
                  aria-pressed={selectedParcelId === parcel._id}
                >
                  <span><strong>{parcel.trackingId}</strong><small>{parcel.destinationCity}</small></span>
                  <span className={`status-pill status-${parcel.status}`}>{parcel.status.replaceAll('-', ' ')}</span>
                </button>
              ))}
              {!filteredParcels.length && (
                <p className="empty-state">{parcels.length ? 'No parcels match that tracking ID.' : 'No parcels are available yet.'}</p>
              )}
            </div>

            {selectedParcel && (
              <div className="agent-parcel-details">
                <div className="parcel-top">
                  <div>
                    <span className="eyebrow">Selected parcel</span>
                    <h3>{selectedParcel.trackingId}</h3>
                  </div>
                  <span className={`status-pill status-${selectedParcel.status}`}>
                    {selectedParcel.status.replaceAll('-', ' ')}
                  </span>
                </div>
                <dl className="agent-detail-grid">
                  <div><dt>Sender</dt><dd>{selectedParcel.customerId?.name || 'Customer details unavailable'}</dd></div>
                  <div><dt>Receiver</dt><dd>{selectedParcel.receiverName || 'Not provided'}</dd></div>
                  <div><dt>Destination</dt><dd>{selectedParcel.destinationCity}</dd></div>
                  <div><dt>Origin hub</dt><dd>{selectedParcel.originHubId?.name || 'Not available'}</dd></div>
                  <div><dt>Current status</dt><dd>{selectedParcel.status.replaceAll('-', ' ')}</dd></div>
                </dl>
                <form className="agent-status-form" onSubmit={updateParcelStatus}>
                  <div className="field agent-next-status">
                    <span>Next allowed status</span>
                    <strong>{nextStatus ? nextStatus.replaceAll('-', ' ') : 'No further status updates'}</strong>
                  </div>
                  <button className="button" type="submit" disabled={!nextStatus || updatingStatus}>
                    {updatingStatus ? 'Updating…' : 'Update status'}
                  </button>
                </form>
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  )
}

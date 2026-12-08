import { useCallback, useEffect, useState } from 'react'
import { apiRequest } from '../api'
import { useAuth } from '../context/useAuth'

export default function AgentPanel() {
  const { token, logout } = useAuth()
  const [hubs, setHubs] = useState([])
  const [error, setError] = useState('')

  const loadHubs = useCallback(async () => {
    try {
      const data = await apiRequest('/hubs')
      setHubs(data.hubs)
      setError('')
    } catch (requestError) {
      if (requestError.status === 401) logout()
      setError(requestError.message)
    }
  }, [logout])

  useEffect(() => {
    let active = true
    apiRequest('/hubs')
      .then((data) => { if (active) setHubs(data.hubs) })
      .catch((requestError) => {
        if (!active) return
        if (requestError.status === 401) logout()
        setError(requestError.message)
      })
    return () => { active = false }
  }, [logout])

  async function toggleHub(hubId) {
    try {
      await apiRequest(`/hubs/${hubId}`, { method: 'PATCH', token })
      await loadHubs()
    } catch (requestError) {
      if (requestError.status === 401) logout()
      setError(requestError.message)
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
        {error && <p className="feedback error" role="alert">{error}</p>}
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
          {!hubs.length && !error && <p className="subtitle">Loading hub tools…</p>}
        </div>
      </div>
      <div className="panel form-panel" style={{ marginTop: 18 }}>
        <h2>Parcel status updates</h2>
        <p className="subtitle">Status updates are available through the agent API. Use the tracking ID to identify a parcel; each update must advance exactly one step.</p>
      </div>
    </section>
  )
}

import { useEffect, useState } from 'react'
import { apiRequest } from '../api'
import { useAuth } from '../context/useAuth'

export default function BookParcelPage() {
  const { token, logout } = useAuth()
  const [hubs, setHubs] = useState([])
  const [form, setForm] = useState({
    originHubId: '',
    receiverName: '',
    destinationCity: '',
    weightKg: '',
    serviceType: 'standard',
  })
  const [loadingHubs, setLoadingHubs] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [trackingId, setTrackingId] = useState('')

  useEffect(() => {
    let active = true
    apiRequest('/hubs')
      .then((data) => { if (active) setHubs(data.hubs) })
      .catch((requestError) => { if (active) setError(requestError.message) })
      .finally(() => { if (active) setLoadingHubs(false) })
    return () => { active = false }
  }, [])

  const weight = Number(form.weightKg)
  const baseCharge = 50 + 20 * (Number.isFinite(weight) ? weight : 0)
  const estimate = Math.round(form.serviceType === 'express' ? baseCharge * 1.5 : baseCharge)

  function update(event) {
    setForm({ ...form, [event.target.name]: event.target.value })
    setTrackingId('')
  }

  async function submit(event) {
    event.preventDefault()
    setError('')
    setTrackingId('')
    setSubmitting(true)
    try {
      const data = await apiRequest('/parcels', {
        method: 'POST',
        token,
        body: JSON.stringify({
          ...form,
          receiverName: form.receiverName.trim() || undefined,
          weightKg: Number(form.weightKg),
        }),
      })
      setTrackingId(data.parcel.trackingId)
      setForm({ ...form, receiverName: '', destinationCity: '', weightKg: '' })
    } catch (requestError) {
      if (requestError.status === 401) logout()
      setError(requestError.message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <section>
      <div className="page-heading">
        <div><span className="eyebrow">New shipment</span><h1>Book a parcel</h1><p className="subtitle">Choose an operational pickup hub and tell us where it’s going.</p></div>
      </div>
      <form className="panel form-panel" onSubmit={submit}>
        <div className="form-grid">
          <div className="field full">
            <label htmlFor="originHubId">Origin hub</label>
            <select id="originHubId" name="originHubId" value={form.originHubId} onChange={update} required disabled={loadingHubs}>
              <option value="">{loadingHubs ? 'Loading hubs…' : 'Select an operational hub'}</option>
              {hubs.filter((hub) => hub.isOperational).map((hub) => <option key={hub._id} value={hub._id}>{hub.name} · {hub.city}</option>)}
            </select>
          </div>
          <div className="field full">
            <label htmlFor="receiverName">Receiver name (optional)</label>
            <input id="receiverName" name="receiverName" value={form.receiverName} onChange={update} maxLength="80" placeholder="Who will receive this parcel?" />
          </div>
          <div className="field">
            <label htmlFor="destinationCity">Destination city</label>
            <input id="destinationCity" name="destinationCity" value={form.destinationCity} onChange={update} required maxLength="80" placeholder="e.g. Rajkot" />
          </div>
          <div className="field">
            <label htmlFor="weightKg">Weight (kg)</label>
            <input id="weightKg" name="weightKg" type="number" min="0.1" max="30" step="0.1" value={form.weightKg} onChange={update} required placeholder="0.0" />
          </div>
          <div className="field full">
            <label htmlFor="serviceType">Delivery service</label>
            <select id="serviceType" name="serviceType" value={form.serviceType} onChange={update}>
              <option value="standard">Standard</option><option value="express">Express</option>
            </select>
          </div>
        </div>
        <div className="estimate-box"><span>Estimated charge</span><strong>₹{estimate}</strong></div>
        {error && <p className="feedback error" role="alert">{error}</p>}
        {trackingId && <p className="feedback success" role="status">Parcel booked! Your tracking ID is <strong>{trackingId}</strong>.</p>}
        <button className="button" type="submit" disabled={submitting || loadingHubs}>{submitting ? 'Booking parcel…' : 'Confirm booking'}</button>
      </form>
    </section>
  )
}

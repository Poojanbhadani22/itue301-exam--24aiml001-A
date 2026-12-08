const STATUS_CLASSES = {
  booked: 'status-booked',
  'in-transit': 'status-in-transit',
  'out-for-delivery': 'status-out-for-delivery',
  delivered: 'status-delivered',
  cancelled: 'status-cancelled',
}

export default function ParcelCard({
  trackingId,
  destinationCity,
  weightKg,
  serviceType,
  status,
  charge,
  onCancel,
}) {
  const displayStatus = status.replaceAll('-', ' ')
  return (
    <article className="panel parcel-card">
      <div className="parcel-top">
        <div>
          <div className="tracking-id">{trackingId}</div>
          <p className="parcel-destination">Destination · {destinationCity}</p>
        </div>
        <span className={`status-pill ${STATUS_CLASSES[status] || 'status-cancelled'}`}>{displayStatus}</span>
      </div>
      <div className="parcel-details">
        <div><span className="detail-label">Weight</span><span className="detail-value">{weightKg} kg</span></div>
        <div><span className="detail-label">Service</span><span className="detail-value">{serviceType}{serviceType === 'express' && <span className="express-tag">EXPRESS</span>}</span></div>
        <div><span className="detail-label">Charge</span><span className="detail-value">₹{charge}</span></div>
      </div>
      <div className="parcel-footer">
        <span className="detail-label">SwiftParcel shipment</span>
        {status === 'booked' && (
          <button type="button" className="button danger" onClick={() => onCancel(trackingId)}>Cancel</button>
        )}
      </div>
    </article>
  )
}

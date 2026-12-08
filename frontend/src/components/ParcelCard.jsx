// Colour map for parcel status pill badges
const STATUS_COLOURS = {
  booked: { backgroundColor: '#dbeafe', color: '#1d4ed8' },
  'in-transit': { backgroundColor: '#ffedd5', color: '#c2410c' },
  'out-for-delivery': { backgroundColor: '#f3e8ff', color: '#7e22ce' },
  delivered: { backgroundColor: '#dcfce7', color: '#15803d' },
  cancelled: { backgroundColor: '#f1f5f9', color: '#475569' },
};

/**
 * Purely presentational card for a single parcel. Makes no API calls.
 */
export default function ParcelCard({
  trackingId,
  destinationCity,
  weightKg,
  serviceType,
  status,
  charge,
  onCancel,
}) {
  const pillStyle = STATUS_COLOURS[status] || STATUS_COLOURS.cancelled;

  return (
    <article className="parcel-card">
      <div className="parcel-card-top">
        <span className="tracking-id">{trackingId}</span>
        <div className="badge-row">
          {serviceType === 'express' && <span className="express-tag">EXPRESS</span>}
          <span className="status-pill" style={pillStyle}>
            {status}
          </span>
        </div>
      </div>

      <dl className="parcel-details">
        <dt>Destination</dt>
        <dd>{destinationCity}</dd>

        <dt>Weight</dt>
        <dd>{weightKg} kg</dd>

        <dt>Service</dt>
        <dd>{serviceType}</dd>

        <dt>Charge</dt>
        <dd>₹{charge}</dd>
      </dl>

      {status === 'booked' && (
        <button
          type="button"
          className="btn btn-danger"
          onClick={() => onCancel(trackingId)}
        >
          Cancel
        </button>
      )}
    </article>
  );
}

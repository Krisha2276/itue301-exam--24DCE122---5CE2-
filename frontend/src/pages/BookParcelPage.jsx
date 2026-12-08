import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const API_URL = import.meta.env.VITE_API_URL;

export default function BookParcelPage() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();

  const [hubs, setHubs] = useState([]);
  const [hubsLoading, setHubsLoading] = useState(true);
  const [originHubId, setOriginHubId] = useState('');
  const [destinationCity, setDestinationCity] = useState('');
  const [weightKg, setWeightKg] = useState('1');
  const [serviceType, setServiceType] = useState('standard');

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [bookedTrackingId, setBookedTrackingId] = useState('');

  useEffect(() => {
    let ignore = false;
    async function loadHubs() {
      try {
        const res = await fetch(`${API_URL}/api/v1/hubs`);
        const data = await res.json();
        if (!res.ok) throw new Error(data.message || 'Failed to load hubs');

        const operational = (data.hubs || []).filter((h) => h.isOperational);
        if (!ignore) {
          setHubs(operational);
          if (operational.length > 0) {
            setOriginHubId(operational[0]._id);
          }
        }
      } catch (err) {
        if (!ignore) setError(err.message);
      } finally {
        if (!ignore) setHubsLoading(false);
      }
    }
    loadHubs();
    return () => {
      ignore = true;
    };
  }, []);

  // Derive estimated charge during render rather than storing it in state
  const numericWeight = parseFloat(weightKg);
  const estimate =
    !Number.isNaN(numericWeight) && numericWeight > 0
      ? Math.round((50 + 20 * numericWeight) * (serviceType === 'express' ? 1.5 : 1))
      : 0;

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setBookedTrackingId('');
    setSubmitting(true);

    try {
      const res = await fetch(`${API_URL}/api/v1/parcels`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          originHubId,
          destinationCity,
          weightKg: numericWeight,
          serviceType,
        }),
      });

      if (res.status === 401) {
        logout();
        navigate('/');
        return;
      }

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || 'Failed to book parcel');
      }

      setBookedTrackingId(data.parcel.trackingId);
      setDestinationCity('');
      setWeightKg('1');
      setServiceType('standard');
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="card" aria-labelledby="book-heading">
      <div className="page-header">
        <h1 id="book-heading">Book a Parcel</h1>
      </div>

      {error && (
        <div className="alert alert-error" role="alert">
          {error}
        </div>
      )}

      {bookedTrackingId && (
        <div className="alert alert-success" role="status">
          Parcel booked successfully! Tracking ID: <strong>{bookedTrackingId}</strong>
        </div>
      )}

      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label htmlFor="originHub">Origin Hub</label>
          <select
            id="originHub"
            name="originHubId"
            value={originHubId}
            onChange={(e) => setOriginHubId(e.target.value)}
            disabled={hubsLoading}
            required
          >
            {hubsLoading && <option value="">Loading operational hubs…</option>}
            {!hubsLoading && hubs.length === 0 && (
              <option value="">No operational hubs available</option>
            )}
            {hubs.map((hub) => (
              <option key={hub._id} value={hub._id}>
                {hub.name} — {hub.city} ({hub.pincode})
              </option>
            ))}
          </select>
        </div>

        <div className="form-group">
          <label htmlFor="destinationCity">Destination City</label>
          <input
            id="destinationCity"
            name="destinationCity"
            type="text"
            value={destinationCity}
            onChange={(e) => setDestinationCity(e.target.value)}
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="weightKg">Weight (kg) — between 0.1 and 30</label>
          <input
            id="weightKg"
            name="weightKg"
            type="number"
            step="0.1"
            min="0.1"
            max="30"
            value={weightKg}
            onChange={(e) => setWeightKg(e.target.value)}
            required
          />
        </div>

        <fieldset className="radio-group">
          <legend>Service Type</legend>
          <div className="radio-options">
            <label className="radio-label" htmlFor="service-standard">
              <input
                id="service-standard"
                type="radio"
                name="serviceType"
                value="standard"
                checked={serviceType === 'standard'}
                onChange={(e) => setServiceType(e.target.value)}
              />
              Standard
            </label>

            <label className="radio-label" htmlFor="service-express">
              <input
                id="service-express"
                type="radio"
                name="serviceType"
                value="express"
                checked={serviceType === 'express'}
                onChange={(e) => setServiceType(e.target.value)}
              />
              Express (1.5×)
            </label>
          </div>
        </fieldset>

        <div className="estimate-box" aria-live="polite">
          Estimated charge: ₹{estimate}
        </div>

        <button
          type="submit"
          className="btn btn-primary"
          disabled={submitting || hubsLoading || hubs.length === 0}
        >
          {submitting ? 'Booking…' : 'Book Parcel'}
        </button>
      </form>
    </section>
  );
}

import { useEffect, useState } from 'react';
import { fetchApi } from '../api.js';

function getLocalDate() {
  const today = new Date();
  const localDate = new Date(today.getTime() - today.getTimezoneOffset() * 60000);
  return localDate.toISOString().slice(0, 10);
}

export default function SpaceBookingPage() {
  const [spaces, setSpaces] = useState([]);
  const [loadingSpaces, setLoadingSpaces] = useState(true);
  const [spacesError, setSpacesError] = useState('');
  const [form, setForm] = useState({
    spaceId: '',
    date: getLocalDate(),
    startTime: '',
    endTime: '',
  });
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    fetchApi('/bookings/spaces', {
      signal: controller.signal,
      token: window.localStorage.getItem('accessToken'),
    })
      .then(setSpaces)
      .catch((requestError) => {
        if (requestError.name !== 'AbortError') setSpacesError(requestError.message);
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoadingSpaces(false);
      });
    return () => controller.abort();
  }, []);

  function updateField(event) {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
    setNotice('');
    setError('');
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (form.endTime <= form.startTime) {
      setError('Choose an end time later than the start time.');
      return;
    }
    setNotice('');
    setError('');
    setSubmitting(true);
    try {
      const booking = await fetchApi('/bookings', {
        method: 'POST',
        token: window.localStorage.getItem('accessToken'),
        body: {
          spaceId: Number(form.spaceId),
          startsAt: new Date(`${form.date}T${form.startTime}`).toISOString(),
          endsAt: new Date(`${form.date}T${form.endTime}`).toISOString(),
        },
      });
      setNotice(`Space booked successfully. Your booking reference is ${booking.id}.`);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="page-wrap booking-page">
      <section className="booking-panel">
        <p className="eyebrow">Make space for a good day</p>
        <h1>Book a library space</h1>
        <p className="auth-intro">Choose a space and a time that works for you.</p>
        {spacesError && <p className="form-error" role="alert">{spacesError}</p>}
        <form className="stacked-form" onSubmit={handleSubmit}>
          <label>
            Space
            <select
              name="spaceId"
              value={form.spaceId}
              onChange={updateField}
              disabled={loadingSpaces || spaces.length === 0}
              required
            >
              <option value="">{loadingSpaces ? 'Loading spaces...' : 'Select a space'}</option>
              {spaces.map((space) => (
                <option key={space.id} value={space.id}>
                  {space.name} (capacity {space.capacity})
                </option>
              ))}
            </select>
          </label>
          <label>
            Date
            <input
              name="date"
              type="date"
              min={getLocalDate()}
              value={form.date}
              onChange={updateField}
              required
            />
          </label>
          <div className="time-fields">
            <label>
              Start time
              <input name="startTime" type="time" value={form.startTime} onChange={updateField} required />
            </label>
            <label>
              End time
              <input name="endTime" type="time" value={form.endTime} onChange={updateField} required />
            </label>
          </div>
          {error && <p className="form-error" role="alert">{error}</p>}
          {notice && <p className="form-notice" role="status">{notice}</p>}
          <button
            className="button-primary form-submit"
            type="submit"
            disabled={submitting || loadingSpaces || spaces.length === 0}
          >
            {submitting ? 'Booking...' : 'Book this space'}
          </button>
        </form>
      </section>
    </div>
  );
}

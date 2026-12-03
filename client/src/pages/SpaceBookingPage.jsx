import { useState } from 'react';

const spaces = [
  'Quiet Study Room',
  'Group Study Room',
  'Reading Lounge',
];

function getLocalDate() {
  const today = new Date();
  const localDate = new Date(today.getTime() - today.getTimezoneOffset() * 60000);
  return localDate.toISOString().slice(0, 10);
}

export default function SpaceBookingPage() {
  const [form, setForm] = useState({
    space: '',
    date: getLocalDate(),
    startTime: '',
    endTime: '',
  });
  const [notice, setNotice] = useState('');

  function updateField(event) {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
    setNotice('');
  }

  function handleSubmit(event) {
    event.preventDefault();
    if (form.endTime <= form.startTime) {
      setNotice('Choose an end time later than the start time.');
      return;
    }
    setNotice('Your booking details are ready, but booking requests are not connected to the API yet.');
  }

  return (
    <div className="page-wrap booking-page">
      <section className="booking-panel">
        <p className="eyebrow">Make space for a good day</p>
        <h1>Book a library space</h1>
        <p className="auth-intro">Choose a space and a time that works for you.</p>
        <form className="stacked-form" onSubmit={handleSubmit}>
          <label>
            Space
            <select name="space" value={form.space} onChange={updateField} required>
              <option value="">Select a space</option>
              {spaces.map((space) => <option key={space} value={space}>{space}</option>)}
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
          {notice && (
            <p className={notice.startsWith('Choose') ? 'form-error' : 'form-notice'} role="status">
              {notice}
            </p>
          )}
          <button className="button-primary form-submit" type="submit">Review booking details</button>
        </form>
        <p className="field-hint booking-note">
          Booking submission is not available yet because the API does not provide a booking endpoint.
        </p>
      </section>
    </div>
  );
}

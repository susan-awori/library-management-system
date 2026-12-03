import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { fetchApi } from '../api.js';

export default function RegisterPage() {
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();

  function updateField(event) {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const result = await fetchApi('/auth/register', {
        method: 'POST',
        body: form,
      });
      if (!result.accessToken) {
        throw new Error('The server did not return an access token.');
      }
      window.localStorage.setItem('accessToken', result.accessToken);
      window.dispatchEvent(new Event('auth-change'));
      navigate('/', { replace: true });
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="page-wrap auth-page">
      <section className="auth-panel">
        <p className="eyebrow">Join the library</p>
        <h1>Create your account</h1>
        <p className="auth-intro">Save books and manage your library requests.</p>
        {error && <p className="form-error" role="alert">{error}</p>}
        <form className="stacked-form" onSubmit={handleSubmit}>
          <label>
            Name
            <input
              autoComplete="name"
              name="name"
              type="text"
              value={form.name}
              onChange={updateField}
              required
              maxLength={100}
            />
          </label>
          <label>
            Email
            <input
              autoComplete="email"
              name="email"
              type="email"
              value={form.email}
              onChange={updateField}
              required
              maxLength={254}
            />
          </label>
          <label>
            Password
            <input
              autoComplete="new-password"
              name="password"
              type="password"
              value={form.password}
              onChange={updateField}
              required
              minLength={8}
              maxLength={72}
            />
            <span className="field-hint">Use at least 8 characters.</span>
          </label>
          <button className="button-primary form-submit" type="submit" disabled={submitting}>
            {submitting ? 'Creating account...' : 'Create account'}
          </button>
        </form>
        <p className="auth-switch">Already registered? <Link to="/login">Log in</Link></p>
      </section>
    </div>
  );
}

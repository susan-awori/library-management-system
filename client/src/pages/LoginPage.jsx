import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { fetchApi } from '../api.js';

export default function LoginPage() {
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  function updateField(event) {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const result = await fetchApi('/auth/login', {
        method: 'POST',
        body: form,
      });
      if (!result.accessToken) {
        throw new Error('The server did not return an access token.');
      }
      window.localStorage.setItem('accessToken', result.accessToken);
      window.dispatchEvent(new Event('auth-change'));
      navigate(location.state?.from?.pathname || '/', { replace: true });
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="page-wrap auth-page">
      <section className="auth-panel">
        <p className="eyebrow">Welcome back</p>
        <h1>Log in to Open Shelf</h1>
        <p className="auth-intro">Sign in to continue to your library requests.</p>
        {error && <p className="form-error" role="alert">{error}</p>}
        <form className="stacked-form" onSubmit={handleSubmit}>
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
              autoComplete="current-password"
              name="password"
              type="password"
              value={form.password}
              onChange={updateField}
              required
              minLength={8}
              maxLength={72}
            />
          </label>
          <button className="button-primary form-submit" type="submit" disabled={submitting}>
            {submitting ? 'Signing in...' : 'Log in'}
          </button>
        </form>
        <p className="auth-switch">New to Open Shelf? <Link to="/register">Create an account</Link></p>
      </section>
    </div>
  );
}

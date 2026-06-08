import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { registerApi } from '../api/authApi';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import ErrorMessage from '../components/ErrorMessage';

const RegisterPage = ({ onRegisterSuccess }) => {
  useDocumentTitle('Register');
  const navigate = useNavigate();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});
  const [generalError, setGeneralError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setGeneralError('');
    setFieldErrors({});

    // Simple Frontend Validations
    let errors = {};
    if (!fullName.trim()) {
      errors.name = ['The name field is required.'];
    }
    if (!email.trim()) {
      errors.email = ['The email field is required.'];
    }
    if (password.length < 6) {
      errors.password = ['The password field must be at least 6 characters.'];
    }

    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      setGeneralError('Invalid field');
      return;
    }

    setLoading(true);

    try {
      const response = await registerApi(fullName, email, password);
      if (response.status === 'success') {
        const { token, ...userData } = response.data;
        onRegisterSuccess(token, userData);
        navigate('/');
      } else {
        setGeneralError(response.message || 'Registration failed');
      }
    } catch (err) {
      if (err.response && err.response.status === 422) {
        const data = err.response.data;
        setFieldErrors(data.errors || {});
        setGeneralError(data.message || 'Invalid field');
      } else {
        setGeneralError('Something went wrong. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="card auth-card">
        <div className="auth-header">
          <h1 style={{ color: 'var(--color-primary)' }}>PintarMenabung</h1>
          <p>Create a new account</p>
        </div>

        <ErrorMessage message={generalError} />

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label" htmlFor="fullName">Full Name</label>
            <input
              id="fullName"
              type="text"
              className={`form-input ${fieldErrors.name ? 'is-invalid' : ''}`}
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="e.g. Dedi"
              required
              disabled={loading}
            />
            {fieldErrors.name && (
              <span className="invalid-feedback">{fieldErrors.name[0]}</span>
            )}
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="email">Email Address</label>
            <input
              id="email"
              type="email"
              className={`form-input ${fieldErrors.email ? 'is-invalid' : ''}`}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="e.g. dedi@webtech.id"
              required
              disabled={loading}
            />
            {fieldErrors.email && (
              <span className="invalid-feedback">{fieldErrors.email[0]}</span>
            )}
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="password">Password</label>
            <input
              id="password"
              type="password"
              className={`form-input ${fieldErrors.password ? 'is-invalid' : ''}`}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              required
              disabled={loading}
            />
            {fieldErrors.password && (
              <span className="invalid-feedback">{fieldErrors.password[0]}</span>
            )}
          </div>

          <button
            type="submit"
            className="btn btn-primary"
            style={{ width: '100%', marginTop: '8px' }}
            disabled={loading}
          >
            {loading ? 'Creating Account...' : 'Register'}
          </button>
        </form>

        <div className="auth-footer">
          Already have an account? <Link to="/login">Sign In here</Link>
        </div>
      </div>
    </div>
  );
};

export default RegisterPage;

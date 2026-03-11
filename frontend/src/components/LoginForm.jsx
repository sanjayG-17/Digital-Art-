import React, { useState } from 'react';
import { authApi } from '../api/api';
import './LoginForm.css';

const LoginForm = ({ onClose, onLoginSuccess }) => {
    const [formData, setFormData] = useState({ email: '', password: '' });
    const [error, setError] = useState(null);
    const [loading, setLoading] = useState(false);
    const [showPassword, setShowPassword] = useState(false);

    const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError(null);
        try {
            const response = await authApi.login(formData);
            onLoginSuccess(response.data);
            onClose();
        } catch (err) {
            setError(err.response?.data?.message || 'Invalid email or password.');
        } finally {
            setLoading(false);
        }
    };

    const quickLogin = async (email) => {
        setLoading(true);
        setError(null);
        try {
            const response = await authApi.login({ email, password: 'password' });
            onLoginSuccess(response.data);
            onClose();
        } catch {
            setError('Quick login failed. Make sure the backend is running.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="auth-overlay" onClick={onClose}>
            <div className="auth-card" onClick={(e) => e.stopPropagation()}>
                <button className="close-btn auth-close" onClick={onClose}>×</button>

                <div className="auth-brand">
                    <div className="brand-icon">🎨</div>
                    <h2>Welcome back</h2>
                    <p>Sign in to your DigitalArt account</p>
                </div>

                {error && (
                    <div className="auth-error">
                        <span>⚠</span> {error}
                    </div>
                )}

                <form onSubmit={handleSubmit}>
                    <div className="form-group">
                        <label>Email address</label>
                        <input
                            type="email"
                            name="email"
                            value={formData.email}
                            onChange={handleChange}
                            placeholder="you@example.com"
                            required
                        />
                    </div>

                    <div className="form-group">
                        <label>Password</label>
                        <div style={{ position: 'relative' }}>
                            <input
                                type={showPassword ? 'text' : 'password'}
                                name="password"
                                value={formData.password}
                                onChange={handleChange}
                                placeholder="Enter your password"
                                required
                                style={{ paddingRight: '70px' }}
                            />
                            <button
                                type="button"
                                onClick={() => setShowPassword(!showPassword)}
                                style={{
                                    position: 'absolute', right: '12px', top: '50%',
                                    transform: 'translateY(-50%)', background: 'none',
                                    border: 'none', color: 'var(--text-muted)',
                                    fontSize: '0.78rem', fontWeight: 600, cursor: 'pointer'
                                }}
                            >
                                {showPassword ? 'Hide' : 'Show'}
                            </button>
                        </div>
                    </div>

                    <button type="submit" className="btn-primary auth-submit" disabled={loading}>
                        {loading ? 'Signing in...' : '→ Sign In'}
                    </button>
                </form>

                <div className="auth-divider">or quick login as</div>

                <div style={{ display: 'flex', gap: '0.75rem' }}>
                    <button
                        className="btn-secondary"
                        style={{ flex: 1, padding: '0.65rem' }}
                        disabled={loading}
                        onClick={() => quickLogin('user@example.com')}
                    >
                        👤 Collector
                    </button>
                    <button
                        className="btn-secondary"
                        style={{ flex: 1, padding: '0.65rem' }}
                        disabled={loading}
                        onClick={() => quickLogin('artist@example.com')}
                    >
                        🎨 Artist
                    </button>
                </div>
            </div>
        </div>
    );
};

export default LoginForm;

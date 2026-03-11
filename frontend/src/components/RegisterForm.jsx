import React, { useState } from 'react';
import { authApi } from '../api/api';
import './LoginForm.css';
import './RegisterForm.css';

const RegisterForm = ({ onClose, onRegisterSuccess }) => {
    const [formData, setFormData] = useState({ name: '', email: '', password: '', role: 'USER' });
    const [error, setError] = useState(null);
    const [loading, setLoading] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const [strength, setStrength] = useState({ score: 0, label: '', color: 'var(--text-muted)' });

    const calculateStrength = (pass) => {
        let score = 0;
        if (!pass) return { score: 0, label: '', color: 'var(--text-muted)' };
        if (pass.length >= 8) score++;
        if (/[A-Z]/.test(pass)) score++;
        if (/[a-z]/.test(pass)) score++;
        if (/[0-9]/.test(pass)) score++;
        if (/[!@#$%^&*]/.test(pass)) score++;
        const levels = [
            { label: 'Very Weak', color: '#f87171' },
            { label: 'Weak', color: '#fb923c' },
            { label: 'Fair', color: '#fbbf24' },
            { label: 'Good', color: '#a3e635' },
            { label: 'Strong', color: '#4ade80' },
            { label: 'Excellent', color: '#34d399' },
        ];
        return { score, ...levels[Math.min(score, 5)] };
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData({ ...formData, [name]: value });
        if (name === 'password') setStrength(calculateStrength(value));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        // Email validation regex
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(formData.email)) {
            setError('Please enter a valid email address.');
            return;
        }

        if (strength.score < 3) { setError('Please use a stronger password.'); return; }

        setLoading(true); setError(null);
        try {
            const response = await authApi.register(formData);
            onRegisterSuccess(response.data);
            onClose();
        } catch (err) {
            setError(err.response?.data?.message || 'Registration failed. Please try again.');
        } finally { setLoading(false); }
    };

    return (
        <div className="auth-overlay" onClick={onClose}>
            <div className="auth-card" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '480px' }}>
                <button className="close-btn auth-close" onClick={onClose}>×</button>

                <div className="auth-brand">
                    <div className="brand-icon">✦</div>
                    <h2>Create account</h2>
                    <p>Join the DigitalArt community</p>
                </div>

                {error && <div className="auth-error"><span>⚠</span> {error}</div>}

                <form onSubmit={handleSubmit}>
                    {/* Role selector */}
                    <div className="role-selector" style={{ marginBottom: '1.25rem' }}>
                        <button
                            type="button"
                            className={`role-option ${formData.role === 'USER' ? 'active' : ''}`}
                            onClick={() => setFormData({ ...formData, role: 'USER' })}
                        >
                            <span className="role-icon">👤</span>
                            Collector
                        </button>
                        <button
                            type="button"
                            className={`role-option ${formData.role === 'ARTIST' ? 'active' : ''}`}
                            onClick={() => setFormData({ ...formData, role: 'ARTIST' })}
                        >
                            <span className="role-icon">🎨</span>
                            Artist
                        </button>
                    </div>

                    <div className="form-group">
                        <label>Full name</label>
                        <input type="text" name="name" value={formData.name} onChange={handleChange} placeholder="Your name" required />
                    </div>

                    <div className="form-group">
                        <label>Email address</label>
                        <input type="email" name="email" value={formData.email} onChange={handleChange} placeholder="you@example.com" required />
                    </div>

                    <div className="form-group">
                        <label>Password</label>
                        <div style={{ position: 'relative' }}>
                            <input
                                type={showPassword ? 'text' : 'password'}
                                name="password"
                                value={formData.password}
                                onChange={handleChange}
                                placeholder="Min. 8 characters"
                                required
                                style={{ paddingRight: '70px' }}
                            />
                            <button
                                type="button"
                                onClick={() => setShowPassword(!showPassword)}
                                style={{
                                    position: 'absolute', right: '12px', top: '50%',
                                    transform: 'translateY(-50%)', background: 'none',
                                    border: 'none', color: 'var(--text-muted)', fontSize: '0.78rem',
                                    fontWeight: 600, cursor: 'pointer'
                                }}
                            >{showPassword ? 'Hide' : 'Show'}</button>
                        </div>

                        {/* Password strength meter */}
                        {formData.password && (
                            <div style={{ marginTop: '8px' }}>
                                <div style={{ height: '4px', background: 'rgba(255,255,255,0.08)', borderRadius: '2px', overflow: 'hidden' }}>
                                    <div style={{
                                        height: '100%', borderRadius: '2px',
                                        width: `${(strength.score / 5) * 100}%`,
                                        background: strength.color,
                                        transition: 'width 0.3s, background 0.3s'
                                    }} />
                                </div>
                                <span style={{ fontSize: '0.75rem', color: strength.color, marginTop: '4px', display: 'block' }}>
                                    {strength.label}
                                </span>
                            </div>
                        )}
                    </div>

                    <button type="submit" className="btn-primary auth-submit" disabled={loading}>
                        {loading ? 'Creating account...' : '→ Create Account'}
                    </button>
                </form>
            </div>
        </div>
    );
};

export default RegisterForm;

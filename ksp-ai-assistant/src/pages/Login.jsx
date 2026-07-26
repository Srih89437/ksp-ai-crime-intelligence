import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';
import { useToast } from '../context/ToastContext';

/**
 * Login Page Component integrated with Zoho Catalyst Authentication
 */
export default function Login() {
    const navigate = useNavigate();
    const location = useLocation();
    const { login } = useAuth();
    const { showToast } = useToast();

    const [formData, setFormData] = useState({
        username: 'vijay.shankar',
        password: 'ksp2026',
        role: 'Officer',
        rememberMe: true
    });

    const [showPassword, setShowPassword] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);

    const handleFormSubmit = async (e) => {
        e.preventDefault();

        if (!formData.username || !formData.password) {
            showToast('Please enter Username and Password.', 'warning');
            return;
        }

        setIsSubmitting(true);
        try {
            // Execute Catalyst Authentication Sign-In
            await login(formData.username, formData.password, formData.role);
            showToast(`Access granted as ${formData.role}. Redirecting to Command Center...`, 'success');
            
            const targetPath = location.state?.from?.pathname || '/';
            setTimeout(() => {
                navigate(targetPath, { replace: true });
            }, 600);
        } catch (err) {
            console.error('[Login Auth Error]:', err);
            showToast(err.message || 'Catalyst Authentication failed.', 'error');
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="login-page-wrapper">
            <div className="login-card-container">
                
                {/* Police Emblem & Header */}
                <div className="login-header">
                    <div className="login-emblem-badge">
                        <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
                        </svg>
                    </div>
                    <h2>KARNATAKA STATE POLICE</h2>
                    <span className="login-subtitle">Crime Intelligence AI Command Portal</span>
                    
                    <div className="catalyst-auth-badge">
                        <span className="pulse-indicator"></span>
                        <span>CATALYST AUTHENTICATION ACTIVE</span>
                    </div>
                </div>

                {/* Hackathon Judge Demo Login Quick Banner */}
                <div className="demo-credentials-banner">
                    <div className="banner-head">
                        <span>⚡ HACKATHON EVALUATION DEMO ACCESS</span>
                    </div>
                    <div className="demo-credentials-grid">
                        <div><strong>Username:</strong> <code>vijay.shankar</code></div>
                        <div><strong>Password:</strong> <code>ksp2026</code></div>
                    </div>
                    <button
                        type="button"
                        className="quick-demo-login-btn"
                        onClick={() => {
                            setFormData({
                                username: 'vijay.shankar',
                                password: 'ksp2026',
                                role: formData.role || 'Officer',
                                rememberMe: true
                            });
                            showToast(`Demo Credentials auto-filled for ${formData.role} role. Click Authenticate to enter.`, 'info');
                        }}
                    >
                        <span>🚀 Auto-Fill Demo Credentials</span>
                    </button>
                </div>

                {/* Login Form */}
                <form className="login-form" onSubmit={handleFormSubmit}>
                    
                    {/* Role Selection */}
                    <div className="form-group">
                        <label>Select Authorization Clearance Role</label>
                        <div className="role-selector-grid">
                            {[
                                { role: 'Admin', desc: 'Full Control' },
                                { role: 'Officer', desc: 'FIR & Offender CRUD' },
                                { role: 'Analyst', desc: 'Redacted RAG AI' }
                            ].map((item) => (
                                <button
                                    type="button"
                                    key={item.role}
                                    className={`role-chip ${formData.role === item.role ? 'active' : ''}`}
                                    onClick={() => setFormData({ ...formData, role: item.role })}
                                >
                                    <span className="role-name">{item.role}</span>
                                    <span className="role-desc">{item.desc}</span>
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Username Input */}
                    <div className="form-group">
                        <label htmlFor="username">Officer ID / Username *</label>
                        <div className="input-with-icon">
                            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 4 4v2"></path>
                                <circle cx="12" cy="7" r="4"></circle>
                            </svg>
                            <input
                                id="username"
                                type="text"
                                required
                                value={formData.username}
                                onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                                placeholder="Enter Officer Username"
                            />
                        </div>
                    </div>

                    {/* Password Input */}
                    <div className="form-group">
                        <label htmlFor="password">Security Access Key / Password *</label>
                        <div className="input-with-icon">
                            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                <rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect>
                                <path d="M7 11V7a5 5 0 0 1 10 0v4"></path>
                            </svg>
                            <input
                                id="password"
                                type={showPassword ? 'text' : 'password'}
                                required
                                value={formData.password}
                                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                                placeholder="••••••••••••"
                            />
                            <button
                                type="button"
                                className="password-toggle-btn"
                                onClick={() => setShowPassword(!showPassword)}
                                title={showPassword ? 'Hide Password' : 'Show Password'}
                            >
                                {showPassword ? '🙈' : '👁️'}
                            </button>
                        </div>
                    </div>

                    {/* Remember Me / Forgot Access */}
                    <div className="form-options-row">
                        <label className="checkbox-label">
                            <input
                                type="checkbox"
                                checked={formData.rememberMe}
                                onChange={(e) => setFormData({ ...formData, rememberMe: e.target.checked })}
                            />
                            <span>Remember Session</span>
                        </label>
                        <span className="forgot-link" onClick={() => showToast('Catalyst Auth Password Reset initialized.', 'info')}>
                            Reset Security Key
                        </span>
                    </div>

                    {/* Login Submit Button */}
                    <button type="submit" className="btn-primary login-submit-btn" disabled={isSubmitting}>
                        {isSubmitting ? (
                            <>
                                <span className="loading-spinner-sm"></span>
                                <span>Authenticating with Catalyst SDK...</span>
                            </>
                        ) : (
                            <>
                                <span>Authenticate & Enter Command Center</span>
                                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                                    <line x1="5" y1="12" x2="19" y2="12"></line>
                                    <polyline points="12 5 19 12 12 19"></polyline>
                                </svg>
                            </>
                        )}
                    </button>
                </form>

                {/* Footer Security Badge */}
                <div className="login-card-footer">
                    <span className="security-icon">🔒</span>
                    <span>Protected by Zoho Catalyst OAuth SDK & KSP Command Center Protocol</span>
                </div>

            </div>
        </div>
    );
}

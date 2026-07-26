import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';
import LoadingSpinner from './common/LoadingSpinner';

/**
 * Protected Route Guard Component for Role-Based Access Control
 * @param {Object} props
 * @param {React.ReactNode} props.children - Child elements to render if authorized
 * @param {string[]} [props.allowedRoles] - Optional list of authorized roles e.g. ['Admin', 'Officer']
 */
export default function ProtectedRoute({ children, allowedRoles }) {
    const { isAuthenticated, role, loading } = useAuth();
    const location = useLocation();

    // Show full-page spinner while restoring Catalyst auth session
    if (loading) {
        return <LoadingSpinner text="Verifying Catalyst Security Clearance..." fullPage />;
    }

    // Redirect unauthenticated users to /login
    if (!isAuthenticated) {
        return <Navigate to="/login" state={{ from: location }} replace />;
    }

    // Check Role-Based Access Control if specified
    if (allowedRoles && Array.isArray(allowedRoles) && allowedRoles.length > 0) {
        if (!allowedRoles.includes(role)) {
            return (
                <div className="unauthorized-access-box">
                    <div className="error-boundary-card">
                        <h2>Unauthorized Role Access</h2>
                        <p>Your role (<strong>{role}</strong>) does not have clearance to view this restricted police division.</p>
                        <a href="/" className="btn-primary">Return to Command Center</a>
                    </div>
                </div>
            );
        }
    }

    return children;
}

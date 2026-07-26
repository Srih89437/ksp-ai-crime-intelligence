import React from 'react';
import { Link } from 'react-router-dom';

/**
 * Enhanced 404 Page Not Found Component
 */
export default function NotFound() {
    return (
        <div className="not-found-page-wrapper">
            <div className="not-found-card">
                <div className="not-found-badge">
                    <span>404</span>
                </div>
                <div className="not-found-emblem">
                    <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path>
                        <line x1="12" y1="9" x2="12" y2="13"></line>
                        <line x1="12" y1="17" x2="12.01" y2="17"></line>
                    </svg>
                </div>
                <h2>Restricted Access / Page Not Found</h2>
                <p>
                    The specified URL path does not exist or access has been restricted under KSP Security Protocols.
                </p>

                <div className="quick-nav-links">
                    <Link to="/" className="btn-primary">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <rect x="3" y="3" width="7" height="9"></rect>
                            <rect x="14" y="3" width="7" height="5"></rect>
                            <rect x="14" y="12" width="7" height="9"></rect>
                            <rect x="3" y="16" width="7" height="5"></rect>
                        </svg>
                        Return to Command Dashboard
                    </Link>
                    <Link to="/firs" className="btn-secondary">
                        View FIR Records
                    </Link>
                </div>
            </div>
        </div>
    );
}

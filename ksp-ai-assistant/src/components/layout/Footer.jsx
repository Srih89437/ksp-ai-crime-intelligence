import React from 'react';

/**
 * Footer Component - KSP Datathon 2026
 */
export default function Footer() {
    return (
        <footer className="ksp-footer">
            <div className="footer-content">
                <span className="footer-copyright">
                    © 2026 Karnataka State Police • <strong>KSP Datathon 2026</strong>
                </span>
                <div className="footer-status-badge">
                    <span className="status-dot"></span>
                    <span>System Status: Operational</span>
                </div>
            </div>
        </footer>
    );
}

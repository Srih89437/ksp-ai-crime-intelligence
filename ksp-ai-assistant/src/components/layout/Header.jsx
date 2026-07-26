import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../auth/AuthContext';

/**
 * Header Component integrated with Catalyst Auth State
 */
export default function Header({ toggleSidebar, toggleHelpModal }) {
    const { user, isAuthenticated } = useAuth();
    const [currentDate, setCurrentDate] = useState('');

    useEffect(() => {
        const updateDate = () => {
            const now = new Date();
            const options = { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' };
            setCurrentDate(now.toLocaleDateString('en-IN', options));
        };
        updateDate();
        const timer = setInterval(updateDate, 60000);
        return () => clearInterval(timer);
    }, []);

    const initials = user?.first_name ? user.first_name.charAt(0).toUpperCase() : 'KP';

    return (
        <header className="ksp-header">
            <div className="header-left">
                <button 
                    className="menu-toggle-btn" 
                    onClick={toggleSidebar} 
                    aria-label="Toggle Navigation Sidebar"
                >
                    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                        <line x1="3" y1="12" x2="21" y2="12"></line>
                        <line x1="3" y1="6" x2="21" y2="6"></line>
                        <line x1="3" y1="18" x2="21" y2="18"></line>
                    </svg>
                </button>

                <Link to="/" className="brand-badge-container" style={{ textDecoration: 'none' }}>
                    <div className="ksp-emblem">
                        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
                        </svg>
                    </div>
                    <div className="brand-text">
                        <h1 className="header-title">KSP Crime Intelligence AI</h1>
                        <span className="sub-title">Karnataka State Police Command Center</span>
                    </div>
                </Link>
            </div>

            <div className="header-right">
                {toggleHelpModal && (
                    <button className="hotkey-hint-trigger" onClick={toggleHelpModal} title="View Keyboard Shortcuts (?)">
                        <span>⌨️</span>
                        <span>Shortcuts (?)</span>
                    </button>
                )}
                <div className="header-date">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
                        <line x1="16" y1="2" x2="16" y2="6"></line>
                        <line x1="8" y1="2" x2="8" y2="6"></line>
                        <line x1="3" y1="10" x2="21" y2="10"></line>
                    </svg>
                    <span>{currentDate || '26 July 2026'}</span>
                </div>

                <Link to="/login" className="header-user-profile" style={{ textDecoration: 'none' }}>
                    <div className="user-avatar">
                        <span>{initials}</span>
                        <span className="online-indicator"></span>
                    </div>
                    <div className="user-info">
                        <span className="user-name">
                            {isAuthenticated ? `${user.first_name || 'Officer'} ${user.last_name || ''}` : 'Officer Sign In'}
                        </span>
                        <span className="user-role">
                            {isAuthenticated ? `${user.role} Clearance` : 'Catalyst Auth'}
                        </span>
                    </div>
                </Link>
            </div>
        </header>
    );
}

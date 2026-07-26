import React from 'react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../auth/AuthContext';
import { useToast } from '../../context/ToastContext';

/**
 * Sidebar Component with React Router Navigation & Logout Handler
 */
export default function Sidebar({ isOpen, closeSidebar }) {
    const location = useLocation();
    const navigate = useNavigate();
    const { logout, isAuthenticated } = useAuth();
    const { showToast } = useToast();

    const menuItems = [
        {
            path: '/',
            label: 'Dashboard',
            badge: 'LIVE',
            badgeClass: 'badge-emerald',
            icon: (
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <rect x="3" y="3" width="7" height="9"></rect>
                    <rect x="14" y="3" width="7" height="5"></rect>
                    <rect x="14" y="12" width="7" height="9"></rect>
                    <rect x="3" y="16" width="7" height="5"></rect>
                </svg>
            )
        },
        {
            path: '/firs',
            label: 'FIR Management',
            badge: '124k',
            badgeClass: 'badge-cyan',
            icon: (
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
                    <polyline points="14 2 14 8 20 8"></polyline>
                    <line x1="16" y1="13" x2="8" y2="13"></line>
                    <line x1="16" y1="17" x2="8" y2="17"></line>
                    <polyline points="10 9 9 9 8 9"></polyline>
                </svg>
            )
        },
        {
            path: '/criminals',
            label: 'Criminal Registry',
            badge: '54k',
            badgeClass: 'badge-gold',
            icon: (
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 4 4v2"></path>
                    <circle cx="12" cy="7" r="4"></circle>
                </svg>
            )
        },
        {
            path: '/network',
            label: 'Criminal Network',
            badge: 'Graph',
            badgeClass: 'badge-rose',
            icon: (
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <circle cx="18" cy="5" r="3"></circle>
                    <circle cx="6" cy="12" r="3"></circle>
                    <circle cx="18" cy="19" r="3"></circle>
                    <line x1="8.59" y1="13.51" x2="15.42" y2="17.49"></line>
                    <line x1="15.41" y1="6.51" x2="8.59" y2="10.49"></line>
                </svg>
            )
        },
        {
            path: '/analytics',
            label: 'Crime Analytics',
            badge: 'Forecast',
            badgeClass: 'badge-cyan',
            icon: (
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <line x1="18" y1="20" x2="18" y2="10"></line>
                    <line x1="12" y1="20" x2="12" y2="4"></line>
                    <line x1="6" y1="20" x2="6" y2="14"></line>
                </svg>
            )
        },
        {
            path: '/chat',
            label: 'AI Chat Assistant',
            badge: 'RAG AI',
            badgeClass: 'badge-emerald',
            icon: (
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path>
                </svg>
            )
        }
    ];

    const handleLinkClick = () => {
        if (window.innerWidth <= 1024) {
            closeSidebar();
        }
    };

    const handleLogoutClick = async () => {
        handleLinkClick();
        if (isAuthenticated) {
            await logout();
            showToast('Logged out of KSP Command Portal.', 'info');
        }
        navigate('/login');
    };

    return (
        <>
            {/* Mobile Backdrop */}
            {isOpen && <div className="sidebar-backdrop" onClick={closeSidebar}></div>}

            <aside className={`ksp-sidebar ${isOpen ? 'open' : ''}`}>
                <div className="sidebar-header">
                    <div className="police-emblem-badge">
                        <span>KSP</span>
                    </div>
                    <div className="sidebar-brand">
                        <span className="brand-name">CRIME INTEL</span>
                        <span className="brand-tag">AI COMMAND CENTER</span>
                    </div>
                </div>

                <div className="sidebar-section-title">NAVIGATION</div>

                <nav className="sidebar-nav">
                    <ul>
                        {menuItems.map((item) => {
                            const isActive = location.pathname === item.path;
                            return (
                                <li key={item.path}>
                                    <NavLink
                                        to={item.path}
                                        end={item.path === '/'}
                                        onClick={handleLinkClick}
                                        className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
                                    >
                                        <span className="nav-icon">{item.icon}</span>
                                        <span className="nav-label">{item.label}</span>
                                        {item.badge && (
                                            <span className={`sidebar-route-badge ${item.badgeClass}`}>
                                                {item.badge}
                                            </span>
                                        )}
                                        {isActive && <span className="active-indicator"></span>}
                                    </NavLink>
                                </li>
                            );
                        })}
                    </ul>
                </nav>

                <div className="sidebar-footer">
                    <button 
                        onClick={handleLogoutClick}
                        className="nav-link logout-btn"
                        style={{ width: '100%', background: 'transparent', cursor: 'pointer', textAlign: 'left' }}
                    >
                        <span className="nav-icon">
                            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path>
                                <polyline points="16 17 21 12 16 7"></polyline>
                                <line x1="21" y1="12" x2="9" y2="12"></line>
                            </svg>
                        </span>
                        <span className="nav-label">{isAuthenticated ? 'Logout' : 'Sign In'}</span>
                    </button>
                </div>
            </aside>
        </>
    );
}

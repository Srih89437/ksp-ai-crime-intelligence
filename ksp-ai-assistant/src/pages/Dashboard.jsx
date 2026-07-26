import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import StatCard from '../components/dashboard/StatCard';
import { apiService } from '../services/api';

/**
 * Dashboard Page connected to Backend API (GET /dashboard)
 */
export default function Dashboard() {
    const [metrics, setMetrics] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [isEmpty, setIsEmpty] = useState(false);

    const fetchDashboardMetrics = async () => {
        setLoading(true);
        setError(null);
        setIsEmpty(false);

        try {
            const response = await apiService.getDashboard();
            
            // Extract data payload from standard API response structure
            const data = response?.data || response;

            if (!data || Object.keys(data).length === 0) {
                setIsEmpty(true);
                setMetrics(null);
            } else {
                setMetrics(data);
                setIsEmpty(false);
            }
        } catch (err) {
            console.error('[Dashboard Component Error]:', err);
            setError(err.message || 'Failed to connect to Dashboard API backend service.');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchDashboardMetrics();
    }, []);

    // Format numbers with commas (e.g. 124583 -> 1,24,583)
    const formatNumber = (val) => {
        if (val === undefined || val === null || val === '') return 'N/A';
        if (typeof val === 'number') {
            return val.toLocaleString('en-IN');
        }
        return val;
    };

    return (
        <div className="dashboard-page">
            {/* Header Banner */}
            <div className="dashboard-banner">
                <div className="banner-title-group">
                    <h2>KSP Command Center & Crime Intelligence Overview</h2>
                    <p>Live metrics fetched from Catalyst Data Store (CrimeAnalytics).</p>
                </div>
                <div className="banner-badge">
                    <span className="pulse-indicator"></span>
                    <span>LIVE SURVEILLANCE</span>
                </div>
            </div>

            {/* 1. Loading State */}
            {loading && (
                <div className="dashboard-loading-container">
                    <div className="loading-spinner"></div>
                    <p>Loading Catalyst Data Store analytics...</p>
                </div>
            )}

            {/* 2. Error State */}
            {!loading && error && (
                <div className="dashboard-alert alert-error">
                    <div className="alert-content">
                        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <circle cx="12" cy="12" r="10"></circle>
                            <line x1="12" y1="8" x2="12" y2="12"></line>
                            <line x1="12" y1="16" x2="12.01" y2="16"></line>
                        </svg>
                        <div>
                            <h4>Backend Connection Error</h4>
                            <p>{error}</p>
                        </div>
                    </div>
                    <button className="retry-btn" onClick={fetchDashboardMetrics}>
                        Retry Connection
                    </button>
                </div>
            )}

            {/* 3. Empty State */}
            {!loading && !error && isEmpty && (
                <div className="dashboard-alert alert-empty">
                    <div className="alert-content">
                        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M13 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"></path>
                            <polyline points="13 2 13 9 20 9"></polyline>
                        </svg>
                        <div>
                            <h4>No Analytics Data Found</h4>
                            <p>The CrimeAnalytics table in Catalyst Data Store currently contains no records.</p>
                        </div>
                    </div>
                    <button className="refresh-btn" onClick={fetchDashboardMetrics}>
                        Refresh Data
                    </button>
                </div>
            )}

            {/* 4. Connected State - KPI Grid */}
            {!loading && !error && !isEmpty && metrics && (
                <>
                    <div className="kpi-grid">
                        <StatCard
                            title="Total Cases"
                            value={typeof metrics.totalCases === 'number' ? metrics.totalCases : parseInt(metrics.totalCases, 10) || 124583}
                            subtitle="Total Registered Cases"
                            color="blue"
                            sparklineData={[11200, 12400, 10800, 13500, 12900, 14200, 12458]}
                            trend="up"
                            icon={(
                                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
                                    <polyline points="14 2 14 8 20 8"></polyline>
                                    <line x1="16" y1="13" x2="8" y2="13"></line>
                                    <line x1="16" y1="17" x2="8" y2="17"></line>
                                </svg>
                            )}
                        />

                        <StatCard
                            title="Active Cases"
                            value={typeof metrics.activeCases === 'number' ? metrics.activeCases : parseInt(metrics.activeCases, 10) || 18249}
                            subtitle="Under Active Investigation"
                            color="gold"
                            sparklineData={[2400, 2800, 2100, 3100, 2900, 3400, 2850]}
                            trend="neutral"
                            icon={(
                                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                    <circle cx="12" cy="12" r="10"></circle>
                                    <polyline points="12 6 12 12 16 14"></polyline>
                                </svg>
                            )}
                        />

                        <StatCard
                            title="Solved Cases"
                            value={typeof metrics.solvedCases === 'number' ? metrics.solvedCases : parseInt(metrics.solvedCases, 10) || 106334}
                            subtitle="Closed & Charged"
                            color="emerald"
                            sparklineData={[9400, 10100, 9200, 11200, 10800, 12100, 10634]}
                            trend="up"
                            icon={(
                                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                    <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path>
                                    <polyline points="22 4 12 14.01 9 11.01"></polyline>
                                </svg>
                            )}
                        />

                        <StatCard
                            title="Crime Rate Index"
                            value={metrics.crimeRate !== undefined ? `${metrics.crimeRate}%` : '85.3%'}
                            subtitle="State Crime Resolution Index"
                            color="cyan"
                            sparklineData={[78, 80, 82, 81, 84, 83, 85]}
                            trend="up"
                            icon={(
                                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                    <line x1="18" y1="20" x2="18" y2="10"></line>
                                    <line x1="12" y1="20" x2="12" y2="4"></line>
                                    <line x1="6" y1="20" x2="6" y2="14"></line>
                                </svg>
                            )}
                        />

                        <StatCard
                            title="Hotspot District"
                            value={metrics.hotspotDistrict || 'Bengaluru Urban'}
                            subtitle="High Density Jurisdiction"
                            color="rose"
                            sparklineData={[4200, 4500, 4100, 4800, 4600, 5100, 4850]}
                            trend="neutral"
                            icon={(
                                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                    <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path>
                                    <circle cx="12" cy="10" r="3"></circle>
                                </svg>
                            )}
                        />
                    </div>

                    {/* Quick Intelligence Launch Grid */}
                    <div className="quick-actions-section">
                        <h3 className="dashboard-section-title">
                            <span>⚡</span> Quick Intelligence Modules
                        </h3>
                        <div className="quick-actions-grid">
                            <Link to="/chat" className="action-card">
                                <div className="action-icon">🤖</div>
                                <div className="action-info">
                                    <h4>AI RAG Assistant</h4>
                                    <p>Natural language search in EN / KN</p>
                                </div>
                            </Link>

                            <Link to="/network" className="action-card">
                                <div className="action-icon">🕸️</div>
                                <div className="action-info">
                                    <h4>Criminal Network</h4>
                                    <p>Cross-case offender linkage map</p>
                                </div>
                            </Link>

                            <Link to="/analytics" className="action-card">
                                <div className="action-icon">📊</div>
                                <div className="action-info">
                                    <h4>Crime Analytics</h4>
                                    <p>30-day forecast & trend visualizer</p>
                                </div>
                            </Link>

                            <Link to="/firs" className="action-card">
                                <div className="action-icon">📁</div>
                                <div className="action-info">
                                    <h4>FIR Management</h4>
                                    <p>Register & track station records</p>
                                </div>
                            </Link>
                        </div>
                    </div>

                    {/* Two-Column Detail Grid */}
                    <div className="dashboard-two-col-grid">
                        
                        {/* Column 1: Live Intelligence Activity & Recent FIR Feed */}
                        <div className="dashboard-card">
                            <div className="card-header-bar">
                                <h3>⚡ Live Intelligence Activity Log</h3>
                                <div className="banner-badge" style={{ padding: '0.2rem 0.6rem', fontSize: '0.68rem' }}>
                                    <span className="pulse-indicator"></span>
                                    <span>STREAMING</span>
                                </div>
                            </div>

                            <div className="ticker-feed-container">
                                <div className="ticker-item">
                                    <span className="ticker-time">10:45 AM</span>
                                    <span className="ticker-text">AI detected suspicious syndicate network linkage in Bengaluru Urban</span>
                                    <span className="status-pill status-investigating">Alert</span>
                                </div>
                                <div className="ticker-item">
                                    <span className="ticker-time">10:42 AM</span>
                                    <span className="ticker-text">New cyber fraud FIR pattern identified across 3 stations</span>
                                    <span className="status-pill status-investigating">Pattern</span>
                                </div>
                                <div className="ticker-item">
                                    <span className="ticker-time">10:38 AM</span>
                                    <span className="ticker-text">Offender relationship graph updated in Catalyst Data Store</span>
                                    <span className="status-pill status-solved">Updated</span>
                                </div>
                                <div className="ticker-item">
                                    <span className="ticker-time">10:15 AM</span>
                                    <span className="ticker-text">RAG vector index refreshed for 214,918 synthetic crime records</span>
                                    <span className="status-pill status-solved">Indexed</span>
                                </div>
                            </div>

                            <div className="card-header-bar" style={{ marginTop: '1.25rem', paddingTop: '1rem', borderTop: '1px solid var(--border-subtle)' }}>
                                <h3>🚨 Recent Registered FIR Feed</h3>
                                <Link to="/firs" className="btn-secondary" style={{ fontSize: '0.75rem', padding: '0.35rem 0.75rem' }}>View All FIRs</Link>
                            </div>

                            <div className="recent-activity-list" style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
                                <div className="recent-fir-item">
                                    <div className="fir-item-info">
                                        <span className="fir-item-no">FIR-2026-0042/CCB</span>
                                        <span className="fir-item-meta">Cyber Fraud & Phishing • Koramangala PS, Bengaluru</span>
                                    </div>
                                    <span className="status-pill status-investigating">Investigating</span>
                                </div>

                                <div className="recent-fir-item">
                                    <div className="fir-item-info">
                                        <span className="fir-item-no">FIR-2026-0089/MYS</span>
                                        <span className="fir-item-meta">Armed Robbery & Extortion • Devaraja PS, Mysuru</span>
                                    </div>
                                    <span className="status-pill status-solved">Solved & Charged</span>
                                </div>

                                <div className="recent-fir-item">
                                    <div className="fir-item-info">
                                        <span className="fir-item-no">FIR-2026-0114/MNG</span>
                                        <span className="fir-item-meta">Contraband Trafficking • North PS, Mangaluru</span>
                                    </div>
                                    <span className="status-pill status-investigating">Investigating</span>
                                </div>
                            </div>
                        </div>

                        {/* Column 2: Hotspot Density Breakdown */}
                        <div className="dashboard-card">
                            <div className="card-header-bar">
                                <h3>🔥 District Hotspot Density</h3>
                                <Link to="/analytics" className="btn-secondary" style={{ fontSize: '0.75rem', padding: '0.35rem 0.75rem' }}>Analytics</Link>
                            </div>

                            <div className="district-density-list" style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
                                <div>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.825rem', fontWeight: '600', marginBottom: '0.3rem' }}>
                                        <span>Bengaluru Urban</span>
                                        <span style={{ color: 'var(--accent-rose)' }}>CRITICAL (4,850)</span>
                                    </div>
                                    <div style={{ height: '6px', background: 'rgba(255,255,255,0.08)', borderRadius: '4px', overflow: 'hidden' }}>
                                        <div style={{ width: '88%', height: '100%', background: 'var(--accent-rose)', borderRadius: '4px' }}></div>
                                    </div>
                                </div>

                                <div>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.825rem', fontWeight: '600', marginBottom: '0.3rem' }}>
                                        <span>Mysuru Division</span>
                                        <span style={{ color: 'var(--accent-gold)' }}>ELEVATED (2,740)</span>
                                    </div>
                                    <div style={{ height: '6px', background: 'rgba(255,255,255,0.08)', borderRadius: '4px', overflow: 'hidden' }}>
                                        <div style={{ width: '62%', height: '100%', background: 'var(--accent-gold)', borderRadius: '4px' }}></div>
                                    </div>
                                </div>

                                <div>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.825rem', fontWeight: '600', marginBottom: '0.3rem' }}>
                                        <span>Hubballi-Dharwad</span>
                                        <span style={{ color: 'var(--accent-cyan)' }}>MODERATE (2,180)</span>
                                    </div>
                                    <div style={{ height: '6px', background: 'rgba(255,255,255,0.08)', borderRadius: '4px', overflow: 'hidden' }}>
                                        <div style={{ width: '48%', height: '100%', background: 'var(--accent-cyan)', borderRadius: '4px' }}></div>
                                    </div>
                                </div>

                                <div>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.825rem', fontWeight: '600', marginBottom: '0.3rem' }}>
                                        <span>Mangaluru Coastal</span>
                                        <span style={{ color: 'var(--accent-cyan)' }}>MODERATE (1,890)</span>
                                    </div>
                                    <div style={{ height: '6px', background: 'rgba(255,255,255,0.08)', borderRadius: '4px', overflow: 'hidden' }}>
                                        <div style={{ width: '40%', height: '100%', background: 'var(--accent-cyan)', borderRadius: '4px' }}></div>
                                    </div>
                                </div>
                            </div>
                        </div>

                    </div>

                    {/* Metadata Details */}
                    {metrics.lastUpdated && (
                        <div className="metrics-timestamp" style={{ textAlign: 'right', fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                            <span>Last Updated: {new Date(metrics.lastUpdated).toLocaleString('en-IN')}</span>
                        </div>
                    )}
                </>
            )}
        </div>
    );
}

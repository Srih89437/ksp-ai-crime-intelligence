import React from 'react';
import AnimatedCounter from '../common/AnimatedCounter';
import Sparkline from '../common/Sparkline';

/**
 * Reusable StatCard component for KPI metrics display.
 */
export default function StatCard({ title, value, subtitle, icon, color = 'blue', trend, sparklineData }) {
    const isNumericValue = typeof value === 'number';

    return (
        <div className={`stat-card stat-card-${color}`}>
            <div className="stat-card-header">
                <span className="stat-title">{title}</span>
                <div className={`stat-icon-wrapper icon-${color}`}>
                    {icon}
                </div>
            </div>

            <div className="stat-card-body" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <div className="stat-value">
                    {isNumericValue ? <AnimatedCounter value={value} /> : value}
                </div>
                {sparklineData && Array.isArray(sparklineData) && (
                    <Sparkline data={sparklineData} color={color === 'gold' ? '#fbbf24' : color === 'emerald' ? '#10b981' : color === 'rose' ? '#f43f5e' : '#38bdf8'} />
                )}
            </div>

            {subtitle && (
                <div className="stat-card-footer">
                    {trend === 'up' && (
                        <span className="trend-badge trend-up">
                            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                                <line x1="12" y1="19" x2="12" y2="5"></line>
                                <polyline points="5 12 12 5 19 12"></polyline>
                            </svg>
                        </span>
                    )}
                    {trend === 'down' && (
                        <span className="trend-badge trend-down">
                            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                                <line x1="12" y1="5" x2="12" y2="19"></line>
                                <polyline points="19 12 12 19 5 12"></polyline>
                            </svg>
                        </span>
                    )}
                    <span className="stat-subtitle">{subtitle}</span>
                </div>
            )}
        </div>
    );
}


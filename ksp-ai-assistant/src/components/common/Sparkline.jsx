import React from 'react';

/**
 * Mini Sparkline SVG Chart Component for inline KPI card trends
 */
export default function Sparkline({ data = [10, 15, 8, 22, 18, 30, 25, 35], color = '#38bdf8', width = 100, height = 30 }) {
    if (!data || data.length < 2) return null;

    const min = Math.min(...data);
    const max = Math.max(...data);
    const range = max - min || 1;

    const points = data.map((val, idx) => {
        const x = (idx / (data.length - 1)) * width;
        const y = height - ((val - min) / range) * (height - 6) - 3;
        return `${x},${y}`;
    }).join(' ');

    return (
        <div className="sparkline-wrapper" style={{ width, height }}>
            <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
                <polyline
                    fill="none"
                    stroke={color}
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    points={points}
                />
            </svg>
        </div>
    );
}

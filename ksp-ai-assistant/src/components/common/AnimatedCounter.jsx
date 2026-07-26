import React, { useState, useEffect } from 'react';

/**
 * Animated Counter Component interpolating numeric values smoothly using RAF
 */
export default function AnimatedCounter({ value, duration = 1200, formatter = (val) => val.toLocaleString('en-IN') }) {
    const targetVal = typeof value === 'number' ? value : parseInt(value, 10) || 0;
    const [displayVal, setDisplayVal] = useState(0);

    useEffect(() => {
        let startTime = null;
        let animationFrameId;

        const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3);

        const animate = (timestamp) => {
            if (!startTime) startTime = timestamp;
            const progress = Math.min((timestamp - startTime) / duration, 1);
            const currentNumber = Math.floor(easeOutCubic(progress) * targetVal);

            setDisplayVal(currentNumber);

            if (progress < 1) {
                animationFrameId = requestAnimationFrame(animate);
            } else {
                setDisplayVal(targetVal);
            }
        };

        animationFrameId = requestAnimationFrame(animate);

        return () => cancelAnimationFrame(animationFrameId);
    }, [targetVal, duration]);

    return <span>{formatter(displayVal)}</span>;
}

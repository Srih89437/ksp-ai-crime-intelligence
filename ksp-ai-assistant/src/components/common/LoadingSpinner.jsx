import React from 'react';

/**
 * Reusable LoadingSpinner Component
 * @param {Object} props
 * @param {string} [props.text] - Optional loading message
 * @param {boolean} [props.fullPage] - Display as full page overlay
 */
export default function LoadingSpinner({ text = 'Loading Intelligence Data...', fullPage = false }) {
    return (
        <div className={`spinner-wrapper ${fullPage ? 'spinner-fullpage' : 'spinner-inline'}`}>
            <div className="police-spinner-ring">
                <div className="inner-ring"></div>
            </div>
            {text && <p className="spinner-text">{text}</p>}
        </div>
    );
}

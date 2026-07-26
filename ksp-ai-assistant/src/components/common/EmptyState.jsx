import React from 'react';

/**
 * Reusable Empty State Component with Palantir Command Center Design
 */
export default function EmptyState({
    title = 'No Intelligence Data Available',
    message = 'No matching records found in Catalyst Data Store. Adjust your search criteria or register a new record.',
    icon,
    actionLabel,
    onAction
}) {
    return (
        <div className="empty-state-container">
            <div className="empty-state-icon">
                {icon || (
                    <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
                        <polyline points="14 2 14 8 20 8"></polyline>
                        <circle cx="12" cy="14" r="3"></circle>
                        <line x1="12" y1="17" x2="12" y2="17.01"></line>
                    </svg>
                )}
            </div>
            <h3 className="empty-state-title">{title}</h3>
            <p className="empty-state-message">{message}</p>
            
            {actionLabel && onAction && (
                <button type="button" className="btn-primary empty-state-btn" onClick={onAction}>
                    <span>{actionLabel}</span>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                        <line x1="5" y1="12" x2="19" y2="12"></line>
                        <polyline points="12 5 19 12 12 19"></polyline>
                    </svg>
                </button>
            )}
        </div>
    );
}

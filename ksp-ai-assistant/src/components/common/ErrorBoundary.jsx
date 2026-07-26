import React from 'react';

/**
 * React Error Boundary Component
 * Catches JavaScript rendering errors gracefully.
 */
export default class ErrorBoundary extends React.Component {
    constructor(props) {
        super(props);
        this.state = { hasError: false, error: null };
    }

    static getDerivedStateFromError(error) {
        return { hasError: true, error };
    }

    componentDidCatch(error, errorInfo) {
        console.error('[React Error Boundary Caught]:', error, errorInfo);
    }

    handleReload = () => {
        window.location.reload();
    };

    render() {
        if (this.state.hasError) {
            return (
                <div className="error-boundary-wrapper">
                    <div className="error-boundary-card">
                        <div className="error-icon-badge">
                            <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                <polygon points="7.86 2 16.14 2 22 7.86 22 16.14 16.14 22 7.86 22 2 16.14 2 7.86 7.86 2"></polygon>
                                <line x1="12" y1="8" x2="12" y2="12"></line>
                                <line x1="12" y1="16" x2="12.01" y2="16"></line>
                            </svg>
                        </div>
                        <h2>KSP Application Error Encountered</h2>
                        <p>An unexpected interface rendering issue occurred. Our system telemetry has logged the incident.</p>
                        {this.state.error?.message && (
                            <div className="error-details-box">
                                <code>{this.state.error.message}</code>
                            </div>
                        )}
                        <button className="btn-primary" onClick={this.handleReload}>
                            Reload Command Center
                        </button>
                    </div>
                </div>
            );
        }

        return this.props.children;
    }
}

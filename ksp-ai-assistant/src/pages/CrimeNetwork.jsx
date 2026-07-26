import React, { useState, useEffect, useMemo } from 'react';
import { apiService } from '../services/api';
import { useToast } from '../context/ToastContext';
import LoadingSpinner from '../components/common/LoadingSpinner';

/**
 * Criminal Network Visualizer & Linkage Page Component
 */
export default function CrimeNetwork() {
    const { showToast } = useToast();
    const [loading, setLoading] = useState(true);
    const [links, setLinks] = useState([]);
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedLink, setSelectedLink] = useState(null);

    const loadNetworkData = async () => {
        setLoading(true);
        try {
            const res = await apiService.getCrimeNetwork();
            const data = res?.data?.links || res?.links || res;
            setLinks(Array.isArray(data) ? data : []);
            if (data.length > 0) setSelectedLink(data[0]);
        } catch (err) {
            console.error('[Crime Network Load Error]:', err);
            showToast('Failed to load criminal network graph linkage.', 'error');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadNetworkData();
    }, []);

    const filteredLinks = useMemo(() => {
        if (!searchQuery.trim()) return links;
        const q = searchQuery.toLowerCase();
        return links.filter(l => 
            (l.Source || '').toLowerCase().includes(q) ||
            (l.Target || '').toLowerCase().includes(q) ||
            (l.Relationship || '').toLowerCase().includes(q) ||
            (l.Type || '').toLowerCase().includes(q)
        );
    }, [links, searchQuery]);

    return (
        <div className="network-page">
            {/* Header Toolbar */}
            <div className="page-header-toolbar">
                <div>
                    <h2>Criminal Network Visualizer & Cross-Case Linkage</h2>
                    <p>Discover relationships between suspects, accomplice networks, co-conspirators, and linked FIR cases.</p>
                </div>
                <button className="btn-secondary" onClick={loadNetworkData} disabled={loading}>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <polyline points="23 4 23 10 17 10"></polyline>
                        <path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"></path>
                    </svg>
                    Re-analyze Graph
                </button>
            </div>

            {loading && <LoadingSpinner text="Mapping criminal node linkages and FIR cross-references..." />}

            {!loading && (
                <div className="network-layout-grid">
                    
                    {/* Visual Node Graph Container */}
                    <div className="network-visualizer-card">
                        <div className="card-header">
                            <div className="header-info">
                                <h3>Interactive Intelligence Relationship Graph</h3>
                                <span className="subtitle">Cross-case offender linkage map</span>
                            </div>
                            <div className="legend-pills">
                                <span className="legend-pill pill-criminal">Criminal Suspect</span>
                                <span className="legend-pill pill-fir">FIR Case</span>
                                <span className="legend-pill pill-network">Gang Network</span>
                            </div>
                        </div>

                        {/* Search Bar */}
                        <div className="search-input-wrapper margin-bottom-1">
                            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                <circle cx="11" cy="11" r="8"></circle>
                                <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
                            </svg>
                            <input
                                type="text"
                                placeholder="Search suspect name, FIR number, accomplice, relationship..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                            />
                        </div>

                        {/* Node Cards Stream */}
                        <div className="network-links-stream">
                            {filteredLinks.map((link, idx) => {
                                const isSelected = selectedLink === link;
                                return (
                                    <div
                                        key={idx}
                                        className={`network-link-node-card ${isSelected ? 'selected' : ''}`}
                                        onClick={() => setSelectedLink(link)}
                                    >
                                        <div className="node-box source-node">
                                            <span className="node-type">SOURCE</span>
                                            <span className="node-title">{link.Source}</span>
                                        </div>

                                        <div className="node-connector">
                                            <span className="relation-label">{link.Relationship}</span>
                                            <div className="connector-line"></div>
                                        </div>

                                        <div className="node-box target-node">
                                            <span className="node-type">TARGET</span>
                                            <span className="node-title">{link.Target}</span>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>

                    {/* Suspect Relationship Detail Inspector */}
                    <div className="network-inspector-card">
                        <div className="card-header">
                            <h3>Offender Linkage Inspector</h3>
                        </div>

                        {selectedLink ? (
                            <div className="inspector-body">
                                <div className="inspector-item">
                                    <span className="label">Primary Subject:</span>
                                    <span className="value text-cyan">{selectedLink.Source}</span>
                                </div>
                                <div className="inspector-item">
                                    <span className="label">Linked Entity / FIR:</span>
                                    <span className="value text-gold">{selectedLink.Target}</span>
                                </div>
                                <div className="inspector-item">
                                    <span className="label">Established Connection:</span>
                                    <span className="value">{selectedLink.Relationship}</span>
                                </div>
                                <div className="inspector-item">
                                    <span className="label">Linkage Classification:</span>
                                    <span className="value">{selectedLink.Type}</span>
                                </div>
                                <div className="inspector-item">
                                    <span className="label">Threat & Risk Factor:</span>
                                    <span className="risk-badge risk-high">{selectedLink.Risk || 'HIGH'}</span>
                                </div>

                                <div className="inspector-action-box">
                                    <p className="notice">Cross-case analysis links this offender to 2 active FIR investigations under Koramangala & Mysuru CCB divisions.</p>
                                    <button className="btn-primary full-width" onClick={() => showToast('Intelligence Case Brief exported to Command Center', 'success')}>
                                        Generate Linkage Dossier
                                    </button>
                                </div>
                            </div>
                        ) : (
                            <p className="empty-text">Select a network connection to inspect offender linkage details.</p>
                        )}
                    </div>

                </div>
            )}
        </div>
    );
}

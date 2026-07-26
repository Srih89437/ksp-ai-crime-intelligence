import React, { useState, useEffect, useMemo } from 'react';
import DataTable from '../components/common/DataTable';
import EmptyState from '../components/common/EmptyState';
import { useToast } from '../context/ToastContext';
import { apiService } from '../services/api';

/**
 * Criminal Management Page Component
 */
export default function Criminals() {
    const { showToast } = useToast();
    const [criminals, setCriminals] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');

    // Modal state
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingCriminal, setEditingCriminal] = useState(null); // null for Add, object for Edit
    const [formData, setFormData] = useState({
        Name: '',
        Alias: '',
        Age: 30,
        Gender: 'Male',
        CrimeCategory: 'Robbery & Extortion',
        Status: 'Absconding',
        RiskLevel: 'High',
        KnownHotspots: ''
    });
    const [isSubmitting, setIsSubmitting] = useState(false);

    // Delete Confirmation state
    const [deletingCriminal, setDeletingCriminal] = useState(null);
    const [isDeleting, setIsDeleting] = useState(false);

    // Fetch Criminals from backend API
    const loadCriminals = async () => {
        setLoading(true);
        try {
            const response = await apiService.getAllCriminals();
            const data = response?.data || response;
            setCriminals(Array.isArray(data) ? data : []);
        } catch (err) {
            console.error('[Criminals Load Error]:', err);
            showToast(err.message || 'Failed to fetch criminal records.', 'error');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadCriminals();
    }, []);

    // Filtered Criminals based on search query
    const filteredCriminals = useMemo(() => {
        if (!searchQuery.trim()) return criminals;
        const q = searchQuery.toLowerCase();
        return criminals.filter((item) => {
            const name = (item.Name || item.name || '').toLowerCase();
            const alias = (item.Alias || item.alias || '').toLowerCase();
            const category = (item.CrimeCategory || item.crime_category || '').toLowerCase();
            const status = (item.Status || item.status || '').toLowerCase();
            const risk = (item.RiskLevel || item.risk_level || '').toLowerCase();
            const hotspots = (item.KnownHotspots || item.known_hotspots || '').toLowerCase();

            return (
                name.includes(q) ||
                alias.includes(q) ||
                category.includes(q) ||
                status.includes(q) ||
                risk.includes(q) ||
                hotspots.includes(q)
            );
        });
    }, [criminals, searchQuery]);

    // Modal Handlers
    const handleOpenAddModal = () => {
        setEditingCriminal(null);
        setFormData({
            Name: '',
            Alias: '',
            Age: 32,
            Gender: 'Male',
            CrimeCategory: 'Robbery & Extortion',
            Status: 'Absconding',
            RiskLevel: 'High',
            KnownHotspots: 'Bengaluru East, Hosur Road'
        });
        setIsModalOpen(true);
    };

    const handleOpenEditModal = (criminalRow) => {
        setEditingCriminal(criminalRow);
        setFormData({
            Name: criminalRow.Name || criminalRow.name || '',
            Alias: criminalRow.Alias || criminalRow.alias || '',
            Age: criminalRow.Age || criminalRow.age || 30,
            Gender: criminalRow.Gender || criminalRow.gender || 'Male',
            CrimeCategory: criminalRow.CrimeCategory || criminalRow.crime_category || '',
            Status: criminalRow.Status || criminalRow.status || 'Absconding',
            RiskLevel: criminalRow.RiskLevel || criminalRow.risk_level || 'High',
            KnownHotspots: criminalRow.KnownHotspots || criminalRow.known_hotspots || ''
        });
        setIsModalOpen(true);
    };

    const handleFormSubmit = async (e) => {
        e.preventDefault();

        if (!formData.Name && !formData.Alias) {
            showToast('Criminal Name or Alias is required.', 'warning');
            return;
        }

        setIsSubmitting(true);
        try {
            if (editingCriminal) {
                // Update Criminal (PUT /criminals/:id)
                const rowId = editingCriminal.ROWID || editingCriminal.id;
                await apiService.updateCriminal(rowId, formData);
                showToast(`Criminal profile '${formData.Name || formData.Alias}' updated successfully.`, 'success');
            } else {
                // Create Criminal (POST /criminals)
                await apiService.createCriminal(formData);
                showToast(`Criminal profile '${formData.Name || formData.Alias}' added successfully.`, 'success');
            }
            setIsModalOpen(false);
            loadCriminals();
        } catch (err) {
            console.error('[Criminal Form Submit Error]:', err);
            showToast(err.message || 'Operation failed.', 'error');
        } finally {
            setIsSubmitting(false);
        }
    };

    // Delete Handlers
    const handleConfirmDelete = (criminalRow) => {
        setDeletingCriminal(criminalRow);
    };

    const handleExecuteDelete = async () => {
        if (!deletingCriminal) return;
        const rowId = deletingCriminal.ROWID || deletingCriminal.id;
        const nameStr = deletingCriminal.Name || deletingCriminal.name || deletingCriminal.Alias || rowId;

        setIsDeleting(true);
        try {
            await apiService.deleteCriminal(rowId);
            showToast(`Criminal profile '${nameStr}' deleted successfully.`, 'success');
            setDeletingCriminal(null);
            loadCriminals();
        } catch (err) {
            console.error('[Delete Criminal Error]:', err);
            showToast(err.message || 'Failed to delete criminal profile.', 'error');
        } finally {
            setIsDeleting(false);
        }
    };

    // Columns Configuration for DataTable
    const columns = [
        {
            key: 'Name',
            label: 'Name / Alias',
            width: '200px',
            render: (val, row) => {
                const name = val || row.name || 'Unknown';
                const alias = row.Alias || row.alias;
                return (
                    <div className="criminal-name-cell">
                        <span className="criminal-main-name">{name}</span>
                        {alias && <span className="criminal-alias">aka "{alias}"</span>}
                    </div>
                );
            }
        },
        {
            key: 'CrimeCategory',
            label: 'Crime Category',
            render: (val, row) => (
                <span className="cell-crime-tag">
                    {val || row.crime_category || 'Unclassified'}
                </span>
            )
        },
        {
            key: 'Age',
            label: 'Age / Gender',
            render: (val, row) => {
                const age = val || row.age || 'N/A';
                const gender = row.Gender || row.gender || '';
                return <span>{age} yrs {gender ? `• ${gender}` : ''}</span>;
            }
        },
        {
            key: 'RiskLevel',
            label: 'Risk Level',
            render: (val, row) => {
                const risk = (val || row.risk_level || 'Medium').toUpperCase();
                let riskClass = 'risk-medium';
                if (risk === 'HIGH' || risk === 'CRITICAL') riskClass = 'risk-high';
                if (risk === 'LOW') riskClass = 'risk-low';

                return (
                    <span className={`risk-badge ${riskClass}`}>
                        {risk}
                    </span>
                );
            }
        },
        {
            key: 'Status',
            label: 'Status',
            render: (val, row) => {
                const statusStr = val || row.status || 'Absconding';
                let statusClass = 'status-absconding';
                if (statusStr.toLowerCase().includes('custody') || statusStr.toLowerCase().includes('arrested')) {
                    statusClass = 'status-custody';
                } else if (statusStr.toLowerCase().includes('bail')) {
                    statusClass = 'status-bail';
                }
                return (
                    <span className={`status-pill ${statusClass}`}>
                        {statusStr}
                    </span>
                );
            }
        },
        {
            key: 'KnownHotspots',
            label: 'Known Hotspots',
            render: (val, row) => (
                <span className="hotspots-cell">{val || row.known_hotspots || 'N/A'}</span>
            )
        }
    ];

    return (
        <div className="criminals-page">
            {/* Header Toolbar */}
            <div className="page-header-toolbar">
                <div>
                    <h2>Criminal Intelligence Registry</h2>
                    <p>Track history, risk profiles, known hotspots, and surveillance status of criminals across KSP divisions.</p>
                </div>
                <button className="btn-primary" onClick={handleOpenAddModal}>
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                        <line x1="12" y1="5" x2="12" y2="19"></line>
                        <line x1="5" y1="12" x2="19" y2="12"></line>
                    </svg>
                    Add Criminal Profile
                </button>
            </div>

            {/* Search & Filter Bar */}
            <div className="filter-bar">
                <div className="search-input-wrapper">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <circle cx="11" cy="11" r="8"></circle>
                        <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
                    </svg>
                    <input
                        type="text"
                        placeholder="Search criminal name, alias, category, risk level, status, hotspots..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                    />
                    {searchQuery && (
                        <button className="clear-search-btn" onClick={() => setSearchQuery('')}>&times;</button>
                    )}
                </div>
                <div className="records-count">
                    <span>{filteredCriminals.length} record(s)</span>
                </div>
            </div>

            {/* Reusable Data Table Component */}
            <DataTable
                columns={columns}
                data={filteredCriminals}
                loading={loading}
                emptyMessage="No criminal profiles found. Click 'Add Criminal Profile' to create one."
                onEdit={handleOpenEditModal}
                onDelete={handleConfirmDelete}
            />

            {/* Add / Edit Criminal Modal */}
            {isModalOpen && (
                <div className="modal-backdrop">
                    <div className="modal-container">
                        <div className="modal-header">
                            <h3>{editingCriminal ? 'Edit Criminal Profile' : 'Add Criminal Profile'}</h3>
                            <button className="modal-close-btn" onClick={() => setIsModalOpen(false)}>&times;</button>
                        </div>
                        <form onSubmit={handleFormSubmit} className="modal-body-form">
                            <div className="form-grid">
                                <div className="form-group">
                                    <label>Full Name *</label>
                                    <input
                                        type="text"
                                        required
                                        value={formData.Name}
                                        onChange={(e) => setFormData({ ...formData, Name: e.target.value })}
                                        placeholder="e.g. Sunil Kumar"
                                    />
                                </div>
                                <div className="form-group">
                                    <label>Alias / Moniker</label>
                                    <input
                                        type="text"
                                        value={formData.Alias}
                                        onChange={(e) => setFormData({ ...formData, Alias: e.target.value })}
                                        placeholder="e.g. Blackie"
                                    />
                                </div>
                                <div className="form-group">
                                    <label>Age</label>
                                    <input
                                        type="number"
                                        min="16"
                                        max="100"
                                        value={formData.Age}
                                        onChange={(e) => setFormData({ ...formData, Age: parseInt(e.target.value, 10) || '' })}
                                    />
                                </div>
                                <div className="form-group">
                                    <label>Gender</label>
                                    <select
                                        value={formData.Gender}
                                        onChange={(e) => setFormData({ ...formData, Gender: e.target.value })}
                                    >
                                        <option value="Male">Male</option>
                                        <option value="Female">Female</option>
                                        <option value="Other">Other</option>
                                    </select>
                                </div>
                                <div className="form-group">
                                    <label>Crime Category</label>
                                    <input
                                        type="text"
                                        value={formData.CrimeCategory}
                                        onChange={(e) => setFormData({ ...formData, CrimeCategory: e.target.value })}
                                        placeholder="e.g. Robbery & Extortion, Cyber Crime"
                                    />
                                </div>
                                <div className="form-group">
                                    <label>Status</label>
                                    <select
                                        value={formData.Status}
                                        onChange={(e) => setFormData({ ...formData, Status: e.target.value })}
                                    >
                                        <option value="Absconding">Absconding</option>
                                        <option value="In Custody">In Custody</option>
                                        <option value="On Bail">On Bail</option>
                                        <option value="Wanted">Wanted</option>
                                    </select>
                                </div>
                                <div className="form-group">
                                    <label>Risk Level</label>
                                    <select
                                        value={formData.RiskLevel}
                                        onChange={(e) => setFormData({ ...formData, RiskLevel: e.target.value })}
                                    >
                                        <option value="High">High</option>
                                        <option value="Medium">Medium</option>
                                        <option value="Low">Low</option>
                                    </select>
                                </div>
                                <div className="form-group">
                                    <label>Known Hotspots</label>
                                    <input
                                        type="text"
                                        value={formData.KnownHotspots}
                                        onChange={(e) => setFormData({ ...formData, KnownHotspots: e.target.value })}
                                        placeholder="e.g. Bengaluru East, Hosur Road"
                                    />
                                </div>
                            </div>

                            <div className="modal-footer">
                                <button type="button" className="btn-secondary" onClick={() => setIsModalOpen(false)}>
                                    Cancel
                                </button>
                                <button type="submit" className="btn-primary" disabled={isSubmitting}>
                                    {isSubmitting ? 'Saving...' : (editingCriminal ? 'Update Profile' : 'Save Profile')}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Delete Confirmation Modal */}
            {deletingCriminal && (
                <div className="modal-backdrop">
                    <div className="modal-container modal-sm">
                        <div className="modal-header">
                            <h3>Confirm Delete Profile</h3>
                            <button className="modal-close-btn" onClick={() => setDeletingCriminal(null)}>&times;</button>
                        </div>
                        <div className="modal-body-text">
                            <p>Are you sure you want to delete criminal profile <strong>{deletingCriminal.Name || deletingCriminal.Alias || deletingCriminal.ROWID}</strong>?</p>
                            <p className="warning-text">This action will remove the record from Catalyst Data Store.</p>
                        </div>
                        <div className="modal-footer">
                            <button type="button" className="btn-secondary" onClick={() => setDeletingCriminal(null)}>
                                Cancel
                            </button>
                            <button type="button" className="btn-danger" onClick={handleExecuteDelete} disabled={isDeleting}>
                                {isDeleting ? 'Deleting...' : 'Delete Profile'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

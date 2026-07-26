import React, { useState, useEffect, useMemo } from 'react';
import DataTable from '../components/common/DataTable';
import LoadingSpinner from '../components/common/LoadingSpinner';
import EmptyState from '../components/common/EmptyState';
import { useToast } from '../context/ToastContext';
import { apiService } from '../services/api';

/**
 * FIR Management Page Component
 */
export default function FIRs() {
    const { showToast } = useToast();
    const [firs, setFirs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');

    // Modal state
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingFir, setEditingFir] = useState(null); // null for Add, object for Edit
    const [formData, setFormData] = useState({
        FIRNumber: '',
        PoliceStation: '',
        District: '',
        CrimeType: '',
        ComplainantName: '',
        InvestigatingOfficer: '',
        Status: 'Investigating'
    });
    const [isSubmitting, setIsSubmitting] = useState(false);

    // Delete Confirmation state
    const [deletingFir, setDeletingFir] = useState(null);
    const [isDeleting, setIsDeleting] = useState(false);

    // Fetch FIRs from backend API
    const loadFIRs = async () => {
        setLoading(true);
        try {
            const response = await apiService.getAllFIRs();
            const data = response?.data || response;
            setFirs(Array.isArray(data) ? data : []);
        } catch (err) {
            console.error('[FIRs Load Error]:', err);
            showToast(err.message || 'Failed to fetch FIR records.', 'error');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadFIRs();
    }, []);

    // Filtered FIRs based on search query
    const filteredFIRs = useMemo(() => {
        if (!searchQuery.trim()) return firs;
        const q = searchQuery.toLowerCase();
        return firs.filter((item) => {
            const firNo = (item.FIRNumber || item.fir_number || '').toLowerCase();
            const station = (item.PoliceStation || item.police_station || '').toLowerCase();
            const district = (item.District || item.district || '').toLowerCase();
            const crime = (item.CrimeType || item.crime_type || '').toLowerCase();
            const complainant = (item.ComplainantName || item.complainant_name || '').toLowerCase();
            const officer = (item.InvestigatingOfficer || item.investigating_officer || '').toLowerCase();
            const status = (item.Status || item.status || '').toLowerCase();

            return (
                firNo.includes(q) ||
                station.includes(q) ||
                district.includes(q) ||
                crime.includes(q) ||
                complainant.includes(q) ||
                officer.includes(q) ||
                status.includes(q)
            );
        });
    }, [firs, searchQuery]);

    // Modal Handlers
    const handleOpenAddModal = () => {
        setEditingFir(null);
        setFormData({
            FIRNumber: `FIR-${Date.now().toString().slice(-4)}/2026`,
            PoliceStation: 'Central Crime Branch (CCB)',
            District: 'Bengaluru Urban',
            CrimeType: 'Cyber Fraud & Extortion',
            ComplainantName: '',
            InvestigatingOfficer: 'Insp. R. Venkatesh',
            Status: 'Investigating'
        });
        setIsModalOpen(true);
    };

    const handleOpenEditModal = (firRow) => {
        setEditingFir(firRow);
        setFormData({
            FIRNumber: firRow.FIRNumber || firRow.fir_number || '',
            PoliceStation: firRow.PoliceStation || firRow.police_station || '',
            District: firRow.District || firRow.district || '',
            CrimeType: firRow.CrimeType || firRow.crime_type || '',
            ComplainantName: firRow.ComplainantName || firRow.complainant_name || '',
            InvestigatingOfficer: firRow.InvestigatingOfficer || firRow.investigating_officer || '',
            Status: firRow.Status || firRow.status || 'Investigating'
        });
        setIsModalOpen(true);
    };

    const handleFormSubmit = async (e) => {
        e.preventDefault();

        if (!formData.FIRNumber || !formData.PoliceStation) {
            showToast('FIR Number and Police Station are required.', 'warning');
            return;
        }

        setIsSubmitting(true);
        try {
            if (editingFir) {
                // Update FIR (PUT /firs/:id)
                const rowId = editingFir.ROWID || editingFir.id;
                await apiService.updateFIR(rowId, formData);
                showToast(`FIR record '${formData.FIRNumber}' updated successfully.`, 'success');
            } else {
                // Create FIR (POST /firs)
                await apiService.createFIR(formData);
                showToast(`FIR record '${formData.FIRNumber}' created successfully.`, 'success');
            }
            setIsModalOpen(false);
            loadFIRs();
        } catch (err) {
            console.error('[Form Submit Error]:', err);
            showToast(err.message || 'Operation failed.', 'error');
        } finally {
            setIsSubmitting(false);
        }
    };

    // Delete Handlers
    const handleConfirmDelete = (firRow) => {
        setDeletingFir(firRow);
    };

    const handleExecuteDelete = async () => {
        if (!deletingFir) return;
        const rowId = deletingFir.ROWID || deletingFir.id;
        const firNo = deletingFir.FIRNumber || deletingFir.fir_number || rowId;

        setIsDeleting(true);
        try {
            await apiService.deleteFIR(rowId);
            showToast(`FIR #${firNo} deleted successfully.`, 'success');
            setDeletingFir(null);
            loadFIRs();
        } catch (err) {
            console.error('[Delete Error]:', err);
            showToast(err.message || 'Failed to delete FIR.', 'error');
        } finally {
            setIsDeleting(false);
        }
    };

    // Columns Configuration for DataTable
    const columns = [
        {
            key: 'FIRNumber',
            label: 'FIR Number',
            width: '160px',
            render: (val, row) => (
                <span className="cell-fir-no">{val || row.fir_number || 'N/A'}</span>
            )
        },
        {
            key: 'PoliceStation',
            label: 'Police Station / District',
            render: (val, row) => (
                <div>
                    <div>{val || row.police_station || 'N/A'}</div>
                    <small style={{ color: 'var(--text-muted)' }}>{row.District || row.district || 'N/A'}</small>
                </div>
            )
        },
        {
            key: 'CrimeType',
            label: 'Crime Type',
            render: (val, row) => (
                <span className="cell-crime-tag">
                    {val || row.crime_type || 'General Offense'}
                </span>
            )
        },
        {
            key: 'ComplainantName',
            label: 'Complainant',
            render: (val, row) => (
                <span>{val || row.complainant_name || 'Anonymous'}</span>
            )
        },
        {
            key: 'InvestigatingOfficer',
            label: 'Investigating Officer',
            render: (val, row) => (
                <span>{val || row.investigating_officer || 'Unassigned'}</span>
            )
        },
        {
            key: 'Status',
            label: 'Status',
            render: (val, row) => {
                const statusStr = val || row.status || 'Investigating';
                const isSolved = statusStr.toLowerCase() === 'solved' || statusStr.toLowerCase() === 'closed';
                return (
                    <span className={`status-pill ${isSolved ? 'status-solved' : 'status-investigating'}`}>
                        {statusStr}
                    </span>
                );
            }
        }
    ];

    return (
        <div className="firs-page">
            {/* Header Toolbar */}
            <div className="page-header-toolbar">
                <div>
                    <h2>First Information Reports (FIR)</h2>
                    <p>Register, inspect, and update FIR records across Karnataka State Police stations.</p>
                </div>
                <button className="btn-primary" onClick={handleOpenAddModal}>
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                        <line x1="12" y1="5" x2="12" y2="19"></line>
                        <line x1="5" y1="12" x2="19" y2="12"></line>
                    </svg>
                    Register New FIR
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
                        placeholder="Search by FIR Number, Station, District, Crime Type, Officer..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                    />
                    {searchQuery && (
                        <button className="clear-search-btn" onClick={() => setSearchQuery('')}>&times;</button>
                    )}
                </div>
                <div className="records-count">
                    <span>{filteredFIRs.length} record(s)</span>
                </div>
            </div>

            {/* Reusable Data Table Component */}
            <DataTable
                columns={columns}
                data={filteredFIRs}
                loading={loading}
                emptyMessage="No FIR records found. Click 'Register New FIR' to create one."
                onEdit={handleOpenEditModal}
                onDelete={handleConfirmDelete}
            />

            {/* Add / Edit FIR Modal */}
            {isModalOpen && (
                <div className="modal-backdrop">
                    <div className="modal-container">
                        <div className="modal-header">
                            <h3>{editingFir ? 'Edit FIR Record' : 'Register New FIR'}</h3>
                            <button className="modal-close-btn" onClick={() => setIsModalOpen(false)}>&times;</button>
                        </div>
                        <form onSubmit={handleFormSubmit} className="modal-body-form">
                            <div className="form-grid">
                                <div className="form-group">
                                    <label>FIR Number *</label>
                                    <input
                                        type="text"
                                        required
                                        value={formData.FIRNumber}
                                        onChange={(e) => setFormData({ ...formData, FIRNumber: e.target.value })}
                                    />
                                </div>
                                <div className="form-group">
                                    <label>Police Station *</label>
                                    <input
                                        type="text"
                                        required
                                        value={formData.PoliceStation}
                                        onChange={(e) => setFormData({ ...formData, PoliceStation: e.target.value })}
                                    />
                                </div>
                                <div className="form-group">
                                    <label>District</label>
                                    <input
                                        type="text"
                                        value={formData.District}
                                        onChange={(e) => setFormData({ ...formData, District: e.target.value })}
                                    />
                                </div>
                                <div className="form-group">
                                    <label>Crime Type / Category</label>
                                    <input
                                        type="text"
                                        value={formData.CrimeType}
                                        onChange={(e) => setFormData({ ...formData, CrimeType: e.target.value })}
                                    />
                                </div>
                                <div className="form-group">
                                    <label>Complainant Name</label>
                                    <input
                                        type="text"
                                        value={formData.ComplainantName}
                                        onChange={(e) => setFormData({ ...formData, ComplainantName: e.target.value })}
                                    />
                                </div>
                                <div className="form-group">
                                    <label>Investigating Officer</label>
                                    <input
                                        type="text"
                                        value={formData.InvestigatingOfficer}
                                        onChange={(e) => setFormData({ ...formData, InvestigatingOfficer: e.target.value })}
                                    />
                                </div>
                                <div className="form-group">
                                    <label>Status</label>
                                    <select
                                        value={formData.Status}
                                        onChange={(e) => setFormData({ ...formData, Status: e.target.value })}
                                    >
                                        <option value="Investigating">Investigating</option>
                                        <option value="Solved">Solved</option>
                                        <option value="Closed">Closed</option>
                                        <option value="Pending Charge-sheet">Pending Charge-sheet</option>
                                    </select>
                                </div>
                            </div>

                            <div className="modal-footer">
                                <button type="button" className="btn-secondary" onClick={() => setIsModalOpen(false)}>
                                    Cancel
                                </button>
                                <button type="submit" className="btn-primary" disabled={isSubmitting}>
                                    {isSubmitting ? 'Saving...' : (editingFir ? 'Update Record' : 'Save FIR')}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Delete Confirmation Modal */}
            {deletingFir && (
                <div className="modal-backdrop">
                    <div className="modal-container modal-sm">
                        <div className="modal-header">
                            <h3>Confirm Delete Record</h3>
                            <button className="modal-close-btn" onClick={() => setDeletingFir(null)}>&times;</button>
                        </div>
                        <div className="modal-body-text">
                            <p>Are you sure you want to delete FIR record <strong>#{deletingFir.FIRNumber || deletingFir.fir_number || deletingFir.ROWID}</strong>?</p>
                            <p className="warning-text">This action will remove the record from Catalyst Data Store.</p>
                        </div>
                        <div className="modal-footer">
                            <button type="button" className="btn-secondary" onClick={() => setDeletingFir(null)}>
                                Cancel
                            </button>
                            <button type="button" className="btn-danger" onClick={handleExecuteDelete} disabled={isDeleting}>
                                {isDeleting ? 'Deleting...' : 'Delete FIR'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

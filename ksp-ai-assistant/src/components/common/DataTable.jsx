import React from 'react';

/**
 * Reusable DataTable Component
 *
 * @param {Object} props
 * @param {Array<Object>} props.columns - Column configuration: [{ key: 'id', label: 'ID', render: (val, row) => ... }]
 * @param {Array<Object>} props.data - Data row objects
 * @param {boolean} [props.loading] - Loading state
 * @param {string} [props.emptyMessage] - Message to display when data is empty
 * @param {Function} [props.onEdit] - Edit row callback handler
 * @param {Function} [props.onDelete] - Delete row callback handler
 */
export default function DataTable({
    columns = [],
    data = [],
    loading = false,
    emptyMessage = "No records found.",
    onEdit,
    onDelete
}) {
    if (loading) {
        return (
            <div className="table-loading-box">
                <div className="loading-spinner"></div>
                <p>Loading table records...</p>
            </div>
        );
    }

    if (!data || data.length === 0) {
        return (
            <div className="table-empty-box">
                <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                    <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
                    <line x1="16" y1="2" x2="16" y2="6"></line>
                    <line x1="8" y1="2" x2="8" y2="6"></line>
                    <line x1="3" y1="10" x2="21" y2="10"></line>
                </svg>
                <p>{emptyMessage}</p>
            </div>
        );
    }

    return (
        <div className="data-table-wrapper">
            <table className="data-table">
                <thead>
                    <tr>
                        {columns.map((col) => (
                            <th key={col.key || col.label} style={{ width: col.width || 'auto' }}>
                                {col.label}
                            </th>
                        ))}
                        {(onEdit || onDelete) && <th style={{ width: '120px', textAlign: 'center' }}>Actions</th>}
                    </tr>
                </thead>
                <tbody>
                    {data.map((row, index) => {
                        const rowKey = row.ROWID || row.id || index;
                        return (
                            <tr key={rowKey}>
                                {columns.map((col) => {
                                    const value = row[col.key];
                                    return (
                                        <td key={col.key || col.label}>
                                            {col.render ? col.render(value, row) : (value ?? 'N/A')}
                                        </td>
                                    );
                                })}

                                {(onEdit || onDelete) && (
                                    <td className="actions-cell">
                                        {onEdit && (
                                            <button 
                                                className="btn-action btn-edit" 
                                                onClick={() => onEdit(row)}
                                                title="Edit Record"
                                            >
                                                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                                    <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
                                                    <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
                                                </svg>
                                            </button>
                                        )}
                                        {onDelete && (
                                            <button 
                                                className="btn-action btn-delete" 
                                                onClick={() => onDelete(row)}
                                                title="Delete Record"
                                            >
                                                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                                    <polyline points="3 6 5 6 21 6"></polyline>
                                                    <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                                                </svg>
                                            </button>
                                        )}
                                    </td>
                                )}
                            </tr>
                        );
                    })}
                </tbody>
            </table>
        </div>
    );
}

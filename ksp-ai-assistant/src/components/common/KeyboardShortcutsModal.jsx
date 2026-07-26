import React from 'react';

/**
 * Keyboard Shortcuts Modal Component
 */
export default function KeyboardShortcutsModal({ isOpen, onClose }) {
    if (!isOpen) return null;

    const shortcuts = [
        { key: '?', label: 'Open Keyboard Shortcuts Menu' },
        { key: '/', label: 'Focus Search Bar' },
        { key: 'Esc', label: 'Close Active Modal / Clear Focus' },
        { key: 'g + h', label: 'Go to Command Dashboard' },
        { key: 'g + f', label: 'Go to FIR Management' },
        { key: 'g + c', label: 'Go to Criminal Registry' },
        { key: 'g + n', label: 'Go to Criminal Network' },
        { key: 'g + a', label: 'Go to Crime Analytics' },
        { key: 'g + i', label: 'Go to AI Intelligence Assistant' }
    ];

    return (
        <div className="hotkey-modal-overlay" onClick={onClose}>
            <div className="hotkey-modal-card" onClick={(e) => e.stopPropagation()}>
                <div className="hotkey-modal-header">
                    <h3>
                        <span>⌨️</span> Command Center Keyboard Shortcuts
                    </h3>
                    <button className="toast-close-btn" onClick={onClose}>&times;</button>
                </div>
                <div className="hotkey-grid">
                    {shortcuts.map((item, idx) => (
                        <div key={idx} className="hotkey-item">
                            <span className="hotkey-label">{item.label}</span>
                            <kbd className="kbd-key">{item.key}</kbd>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}

import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

/**
 * Custom hook for command center keyboard shortcuts
 * @param {Function} toggleHelpModal - Callback to toggle hotkey cheat-sheet
 * @param {Function} closeOverlays - Callback to close open drawers/modals
 */
export function useKeyboardShortcuts({ toggleHelpModal, closeOverlays }) {
    const navigate = useNavigate();

    useEffect(() => {
        let lastKey = '';
        let timer = null;

        const handleKeyDown = (e) => {
            // Ignore keystrokes when typing inside inputs, textareas, or contenteditables
            const activeTag = document.activeElement ? document.activeElement.tagName.toLowerCase() : '';
            const isInputActive = ['input', 'textarea', 'select'].includes(activeTag) || document.activeElement?.isContentEditable;

            if (isInputActive) {
                if (e.key === 'Escape' && closeOverlays) {
                    closeOverlays();
                    document.activeElement.blur();
                }
                return;
            }

            // Global Escape key
            if (e.key === 'Escape') {
                if (closeOverlays) closeOverlays();
                return;
            }

            // ? key opens keyboard shortcuts modal
            if (e.key === '?') {
                e.preventDefault();
                if (toggleHelpModal) toggleHelpModal();
                return;
            }

            // / key focuses on search inputs
            if (e.key === '/') {
                e.preventDefault();
                const searchInput = document.querySelector('input[type="text"][placeholder*="Search"], input[type="search"]');
                if (searchInput) {
                    searchInput.focus();
                }
                return;
            }

            // Navigation shortcuts starting with 'g'
            if (e.key === 'g') {
                lastKey = 'g';
                clearTimeout(timer);
                timer = setTimeout(() => { lastKey = ''; }, 1000);
                return;
            }

            if (lastKey === 'g') {
                lastKey = '';
                clearTimeout(timer);
                switch (e.key.toLowerCase()) {
                    case 'h':
                        navigate('/');
                        break;
                    case 'f':
                        navigate('/firs');
                        break;
                    case 'c':
                        navigate('/criminals');
                        break;
                    case 'n':
                        navigate('/network');
                        break;
                    case 'a':
                        navigate('/analytics');
                        break;
                    case 'i':
                        navigate('/chat');
                        break;
                    default:
                        break;
                }
            }
        };

        window.addEventListener('keydown', handleKeyDown);
        return () => {
            window.removeEventListener('keydown', handleKeyDown);
            clearTimeout(timer);
        };
    }, [navigate, toggleHelpModal, closeOverlays]);
}

export default useKeyboardShortcuts;

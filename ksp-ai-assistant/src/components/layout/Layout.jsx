import React, { useState } from 'react';
import { Outlet } from 'react-router-dom';
import Header from './Header';
import Sidebar from './Sidebar';
import Footer from './Footer';
import useKeyboardShortcuts from '../../hooks/useKeyboardShortcuts';
import KeyboardShortcutsModal from '../common/KeyboardShortcutsModal';

/**
 * Master Layout Wrapper component rendering Header, Sidebar, Outlet, and Footer.
 */
export default function Layout() {
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);
    const [isHotkeyModalOpen, setIsHotkeyModalOpen] = useState(false);

    const toggleSidebar = () => {
        setIsSidebarOpen(prev => !prev);
    };

    const closeSidebar = () => {
        setIsSidebarOpen(false);
    };

    const toggleHelpModal = () => {
        setIsHotkeyModalOpen(prev => !prev);
    };

    const closeOverlays = () => {
        setIsSidebarOpen(false);
        setIsHotkeyModalOpen(false);
    };

    useKeyboardShortcuts({
        toggleHelpModal,
        closeOverlays
    });

    return (
        <div className="ksp-app-layout">
            <Sidebar 
                isOpen={isSidebarOpen} 
                closeSidebar={closeSidebar} 
            />

            <div className="ksp-main-wrapper">
                <Header 
                    toggleSidebar={toggleSidebar} 
                    isSidebarOpen={isSidebarOpen} 
                    toggleHelpModal={toggleHelpModal}
                />

                <main className="ksp-content-area">
                    <Outlet />
                </main>

                <Footer />
            </div>

            <KeyboardShortcutsModal 
                isOpen={isHotkeyModalOpen} 
                onClose={() => setIsHotkeyModalOpen(false)} 
            />
        </div>
    );
}


import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import {
    initCatalystApp,
    catalystSignIn,
    getCatalystCurrentUser,
    catalystSignOut
} from './catalystAuth';

const AuthContext = createContext(null);

/**
 * Global Authentication Context Provider for Zoho Catalyst Auth
 */
export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    // Restore authentication session on initial app load
    const restoreSession = useCallback(async () => {
        setLoading(true);
        try {
            initCatalystApp();
            const activeUser = await getCatalystCurrentUser();
            if (activeUser) {
                setUser(activeUser);
            } else {
                setUser(null);
            }
        } catch (err) {
            console.error('[Auth Restore Error]:', err);
            setUser(null);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        restoreSession();
    }, [restoreSession]);

    // Handle Login
    const login = async (username, password, role) => {
        setLoading(true);
        try {
            const res = await catalystSignIn(username, password, role);
            if (res.success && res.user) {
                setUser(res.user);
                return res.user;
            }
        } finally {
            setLoading(false);
        }
    };

    // Handle Logout
    const logout = async () => {
        setLoading(true);
        try {
            await catalystSignOut();
            setUser(null);
        } finally {
            setLoading(false);
        }
    };

    const value = {
        user,
        role: user?.role || 'Guest',
        isAuthenticated: !!user,
        loading,
        login,
        logout,
        restoreSession
    };

    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    );
};

/**
 * Custom hook to consume AuthContext
 */
export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
};

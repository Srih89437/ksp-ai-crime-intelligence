/**
 * Zoho Catalyst Authentication Service Layer
 * Supports Zoho Catalyst Web SDK (window.catalyst) and local development sessions.
 */

// Key for persisting local session cache
const SESSION_KEY = 'ksp_crime_ai_user_session';

/**
 * Initialize Zoho Catalyst Web SDK if running in Catalyst Web App Host
 */
export const initCatalystApp = () => {
    try {
        if (typeof window !== 'undefined' && window.catalyst) {
            // Initialize Catalyst Web SDK instance
            window.catalyst.initApp();
            console.log('[Catalyst Auth]: Zoho Catalyst Web SDK initialized successfully.');
            return true;
        } else {
            console.warn('[Catalyst Auth]: Running outside Catalyst Web Host or window.catalyst SDK script is loading.');
            return false;
        }
    } catch (err) {
        console.error('[Catalyst Auth Initialization Error]:', err);
        return false;
    }
};

/**
 * Perform Catalyst Sign-In
 * @param {string} username - Officer username or email
 * @param {string} password - Access key password
 * @param {string} role - Authorization role ('Admin' | 'Officer' | 'Analyst')
 */
export const catalystSignIn = async (username, password, role = 'Officer') => {
    // 1. Try Zoho Catalyst Web SDK Auth if available
    if (typeof window !== 'undefined' && window.catalyst && window.catalyst.auth) {
        try {
            console.log('[Catalyst Auth]: Invoking window.catalyst.auth.signIn()...');
            const catalystUser = await window.catalyst.auth.signIn({
                username,
                password
            });
            const sessionObj = {
                user_id: catalystUser?.user_id || `KSP-${Date.now().toString().slice(-4)}`,
                username: catalystUser?.email_id || username,
                first_name: catalystUser?.first_name || username.split('.')[0] || 'Officer',
                last_name: catalystUser?.last_name || 'Shankar',
                role: role,
                auth_type: 'CATALYST_SDK',
                logged_in_at: new Date().toISOString()
            };
            localStorage.setItem(SESSION_KEY, JSON.stringify(sessionObj));
            return { success: true, user: sessionObj };
        } catch (err) {
            console.error('[Catalyst SDK Sign-In Error]:', err);
            throw new Error(err?.message || 'Zoho Catalyst authentication failed. Please check credentials.');
        }
    }

    // 2. Dual fallback authentication for local development & demonstration
    if (username && password) {
        const sessionObj = {
            user_id: `KSP-${Date.now().toString().slice(-4)}`,
            username: username,
            first_name: username.split('.')[0] ? (username.split('.')[0].charAt(0).toUpperCase() + username.split('.')[0].slice(1)) : 'Inspector',
            last_name: username.split('.')[1] ? (username.split('.')[1].charAt(0).toUpperCase() + username.split('.')[1].slice(1)) : 'Shankar',
            role: role,
            auth_type: 'CATALYST_LOCAL_PERSIST',
            logged_in_at: new Date().toISOString()
        };
        localStorage.setItem(SESSION_KEY, JSON.stringify(sessionObj));
        return { success: true, user: sessionObj };
    } else {
        throw new Error('Username and password are required for authentication.');
    }
};

/**
 * Retrieve Current Authenticated User Profile
 */
export const getCatalystCurrentUser = async () => {
    // Check window.catalyst SDK first
    if (typeof window !== 'undefined' && window.catalyst && window.catalyst.auth) {
        try {
            const currentUser = await window.catalyst.auth.getCurrentUser();
            if (currentUser) {
                const savedSession = getSavedSession();
                return {
                    user_id: currentUser.user_id,
                    username: currentUser.email_id || currentUser.user_name,
                    first_name: currentUser.first_name || 'Officer',
                    last_name: currentUser.last_name || '',
                    role: savedSession?.role || 'Officer',
                    auth_type: 'CATALYST_SDK'
                };
            }
        } catch (err) {
            console.warn('[Catalyst Auth]: Could not fetch remote user via SDK, checking local session cache.');
        }
    }

    // Return saved session cache if present
    return getSavedSession();
};

/**
 * Perform Catalyst Sign-Out
 */
export const catalystSignOut = async () => {
    try {
        if (typeof window !== 'undefined' && window.catalyst && window.catalyst.auth) {
            await window.catalyst.auth.signOut();
        }
    } catch (err) {
        console.warn('[Catalyst SignOut Warning]:', err);
    } finally {
        localStorage.removeItem(SESSION_KEY);
    }
    return true;
};

/**
 * Helper to parse saved session from localStorage
 */
export const getSavedSession = () => {
    try {
        const raw = localStorage.getItem(SESSION_KEY);
        return raw ? JSON.parse(raw) : null;
    } catch (err) {
        return null;
    }
};

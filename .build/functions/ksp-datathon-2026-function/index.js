'use strict';

/**
 * Main Entry Point - Zoho Catalyst AdvancedIO Function
 * KSP Crime Intelligence AI Assistant Backend
 */

const dashboardRoutes = require('./routes/dashboardRoutes');
const firRoutes = require('./routes/firRoutes');
const criminalRoutes = require('./routes/criminalRoutes');
const chatRoutes = require('./routes/chatRoutes');
const networkRoutes = require('./routes/networkRoutes');
const { parseBody } = require('./utils/bodyParser');
const { sendJSON, sendError } = require('./utils/response');

module.exports = async (req, res) => {
    try {
        const method = req.method ? req.method.toUpperCase() : 'GET';

        // Handle CORS Preflight OPTIONS requests
        if (method === 'OPTIONS') {
            res.writeHead(200, {
                'Access-Control-Allow-Origin': '*',
                'Access-Control-Allow-Headers': 'Content-Type, Authorization',
                'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS'
            });
            return res.end();
        }

        // Parse URL and path segments
        const rawUrl = req.url || '/';
        const parsedUrl = new URL(rawUrl, 'http://localhost');
        const pathname = parsedUrl.pathname;
        const pathSegments = pathname.split('/').filter(segment => segment.length > 0);

        // Parse request body for state-mutating HTTP methods
        let body = {};
        if (['POST', 'PUT', 'PATCH'].includes(method)) {
            try {
                body = await parseBody(req);
            } catch (bodyErr) {
                return sendError(res, 400, 'Invalid JSON body format in request.', bodyErr.message);
            }
        }

        // ===================================
        // System / Standard Endpoints
        // ===================================

        // GET /
        if (pathname === '/' && method === 'GET') {
            return sendJSON(res, 200, {
                service: "KSP Crime Intelligence AI Assistant",
                version: "1.0.0",
                status: "Running",
                timestamp: new Date().toISOString()
            }, "Service is operational.");
        }

        // GET /health
        if (pathname === '/health' && method === 'GET') {
            return sendJSON(res, 200, {
                status: "Healthy",
                message: "Backend service is healthy and operating normally."
            });
        }

        // ===================================
        // Modular Application Routes
        // ===================================

        const primaryRoute = pathSegments[0] ? pathSegments[0].toLowerCase() : '';

        // /dashboard
        if (primaryRoute === 'dashboard') {
            const handled = await dashboardRoutes(req, res, method);
            if (handled) return;
        }

        // /firs or /firs/:id
        if (primaryRoute === 'firs') {
            const handled = await firRoutes(req, res, method, pathSegments, body);
            if (handled) return;
        }

        // /criminals or /criminals/:id
        if (primaryRoute === 'criminals') {
            const handled = await criminalRoutes(req, res, method, pathSegments, body);
            if (handled) return;
        }

        // /chat
        if (primaryRoute === 'chat') {
            const handled = await chatRoutes(req, res, method, body);
            if (handled) return;
        }

        // /network
        if (primaryRoute === 'network') {
            const handled = await networkRoutes(req, res, method);
            if (handled) return;
        }

        // ===================================
        // Default 404 Route Not Found
        // ===================================
        return sendError(res, 404, `API route '${method} ${pathname}' not found.`);

    } catch (uncaughtError) {
        console.error('[Global Handler Error]:', uncaughtError);
        return sendError(res, 500, 'An unexpected server error occurred.', uncaughtError.message);
    }
};
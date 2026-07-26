'use strict';

/**
 * Standard HTTP Response Helper for Catalyst AdvancedIO Functions
 */

/**
 * Send a successful JSON response
 * @param {Object} res - HTTP response object
 * @param {number} statusCode - HTTP status code (e.g. 200, 201)
 * @param {Object|Array} data - Data payload to return
 * @param {string} [message] - Optional success message
 */
function sendJSON(res, statusCode = 200, data = {}, message = null) {
    const payload = {
        success: statusCode >= 200 && statusCode < 300,
        ...(message && { message }),
        data
    };

    res.writeHead(statusCode, {
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Headers': 'Content-Type, Authorization',
        'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS'
    });

    res.end(JSON.stringify(payload));
}

/**
 * Send an error JSON response
 * @param {Object} res - HTTP response object
 * @param {number} statusCode - HTTP error status code (e.g. 400, 404, 500)
 * @param {string} message - Error description message
 * @param {Object|string} [details] - Detailed error info
 */
function sendError(res, statusCode = 500, message = 'Internal Server Error', details = null) {
    const payload = {
        success: false,
        error: message,
        ...(details && { details: typeof details === 'object' ? details.message || details : details })
    };

    res.writeHead(statusCode, {
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Headers': 'Content-Type, Authorization',
        'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS'
    });

    res.end(JSON.stringify(payload));
}

module.exports = {
    sendJSON,
    sendError
};

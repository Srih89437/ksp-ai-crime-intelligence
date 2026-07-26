'use strict';

/**
 * Dashboard Routes
 * Directs /dashboard request to dashboardController.
 */

const dashboardController = require('../controllers/dashboardController');

/**
 * Route handler for dashboard endpoints
 * @param {Object} req - Native Node HTTP request
 * @param {Object} res - Native Node HTTP response
 * @param {string} method - HTTP method
 * @returns {Promise<boolean>} True if handled, false if route not matched
 */
module.exports = async (req, res, method) => {
    if (method === 'GET') {
        await dashboardController.getDashboard(req, res);
        return true;
    }
    return false;
};

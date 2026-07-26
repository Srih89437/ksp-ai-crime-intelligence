'use strict';

/**
 * FIR Routes
 * Directs /firs and /firs/:id endpoints to firController.
 */

const firController = require('../controllers/firController');

/**
 * Route handler for FIR endpoints
 * @param {Object} req - Native Node HTTP request
 * @param {Object} res - Native Node HTTP response
 * @param {string} method - HTTP method (GET, POST, PUT, DELETE)
 * @param {Array<string>} pathSegments - Path segments, e.g. ['firs'] or ['firs', '12345']
 * @param {Object} body - Parsed JSON request body payload
 * @returns {Promise<boolean>} True if handled, false if route not matched
 */
module.exports = async (req, res, method, pathSegments, body) => {
    // Collection routes: /firs
    if (pathSegments.length === 1) {
        if (method === 'GET') {
            await firController.getAllFIRs(req, res);
            return true;
        }
        if (method === 'POST') {
            await firController.createFIR(req, res, body);
            return true;
        }
    }

    // Individual item routes: /firs/:id
    if (pathSegments.length === 2) {
        const id = pathSegments[1];

        if (method === 'GET') {
            await firController.getFIRById(req, res, id);
            return true;
        }
        if (method === 'PUT') {
            await firController.updateFIR(req, res, id, body);
            return true;
        }
        if (method === 'DELETE') {
            await firController.deleteFIR(req, res, id);
            return true;
        }
    }

    return false;
};

'use strict';

/**
 * Criminal Routes
 * Directs /criminals and /criminals/:id endpoints to criminalController.
 */

const criminalController = require('../controllers/criminalController');

/**
 * Route handler for Criminal endpoints
 * @param {Object} req - Native Node HTTP request
 * @param {Object} res - Native Node HTTP response
 * @param {string} method - HTTP method (GET, POST, PUT, DELETE)
 * @param {Array<string>} pathSegments - Path segments, e.g. ['criminals'] or ['criminals', '12345']
 * @param {Object} body - Parsed JSON request body payload
 * @returns {Promise<boolean>} True if handled, false if route not matched
 */
module.exports = async (req, res, method, pathSegments, body) => {
    // Collection routes: /criminals
    if (pathSegments.length === 1) {
        if (method === 'GET') {
            await criminalController.getAllCriminals(req, res);
            return true;
        }
        if (method === 'POST') {
            await criminalController.createCriminal(req, res, body);
            return true;
        }
    }

    // Individual item routes: /criminals/:id
    if (pathSegments.length === 2) {
        const id = pathSegments[1];

        if (method === 'GET') {
            await criminalController.getCriminalById(req, res, id);
            return true;
        }
        if (method === 'PUT') {
            await criminalController.updateCriminal(req, res, id, body);
            return true;
        }
        if (method === 'DELETE') {
            await criminalController.deleteCriminal(req, res, id);
            return true;
        }
    }

    return false;
};

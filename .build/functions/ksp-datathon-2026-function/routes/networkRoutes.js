'use strict';

/**
 * Network Routes Module - Dispatches GET /network
 */

const networkController = require('../controllers/networkController');
const { sendError } = require('../utils/response');

module.exports = async (req, res, method) => {
    if (method === 'GET') {
        await networkController.getNetwork(req, res);
        return true;
    }

    sendError(res, 405, `Method '${method}' not allowed on /network.`);
    return true;
};

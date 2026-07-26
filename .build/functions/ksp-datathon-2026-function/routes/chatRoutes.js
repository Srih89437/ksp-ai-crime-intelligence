'use strict';

/**
 * Chat Routes Module - Dispatches POST /chat
 */

const chatController = require('../controllers/chatController');
const { sendError } = require('../utils/response');

module.exports = async (req, res, method, body) => {
    if (method === 'POST') {
        await chatController.handleChat(req, res, body);
        return true;
    }

    sendError(res, 405, `Method '${method}' not allowed on /chat.`);
    return true;
};

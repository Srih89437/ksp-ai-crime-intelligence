'use strict';

/**
 * Zoho Catalyst Configuration & SDK Initializer
 * Provides centralized initialization for Zoho Catalyst Serverless SDK.
 */

const catalyst = require('zcatalyst-sdk-node');

/**
 * Initializes the Zoho Catalyst App instance for an incoming HTTP request.
 * @param {Object} req - Native Node.js HTTP request object from Catalyst AdvancedIO function
 * @returns {Object} Catalyst App Instance
 */
function initialize(req) {
    if (!req) {
        throw new Error('HTTP request object (req) is required to initialize Zoho Catalyst SDK.');
    }
    return catalyst.initialize(req);
}

module.exports = {
    initialize
};
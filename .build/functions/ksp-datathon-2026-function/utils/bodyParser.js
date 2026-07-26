'use strict';

/**
 * Parses HTTP request body for Native Node HTTP requests in Catalyst AdvancedIO Functions
 * @param {Object} req - Native Node HTTP request object
 * @returns {Promise<Object>} Parsed JSON body object
 */
function parseBody(req) {
    return new Promise((resolve, reject) => {
        // If request body is already parsed by Catalyst environment
        if (req.body) {
            if (typeof req.body === 'object') {
                return resolve(req.body);
            }
            try {
                return resolve(JSON.parse(req.body));
            } catch (err) {
                return resolve({});
            }
        }

        let body = '';
        req.on('data', chunk => {
            body += chunk.toString();
        });

        req.on('end', () => {
            if (!body || body.trim() === '') {
                return resolve({});
            }
            try {
                resolve(JSON.parse(body));
            } catch (err) {
                reject(new Error('Invalid JSON payload in request body'));
            }
        });

        req.on('error', err => {
            reject(err);
        });
    });
}

module.exports = {
    parseBody
};

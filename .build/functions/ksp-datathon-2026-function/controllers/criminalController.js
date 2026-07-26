'use strict';

/**
 * Criminal Controller
 * Handles CRUD operations for the Criminals table in Catalyst Data Store.
 */

const { getDatastoreService } = require('../services/datastoreService');
const { sendJSON, sendError } = require('../utils/response');

const TABLE_NAME = 'Criminals';

/**
 * GET /criminals
 * Retrieves all criminal records from the Data Store.
 */
exports.getAllCriminals = async (req, res) => {
    try {
        let criminals = [];
        try {
            const ds = getDatastoreService(req);
            criminals = await ds.getAll(TABLE_NAME);
        } catch (dbError) {
            console.warn('[criminalController.getAllCriminals] Data Store read warning:', dbError.message);
        }

        return sendJSON(res, 200, criminals, `Retrieved ${criminals.length} criminal record(s).`);
    } catch (error) {
        console.error('[criminalController.getAllCriminals Error]:', error);
        return sendError(res, 500, 'Failed to fetch criminal records.', error.message);
    }
};

/**
 * GET /criminals/:id
 * Retrieves a single criminal record by its Data Store ROWID.
 */
exports.getCriminalById = async (req, res, id) => {
    try {
        if (!id || id.trim() === '') {
            return sendError(res, 400, 'Criminal ID is required.');
        }

        const ds = getDatastoreService(req);
        let criminal;
        try {
            criminal = await ds.getById(TABLE_NAME, id);
        } catch (dbErr) {
            return sendError(res, 404, `Criminal record with ID ${id} not found.`, dbErr.message);
        }

        if (!criminal || Object.keys(criminal).length === 0) {
            return sendError(res, 404, `Criminal record with ID ${id} not found.`);
        }

        return sendJSON(res, 200, criminal, 'Criminal record retrieved successfully.');
    } catch (error) {
        console.error(`[criminalController.getCriminalById Error - ID: ${id}]:`, error);
        return sendError(res, 500, `Failed to fetch criminal record with ID ${id}.`, error.message);
    }
};

/**
 * POST /criminals
 * Creates a new criminal record in the Data Store.
 * Validates request payload for essential criminal columns (supports both PascalCase and snake_case).
 */
exports.createCriminal = async (req, res, body) => {
    try {
        if (!body || typeof body !== 'object' || Object.keys(body).length === 0) {
            return sendError(res, 400, 'Invalid payload. Request body cannot be empty.');
        }

        // Validate essential criminal column fields (PascalCase / snake_case)
        const name = body.Name || body.name;
        const alias = body.Alias || body.alias;

        if (!name && !alias) {
            return sendError(res, 400, 'Validation failed: Name (name) or Alias (alias) is required.');
        }

        const ds = getDatastoreService(req);
        const createdCriminal = await ds.insert(TABLE_NAME, body);

        return sendJSON(res, 201, createdCriminal, 'Criminal record created successfully.');
    } catch (error) {
        console.error('[criminalController.createCriminal Error]:', error);
        return sendError(res, 500, 'Failed to create criminal record.', error.message);
    }
};

/**
 * PUT /criminals/:id
 * Updates an existing criminal record in the Data Store.
 */
exports.updateCriminal = async (req, res, id, body) => {
    try {
        if (!id || id.trim() === '') {
            return sendError(res, 400, 'Criminal ID is required for update.');
        }

        if (!body || typeof body !== 'object' || Object.keys(body).length === 0) {
            return sendError(res, 400, 'Invalid payload. Update body cannot be empty.');
        }

        const ds = getDatastoreService(req);
        const updatedCriminal = await ds.update(TABLE_NAME, id, body);

        return sendJSON(res, 200, updatedCriminal, `Criminal record ${id} updated successfully.`);
    } catch (error) {
        console.error(`[criminalController.updateCriminal Error - ID: ${id}]:`, error);
        return sendError(res, 500, `Failed to update criminal record with ID ${id}.`, error.message);
    }
};

/**
 * DELETE /criminals/:id
 * Deletes a criminal record by Data Store ROWID.
 */
exports.deleteCriminal = async (req, res, id) => {
    try {
        if (!id || id.trim() === '') {
            return sendError(res, 400, 'Criminal ID is required for deletion.');
        }

        const ds = getDatastoreService(req);
        await ds.delete(TABLE_NAME, id);

        return sendJSON(res, 200, { deletedId: id }, `Criminal record ${id} deleted successfully.`);
    } catch (error) {
        console.error(`[criminalController.deleteCriminal Error - ID: ${id}]:`, error);
        return sendError(res, 500, `Failed to delete criminal record with ID ${id}.`, error.message);
    }
};
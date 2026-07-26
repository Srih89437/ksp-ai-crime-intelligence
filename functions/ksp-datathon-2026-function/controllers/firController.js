'use strict';

/**
 * FIR Controller
 * Handles CRUD operations for the FIRs table in Catalyst Data Store.
 */

const { getDatastoreService } = require('../services/datastoreService');
const { sendJSON, sendError } = require('../utils/response');

const TABLE_NAME = 'FIRs';

/**
 * GET /firs
 * Retrieves all FIR records from the Data Store.
 */
exports.getAllFIRs = async (req, res) => {
    try {
        let firs = [];
        try {
            const ds = getDatastoreService(req);
            firs = await ds.getAll(TABLE_NAME);
        } catch (dbError) {
            console.warn('[firController.getAllFIRs] Data Store read warning:', dbError.message);
        }

        return sendJSON(res, 200, firs, `Retrieved ${firs.length} FIR record(s).`);
    } catch (error) {
        console.error('[firController.getAllFIRs Error]:', error);
        return sendError(res, 500, 'Failed to fetch FIR records.', error.message);
    }
};

/**
 * GET /firs/:id
 * Retrieves a single FIR record by its Data Store ROWID.
 */
exports.getFIRById = async (req, res, id) => {
    try {
        if (!id || id.trim() === '') {
            return sendError(res, 400, 'FIR ID is required.');
        }

        const ds = getDatastoreService(req);
        let fir;
        try {
            fir = await ds.getById(TABLE_NAME, id);
        } catch (dbErr) {
            return sendError(res, 404, `FIR record with ID ${id} not found.`, dbErr.message);
        }

        if (!fir || Object.keys(fir).length === 0) {
            return sendError(res, 404, `FIR record with ID ${id} not found.`);
        }

        return sendJSON(res, 200, fir, 'FIR record retrieved successfully.');
    } catch (error) {
        console.error(`[firController.getFIRById Error - ID: ${id}]:`, error);
        return sendError(res, 500, `Failed to fetch FIR record with ID ${id}.`, error.message);
    }
};

/**
 * POST /firs
 * Creates a new FIR record in the Data Store.
 * Validates request payload for essential FIR columns (supports both PascalCase and snake_case).
 */
exports.createFIR = async (req, res, body) => {
    try {
        if (!body || typeof body !== 'object' || Object.keys(body).length === 0) {
            return sendError(res, 400, 'Invalid payload. Request body cannot be empty.');
        }

        // Validate essential FIR column fields (PascalCase / snake_case)
        const firNumber = body.FIRNumber || body.fir_number || body.firNumber || body.FIR_ID;
        const crimeType = body.CrimeType || body.crime_type || body.crimeType;

        if (!firNumber && !crimeType) {
            return sendError(res, 400, 'Validation failed: FIRNumber (fir_number) or CrimeType (crime_type) is required.');
        }

        const ds = getDatastoreService(req);
        const createdFIR = await ds.insert(TABLE_NAME, body);

        return sendJSON(res, 201, createdFIR, 'FIR record created successfully.');
    } catch (error) {
        console.error('[firController.createFIR Error]:', error);
        return sendError(res, 500, 'Failed to create FIR record.', error.message);
    }
};

/**
 * PUT /firs/:id
 * Updates an existing FIR record in the Data Store.
 */
exports.updateFIR = async (req, res, id, body) => {
    try {
        if (!id || id.trim() === '') {
            return sendError(res, 400, 'FIR ID is required for update.');
        }

        if (!body || typeof body !== 'object' || Object.keys(body).length === 0) {
            return sendError(res, 400, 'Invalid payload. Update body cannot be empty.');
        }

        const ds = getDatastoreService(req);
        const updatedFIR = await ds.update(TABLE_NAME, id, body);

        return sendJSON(res, 200, updatedFIR, `FIR record ${id} updated successfully.`);
    } catch (error) {
        console.error(`[firController.updateFIR Error - ID: ${id}]:`, error);
        return sendError(res, 500, `Failed to update FIR record with ID ${id}.`, error.message);
    }
};

/**
 * DELETE /firs/:id
 * Deletes an FIR record by Data Store ROWID.
 */
exports.deleteFIR = async (req, res, id) => {
    try {
        if (!id || id.trim() === '') {
            return sendError(res, 400, 'FIR ID is required for deletion.');
        }

        const ds = getDatastoreService(req);
        await ds.delete(TABLE_NAME, id);

        return sendJSON(res, 200, { deletedId: id }, `FIR record ${id} deleted successfully.`);
    } catch (error) {
        console.error(`[firController.deleteFIR Error - ID: ${id}]:`, error);
        return sendError(res, 500, `Failed to delete FIR record with ID ${id}.`, error.message);
    }
};
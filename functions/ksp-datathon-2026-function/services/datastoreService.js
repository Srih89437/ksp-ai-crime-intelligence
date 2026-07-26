'use strict';

/**
 * Catalyst Data Store Service
 * Handles database operations for Catalyst Data Store tables using zcatalyst-sdk-node.
 */

const { initialize } = require('../config/catalyst');

class DatastoreService {
    /**
     * @param {Object} req - Native Node HTTP request object
     */
    constructor(req) {
        this.app = initialize(req);
        this.datastore = this.app.datastore();
        this.zcql = this.app.zcql();
    }

    /**
     * Get Datastore Table instance
     * @param {string} tableName 
     */
    getTable(tableName) {
        return this.datastore.table(tableName);
    }

    /**
     * Execute a ZCQL Query
     * @param {string} query - ZCQL Query string
     * @returns {Promise<Array>} Unwrapped array of result records
     */
    async executeZCQL(query) {
        try {
            const rawResults = await this.zcql.executeZCQLQuery(query);
            if (!Array.isArray(rawResults)) {
                return [];
            }
            return rawResults.map(row => {
                const keys = Object.keys(row);
                // Unwraps ZCQL result wrapper e.g. { TableName: { ROWID: ... } }
                if (keys.length === 1) {
                    return row[keys[0]];
                }
                return row;
            });
        } catch (error) {
            console.error(`[ZCQL Error] Query: ${query}`, error);
            throw error;
        }
    }

    /**
     * Fetch all records from a table
     * @param {string} tableName 
     * @returns {Promise<Array>} List of records
     */
    async getAll(tableName) {
        const query = `SELECT * FROM ${tableName}`;
        return await this.executeZCQL(query);
    }

    /**
     * Fetch a record by ROWID
     * @param {string} tableName 
     * @param {string|number} rowId 
     * @returns {Promise<Object>} Table row object
     */
    async getById(tableName, rowId) {
        try {
            const table = this.getTable(tableName);
            return await table.getRow(rowId);
        } catch (error) {
            console.error(`[Datastore Error] Get Row ${rowId} from ${tableName}:`, error);
            throw error;
        }
    }

    /**
     * Insert a new record into a table
     * @param {string} tableName 
     * @param {Object} data - Row fields object
     * @returns {Promise<Object>} Inserted record object with ROWID
     */
    async insert(tableName, data) {
        try {
            const table = this.getTable(tableName);
            return await table.insertRow(data);
        } catch (error) {
            console.error(`[Datastore Error] Insert into ${tableName}:`, error);
            throw error;
        }
    }

    /**
     * Update an existing record in a table
     * @param {string} tableName 
     * @param {string|number} rowId 
     * @param {Object} data - Fields to update
     * @returns {Promise<Object>} Updated record object
     */
    async update(tableName, rowId, data) {
        try {
            const table = this.getTable(tableName);
            const updatePayload = {
                ...data,
                ROWID: rowId
            };
            return await table.updateRow(updatePayload);
        } catch (error) {
            console.error(`[Datastore Error] Update Row ${rowId} in ${tableName}:`, error);
            throw error;
        }
    }

    /**
     * Delete a record by ROWID
     * @param {string} tableName 
     * @param {string|number} rowId 
     * @returns {Promise<boolean>} True if successfully deleted
     */
    async delete(tableName, rowId) {
        try {
            const table = this.getTable(tableName);
            await table.deleteRow(rowId);
            return true;
        } catch (error) {
            console.error(`[Datastore Error] Delete Row ${rowId} from ${tableName}:`, error);
            throw error;
        }
    }
}

/**
 * Factory function to instantiate DatastoreService per request
 * @param {Object} req - Native Node HTTP request object
 * @returns {DatastoreService}
 */
function getDatastoreService(req) {
    return new DatastoreService(req);
}

module.exports = {
    DatastoreService,
    getDatastoreService
};
'use strict';

/**
 * Dashboard Controller
 * Fetches crime analytics metrics from the CrimeAnalytics table in Catalyst Data Store.
 */

const { getDatastoreService } = require('../services/datastoreService');
const { sendJSON, sendError } = require('../utils/response');

/**
 * GET /dashboard
 * Fetches metrics from CrimeAnalytics table in Catalyst Data Store.
 * Matches Catalyst column names (PascalCase & snake_case).
 * If the table is empty or no analytics records exist, returns data: {} with message "No analytics data found."
 *
 * @param {Object} req - Native Node HTTP request
 * @param {Object} res - Native Node HTTP response
 */
exports.getDashboard = async (req, res) => {
    try {
        let analyticsRecords = [];

        try {
            const ds = getDatastoreService(req);
            analyticsRecords = await ds.getAll('CrimeAnalytics');
        } catch (dbError) {
            console.warn('[dashboardController] CrimeAnalytics read warning:', dbError.message);
        }

        if (!analyticsRecords || analyticsRecords.length === 0) {
            return sendJSON(res, 200, {}, "No analytics data found.");
        }

        // Extract latest analytics record
        const rawLatest = analyticsRecords[0];

        // Support both PascalCase and snake_case Data Store column definitions
        const formattedMetrics = {
            totalCases: rawLatest.TotalCases ?? rawLatest.total_cases ?? rawLatest.totalCases ?? 0,
            activeCases: rawLatest.ActiveCases ?? rawLatest.active_cases ?? rawLatest.activeCases ?? 0,
            solvedCases: rawLatest.SolvedCases ?? rawLatest.solved_cases ?? rawLatest.solvedCases ?? 0,
            crimeRate: rawLatest.CrimeRate ?? rawLatest.crime_rate ?? rawLatest.crimeRate ?? 0,
            hotspotDistrict: rawLatest.HotspotDistrict ?? rawLatest.hotspot_district ?? rawLatest.hotspotDistrict ?? "",
            district: rawLatest.District ?? rawLatest.district ?? "",
            year: rawLatest.Year ?? rawLatest.year ?? null,
            lastUpdated: rawLatest.MODIFIEDTIME || rawLatest.modifiedtime || new Date().toISOString()
        };

        return sendJSON(res, 200, formattedMetrics, "Dashboard metrics retrieved successfully.");

    } catch (error) {
        console.error('[dashboardController.getDashboard Error]:', error);
        return sendError(res, 500, "Failed to retrieve dashboard analytics.", error.message);
    }
};
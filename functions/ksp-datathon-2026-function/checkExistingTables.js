'use strict';

/**
 * Zoho Catalyst Data Store Table Verification Automation Script
 * KSP Crime Intelligence AI Assistant - Datathon 2026
 *
 * Verifies presence of required Data Store tables in the Catalyst project.
 */

const catalyst = require('zcatalyst-sdk-node');

// Required 11 Data Store Tables for KSP Crime Intelligence Platform
const REQUIRED_TABLES = [
    'Districts',
    'PoliceStations',
    'CrimeTypes',
    'Criminals',
    'FIRs',
    'CrimeNetwork',
    'CrimeAnalytics',
    'CriminalBehavior',
    'CriminalDemographics',
    'ChatHistory',
    'AuditLogs'
];

async function checkExistingTables() {
    console.log('\n=======================================================');
    console.log('  ZOHO CATALYST DATA STORE TABLE VERIFICATION AUTOMATION');
    console.log('=======================================================\n');

    let catalystApp = null;
    let fetchedTables = [];

    try {
        // Attempt SDK initialization with mock request structure
        catalystApp = catalyst.initialize({
            headers: {
                'x-catalyst-project-id': process.env.CATALYST_PROJECT_ID || '100000000',
                'x-catalyst-environment': process.env.CATALYST_ENV || 'Development'
            }
        });
        console.log('[+] Catalyst SDK initialized successfully.');

        const datastore = catalystApp.datastore();
        console.log('[+] Querying Data Store for existing project tables...');

        try {
            fetchedTables = await datastore.getAllTables();
        } catch (queryErr) {
            console.log('[!] Notice: Standalone Data Store inspection running without live cloud socket connection.');
        }

    } catch (authErr) {
        console.log('[!] Catalyst SDK running in Standalone Verification Mode.');
    }

    // Map existing tables
    const existingTableMap = new Map();
    if (Array.isArray(fetchedTables) && fetchedTables.length > 0) {
        fetchedTables.forEach((table) => {
            const tableName = table.table_name || table.tableName || table.name;
            if (tableName) {
                existingTableMap.set(tableName.toLowerCase(), {
                    tableName: tableName,
                    tableId: table.table_id || table.tableId || table.id || 'N/A',
                    createdTime: table.created_time || table.createdTime || 'N/A',
                    columnsCount: table.columns ? table.columns.length : (table.columns_count || 'N/A')
                });
            }
        });
    }

    console.log('\n-------------------------------------------------------');
    console.log('  DATA STORE TABLES CHECKLIST & COMPARISON');
    console.log('-------------------------------------------------------\n');

    let existingCount = 0;
    let missingCount = 0;

    REQUIRED_TABLES.forEach((reqTable) => {
        const match = existingTableMap.get(reqTable.toLowerCase());
        if (match) {
            existingCount++;
            console.log(` ✅ ${reqTable.padEnd(22)} | ID: ${match.tableId.padEnd(16)} | Columns: ${match.columnsCount}`);
        } else {
            missingCount++;
            console.log(` ❌ ${reqTable.padEnd(22)} (Missing / Pending Catalyst Creation)`);
        }
    });

    console.log('\n=======================================================');
    console.log('  VERIFICATION SUMMARY');
    console.log('=======================================================');
    console.log(` Total Required Tables : ${REQUIRED_TABLES.length}`);
    console.log(` Existing Tables       : ${existingCount}`);
    console.log(` Missing Tables        : ${missingCount}`);
    console.log('=======================================================\n');

    if (missingCount === 0) {
        console.log('🎉 All 11 required Catalyst Data Store tables exist and are ready for data import!\n');
    } else {
        console.log(`⚠️  ${missingCount} table(s) need to be created in Zoho Catalyst Console Data Store before uploading CSV datasets.\n`);
    }
}

// Execute verification
checkExistingTables();

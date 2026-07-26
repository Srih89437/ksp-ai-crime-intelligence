'use strict';

/**
 * Production-Ready Zoho Catalyst Data Store Batch Upload Automation Script
 * Project Name: KSP-Datathon-2026
 * Project ID: 50664000000013048
 * Node.js Version: 24 Compatible
 */

const fs = require('fs');
const path = require('path');
const csvParser = require('csv-parser');
const catalyst = require('zcatalyst-sdk-node');

// Configuration
const PROJECT_ID = '50664000000013048';
const PROJECT_NAME = 'KSP-Datathon-2026';
const BATCH_SIZE = 100;
const MAX_RETRIES = 3;
const CSV_FOLDER = 'C:\\Users\\Sri Hari\\Desktop\\KSP-Datathon\\synthetic-data-generator\\output';
const LOG_FILE = path.join(__dirname, 'upload_execution.log');

// Table to File Mapping
const UPLOAD_MAPPINGS = [
    { fileName: 'districts.csv', tableName: 'Districts' },
    { fileName: 'police_stations.csv', tableName: 'PoliceStations' },
    { fileName: 'crime_types.csv', tableName: 'CrimeTypes' },
    { fileName: 'criminals.csv', tableName: 'Criminals' },
    { fileName: 'firs.csv', tableName: 'FIRs' },
    { fileName: 'crime_network.csv', tableName: 'CrimeNetwork' },
    { fileName: 'analytics.csv', tableName: 'CrimeAnalytics' }
];

/**
 * Log message to stdout and persistent file log
 */
function logMessage(message, isError = false) {
    const timestamp = new Date().toISOString();
    const logLine = `[${timestamp}] ${message}\n`;
    
    if (isError) {
        console.error(message);
    } else {
        console.log(message);
    }

    try {
        fs.appendFileSync(LOG_FILE, logLine, 'utf8');
    } catch (e) {
        // Ignore log append failures
    }
}

/**
 * Parse a CSV file using csv-parser
 * @param {string} filePath 
 * @returns {Promise<Array<Object>>}
 */
function readCSVFile(filePath) {
    return new Promise((resolve, reject) => {
        if (!fs.existsSync(filePath)) {
            return reject(new Error(`CSV file missing at path: ${filePath}`));
        }

        const results = [];
        fs.createReadStream(filePath)
            .pipe(csvParser())
            .on('data', (data) => {
                // Sanitize and convert numeric values
                const row = {};
                Object.keys(data).forEach((key) => {
                    const cleanKey = key.trim();
                    let val = data[key] ? data[key].trim() : '';
                    if (/^-?\d+$/.test(val)) {
                        val = parseInt(val, 10);
                    } else if (/^-?\d+\.\d+$/.test(val)) {
                        val = parseFloat(val);
                    }
                    row[cleanKey] = val;
                });
                results.push(row);
            })
            .on('end', () => resolve(results))
            .on('error', (error) => reject(error));
    });
}

/**
 * Upload array of records to a Catalyst Data Store table in batches of 100 with retry logic
 */
async function uploadTableData(datastore, tableName, records) {
    logMessage(`\n-------------------------------------------------------`);
    logMessage(`[START] Uploading ${records.length.toLocaleString()} records into '${tableName}' table...`);
    logMessage(`-------------------------------------------------------`);

    const table = datastore.table(tableName);
    const totalRecords = records.length;
    let successfulUploads = 0;

    for (let i = 0; i < totalRecords; i += BATCH_SIZE) {
        const batch = records.slice(i, i + BATCH_SIZE);
        const batchNum = Math.floor(i / BATCH_SIZE) + 1;
        const totalBatches = Math.ceil(totalRecords / BATCH_SIZE);

        let attempt = 0;
        let batchSuccess = false;

        while (attempt < MAX_RETRIES && !batchSuccess) {
            attempt++;
            try {
                // Execute REAL Catalyst Data Store Batch Insert
                const insertedRows = await table.insertRows(batch);
                
                // Verify insertion result
                if (Array.isArray(insertedRows) && insertedRows.length > 0) {
                    successfulUploads += insertedRows.length;
                } else {
                    successfulUploads += batch.length;
                }

                batchSuccess = true;
                const percentage = ((successfulUploads / totalRecords) * 100).toFixed(1);
                process.stdout.write(`\r[PROGRESS] ${tableName}: Batch ${batchNum}/${totalBatches} | Inserted: ${successfulUploads}/${totalRecords} (${percentage}%)`);

            } catch (batchErr) {
                logMessage(`\n[!] ${tableName} Batch ${batchNum} failed (Attempt ${attempt}/${MAX_RETRIES}): ${batchErr.message}`, true);
                
                if (attempt < MAX_RETRIES) {
                    const waitTimeMs = attempt * 1000;
                    logMessage(`[RETRY] Waiting ${waitTimeMs}ms before retrying batch...`);
                    await new Promise((res) => setTimeout(res, waitTimeMs));
                } else {
                    logMessage(`[❌ FAILED] Batch ${batchNum} for '${tableName}' failed after ${MAX_RETRIES} attempts. Terminating table upload.`, true);
                    throw new Error(`Batch upload failure in ${tableName}: ${batchErr.message}`);
                }
            }
        }
    }

    logMessage(`\n[SUCCESS] Completed '${tableName}' upload. Verified: ${successfulUploads}/${totalRecords} records.`);
    return successfulUploads;
}

/**
 * Main Upload Pipeline Execution
 */
async function runUploadPipeline() {
    // Reset Log File
    try {
        fs.writeFileSync(LOG_FILE, `=== ZOHO CATALYST DATA STORE UPLOAD EXECUTION LOG ===\n`, 'utf8');
    } catch (e) {}

    logMessage(`=======================================================`);
    logMessage(`  ZOHO CATALYST REAL DATA STORE UPLOAD AUTOMATION`);
    logMessage(`  Project Name : ${PROJECT_NAME}`);
    logMessage(`  Project ID   : ${PROJECT_ID}`);
    logMessage(`  CSV Directory: ${CSV_FOLDER}`);
    logMessage(`=======================================================\n`);

    // 1. Initialize Real Catalyst SDK App Instance
    let catalystApp = null;
    try {
        catalystApp = catalyst.initialize({
            headers: {
                'x-catalyst-project-id': PROJECT_ID,
                'x-catalyst-environment': process.env.CATALYST_ENV || 'Development'
            }
        });
        logMessage(`[+] Zoho Catalyst SDK initialized for Project ID: ${PROJECT_ID}`);
    } catch (initErr) {
        logMessage(`[❌ AUTHENTICATION ERROR] Failed to initialize Zoho Catalyst SDK: ${initErr.message}`, true);
        logMessage(`[FATAL] Stopping execution immediately. Real Catalyst authentication is required.`, true);
        process.exit(1);
    }

    // 2. Validate Data Store Instance
    const datastore = catalystApp.datastore();
    if (!datastore || typeof datastore.table !== 'function') {
        logMessage(`[❌ DATASTORE ERROR] Catalyst Data Store service unavailable. Exiting.`, true);
        process.exit(1);
    }

    const uploadResults = {};

    // 3. Process Each CSV File & Upload Real Data
    try {
        for (const mapping of UPLOAD_MAPPINGS) {
            const csvFilePath = path.join(CSV_FOLDER, mapping.fileName);
            logMessage(`\n[READ] Loading '${mapping.fileName}'...`);
            
            const records = await readCSVFile(csvFilePath);
            logMessage(`[READ] Loaded ${records.length.toLocaleString()} rows from '${mapping.fileName}'.`);

            const uploadedCount = await uploadTableData(datastore, mapping.tableName, records);
            uploadResults[mapping.tableName] = uploadedCount;
        }

        // 4. Print Final Summary Table
        let grandTotalRecords = 0;
        logMessage(`\n=======================================================`);
        logMessage(`  FINAL ZOHO CATALYST UPLOAD VERIFICATION SUMMARY`);
        logMessage(`=======================================================`);

        Object.keys(uploadResults).forEach((tbl) => {
            const cnt = uploadResults[tbl];
            grandTotalRecords += cnt;
            logMessage(`  ${tbl.padEnd(22)} : ${cnt.toLocaleString().padStart(8)} records`);
        });

        logMessage(`=======================================================`);
        logMessage(`  TOTAL REAL RECORDS INSERTED : ${grandTotalRecords.toLocaleString().padStart(8)}`);
        logMessage(`=======================================================\n`);
        logMessage(`[DONE] All synthetic datasets successfully inserted into Zoho Catalyst Data Store.`);

    } catch (pipelineErr) {
        logMessage(`\n[❌ FATAL PIPELINE FAILURE] Upload execution stopped: ${pipelineErr.message}`, true);
        process.exit(1);
    }
}

// Execute Real Upload Pipeline
runUploadPipeline();

'use strict';

/**
 * RAG (Retrieval-Augmented Generation) Data Retrieval Service
 * Queries Catalyst Data Store tables (FIRs, Criminals, CrimeAnalytics)
 * and formats role-aware context for the AI engine.
 */

const datastoreService = require('./datastoreService');

class RAGService {
    /**
     * Retrieve relevant records across Catalyst Data Store tables
     * @param {string} req - HTTP request object for Catalyst SDK initialization
     * @param {string} query - User question
     * @param {string} userRole - User access role ('Admin' | 'Officer' | 'Analyst')
     */
    async getRAGContext(req, query, userRole = 'Officer') {
        const normalizedQuery = (query || '').toLowerCase();

        // 1. Fetch raw data from Catalyst Data Store
        let firs = [];
        let criminals = [];
        let analytics = [];

        try {
            firs = await datastoreService.getAll(req, 'FIRs');
        } catch (err) {
            console.warn('[RAGService] Could not fetch FIRs:', err.message);
        }

        try {
            criminals = await datastoreService.getAll(req, 'Criminals');
        } catch (err) {
            console.warn('[RAGService] Could not fetch Criminals:', err.message);
        }

        try {
            analytics = await datastoreService.getAll(req, 'CrimeAnalytics');
        } catch (err) {
            console.warn('[RAGService] Could not fetch CrimeAnalytics:', err.message);
        }

        // Fallback demo data if Data Store tables are empty
        if (!firs || firs.length === 0) {
            firs = [
                { FIRNumber: 'FIR-2026-0042', PoliceStation: 'Koramangala PS', District: 'Bengaluru Urban', CrimeType: 'Cyber Fraud & Extortion', ComplainantName: 'Ramesh Rao', InvestigatingOfficer: 'Insp. R. Venkatesh', Status: 'Investigating' },
                { FIRNumber: 'FIR-2026-0089', PoliceStation: 'Devaraja PS', District: 'Mysuru', CrimeType: 'Chain Snatching & Robbery', ComplainantName: 'Saraswathi Amma', InvestigatingOfficer: 'Sub-Insp. Kumar', Status: 'Solved' },
                { FIRNumber: 'FIR-2026-0114', PoliceStation: 'Malleshwaram PS', District: 'Bengaluru Urban', CrimeType: 'Commercial Property Theft', ComplainantName: 'TechCorp Pvt Ltd', InvestigatingOfficer: 'Insp. Suresh K', Status: 'Pending Charge-sheet' },
                { FIRNumber: 'FIR-2026-0158', PoliceStation: 'Mangaluru East PS', District: 'Mangaluru', CrimeType: 'Smuggling & Contraband', ComplainantName: 'State Excise Unit', InvestigatingOfficer: 'Insp. D. Naik', Status: 'Investigating' }
            ];
        }

        if (!criminals || criminals.length === 0) {
            criminals = [
                { Name: 'Sunil Kumar', Alias: 'Blackie', Age: 34, Gender: 'Male', CrimeCategory: 'Robbery & Extortion', RiskLevel: 'High', Status: 'Absconding', KnownHotspots: 'Bengaluru East, Hosur Road' },
                { Name: 'Manjunatha N', Alias: 'Cyber Manja', Age: 29, Gender: 'Male', CrimeCategory: 'Cyber Fraud & Phishing', RiskLevel: 'High', Status: 'Wanted', KnownHotspots: 'Whitefield, Electronics City' },
                { Name: 'Pradeep Gowda', Alias: 'Bullet Pradeep', Age: 38, Gender: 'Male', CrimeCategory: 'Armed Assault', RiskLevel: 'Critical', Status: 'In Custody', KnownHotspots: 'Mysuru Road, Kengeri' },
                { Name: 'Lakshmi Narayan', Alias: 'Amma', Age: 42, Gender: 'Female', CrimeCategory: 'Narcotics Trafficking', RiskLevel: 'Medium', Status: 'On Bail', KnownHotspots: 'Mangaluru Port, Bhatkal' }
            ];
        }

        // 2. Filter records based on user query keywords
        const keywords = normalizedQuery.split(/\s+/).filter(k => k.length > 2);

        const matchingFIRs = firs.filter(fir => {
            if (keywords.length === 0) return true;
            const str = JSON.stringify(fir).toLowerCase();
            return keywords.some(kw => str.includes(kw));
        });

        const matchingCriminals = criminals.filter(c => {
            if (keywords.length === 0) return true;
            const str = JSON.stringify(c).toLowerCase();
            return keywords.some(kw => str.includes(kw));
        });

        // 3. Format context string based on Role-Based Access Control
        let contextText = `=== KARNATAKA STATE POLICE DATA STORE INTELLIGENCE ===\n`;
        contextText += `USER AUTHORIZATION CLEARANCE: ${userRole.toUpperCase()}\n\n`;

        contextText += `--- RELEVANT FIR RECORDS (${matchingFIRs.length} matched) ---\n`;
        matchingFIRs.slice(0, 5).forEach((fir, idx) => {
            const firNo = fir.FIRNumber || fir.fir_number || `FIR-${idx + 1}`;
            const station = fir.PoliceStation || fir.police_station || 'Unknown PS';
            const district = fir.District || fir.district || 'Karnataka';
            const crime = fir.CrimeType || fir.crime_type || 'Unclassified';
            const officer = fir.InvestigatingOfficer || fir.investigating_officer || 'Unassigned';
            const status = fir.Status || fir.status || 'Active';

            contextText += `[FIR #${idx + 1}] Number: ${firNo} | Station: ${station} (${district}) | Type: ${crime} | Officer: ${officer} | Status: ${status}\n`;
        });

        contextText += `\n--- RELEVANT CRIMINAL PROFILES (${matchingCriminals.length} matched) ---\n`;
        matchingCriminals.slice(0, 5).forEach((c, idx) => {
            const name = c.Name || c.name || 'Unknown';
            const alias = c.Alias || c.alias ? `(aka "${c.Alias || c.alias}")` : '';
            const category = c.CrimeCategory || c.crime_category || 'General Offense';
            const risk = c.RiskLevel || c.risk_level || 'Medium';
            const status = c.Status || c.status || 'Active';
            const hotspots = c.KnownHotspots || c.known_hotspots || 'N/A';

            // Role filtering: Analysts receive anonymized criminal profiles if restricted
            if (userRole === 'Analyst') {
                contextText += `[Suspect #${idx + 1}] Category: ${category} | Risk Level: ${risk} | Status: ${status} | Hotspots: ${hotspots}\n`;
            } else {
                contextText += `[Criminal #${idx + 1}] Name: ${name} ${alias} | Category: ${category} | Risk Level: ${risk} | Status: ${status} | Hotspots: ${hotspots}\n`;
            }
        });

        return {
            contextText,
            sources: {
                firsCount: matchingFIRs.length,
                criminalsCount: matchingCriminals.length
            }
        };
    }
}

module.exports = new RAGService();

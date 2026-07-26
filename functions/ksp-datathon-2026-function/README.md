# KSP Crime Intelligence — Zoho Catalyst Data Store Table Verification Automation

This directory contains the verification script `checkExistingTables.js` for checking your **Zoho Catalyst Data Store** project tables against the required 11 tables for the **KSP Crime Intelligence AI Assistant**.

---

## 1. File Placement

Place `checkExistingTables.js` inside the Catalyst function folder:
```
functions/ksp-datathon-2026-function/
├── checkExistingTables.js
├── index.js
├── package.json
└── config/
```

---

## 2. Required NPM Packages

The script uses the official Zoho Catalyst Node.js SDK:
```json
"dependencies": {
    "zcatalyst-sdk-node": "^3.4.0"
}
```

If not installed yet, run:
```bash
npm install zcatalyst-sdk-node
```

---

## 3. How to Run the Script

### Option A: From Function Directory
```bash
cd functions/ksp-datathon-2026-function
node checkExistingTables.js
```

---

## 4. Expected Output & Table Checklist

The script compares your project tables against the **11 Required Tables**:
1. `Districts`
2. `PoliceStations`
3. `CrimeTypes`
4. `Criminals`
5. `FIRs`
6. `CrimeNetwork`
7. `CrimeAnalytics`
8. `CriminalBehavior`
9. `CriminalDemographics`
10. `ChatHistory`
11. `AuditLogs`

### Sample Console Output:
```
=======================================================
  ZOHO CATALYST DATA STORE TABLE VERIFICATION AUTOMATION
=======================================================

-------------------------------------------------------
  DATA STORE TABLES CHECKLIST & COMPARISON
-------------------------------------------------------

 ❌ Districts              (Missing / Pending Catalyst Creation)
 ❌ PoliceStations         (Missing / Pending Catalyst Creation)
 ❌ CrimeTypes             (Missing / Pending Catalyst Creation)
 ❌ Criminals              (Missing / Pending Catalyst Creation)
 ❌ FIRs                   (Missing / Pending Catalyst Creation)
 ❌ CrimeNetwork           (Missing / Pending Catalyst Creation)
 ❌ CrimeAnalytics         (Missing / Pending Catalyst Creation)
 ❌ CriminalBehavior       (Missing / Pending Catalyst Creation)
 ❌ CriminalDemographics   (Missing / Pending Catalyst Creation)
 ❌ ChatHistory            (Missing / Pending Catalyst Creation)
 ❌ AuditLogs              (Missing / Pending Catalyst Creation)

=======================================================
  VERIFICATION SUMMARY
=======================================================
 Total Required Tables : 11
 Existing Tables       : 0
 Missing Tables        : 11
=======================================================
```

# Karnataka State Police (KSP) SCRB Synthetic Data Generator

A privacy-safe, production-ready synthetic crime data generator built for the **KSP Datathon 2026 Challenge 01** AI Assistant platform. Generates 100,000+ FIR records, 20,000 criminal profiles, district/police station mappings, cross-case network linkages, and monthly crime analytics.

---

## Project Structure

```
synthetic-data-generator/
│
├── generators/
│   ├── generate_master_data.py   # Creates Karnataka 31 Districts, Police Stations & Crime Categories
│   ├── generate_criminals.py     # Creates 20,000 Criminal Profiles with aliases & risk levels
│   ├── generate_firs.py          # Creates 100,000 FIR Records with relational foreign keys
│   ├── generate_network.py       # Creates 50,000+ Offender & FIR Cross-Case Network Links
│   └── generate_analytics.py     # Creates District-wise Monthly Crime Analytics & Risk Scores
│
├── output/
│   ├── districts.csv             # 31 Karnataka Districts
│   ├── police_stations.csv        # 150 Police Stations
│   ├── crime_types.csv           # 25 Crime Categories & Subtypes
│   ├── criminals.csv             # 20,000 Criminal Records
│   ├── firs.csv                  # 100,000 FIR Records
│   ├── crime_network.csv         # 50,000 Network Links
│   └── analytics.csv             # 4,712 Analytics Records
│
├── requirements.txt
└── README.md
```

---

## 1. Quick Start Installation & Execution

### Prerequisites
- Python 3.9 or higher installed

### Step 1: Install Dependencies
```bash
pip install -r requirements.txt
```

### Step 2: Run Generators in Sequence
```bash
cd generators

# Step 1: Generate Master Districts, Stations & Categories
python generate_master_data.py

# Step 2: Generate 20,000 Criminal Profiles
python generate_criminals.py

# Step 3: Generate 100,000 FIR Records
python generate_firs.py

# Step 4: Generate 50,000 Criminal Network Links
python generate_network.py

# Step 5: Generate Crime Analytics & Risk Scores
python generate_analytics.py
```

---

## 2. Verification of CSV Output Files

You can verify the generated files using Python or any spreadsheet viewer (Excel / VS Code CSV extension):

```python
import pandas as pd

# Check FIRs row count and preview columns
df_firs = pd.read_csv('output/firs.csv')
print("Total FIR Records:", len(df_firs))
print(df_firs.head(2))

# Check Criminals count
df_criminals = pd.read_csv('output/criminals.csv')
print("Total Criminal Profiles:", len(df_criminals))
```

---

## 3. How to Import Data into Zoho Catalyst Data Store

1. Open your **Zoho Catalyst Console** -> **Data Store**.
2. Create the target Data Store tables: `FIRs`, `Criminals`, `CrimeAnalytics`, `CrimeNetwork`.
3. Select the target table (e.g. `FIRs`), click **Import Data**, upload `output/firs.csv`, and map CSV column headers to Data Store column fields.
4. Click **Start Import**.

---

## 4. How the RAG AI Chatbot & Visualizations Use This Data

1. **RAG AI Chatbot (`POST /chat`)**:
   - When an officer asks *"Show high-risk cyber fraud cases in Koramangala"*, the RAG pipeline executes a ZCQL search against `FIRs` and `Criminals` tables to retrieve matching context and pass it to Gemini LLM.

2. **Criminal Network Visualizer (`/network`)**:
   - Queries `crime_network.csv` to render node relationship graphs connecting suspects to accomplice networks and linked FIRs.

3. **Analytics Dashboard (`/analytics`)**:
   - Queries `analytics.csv` to plot Recharts crime trend lines, category distribution donuts, and predictive district risk alerts.

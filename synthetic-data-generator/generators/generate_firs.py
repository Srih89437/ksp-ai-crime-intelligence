"""
STEP 3: FIR Dataset Generator (100,000 Records)
Generates:
- output/firs.csv
"""

import os
import random
import pandas as pd
from datetime import datetime, timedelta
from faker import Faker
from tqdm import tqdm

def generate_firs(num_records=100000):
    print("==========================================")
    print(f"STEP 3: GENERATING {num_records:,} FIR RECORDS")
    print("==========================================")

    fake = Faker('en_IN')
    Faker.seed(123)
    random.seed(123)

    # Load Dependencies
    stations_path = '../output/police_stations.csv'
    criminals_path = '../output/criminals.csv'
    crime_types_path = '../output/crime_types.csv'

    if not os.path.exists(stations_path) or not os.path.exists(criminals_path) or not os.path.exists(crime_types_path):
        raise FileNotFoundError("Master dependencies missing! Run generate_master_data.py and generate_criminals.py first.")

    df_stations = pd.read_csv(stations_path)
    df_criminals = pd.read_csv(criminals_path)
    df_crime_types = pd.read_csv(crime_types_path)

    stations_list = df_stations.to_dict('records')
    criminals_ids = df_criminals['criminal_id'].tolist()
    crime_types_list = df_crime_types.to_dict('records')

    # Date range generator (Jan 2025 to July 2026)
    start_date = datetime(2025, 1, 1)
    end_date = datetime(2026, 7, 25)
    total_days = (end_date - start_date).days

    firs = []

    for i in tqdm(range(1, num_records + 1), desc="Generating FIRs"):
        f_id = f"FIR{i + 100000}"
        f_num = f"FIR-2026-{i:05d}"

        # Select Station & District (Enforces relational integrity)
        st = random.choice(stations_list)
        st_id = st['station_id']
        st_name = st['station_name']
        d_id = st['district_id']
        d_name = st['district_name']

        # Select Crime Category & Type
        ct = random.choice(crime_types_list)
        c_type = ct['crime_type']
        c_category = ct['crime_category']

        # Incident Date
        rand_days = random.randint(0, total_days)
        f_date = (start_date + timedelta(days=rand_days)).strftime("%Y-%m-%d")

        # Incident Location & Victim Details
        inc_location = f"{fake.street_name()}, {st_name.replace(' Police Station', '')}, {d_name}"
        v_gender = random.choice(["Male", "Female"])
        v_name = fake.first_name_male() + " " + fake.last_name() if v_gender == "Male" else fake.first_name_female() + " " + fake.last_name()
        v_age = random.randint(18, 75)

        # Enforce Relational Foreign Key: FIR accused_id -> Criminal criminal_id
        accused_id = random.choice(criminals_ids)

        # Case Status & Severity
        status = random.choices(["Investigating", "Solved", "Closed", "Pending Charge-sheet"], weights=[0.40, 0.35, 0.15, 0.10])[0]
        severity = random.choices(["Low", "Medium", "High", "Critical"], weights=[0.35, 0.40, 0.18, 0.07])[0]

        description = f"FIR registered for {c_type} incident reported near {inc_location}. Complainant {v_name} filed formal grievance under {d_name} PS jurisdiction."

        firs.append({
            'fir_id': f_id,
            'fir_number': f_num,
            'district_id': d_id,
            'district_name': d_name,
            'station_id': st_id,
            'police_station': st_name,
            'crime_type': c_type,
            'crime_category': c_category,
            'fir_date': f_date,
            'incident_location': inc_location,
            'victim_name': v_name,
            'victim_age': v_age,
            'victim_gender': v_gender,
            'accused_id': accused_id,
            'case_status': status,
            'severity_level': severity,
            'description': description
        })

    df_firs = pd.DataFrame(firs)
    df_firs.to_csv('../output/firs.csv', index=False)
    print(f"[OK] Created output/firs.csv with {len(df_firs):,} FIR records.\n")

if __name__ == '__main__':
    generate_firs()

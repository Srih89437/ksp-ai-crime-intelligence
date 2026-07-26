"""
STEP 1: Master Data Generator for Karnataka State Police (SCRB Structure)
Generates:
- output/districts.csv (31 Karnataka Districts)
- output/police_stations.csv (Police Stations mapped to Districts)
- output/crime_types.csv (Crime Categories and Types)
"""

import os
import pandas as pd

def generate_master_data():
    os.makedirs('../output', exist_ok=True)
    print("==========================================")
    print("STEP 1: GENERATING KARNATAKA MASTER DATA")
    print("==========================================")

    # 1. Complete 31 Karnataka Districts
    karnataka_districts = [
        "Bagalkote", "Ballari", "Belagavi", "Bengaluru Rural", "Bengaluru Urban",
        "Bidar", "Chamarajanagar", "Chikkaballapur", "Chikkamagaluru", "Chitradurga",
        "Dakshina Kannada", "Davanagere", "Dharwad", "Gadag", "Hassan", "Haveri",
        "Kalaburagi", "Kodagu", "Kolar", "Koppal", "Mandya", "Mysuru", "Raichur",
        "Ramanagara", "Shivamogga", "Tumakuru", "Udupi", "Uttara Kannada",
        "Vijayapura", "Yadgir", "Vijayanagara"
    ]

    districts_data = []
    for idx, d_name in enumerate(karnataka_districts, start=1):
        districts_data.append({
            'district_id': f"DST-{idx:02d}",
            'district_name': d_name
        })

    df_districts = pd.DataFrame(districts_data)
    df_districts.to_csv('../output/districts.csv', index=False)
    print(f"[OK] Created output/districts.csv with {len(df_districts)} districts.")

    # 2. Police Stations Mapping (3 to 5 stations per district)
    station_templates = {
        "Bengaluru Urban": ["Koramangala", "Whitefield", "Jayanagar", "Malleshwaram", "Indiranagar", "Central Crime Branch (CCB)"],
        "Bengaluru Rural": ["Dharmapura", "Hosakote", "Nelamangala", "Doddaballapura"],
        "Mysuru": ["Devaraja", "Lashkar", "Nazarbad", "Saraswathipuram", "Vidyaranyapuram"],
        "Dakshina Kannada": ["Kadri", "Pandeshwar", "Barkeke", "Urwa", "Bunder"],
        "Dharwad": ["Suburban Hubballi", "Vidyagiri", "Dharwad Town", "Navanagar"],
        "Belagavi": ["Market Police Station", "Khade Bazar", "Tilakwadi", "APMC Yard"],
        "Kalaburagi": ["Brahampur", "MB Nagar", "Chowk", "University PS"],
        "Shivamogga": ["Doddapet", "Kote", "Tunga Nagar", "Vinoba Nagar"],
        "Udupi": ["Udupi Town", "Manipal", "Malpe", "Kaup"]
    }

    police_stations = []
    station_counter = 1

    for row in districts_data:
        d_id = row['district_id']
        d_name = row['district_name']

        # Get custom station names or generated generic ones
        known_stations = station_templates.get(d_name, [
            f"{d_name} Town", f"{d_name} Rural", f"{d_name} Traffic", f"{d_name} East", f"{d_name} West"
        ])

        for s_name in known_stations:
            full_station_name = f"{s_name} Police Station" if "Police Station" not in s_name else s_name
            police_stations.append({
                'station_id': f"PS-{station_counter:03d}",
                'station_name': full_station_name,
                'district_id': d_id,
                'district_name': d_name
            })
            station_counter += 1

    df_stations = pd.DataFrame(police_stations)
    df_stations.to_csv('../output/police_stations.csv', index=False)
    print(f"[OK] Created output/police_stations.csv with {len(df_stations)} police stations.")

    # 3. Crime Categories & Types Mapping
    crime_categories = [
        {"category": "Cyber Crime", "types": ["Cyber Fraud", "Online Scam", "Identity Theft", "Phishing & Extortion"]},
        {"category": "Violent Crime", "types": ["Murder", "Assault", "Kidnapping", "Armed Robbery"]},
        {"category": "Property Crime", "types": ["Robbery", "Theft", "Commercial Burglary", "Vehicle Theft"]},
        {"category": "Financial Crime", "types": ["Financial Fraud", "Money Laundering", "Counterfeiting"]},
        {"category": "Drug Crime", "types": ["Drug Trafficking", "Narcotics Possession", "Smuggling"]},
        {"category": "Missing Persons", "types": ["Missing Child", "Missing Adult"]},
        {"category": "Women Safety", "types": ["Harassment", "Domestic Violence", "Stalking"]},
        {"category": "Child Crime", "types": ["Child Abuse", "Child Labor Exploitation"]}
    ]

    crime_type_rows = []
    for c in crime_categories:
        cat_name = c["category"]
        for t in c["types"]:
            crime_type_rows.append({
                'crime_category': cat_name,
                'crime_type': t
            })

    df_crime_types = pd.DataFrame(crime_type_rows)
    df_crime_types.to_csv('../output/crime_types.csv', index=False)
    print(f"[OK] Created output/crime_types.csv with {len(df_crime_types)} crime classifications.\n")

if __name__ == '__main__':
    generate_master_data()

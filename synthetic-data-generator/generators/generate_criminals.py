"""
STEP 2: Criminal Dataset Generator (20,000 Profiles)
Generates:
- output/criminals.csv
"""

import os
import random
import pandas as pd
from faker import Faker
from tqdm import tqdm

def generate_criminals(num_records=20000):
    print("==========================================")
    print(f"STEP 2: GENERATING {num_records:,} CRIMINAL PROFILES")
    print("==========================================")

    # Initialize Indian locale Faker
    fake = Faker('en_IN')
    Faker.seed(42)
    random.seed(42)

    # Read Master Districts CSV
    districts_path = '../output/districts.csv'
    if not os.path.exists(districts_path):
        raise FileNotFoundError("districts.csv missing! Run generate_master_data.py first.")

    df_districts = pd.read_csv(districts_path)
    district_records = df_districts.to_dict('records')

    # Preset Underworld Aliases & Gang Templates
    alias_prefixes = ["Cyber", "Bullet", "Blackie", "Speedy", "Don", "Chota", "Bhai", "Tiger", "Snake", "Master"]
    alias_suffixes = ["Manja", "Pradeep", "Anna", "Amma", "Reddy", "Gowda", "Shetty", "Khan", "Kumar", "Venkatesh"]

    gang_templates = [
        "Independent / No Gang", "Independent / No Gang", "Independent / No Gang",
        "Koramangala Cyber Syndicate", "Devaraja Smuggling Ring", "Coastal Cartel",
        "Bengaluru North Extortion Syndicate", "Malnad Timber Mafia", "Highway Heist Network"
    ]

    crime_types_pool = [
        "Cyber Fraud", "Online Scam", "Identity Theft", "Murder", "Robbery",
        "Theft", "Assault", "Kidnapping", "Drug Trafficking", "Financial Fraud"
    ]

    criminals = []

    for i in tqdm(range(1, num_records + 1), desc="Generating Criminals"):
        c_id = f"CR{i + 10000}"
        gender = random.choices(["Male", "Female"], weights=[0.85, 0.15])[0]
        
        if gender == "Male":
            c_name = f"{fake.first_name_male()} {fake.last_name()}"
        else:
            c_name = f"{fake.first_name_female()} {fake.last_name()}"

        # Generate realistic alias
        if random.random() > 0.3:
            p = random.choice(alias_prefixes)
            s = random.choice(alias_suffixes)
            c_alias = f"{p} {s}"
        else:
            c_alias = f"AKA {c_name.split()[0]}"

        age = random.randint(18, 68)

        # Map to random Karnataka District
        d = random.choice(district_records)
        d_id = d['district_id']
        d_name = d['district_name']

        # Generate crime history summary
        primary_crime = random.choice(crime_types_pool)
        secondary_crime = random.choice(crime_types_pool)
        history_str = f"{random.randint(1, 4)} counts {primary_crime}, {random.randint(0, 2)} counts {secondary_crime}"

        risk_level = random.choices(["Low", "Medium", "High", "Critical"], weights=[0.40, 0.35, 0.18, 0.07])[0]
        status = random.choices(["Active", "Arrested", "Wanted", "Released", "Under Surveillance"], weights=[0.30, 0.25, 0.20, 0.15, 0.10])[0]
        gang = random.choice(gang_templates)
        last_loc = f"{fake.street_name()}, {d_name}"

        criminals.append({
            'criminal_id': c_id,
            'name': c_name,
            'alias': c_alias,
            'age': age,
            'gender': gender,
            'district_id': d_id,
            'district_name': d_name,
            'crime_history': history_str,
            'risk_level': risk_level,
            'criminal_status': status,
            'gang_name': gang,
            'last_known_location': last_loc
        })

    df_criminals = pd.DataFrame(criminals)
    df_criminals.to_csv('../output/criminals.csv', index=False)
    print(f"[OK] Created output/criminals.csv with {len(df_criminals):,} criminal records.\n")

if __name__ == '__main__':
    generate_criminals()

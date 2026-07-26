"""
STEP 5: Crime Analytics Dataset Generator
Generates:
- output/analytics.csv
"""

import os
import random
import pandas as pd
from tqdm import tqdm

def generate_analytics():
    print("==========================================")
    print("STEP 5: GENERATING CRIME ANALYTICS DATASET")
    print("==========================================")

    random.seed(789)

    districts_path = '../output/districts.csv'
    crime_types_path = '../output/crime_types.csv'

    if not os.path.exists(districts_path) or not os.path.exists(crime_types_path):
        raise FileNotFoundError("Master CSVs missing! Run generate_master_data.py first.")

    df_districts = pd.read_csv(districts_path)
    df_crime_types = pd.read_csv(crime_types_path)

    district_names = df_districts['district_name'].tolist()
    crime_categories = df_crime_types['crime_category'].unique().tolist()

    months = [
        "2025-01", "2025-02", "2025-03", "2025-04", "2025-05", "2025-06",
        "2025-07", "2025-08", "2025-09", "2025-10", "2025-11", "2025-12",
        "2026-01", "2026-02", "2026-03", "2026-04", "2026-05", "2026-06", "2026-07"
    ]

    analytics_rows = []
    anl_id = 10001

    total_combinations = len(district_names) * len(months) * len(crime_categories)

    for d_name in tqdm(district_names, desc="Generating Monthly Analytics"):
        for m in months:
            for cat in crime_categories:
                # Weight Bengaluru & Urban districts with higher crime counts
                is_high_volume = d_name in ["Bengaluru Urban", "Mysuru", "Dakshina Kannada", "Dharwad"]
                base_count = random.randint(120, 480) if is_high_volume else random.randint(15, 180)
                risk_score = round(random.uniform(0.70, 0.98) if is_high_volume else random.uniform(0.15, 0.65), 2)
                
                if risk_score > 0.85:
                    hotspot = "Critical Hotspot"
                elif risk_score > 0.65:
                    hotspot = "Elevated"
                elif risk_score > 0.40:
                    hotspot = "Moderate"
                else:
                    hotspot = "Low"

                analytics_rows.append({
                    'analytics_id': f"ANL{anl_id}",
                    'district_name': d_name,
                    'month': m,
                    'crime_category': cat,
                    'crime_count': base_count,
                    'risk_score': risk_score,
                    'hotspot_level': hotspot
                })
                anl_id += 1

    df_analytics = pd.DataFrame(analytics_rows)
    df_analytics.to_csv('../output/analytics.csv', index=False)
    print(f"[OK] Created output/analytics.csv with {len(df_analytics):,} monthly district analytics records.\n")

if __name__ == '__main__':
    generate_analytics()

"""
STEP 4: Criminal Network Dataset Generator (50,000+ Relationships)
Generates:
- output/crime_network.csv
"""

import os
import random
import pandas as pd
from tqdm import tqdm

def generate_network(num_records=50000):
    print("==========================================")
    print(f"STEP 4: GENERATING {num_records:,} NETWORK LINKAGE RECORDS")
    print("==========================================")

    random.seed(456)

    # Load Criminals & FIRs
    criminals_path = '../output/criminals.csv'
    firs_path = '../output/firs.csv'

    if not os.path.exists(criminals_path) or not os.path.exists(firs_path):
        raise FileNotFoundError("Prerequisite CSVs missing! Run generate_criminals.py and generate_firs.py first.")

    df_criminals = pd.read_csv(criminals_path)
    df_firs = pd.read_csv(firs_path)

    criminal_ids = df_criminals['criminal_id'].tolist()
    fir_ids = df_firs['fir_id'].tolist()

    relationship_types = [
        "Linked Case", "Associate", "Gang Member", "Financial Connection", "Common Location"
    ]

    network_links = []
    used_pairs = set()

    for _ in tqdm(range(num_records), desc="Generating Network Linkages"):
        # 60% Criminal-to-FIR linkage, 40% Criminal-to-Criminal linkage
        if random.random() > 0.4:
            src = random.choice(criminal_ids)
            tgt = random.choice(fir_ids)
            rel_type = random.choice(["Linked Case", "Financial Connection", "Common Location"])
        else:
            src = random.choice(criminal_ids)
            tgt = random.choice(criminal_ids)
            while tgt == src:
                tgt = random.choice(criminal_ids)
            rel_type = random.choice(["Associate", "Gang Member", "Financial Connection"])

        pair_key = (src, tgt)
        if pair_key in used_pairs:
            continue
        used_pairs.add(pair_key)

        conf_score = round(random.uniform(0.65, 0.99), 2)

        network_links.append({
            'source_id': src,
            'target_id': tgt,
            'relationship_type': rel_type,
            'confidence_score': conf_score
        })

    df_network = pd.DataFrame(network_links)
    df_network.to_csv('../output/crime_network.csv', index=False)
    print(f"[OK] Created output/crime_network.csv with {len(df_network):,} network linkage records.\n")

if __name__ == '__main__':
    generate_network()

import pandas as pd
import os
import yaml
from pathlib import Path
from sklearn.model_selection import train_test_split

ROOT_DIR = Path(__file__).resolve().parent.parent.parent
DATA_DIR = ROOT_DIR / "data"
RAW_DATA_PATH = DATA_DIR / "raw" / "student_profiles.csv"
PROCESSED_DIR = DATA_DIR / "processed"
PARAMS_PATH = ROOT_DIR / "params.yaml"

def load_params():
    if PARAMS_PATH.exists():
        with open(PARAMS_PATH, 'r') as f:
            params = yaml.safe_load(f)
            return params.get("preprocess", {})
    return {}

def preprocess_data():
    params = load_params()
    test_size = params.get("test_size", 0.2)
    seed = params.get("random_state", 42)

    print("Starting preprocessing phase...")
    if not RAW_DATA_PATH.exists():
        raise FileNotFoundError(f"Raw data file not found at {RAW_DATA_PATH}. Run collect_data.py first.")
        
    df = pd.read_csv(RAW_DATA_PATH)
    
    # Simple cleaning: fill na and normalize text columns
    text_cols = ["subjects", "interests", "skills", "location", "medium"]
    for col in text_cols:
        df[col] = df[col].fillna("").astype(str).str.lower().str.strip()
        
    # Fill numerical missing values with median
    df["marks"] = df["marks"].fillna(df["marks"].median())
    df["budget"] = df["budget"].fillna(df["budget"].median())
    df["classLevel"] = df["classLevel"].fillna(10).astype(int)
    
    # Train-test split
    train_df, test_df = train_test_split(df, test_size=test_size, random_state=seed, stratify=df["target_pathway"])
    
    # Save processed CSVs
    os.makedirs(PROCESSED_DIR, exist_ok=True)
    train_df.to_csv(PROCESSED_DIR / "train_profiles.csv", index=False)
    test_df.to_csv(PROCESSED_DIR / "test_profiles.csv", index=False)
    
    print(f"Data Preprocessing Completed.")
    print(f"Training split size: {len(train_df)} rows saved to {PROCESSED_DIR / 'train_profiles.csv'}")
    print(f"Test split size: {len(test_df)} rows saved to {PROCESSED_DIR / 'test_profiles.csv'}")

if __name__ == "__main__":
    preprocess_data()

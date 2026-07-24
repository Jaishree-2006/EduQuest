import pandas as pd
import numpy as np
import os
import yaml
from pathlib import Path

# Paths
ROOT_DIR = Path(__file__).resolve().parent.parent.parent
DATA_DIR = ROOT_DIR / "data"
RAW_DATA_PATH = DATA_DIR / "raw" / "student_profiles.csv"
PARAMS_PATH = ROOT_DIR / "params.yaml"

def load_params():
    if PARAMS_PATH.exists():
        with open(PARAMS_PATH, 'r') as f:
            params = yaml.safe_load(f)
            return params.get("collect", {})
    return {}

def collect_student_data():
    params = load_params()
    num_samples = params.get("num_samples", 1200)
    seed = params.get("random_state", 42)
    
    print(f"Starting data collection phase (samples: {num_samples}, seed: {seed})...")
    np.random.seed(seed)
    
    # Generate student profile fields
    classes = np.random.choice([9, 10, 11, 12], size=num_samples, p=[0.2, 0.2, 0.3, 0.3])
    boards = np.random.choice(["CBSE", "ICSE", "State Board", "IB"], size=num_samples, p=[0.4, 0.2, 0.3, 0.1])
    states = np.random.choice(["Tamil Nadu", "Maharashtra", "Karnataka", "Delhi", "Telangana"], size=num_samples)
    marks = np.random.normal(82, 8, size=num_samples).clip(45, 100)
    
    interests_pool = [
        "AI, coding, machine learning, robotics",
        "web development, javascript, programming, design",
        "biology, medical, surgery, health, doctor",
        "biomedical engineering, prosthetics, human anatomy",
        "economics, finance, accounting, taxation",
        "chartered accountancy, business, auditing",
        "law, corporate legal, constitution, advocacy",
        "fine arts, painting, fashion design, graphic arts"
    ]
    
    skills_pool = [
        "Python, mathematics, logic, problem solving",
        "HTML/CSS, React, coding, team work",
        "scientific analysis, empathy, memorization, first aid",
        "electronics, biomechanics, research, design",
        "analytical thinking, Microsoft Excel, communication",
        "calculation, logic, accounting, ledger planning",
        "debating, critical reading, writing, articulation",
        "drawing, color theory, Adobe Photoshop, creativity"
    ]
    
    subjects_pool = [
        "Maths, Physics, Chemistry, Computer Science",
        "Maths, Physics, Chemistry, Computer Science",
        "Physics, Chemistry, Biology, Biotechnology",
        "Physics, Chemistry, Biology, Maths",
        "Accountancy, Economics, Business Studies, Maths",
        "Accountancy, Economics, Business Studies, Commerce",
        "History, Civics, English Literature, Legal Studies",
        "English, Fine Arts, Design elective, Humanities"
    ]
    
    pathways = [
        "AI & Data Science",
        "Computer Science Engineering",
        "Medicine (MBBS)",
        "Biomedical Engineering",
        "Commerce & Business Analytics",
        "Chartered Accountancy",
        "Law (BA LLB)",
        "Fine Arts & Design"
    ]
    
    indices = np.random.choice(len(pathways), size=num_samples)
    
    collected_interests = [interests_pool[idx] for idx in indices]
    collected_skills = [skills_pool[idx] for idx in indices]
    collected_subjects = [subjects_pool[idx] for idx in indices]
    collected_pathways = [pathways[idx] for idx in indices]
    
    locations = np.random.choice(["Chennai", "Mumbai", "Bangalore", "Delhi", "Pune"], size=num_samples)
    budgets = np.random.uniform(0.5, 4.0, size=num_samples)
    mediums = np.random.choice(["English", "Tamil", "Hindi"], size=num_samples, p=[0.8, 0.1, 0.1])
    
    # Assemble DataFrame
    df = pd.DataFrame({
        "classLevel": classes,
        "board": boards,
        "state": states,
        "marks": np.round(marks, 2),
        "subjects": collected_subjects,
        "interests": collected_interests,
        "skills": collected_skills,
        "location": locations,
        "budget": np.round(budgets, 2),
        "medium": mediums,
        "target_pathway": collected_pathways
    })
    
    # Save CSV
    os.makedirs(RAW_DATA_PATH.parent, exist_ok=True)
    df.to_csv(RAW_DATA_PATH, index=False)
    print(f"Data Collection Completed. Saved {num_samples} samples to: {RAW_DATA_PATH}")

if __name__ == "__main__":
    collect_student_data()

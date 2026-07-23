import os
import csv
from pathlib import Path

import joblib
import numpy as np

# Supabase client import (optional, will raise if not installed)
try:
    from supabase import create_client, Client
except ImportError:
    # supabase-py not installed; raise when used
    Client = None
    def create_client(*args, **kwargs):
        raise ImportError('supabase-py not installed')

MODEL_PATH = Path(__file__).parent / 'model.joblib'
VECT_PATH = Path(__file__).parent / 'vectorizer.joblib'

def save_model(model, vectorizer):
    joblib.dump(model, MODEL_PATH)
    joblib.dump(vectorizer, VECT_PATH)

def load_model():
    if MODEL_PATH.exists() and VECT_PATH.exists():
        model = joblib.load(MODEL_PATH)
        vect = joblib.load(VECT_PATH)
        return model, vect
    return None, None

def prepare_features(vectorizer, profile):
    # profile is a dict-like with keys: interests, skills, subjects, marks, classLevel, budget
    text = ' '.join([
        str(profile.get('interests') or ''),
        str(profile.get('skills') or ''),
        str(profile.get('subjects') or '')
    ]).lower()

    X_text = vectorizer.transform([text])

    marks = float(profile.get('marks') or 0.0)
    try:
        classnum = float(profile.get('classLevel') or 0)
    except Exception:
        classnum = 0.0
    budget = float(profile.get('budget') or 0.0)

    X_num = np.array([[marks, classnum, budget]])
    # concatenate sparse and dense
    from scipy.sparse import hstack
    X = hstack([X_text, X_num])
    return X

# ---------------------------------------------------------------------------
# Supabase dataset synchronization utilities
# ---------------------------------------------------------------------------

def get_supabase_client() -> "Client":
    """Create a Supabase client using environment variables.

    Expected environment variables:
        SUPABASE_URL – Supabase project URL
        SUPABASE_ANON_KEY – public anon key
    """
    url = os.getenv('SUPABASE_URL')
    key = os.getenv('SUPABASE_ANON_KEY')
    if not url or not key:
        raise EnvironmentError('SUPABASE_URL and SUPABASE_ANON_KEY must be set')
    return create_client(url, key)

def ensure_courses_table():
    """Create the 'courses' table in Supabase if it does not exist.
    Uses a simple SQL statement via Supabase's rpc endpoint.
    """
    client = get_supabase_client()
    try:
        client.table('courses').select('id', limit=1).execute()
    except Exception:
        sql = """
        create table if not exists courses (
            id integer primary key,
            title text not null,
            description text,
            category text
        );
        """
        resp = client.rpc('sql', {'query': sql}).execute()
        if resp.error:
            raise RuntimeError(f'Failed to create courses table: {resp.error.message}')

def sync_courses_to_supabase(csv_path: Path = Path(__file__).parent.parent / 'data' / 'courses.csv'):
    """Read the CSV dataset and upsert rows into Supabase 'courses' table.
    CSV columns: id, title, description, category.
    """
    if not csv_path.exists():
        raise FileNotFoundError(f'Dataset not found: {csv_path}')
    client = get_supabase_client()
    rows = []
    with open(csv_path, newline='', encoding='utf-8') as f:
        reader = csv.DictReader(f)
        for row in reader:
            rows.append({
                'id': int(row['id']),
                'title': row['title'],
                'description': row['description'],
                'category': row['category'],
            })
    response = client.table('courses').upsert(rows).execute()
    if response.error:
        raise RuntimeError(f'Supabase upsert error: {response.error.message}')
    return response.data

def sync_dataset_on_startup():
    """Ensure table exists and sync the CSV dataset to Supabase.
    Call this from the application entry point.
    """
    try:
        ensure_courses_table()
        sync_courses_to_supabase()
        print('✅ Courses dataset synced to Supabase')
    except Exception as e:
        print(f'⚠️ Supabase sync failed: {e}')

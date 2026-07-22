import joblib
from pathlib import Path
import numpy as np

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


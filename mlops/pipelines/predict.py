import joblib
import pandas as pd
import numpy as np
from pathlib import Path
from scipy.sparse import hstack

ROOT_DIR = Path(__file__).resolve().parent.parent.parent
MODELS_DIR = ROOT_DIR / "models"
MODEL_PATH = MODELS_DIR / "model.joblib"
VECTORIZER_PATH = MODELS_DIR / "vectorizer.joblib"

def predict_student_pathway(student_profile):
    if not MODEL_PATH.exists() or not VECTORIZER_PATH.exists():
        raise FileNotFoundError("Model or Vectorizer not found in models/ directory. Run train.py first.")
        
    model = joblib.load(MODEL_PATH)
    vectorizer = joblib.load(VECTORIZER_PATH)

    text_features = f"{student_profile.get('interests', '')} {student_profile.get('skills', '')} {student_profile.get('subjects', '')}".lower()
    X_text = vectorizer.transform([text_features])
    X_num = np.array([[student_profile.get('marks', 80.0), student_profile.get('classLevel', 12), student_profile.get('budget', 2.0)]])
    
    X = hstack([X_text, X_num])
    prediction = model.predict(X)[0]
    
    if hasattr(model, 'predict_proba'):
        probs = model.predict_proba(X)[0]
        classes = model.classes_
        confidence = float(np.max(probs))
        top_3 = sorted(zip(classes, probs), key=lambda x: x[1], reverse=True)[:3]
        return prediction, confidence, top_3
        
    return prediction, 1.0, [(prediction, 1.0)]

if __name__ == "__main__":
    sample_student = {
        "classLevel": 12,
        "marks": 92.5,
        "subjects": "Maths, Physics, Chemistry, Computer Science",
        "interests": "AI, coding, machine learning, robotics",
        "skills": "Python, mathematics, logic, problem solving",
        "budget": 3.0
    }
    
    print("Testing EduQuest AI Inference pipeline...")
    predicted_pathway, confidence, top_matches = predict_student_pathway(sample_student)
    print(f"\nStudent Profile: {sample_student['interests']} | Marks: {sample_student['marks']}")
    print(f"Predicted Career Pathway: {predicted_pathway} (Confidence: {confidence*100:.2f}%)")
    print("\nTop 3 Recommended Pathways:")
    for pathway, prob in top_matches:
        print(f"  - {pathway}: {prob*100:.1f}% match")

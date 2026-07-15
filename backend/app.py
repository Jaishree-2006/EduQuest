from fastapi import FastAPI
from pydantic import BaseModel
from fastapi.middleware.cors import CORSMiddleware
from .model_utils import load_model, prepare_features
import numpy as np

app = FastAPI(title="EduQuest API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class Profile(BaseModel):
    classLevel: str | None = None
    board: str | None = None
    state: str | None = None
    marks: float | None = None
    subjects: str | None = None
    interests: str | None = None
    skills: str | None = None
    location: str | None = None

model, vectorizer = load_model()

@app.on_event('startup')
def startup_event():
    global model, vectorizer
    if model is None or vectorizer is None:
        # lazy message: model not trained yet
        print('Model or vectorizer not found. Run backend/train.py to create a model.')


@app.post('/api/analyze')
async def analyze(profile: Profile):
    # If model exists, use it; otherwise return simple rule-based fallback
    if model is not None and vectorizer is not None:
        X = prepare_features(vectorizer, profile.dict())
        probs = model.predict_proba(X)[0]
        classes = model.classes_
        # pick top 3
        idx = np.argsort(probs)[::-1][:3]
        recommendations = []
        for i in idx:
            recommendations.append({
                'title': classes[i],
                'detail': 'Model-based recommendation',
                'confidence': f"{int(probs[i]*100)}%"
            })
        return {'recommendations': recommendations}

    # fallback
    interests = (profile.interests or '').lower()
    recommendations = []
    if any(k in interests for k in ['ai', 'data', 'coding', 'robot', 'ml']):
        recommendations.append({
            'title': 'AI & Data Science',
            'detail': 'Strong fit for programming, mathematics, and innovation-led careers.',
            'confidence': '94%'
        })
    elif any(k in interests for k in ['bio', 'medical', 'doctor', 'biology']):
        recommendations.append({
            'title': 'Medicine / Biomedical Science',
            'detail': 'A great option if you enjoy biology, health sciences, and patient care.',
            'confidence': '93%'
        })
    else:
        recommendations.append({
            'title': 'Commerce & Business Pathway',
            'detail': 'Ideal for students interested in economics, finance, and management.',
            'confidence': '88%'
        })

    recommendations.append({
        'title': 'Recommended Exams',
        'detail': 'JEE Main / State CET / Private University Entrance Tests based on your chosen stream.',
        'confidence': '91%'
    })

    recommendations.append({
        'title': 'College Match',
        'detail': f"Top colleges around {profile.location or 'your region'} with strong placement records.",
        'confidence': '89%'
    })

    recommendations.append({
        'title': 'Roadmap',
        'detail': f"Class {profile.classLevel or ''} to Class 12 focus on {profile.subjects or 'core subjects'}, plus skill building in {profile.skills or 'recommended skills' }.",
        'confidence': '90%'
    })

    return {'recommendations': recommendations}

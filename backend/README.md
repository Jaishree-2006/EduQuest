# EduQuest Backend

This is a minimal FastAPI scaffold for the EduQuest project. It exposes a single POST endpoint `/api/analyze` which returns recommendations. The backend can use a trained ML model saved as `model.joblib` and `vectorizer.joblib`.

Steps:

1. Create a Python virtual environment and install dependencies:

```powershell
cd "c:\Users\jaish\OneDrive\Desktop\EduQuest\backend"
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
```

2. Train a sample model (creates `model.joblib` and `vectorizer.joblib`):

```powershell
python train.py
```

3. Run the API server:

```powershell
uvicorn app:app --reload --port 8001
```

4. Frontend: run `python -m http.server 8000` from project root and open http://127.0.0.1:8000/index.html. The frontend will try `/api/analyze` and then `http://127.0.0.1:8001/api/analyze` as a fallback.

Notes
- `train.py` generates a small synthetic dataset and trains a `RandomForestClassifier`. Replace with real data and a proper training pipeline for production.
- Model files are stored under the `backend/` folder named `model.joblib` and `vectorizer.joblib`.

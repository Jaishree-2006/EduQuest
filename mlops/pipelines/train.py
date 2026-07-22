import pandas as pd
import numpy as np
import joblib
import os
from pathlib import Path
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.ensemble import RandomForestClassifier, GradientBoostingClassifier
from sklearn.metrics import accuracy_score, precision_score, recall_score, f1_score
from scipy.sparse import hstack

# Paths
ROOT_DIR = Path(__file__).resolve().parent.parent.parent
PROCESSED_DIR = ROOT_DIR / "data" / "processed"
BACKEND_DIR = ROOT_DIR / "backend"

def train_and_register():
    print("Starting training & registration phase...")
    train_path = PROCESSED_DIR / "train_profiles.csv"
    test_path = PROCESSED_DIR / "test_profiles.csv"
    
    if not train_path.exists() or not test_path.exists():
        raise FileNotFoundError("Processed train/test files not found. Run preprocess.py first.")
        
    train_df = pd.read_csv(train_path)
    test_df = pd.read_csv(test_path)
    
    # 1. Feature Engineering: Combine text columns
    def combine_text(row):
        return f"{row['interests']} {row['skills']} {row['subjects']}"
        
    train_df['text_features'] = train_df.apply(combine_text, axis=1)
    test_df['text_features'] = test_df.apply(combine_text, axis=1)
    
    # Text vectorization
    vectorizer = TfidfVectorizer(max_features=400, ngram_range=(1, 2))
    X_train_text = vectorizer.fit_transform(train_df['text_features'])
    X_test_text = vectorizer.transform(test_df['text_features'])
    
    # Numerical features
    X_train_num = train_df[['marks', 'classLevel', 'budget']].values
    X_test_num = test_df[['marks', 'classLevel', 'budget']].values
    
    # Combine sparse text features with dense numerical features
    X_train = hstack([X_train_text, X_train_num])
    X_test = hstack([X_test_text, X_test_num])
    
    y_train = train_df['target_pathway'].values
    y_test = test_df['target_pathway'].values
    
    # 2. Train Models
    models = {
        "RandomForest": RandomForestClassifier(n_estimators=100, random_state=42),
        "GradientBoosting": GradientBoostingClassifier(n_estimators=100, learning_rate=0.1, random_state=42)
    }
    
    best_acc = 0
    best_model_name = ""
    best_model = None
    
    for name, clf in models.items():
        print(f"Training {name} Classifier...")
        clf.fit(X_train, y_train)
        preds = clf.predict(X_test)
        
        acc = accuracy_score(y_test, preds)
        prec = precision_score(y_test, preds, average='macro', zero_division=0)
        rec = recall_score(y_test, preds, average='macro', zero_division=0)
        f1 = f1_score(y_test, preds, average='macro', zero_division=0)
        
        print(f"[{name}] Test Accuracy: {acc:.4f} | Precision: {prec:.4f} | Recall: {rec:.4f} | F1: {f1:.4f}")
        
        # Try logging with MLflow
        try:
            import mlflow
            # Ensure an active run
            with mlflow.start_run(run_name=f"EduQuest_{name}"):
                mlflow.log_param("model_type", name)
                mlflow.log_metric("accuracy", acc)
                mlflow.log_metric("precision", prec)
                mlflow.log_metric("recall", rec)
                mlflow.log_metric("f1_score", f1)
                # Register model artifact
                mlflow.sklearn.log_model(clf, "model")
        except Exception:
            pass # MLflow server offline, skip logging
            
        if acc > best_acc:
            best_acc = acc
            best_model_name = name
            best_model = clf
            
    print(f"Best Model Selected: {best_model_name} with Accuracy {best_acc:.4f}")
    
    # 3. Export best model & preprocessor to backend
    os.makedirs(BACKEND_DIR, exist_ok=True)
    joblib.dump(best_model, BACKEND_DIR / "model.joblib")
    joblib.dump(vectorizer, BACKEND_DIR / "vectorizer.joblib")
    
    print(f"Exported model.joblib and vectorizer.joblib to {BACKEND_DIR}")

if __name__ == "__main__":
    train_and_register()

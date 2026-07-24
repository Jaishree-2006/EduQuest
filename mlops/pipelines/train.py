import pandas as pd
import numpy as np
import joblib
import os
import yaml
import matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt
import seaborn as sns
from pathlib import Path
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.ensemble import RandomForestClassifier, GradientBoostingClassifier
from sklearn.metrics import accuracy_score, precision_score, recall_score, f1_score, confusion_matrix
from scipy.sparse import hstack

# Paths
ROOT_DIR = Path(__file__).resolve().parent.parent.parent
PROCESSED_DIR = ROOT_DIR / "data" / "processed"
MODELS_DIR = ROOT_DIR / "models"
BACKEND_DIR = ROOT_DIR / "backend"
PARAMS_PATH = ROOT_DIR / "params.yaml"

def load_params():
    if PARAMS_PATH.exists():
        with open(PARAMS_PATH, 'r') as f:
            return yaml.safe_load(f).get("train", {})
    return {}

def plot_confusion_matrix(y_true, y_pred, labels, output_path):
    cm = confusion_matrix(y_true, y_pred, labels=labels)
    plt.figure(figsize=(10, 8))
    sns.heatmap(cm, annot=True, fmt='d', cmap='Blues', xticklabels=labels, yticklabels=labels)
    plt.title('EduQuest AI - Career Pathway Confusion Matrix')
    plt.xlabel('Predicted Pathway')
    plt.ylabel('True Pathway')
    plt.xticks(rotation=45, ha='right')
    plt.yticks(rotation=0)
    plt.tight_layout()
    plt.savefig(output_path)
    plt.close()

def plot_feature_importance(model, feature_names, output_path, top_n=15):
    if hasattr(model, 'feature_importances_'):
        importances = model.feature_importances_
        indices = np.argsort(importances)[::-1][:top_n]
        top_names = [feature_names[i] for i in indices]
        top_scores = importances[indices]
        
        plt.figure(figsize=(10, 6))
        sns.barplot(x=top_scores, y=top_names, palette='viridis')
        plt.title(f'EduQuest AI - Top {top_n} Feature Importances')
        plt.xlabel('Importance Score')
        plt.ylabel('Feature')
        plt.tight_layout()
        plt.savefig(output_path)
        plt.close()

def train_and_register():
    print("Starting training & registration phase...")
    params = load_params()
    tfidf_max_features = params.get("tfidf_max_features", 400)
    ngram_range = (params.get("ngram_min", 1), params.get("ngram_max", 2))
    rf_params = params.get("models", {}).get("RandomForest", {"n_estimators": 100, "max_depth": 15, "random_state": 42})
    gb_params = params.get("models", {}).get("GradientBoosting", {"n_estimators": 100, "learning_rate": 0.1, "max_depth": 5, "random_state": 42})

    train_path = PROCESSED_DIR / "train_profiles.csv"
    test_path = PROCESSED_DIR / "test_profiles.csv"
    
    if not train_path.exists() or not test_path.exists():
        raise FileNotFoundError("Processed train/test files not found. Run preprocess.py first.")
        
    train_df = pd.read_csv(train_path)
    test_df = pd.read_csv(test_path)
    
    # Feature Engineering
    def combine_text(row):
        return f"{row['interests']} {row['skills']} {row['subjects']}"
        
    train_df['text_features'] = train_df.apply(combine_text, axis=1)
    test_df['text_features'] = test_df.apply(combine_text, axis=1)
    
    vectorizer = TfidfVectorizer(max_features=tfidf_max_features, ngram_range=ngram_range)
    X_train_text = vectorizer.fit_transform(train_df['text_features'])
    X_test_text = vectorizer.transform(test_df['text_features'])
    
    X_train_num = train_df[['marks', 'classLevel', 'budget']].values
    X_test_num = test_df[['marks', 'classLevel', 'budget']].values
    
    X_train = hstack([X_train_text, X_train_num])
    X_test = hstack([X_test_text, X_test_num])
    
    y_train = train_df['target_pathway'].values
    y_test = test_df['target_pathway'].values
    labels = sorted(list(set(y_train)))

    # Feature names
    tfidf_feature_names = [f"tfidf_{name}" for name in vectorizer.get_feature_names_out()]
    num_feature_names = ['marks', 'classLevel', 'budget']
    all_feature_names = tfidf_feature_names + num_feature_names
    
    models = {
        "RandomForest": (RandomForestClassifier(**rf_params), rf_params),
        "GradientBoosting": (GradientBoostingClassifier(**gb_params), gb_params)
    }
    
    best_acc = 0
    best_model_name = ""
    best_model = None

    import mlflow
    import mlflow.sklearn
    
    mlflow.set_experiment("EduQuest AI")
    print("MLflow experiment set to 'EduQuest AI'")

    os.makedirs(MODELS_DIR, exist_ok=True)
    os.makedirs(BACKEND_DIR, exist_ok=True)
    
    for name, (clf, hyperparams) in models.items():
        print(f"\n--- Training {name} Classifier ---")
        with mlflow.start_run(run_name=f"EduQuest_{name}"):
            clf.fit(X_train, y_train)
            preds = clf.predict(X_test)
            
            acc = accuracy_score(y_test, preds)
            prec = precision_score(y_test, preds, average='macro', zero_division=0)
            rec = recall_score(y_test, preds, average='macro', zero_division=0)
            f1 = f1_score(y_test, preds, average='macro', zero_division=0)
            
            print(f"[{name}] Accuracy: {acc:.4f} | Precision: {prec:.4f} | Recall: {rec:.4f} | F1: {f1:.4f}")
            
            # Log params
            mlflow.log_param("algorithm", name)
            mlflow.log_param("tfidf_max_features", tfidf_max_features)
            for k, v in hyperparams.items():
                mlflow.log_param(k, v)
                
            # Log metrics
            mlflow.log_metric("accuracy", acc)
            mlflow.log_metric("precision", prec)
            mlflow.log_metric("recall", rec)
            mlflow.log_metric("f1_score", f1)

            # Generate & Log Artifacts (Plots)
            cm_path = MODELS_DIR / f"confusion_matrix_{name}.png"
            plot_confusion_matrix(y_test, preds, labels, cm_path)
            mlflow.log_artifact(str(cm_path), artifact_path="plots")

            fi_path = MODELS_DIR / f"feature_importance_{name}.png"
            plot_feature_importance(clf, all_feature_names, fi_path)
            mlflow.log_artifact(str(fi_path), artifact_path="plots")

            # Log sklearn model to MLflow
            mlflow.sklearn.log_model(clf, f"model_{name.lower()}")

            if acc > best_acc:
                best_acc = acc
                best_model_name = name
                best_model = clf

    print(f"\nBest Selected Model: {best_model_name} (Accuracy: {best_acc:.4f})")
    
    # Save model and vectorizer
    joblib.dump(best_model, MODELS_DIR / "model.joblib")
    joblib.dump(vectorizer, MODELS_DIR / "vectorizer.joblib")
    
    joblib.dump(best_model, BACKEND_DIR / "model.joblib")
    joblib.dump(vectorizer, BACKEND_DIR / "vectorizer.joblib")
    
    print(f"Model and Vectorizer saved to {MODELS_DIR} and {BACKEND_DIR}")

if __name__ == "__main__":
    train_and_register()

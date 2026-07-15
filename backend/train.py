"""
Train a simple RandomForest model on a small synthetic dataset and save model + vectorizer.
This creates `model.joblib` and `vectorizer.joblib` in the backend folder.
"""
from sklearn.ensemble import RandomForestClassifier
from sklearn.feature_extraction.text import TfidfVectorizer
import joblib
import numpy as np
from pathlib import Path

HERE = Path(__file__).parent

def make_synthetic_dataset():
    # Simple synthetic examples mapping interests/subjects -> pathway
    examples = []
    labels = []

    examples += ["ai machine learning coding python" for _ in range(40)]
    labels += ["AI & Data Science" for _ in range(40)]

    examples += ["biology chemistry human health medical" for _ in range(30)]
    labels += ["Medicine / Biomedical" for _ in range(30)]

    examples += ["economics accounting business commerce" for _ in range(30)]
    labels += ["Commerce & Business" for _ in range(30)]

    # Add some noisy variations
    examples += ["python robotics math" for _ in range(10)]
    labels += ["AI & Data Science" for _ in range(10)]

    marks = np.concatenate([
        np.random.normal(88, 4, 40),
        np.random.normal(85, 5, 30),
        np.random.normal(75, 6, 30),
        np.random.normal(82, 5, 10),
    ]).clip(0,100)

    classLevels = np.random.choice([9,10,11,12], size=len(examples))

    texts = [examples[i] for i in range(len(examples))]
    return texts, marks, classLevels, labels

def train_and_save():
    texts, marks, classLevels, labels = make_synthetic_dataset()

    vectorizer = TfidfVectorizer(ngram_range=(1,2), max_features=500)
    X_text = vectorizer.fit_transform(texts)
    X_num = np.vstack([marks, classLevels]).T

    from scipy.sparse import hstack
    X = hstack([X_text, X_num])

    clf = RandomForestClassifier(n_estimators=150, random_state=42)
    clf.fit(X, labels)

    joblib.dump(clf, HERE / 'model.joblib')
    joblib.dump(vectorizer, HERE / 'vectorizer.joblib')
    print('Saved model.joblib and vectorizer.joblib')

if __name__ == '__main__':
    train_and_save()

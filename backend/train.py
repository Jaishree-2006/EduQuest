"""
Train a simple RandomForest model on a small synthetic dataset and save model + vectorizer.
This creates `model.joblib` and `vectorizer.joblib` in the backend folder.
"""
from sklearn.ensemble import RandomForestClassifier
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.model_selection import train_test_split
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
    ]).clip(0, 100)

    class_levels = np.random.choice([9, 10, 11, 12], size=len(examples))

    texts = [examples[i] for i in range(len(examples))]
    return texts, marks, class_levels, labels


def preprocess_and_split(texts, marks, class_levels, labels, test_size=0.2, random_state=42):
    train_texts, test_texts, train_marks, test_marks, train_class_levels, test_class_levels, y_train, y_test = train_test_split(
        texts,
        marks,
        class_levels,
        labels,
        test_size=test_size,
        random_state=random_state,
        stratify=labels,
    )

    vectorizer = TfidfVectorizer(ngram_range=(1, 2), max_features=500)
    X_train_text = vectorizer.fit_transform(train_texts)
    X_test_text = vectorizer.transform(test_texts)

    X_train_num = np.column_stack([train_marks, train_class_levels])
    X_test_num = np.column_stack([test_marks, test_class_levels])

    from scipy.sparse import hstack

    X_train = hstack([X_train_text, X_train_num])
    X_test = hstack([X_test_text, X_test_num])

    return X_train, X_test, y_train, y_test, vectorizer


def train_and_save():
    texts, marks, class_levels, labels = make_synthetic_dataset()
    X_train, X_test, y_train, y_test, vectorizer = preprocess_and_split(
        texts,
        marks,
        class_levels,
        labels,
        test_size=0.2,
    )

    clf = RandomForestClassifier(n_estimators=150, random_state=42)
    clf.fit(X_train, y_train)

    train_score = clf.score(X_train, y_train)
    test_score = clf.score(X_test, y_test)

    joblib.dump(clf, HERE / 'model.joblib')
    joblib.dump(vectorizer, HERE / 'vectorizer.joblib')
    print(f'Saved model.joblib and vectorizer.joblib')
    print(f'Train accuracy: {train_score:.3f}')
    print(f'Test accuracy: {test_score:.3f}')


if __name__ == '__main__':
    train_and_save()

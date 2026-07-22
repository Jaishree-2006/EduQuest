import unittest
from pathlib import Path
import sys

sys.path.append(str(Path(__file__).resolve().parent))

from train import make_synthetic_dataset, preprocess_and_split


class TrainPipelineTests(unittest.TestCase):
    def test_split_and_preprocess_shape(self):
        texts, marks, class_levels, labels = make_synthetic_dataset()

        X_train, X_test, y_train, y_test, vectorizer = preprocess_and_split(
            texts,
            marks,
            class_levels,
            labels,
            test_size=0.2,
            random_state=42,
        )

        self.assertEqual(X_train.shape[0] + X_test.shape[0], len(labels))
        self.assertEqual(len(y_train) + len(y_test), len(labels))
        self.assertEqual(X_train.shape[0], int(len(labels) * 0.8))
        self.assertGreater(X_train.shape[1], 0)
        self.assertTrue(vectorizer.vocabulary_)


if __name__ == '__main__':
    unittest.main()

import json
from pathlib import Path

DATA_PATH = Path(__file__).with_name('college_dataset.json')


def test_dataset_contains_expected_fields():
    with DATA_PATH.open(encoding='utf-8') as fh:
        data = json.load(fh)

    assert len(data) >= 8
    first = data[0]
    assert {'id', 'name', 'city', 'state', 'cutoff_percent', 'fees_per_year'}.issubset(first.keys())

import json
import sys
from pathlib import Path

DATA_PATH = Path(__file__).with_name('college_dataset.json')
sys.path.append(str(Path(__file__).resolve().parent))


def test_dataset_contains_expected_fields():
    with DATA_PATH.open(encoding='utf-8') as fh:
        data = json.load(fh)

    assert len(data) >= 12
    first = data[0]
    assert {'id', 'name', 'city', 'state', 'cutoff_percent', 'fees_per_year'}.issubset(first.keys())


def test_nearby_recommendations_include_extra_dataset_entries():
    from college_data import get_nearby_colleges

    results = get_nearby_colleges('Chennai', 'Tamil Nadu', stream='Engineering', marks=88, budget=2.5)

    assert any(item['id'] == 'psg-tech' for item in results)

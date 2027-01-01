# Run: pytest test_age.py
import pytest


def is_working_age(age: int) -> bool:
    if age < 0:
        raise ValueError(f"age must be >= 0, got {age}")
    return 18 <= age <= 65


CASES = [(17, False), (18, True), (65, True), (66, False)]


@pytest.mark.parametrize("age, expected", CASES)
def test_boundaries(age, expected):
    assert is_working_age(age) is expected


def test_negative_age_is_refused():
    with pytest.raises(ValueError):
        is_working_age(-1)

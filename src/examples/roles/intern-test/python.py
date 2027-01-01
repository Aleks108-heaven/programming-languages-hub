import pytest
from pricing import discount

@pytest.mark.parametrize("age, expected", [
    (17, 0),    # just below the boundary
    (18, 10),   # on the boundary
    (65, 10),   # on the boundary
    (66, 20),   # just above
])
def test_discount_by_age(age, expected):
    assert discount(age) == expected

def test_negative_age_is_rejected():
    with pytest.raises(ValueError):
        discount(-1)

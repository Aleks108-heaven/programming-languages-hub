from hypothesis import given, strategies as st

def dedupe(items: list[int]) -> list[int]:
    return list(dict.fromkeys(items))   # keeps the first occurrence, in order

@given(st.lists(st.integers()))
def test_dedupe_properties(items):
    result = dedupe(items)
    assert len(result) == len(set(items))                  # no duplicates left
    assert set(result) == set(items)                       # nothing lost
    assert result == sorted(set(items), key=items.index)   # original order kept

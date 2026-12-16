import itertools

import pytest

from calmify.engine import combine_positive


def test_empty_is_zero():
    assert combine_positive([]) == 0.0


def test_single_value_is_unchanged():
    assert combine_positive([0.9]) == 0.9


def test_two_values_follow_formula():
    # 0.9 + 0.8 * (1 - 0.9) = 0.98
    assert combine_positive([0.9, 0.8]) == pytest.approx(0.98)


def test_order_does_not_matter_for_positive_evidence():
    values = [0.9, 0.5, 0.75, 0.3]
    expected = combine_positive(values)
    for perm in itertools.permutations(values):
        assert combine_positive(perm) == pytest.approx(expected)


def test_result_stays_within_unit_interval():
    assert 0.0 <= combine_positive([1.0, 1.0, 0.99, 0.5]) <= 1.0

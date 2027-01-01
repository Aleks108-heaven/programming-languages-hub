def is_working_age(age: int) -> bool:
    if age < 0:
        raise ValueError(f"age must be >= 0, got {age}")
    return 18 <= age <= 65

print(is_working_age(18), is_working_age(66))  # True False

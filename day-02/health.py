def is_healthy(status_code: int) -> bool:
    """Check whether an HTTP status code indicates a healthy response."""

    return status_code >= 200


if __name__ == "__main__":
    result = is_healthy(200)

    print("Application is healthy:", result)
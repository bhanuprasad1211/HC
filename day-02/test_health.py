from health import is_healthy


def test_successful_response():
    assert is_healthy(200) is True


def test_server_error_response():
    assert is_healthy(503) is False
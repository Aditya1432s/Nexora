
import json
import logging
import sys

from app.core.logging_config import JSONFormatter


def test_json_formatter_includes_structured_fields():
    formatter = JSONFormatter()

    record = logging.LogRecord(
        name="nexora",
        level=logging.INFO,
        pathname=__file__,
        lineno=10,
        msg="Request completed",
        args=(),
        exc_info=None,
    )

    record.event = "request_completed"
    record.http_method = "GET"
    record.http_path = "/health"
    record.status_code = 200
    record.duration_ms = 12.5

    result = json.loads(formatter.format(record))

    assert result["level"] == "INFO"
    assert result["logger"] == "nexora"
    assert result["message"] == "Request completed"
    assert result["event"] == "request_completed"
    assert result["http_method"] == "GET"
    assert result["http_path"] == "/health"
    assert result["status_code"] == 200
    assert result["duration_ms"] == 12.5
    assert "timestamp" in result


def test_json_formatter_includes_exception_traceback():
    formatter = JSONFormatter()

    try:
        raise ValueError("Test exception")
    except ValueError:
        exc_info = sys.exc_info()

    record = logging.LogRecord(
        name="nexora",
        level=logging.ERROR,
        pathname=__file__,
        lineno=40,
        msg="Request failed",
        args=(),
        exc_info=exc_info,
    )

    record.event = "request_failed"
    record.error_type = "ValueError"

    result = json.loads(formatter.format(record))

    assert result["level"] == "ERROR"
    assert result["event"] == "request_failed"
    assert result["error_type"] == "ValueError"
    assert "exception" in result
    assert "ValueError: Test exception" in result["exception"]

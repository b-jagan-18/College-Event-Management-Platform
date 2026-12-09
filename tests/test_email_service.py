"""EmailService tests with a fake SMTP server (no network access)."""

import smtplib

import pytest

from app.core.config import settings
from app.services.email_service import EmailService


class FakeSMTP:
    instances = []

    def __init__(self, host, port):
        self.host, self.port = host, port
        self.sent = []
        self.logged_in = None
        FakeSMTP.instances.append(self)

    def __enter__(self):
        return self

    def __exit__(self, *exc):
        return False

    def starttls(self):
        self.tls = True

    def login(self, user, password):
        self.logged_in = (user, password)

    def sendmail(self, sender, recipient, message):
        self.sent.append((sender, recipient, message))


@pytest.fixture()
def email_configured(monkeypatch):
    monkeypatch.setattr(settings, "EMAIL_ADDRESS", "events@college.com")
    monkeypatch.setattr(settings, "EMAIL_PASSWORD", "app-password")
    FakeSMTP.instances = []
    monkeypatch.setattr(smtplib, "SMTP", FakeSMTP)


def test_email_is_skipped_when_not_configured(monkeypatch):
    monkeypatch.setattr(settings, "EMAIL_ADDRESS", "")

    def must_not_connect(*args, **kwargs):
        raise AssertionError("SMTP should not be used when email is not configured")

    monkeypatch.setattr(smtplib, "SMTP", must_not_connect)
    assert EmailService.send_email("a@test.com", "Hi", "<p>Hi</p>") is False


def test_email_is_sent_with_attachment(email_configured, tmp_path):
    attachment = tmp_path / "ticket.pdf"
    attachment.write_bytes(b"%PDF-1.4 fake")

    ok = EmailService.send_email(
        "student@test.com", "Your Ticket", "<p>See attached</p>", [str(attachment)]
    )

    assert ok is True
    smtp = FakeSMTP.instances[0]
    assert (smtp.host, smtp.port) == (settings.SMTP_SERVER, settings.SMTP_PORT)
    assert smtp.logged_in == ("events@college.com", "app-password")
    sender, recipient, message = smtp.sent[0]
    assert recipient == "student@test.com"
    assert "Subject: Your Ticket" in message
    assert 'filename="ticket.pdf"' in message


def test_missing_attachment_is_ignored(email_configured):
    assert EmailService.send_email("s@test.com", "Hi", "<p>Hi</p>", ["missing.pdf"]) is True
    assert 'filename="missing.pdf"' not in FakeSMTP.instances[0].sent[0][2]


def test_smtp_failure_returns_false(email_configured, monkeypatch):
    class BrokenSMTP(FakeSMTP):
        def login(self, user, password):
            raise smtplib.SMTPAuthenticationError(535, b"bad credentials")

    monkeypatch.setattr(smtplib, "SMTP", BrokenSMTP)
    assert EmailService.send_email("s@test.com", "Hi", "<p>Hi</p>") is False

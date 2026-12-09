from app.core.logger import logger
from app.core.template_engine import render_template
from app.services.email_service import EmailService


class NotificationService:
    """
    Sends user-facing emails.

    Notifications are best-effort: a mail-server problem is logged and never
    breaks the request that triggered it.
    """

    @staticmethod
    def _send(recipient: str, subject: str, html: str, attachments=None) -> bool:
        try:
            return EmailService.send_email(
                recipient=recipient,
                subject=subject,
                html_content=html,
                attachments=attachments,
            )
        except Exception:
            logger.exception("Notification '%s' to %s failed", subject, recipient)
            return False

    # =====================================================
    # Welcome Email
    # =====================================================

    @staticmethod
    def send_welcome_email(
        recipient: str,
        name: str
    ) -> bool:

        html = render_template(
            "welcome.html",
            name=name
        )

        return NotificationService._send(
            recipient,
            "Welcome to College Event Management Platform",
            html,
        )

    # =====================================================
    # Ticket Email
    # =====================================================

    @staticmethod
    def send_ticket_email(
        recipient: str,
        name: str,
        event_name: str,
        pdf_path: str
    ) -> bool:

        html = render_template(
            "ticket.html",
            name=name,
            event_name=event_name
        )

        return NotificationService._send(
            recipient,
            f"Your Ticket for {event_name}",
            html,
            attachments=[pdf_path],
        )

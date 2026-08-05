from app.core.template_engine import render_template
from app.services.email_service import EmailService


class NotificationService:

    # =====================================================
    # Welcome Email
    # =====================================================

    @staticmethod
    def send_welcome_email(
        recipient: str,
        name: str
    ) -> None:

        html = render_template(
            "welcome.html",
            name=name
        )

        EmailService.send_email(
            recipient=recipient,
            subject="Welcome to College Event Management Platform",
            html_content=html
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
    ) -> None:

        html = render_template(
            "ticket.html",
            name=name,
            event_name=event_name
        )

        EmailService.send_email(
            recipient=recipient,
            subject=f"Your Ticket for {event_name}",
            html_content=html,
            attachments=[pdf_path]
        )
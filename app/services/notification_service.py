from app.core.template_engine import render_template
from app.services.email_service import EmailService


class NotificationService:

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
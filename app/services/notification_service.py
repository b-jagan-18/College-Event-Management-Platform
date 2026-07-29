from pathlib import Path

from app.services.email_service import EmailService


class NotificationService:

    TEMPLATE_DIR = Path("app/templates")

    @staticmethod
    def load_template(filename: str) -> str:

        template_path = NotificationService.TEMPLATE_DIR / filename

        with open(
            template_path,
            "r",
            encoding="utf-8"
        ) as file:

            return file.read()

    @staticmethod
    def send_welcome_email(
        recipient: str,
        name: str
    ):

        html = NotificationService.load_template(
            "welcome.html"
        )

        html = html.replace(
            "{{name}}",
            name
        )

        EmailService.send_email(
            recipient=recipient,
            subject="Welcome to College Event Management Platform",
            html_content=html,
        )
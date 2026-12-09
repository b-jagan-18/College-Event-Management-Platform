import os
import smtplib

from email.mime.application import MIMEApplication
from email.mime.multipart import MIMEMultipart
from email.mime.text import MIMEText

from app.core.config import settings
from app.core.logger import logger


class EmailService:

    @staticmethod
    def send_email(
        recipient: str,
        subject: str,
        html_content: str,
        attachments: list[str] | None = None,
    ) -> bool:

        if not settings.email_enabled:
            logger.info(
                "Email not configured; skipping '%s' to %s",
                subject,
                recipient
            )
            return False

        message = MIMEMultipart("mixed")

        message["Subject"] = subject
        message["From"] = settings.EMAIL_ADDRESS
        message["To"] = recipient

        message.attach(
            MIMEText(html_content, "html")
        )

        # ==========================================
        # Attach Files
        # ==========================================

        if attachments:

            for file_path in attachments:

                if not os.path.exists(file_path):
                    continue

                with open(file_path, "rb") as file:

                    attachment = MIMEApplication(
                        file.read(),
                        Name=os.path.basename(file_path)
                    )

                attachment[
                    "Content-Disposition"
                ] = (
                    f'attachment; filename="{os.path.basename(file_path)}"'
                )

                message.attach(attachment)

        try:

            with smtplib.SMTP(
                settings.SMTP_SERVER,
                settings.SMTP_PORT
            ) as smtp:

                smtp.starttls()

                smtp.login(
                    settings.EMAIL_ADDRESS,
                    settings.EMAIL_PASSWORD
                )

                smtp.sendmail(
                    settings.EMAIL_ADDRESS,
                    recipient,
                    message.as_string()
                )

            logger.info(
                "Email sent successfully to %s",
                recipient
            )

            return True

        except Exception:

            logger.exception(
                "Failed sending email to %s",
                recipient
            )

            return False
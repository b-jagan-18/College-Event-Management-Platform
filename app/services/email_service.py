import smtplib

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
    ) -> bool:

        message = MIMEMultipart("alternative")

        message["Subject"] = subject
        message["From"] = settings.EMAIL_ADDRESS
        message["To"] = recipient

        message.attach(
            MIMEText(html_content, "html")
        )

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
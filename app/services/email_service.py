import smtplib

from email.mime.multipart import MIMEMultipart
from email.mime.text import MIMEText

from app.core.config import settings
from app.core.logger import logger


class EmailService:
    """
    Service responsible for sending emails.
    """

    @staticmethod
    def send_email(
        recipient: str,
        subject: str,
        html_content: str,
    ) -> bool:
        """
        Generic email sender.
        Returns True if email is sent successfully,
        otherwise returns False.
        """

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
                "Failed to send email to %s",
                recipient
            )

            return False

    @staticmethod
    def send_welcome_email(
        recipient: str,
        name: str,
    ) -> bool:
        """
        Sends a welcome email after user registration.
        """

        html = f"""
        <!DOCTYPE html>

        <html>

        <head>
            <meta charset="UTF-8">

            <title>Welcome</title>
        </head>

        <body
            style="
                font-family: Arial, Helvetica, sans-serif;
                background-color: #f4f4f4;
                margin: 0;
                padding: 30px;
            "
        >

            <div
                style="
                    max-width: 650px;
                    margin: auto;
                    background: white;
                    border-radius: 10px;
                    padding: 40px;
                    box-shadow: 0 2px 10px rgba(0,0,0,0.1);
                "
            >

                <h2 style="color:#0B72E7;">
                    🎉 Welcome to College Event Management Platform
                </h2>

                <p>
                    Hello <strong>{name}</strong>,
                </p>

                <p>
                    Thank you for registering on our platform.
                </p>

                <p>
                    We are excited to have you with us.
                </p>

                <p>
                    You can now explore upcoming college events,
                    register for workshops,
                    participate in competitions,
                    and stay updated with campus activities.
                </p>

                <hr>

                <p>
                    Best Regards,
                    <br>
                    <strong>College Event Management Team</strong>
                </p>

            </div>

        </body>

        </html>
        """

        return EmailService.send_email(
            recipient=recipient,
            subject="Welcome to College Event Management Platform",
            html_content=html,
        )
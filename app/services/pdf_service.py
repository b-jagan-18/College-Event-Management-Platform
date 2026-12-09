import os
from datetime import datetime

from reportlab.lib import colors
from reportlab.lib.enums import TA_CENTER
from reportlab.lib.styles import getSampleStyleSheet
from reportlab.lib.units import inch
from reportlab.platypus import (
    Image,
    Paragraph,
    SimpleDocTemplate,
    Spacer,
    Table,
    TableStyle,
)


class PDFService:
    """
    Service responsible for generating
    professional PDF event tickets.
    """

    PDF_FOLDER = "uploads/tickets"

    @staticmethod
    def generate_ticket(
        registration,
        event,
        user
    ) -> str:

        os.makedirs(
            PDFService.PDF_FOLDER,
            exist_ok=True
        )

        pdf_path = os.path.join(
            PDFService.PDF_FOLDER,
            f"{registration.ticket_id}.pdf"
        )

        doc = SimpleDocTemplate(
            pdf_path,
            rightMargin=40,
            leftMargin=40,
            topMargin=40,
            bottomMargin=40,
        )

        styles = getSampleStyleSheet()

        title_style = styles["Heading1"]
        title_style.alignment = TA_CENTER
        title_style.textColor = colors.darkblue

        heading_style = styles["Heading2"]
        heading_style.textColor = colors.darkblue

        normal_style = styles["BodyText"]

        elements = []

        # =====================================================
        # Header
        # =====================================================

        elements.append(
            Paragraph(
                "<b>IIT HYDERABAD</b>",
                title_style
            )
        )

        elements.append(
            Paragraph(
                "College Event Management Platform",
                heading_style
            )
        )

        elements.append(
            Spacer(
                1,
                0.30 * inch
            )
        )

        # =====================================================
        # Event Poster (Optional)
        # =====================================================

        if (
            event.poster_url
            and os.path.exists(event.poster_url)
        ):

            poster = Image(
                event.poster_url,
                width=4 * inch,
                height=2.5 * inch
            )

            poster.hAlign = "CENTER"

            elements.append(poster)

            elements.append(
                Spacer(
                    1,
                    0.25 * inch
                )
            )

        # =====================================================
        # Event Details
        # =====================================================

        event_table = Table([
            ["Event", event.title],
            ["Category", event.category],
            ["Venue", event.venue],
            ["Date", event.date.strftime("%d %b %Y")],
            ["Time", event.time.strftime("%I:%M %p")],
        ])

        event_table.setStyle(
            TableStyle([
                ("GRID", (0, 0), (-1, -1), 0.5, colors.grey),
                ("BACKGROUND", (0, 0), (0, -1), colors.lightblue),
                ("BOTTOMPADDING", (0, 0), (-1, -1), 8),
            ])
        )

        elements.append(event_table)

        elements.append(
            Spacer(
                1,
                0.30 * inch
            )
        )

        # =====================================================
        # Participant Details
        # =====================================================

        participant_table = Table([
            ["Participant", user.name],
            ["Email", user.email],
            ["Ticket ID", registration.ticket_id],
            ["Status", registration.status],
        ])

        participant_table.setStyle(
            TableStyle([
                ("GRID", (0, 0), (-1, -1), 0.5, colors.grey),
                ("BACKGROUND", (0, 0), (0, -1), colors.beige),
                ("BOTTOMPADDING", (0, 0), (-1, -1), 8),
            ])
        )

        elements.append(participant_table)

        elements.append(
            Spacer(
                1,
                0.35 * inch
            )
        )

        # =====================================================
        # QR Code
        # =====================================================

        if (
            registration.qr_code_path
            and os.path.exists(
                registration.qr_code_path
            )
        ):

            elements.append(
                Paragraph(
                    "<b>QR CODE</b>",
                    heading_style
                )
            )

            elements.append(
                Spacer(
                    1,
                    0.15 * inch
                )
            )

            qr_image = Image(
                registration.qr_code_path,
                width=2.5 * inch,
                height=2.5 * inch
            )

            qr_image.hAlign = "CENTER"

            elements.append(qr_image)

            elements.append(
                Spacer(
                    1,
                    0.25 * inch
                )
            )

        # =====================================================
        # Ticket Information
        # =====================================================

        ticket_table = Table([
            ["Ticket ID", registration.ticket_id],
            [
                "Generated On",
                datetime.now().strftime(
                    "%d %b %Y %I:%M %p"
                )
            ]
        ])

        ticket_table.setStyle(
            TableStyle([
                ("GRID", (0, 0), (-1, -1), 0.5, colors.grey),
                ("BACKGROUND", (0, 0), (0, -1), colors.lightgrey),
                ("BOTTOMPADDING", (0, 0), (-1, -1), 8),
            ])
        )

        elements.append(ticket_table)

        elements.append(
            Spacer(
                1,
                0.35 * inch
            )
        )

        # =====================================================
        # Footer
        # =====================================================

        footer = Paragraph(
            """
            <para align='center'>
            <b>Thank you for registering!</b><br/><br/>

            Please present this ticket during check-in.<br/>

            This ticket is valid for one participant only.<br/>

            This ticket is non-transferable.<br/>

            Entry is subject to institute rules.<br/><br/>

            <font size='9' color='grey'>
            IIT Hyderabad • College Event Management Platform
            </font>

            </para>
            """,
            normal_style
        )

        elements.append(footer)

        doc.build(elements)

        return pdf_path.replace("\\", "/")
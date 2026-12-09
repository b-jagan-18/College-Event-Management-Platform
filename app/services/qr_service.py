import os
import uuid

import qrcode


class QRService:
    """
    Service responsible for generating QR codes.
    """

    QR_FOLDER = "uploads/qrcodes"

    @staticmethod
    def generate_qr(data: str) -> str:
        """
        Generate a QR code.

        Args:
            data: Ticket ID or encoded string.

        Returns:
            Path to generated QR image.
        """

        os.makedirs(
            QRService.QR_FOLDER,
            exist_ok=True
        )

        filename = f"{uuid.uuid4()}.png"

        file_path = os.path.join(
            QRService.QR_FOLDER,
            filename
        )

        qr = qrcode.QRCode(
            version=None,
            error_correction=qrcode.constants.ERROR_CORRECT_H,
            box_size=12,
            border=4
        )

        qr.add_data(data)
        qr.make(fit=True)

        image = qr.make_image(
            fill_color="black",
            back_color="white"
        ).convert("RGB")

        image.save(file_path)

        return file_path.replace("\\", "/")
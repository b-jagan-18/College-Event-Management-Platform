from app.services.qr_service import QRService

path = QRService.generate_qr(
    "Ticket ID: IITH-000001"
)

print(path)
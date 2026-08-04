import uuid


class TicketService:
    """
    Handles ticket generation.
    """

    PREFIX = "IITH"

    @staticmethod
    def generate_ticket_id() -> str:
        """
        Generates a unique ticket ID.
        Example:
        IITH-8A3F9B1C
        """
        return f"{TicketService.PREFIX}-{uuid.uuid4().hex[:8].upper()}"
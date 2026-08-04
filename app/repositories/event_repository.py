from sqlalchemy.orm import Session

from app.models.event import Event


class EventRepository:

    @staticmethod
    def get_by_id(
        db: Session,
        event_id: int
    ) -> Event | None:
        return (
            db.query(Event)
            .filter(Event.id == event_id)
            .first()
        )

    @staticmethod
    def create(
        db: Session,
        event: Event
    ) -> Event:

        db.add(event)

        db.commit()

        db.refresh(event)

        return event

    @staticmethod
    def delete(
        db: Session,
        event: Event
    ):

        db.delete(event)

        db.commit()
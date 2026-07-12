from sqlalchemy import select
from sqlalchemy.orm import Session, joinedload
from app.modules.trips.models import Trip

class TripCRUD:
    @staticmethod
    def get_by_id(db: Session, trip_id: int) -> Trip | None:
        return db.get(Trip, trip_id)

    @staticmethod
    def create(db: Session, trip: Trip) -> Trip:
        db.add(trip)
        return trip

    @staticmethod
    def get_all_with_relations(db: Session) -> list[Trip]:
        """Fetches all trips while eagerly loading linked vehicle and driver records."""
        statement = select(Trip).options(
            joinedload(Trip.vehicle),
            joinedload(Trip.driver)
        )
        return list(db.execute(statement).scalars().all())

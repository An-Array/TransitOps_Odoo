from sqlalchemy import select
from sqlalchemy.orm import Session, joinedload
from app.modules.trips.models import Trip

class TripCRUD:
    @staticmethod
    def get_by_id(db: Session, trip_id: int) -> Trip | None:
        return db.get(Trip, trip_id)

    @staticmethod
    def create(db: Session, db_trip: Trip) -> Trip:
        db.add(db_trip)
        db.commit()
        db.refresh(db_trip)
        return db_trip

    @staticmethod
    def get_all_with_relations(db: Session) -> list[Trip]:
        statement = select(Trip).options(joinedload(Trip.vehicle), joinedload(Trip.driver))
        return list(db.execute(statement).scalars().all())
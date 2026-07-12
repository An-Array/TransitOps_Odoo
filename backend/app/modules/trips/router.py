from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session
from sqlalchemy import select
from app.core.database import get_db
from app.core.enums import UserRole
from app.core.dependencies import require_role
from app.modules.trips.models import Trip
from app.modules.trips.schemas import TripCreate, TripResponse, TripCompleteInput
from app.modules.trips.services import DispatchEngine

router = APIRouter(tags=["Trips Execution Hub"])

@router.post("/dispatch", response_model=TripResponse, status_code=status.HTTP_201_CREATED)
def dispatch_fleet_trip(
    trip_in: TripCreate, db: Session = Depends(get_db),
    current_user = Depends(require_role(UserRole.DISPATCHER, UserRole.FLEET_MANAGER))
):
    return DispatchEngine.process_dispatch(db, trip_in)

@router.put("/{id}/complete", response_model=TripResponse)
def complete_active_trip(
    id: int, complete_in: TripCompleteInput, db: Session = Depends(get_db),
    current_user = Depends(require_role(UserRole.DISPATCHER, UserRole.FLEET_MANAGER))
):
    """FIXED GAP: Finalizes trip and records hard operational revenue metrics."""
    return DispatchEngine.complete_trip(db, id, complete_in)

@router.put("/{id}/cancel", response_model=TripResponse)
def cancel_active_trip(
    id: int, db: Session = Depends(get_db),
    current_user = Depends(require_role(UserRole.DISPATCHER, UserRole.FLEET_MANAGER))
):
    """FIXED GAP: Aborts trip tracking assignment state adjustments."""
    return DispatchEngine.cancel_trip(db, id)

@router.get("/", response_model=list[TripResponse])
def get_all_trips(
    db: Session = Depends(get_db),
    current_user = Depends(require_role(UserRole.DISPATCHER, UserRole.FLEET_MANAGER, UserRole.FINANCIAL_ANALYST))
):
    """FIXED GAP: Exposes complete historical registry logs feed to compile dashboard UI widgets."""
    return list(db.execute(select(Trip)).scalars().all())

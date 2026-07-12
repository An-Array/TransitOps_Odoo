# 1. Load the single, global declarative base engine tracker
from app.core.database import Base

# 2. Tell Python to load the explicit model table files across your TransitOps modules
from app.modules.users.models import User
from app.modules.vehicles.models import Vehicle
from app.modules.drivers.models import Driver
from app.modules.trips.models import Trip
from app.modules.maintenance.models import MaintenanceLog
from app.modules.financials.models import FuelLog, Expense

# 3. Export them cleanly as an index reference bundle
__all__ = [
    "Base",
    "User",
    "Vehicle",
    "Driver",
    "Trip",
    "MaintenanceLog",
    "FuelLog",
    "Expense"
]

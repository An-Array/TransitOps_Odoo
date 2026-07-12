import sys
from datetime import date, timedelta
from sqlalchemy.orm import Session
from pwdlib import PasswordHash

# Import your DB session and models (adjust paths if your structure differs slightly)
from app.core.database import SessionLocal
from app.core.enums import VehicleStatus, DriverStatus, TripStatus, ExpenseType
from app.modules.users.models import User
from app.modules.vehicles.models import Vehicle
from app.modules.drivers.models import Driver
from app.modules.trips.models import Trip
from app.modules.maintenance.models import MaintenanceLog
from app.modules.financials.models import FuelLog, Expense

# Updated to use your project's exact pwdlib implementation
password_engine = PasswordHash.recommended()

def get_password_hash(password: str) -> str:
    return password_engine.hash(password)

def seed_database():
    db: Session = SessionLocal()

    try:
        print("🌱 Starting database seed...")

# 1. SEED USERS (Smart Insert)
        user_data = [
            {"email": "Manager@00.com", "password": "Manager@00", "role": "Fleet Manager"},
            {"email": "Dispatcher@00.com", "password": "Dispatcher@00", "role": "Dispatcher"},
            {"email": "Safety@00.com", "password": "Safety@00", "role": "Safety Officer"},
            {"email": "Finance@00.com", "password": "Finance@00", "role": "Financial Analyst"},
        ]

        print("Checking user accounts...")
        for ud in user_data:
            existing_user = db.query(User).filter_by(email=ud["email"]).first()
            if not existing_user:
                new_user = User(
                    email=ud["email"], 
                    password_hash=get_password_hash(ud["password"]), 
                    role=ud["role"]
                )
                db.add(new_user)
                print(f" [+] Added user: {ud['email']}")
            else:
                print(f" [~] Skipped existing user: {ud['email']}")
        
        db.commit()
        print("✅ Users seeded.")

        # 2. SEED VEHICLES
        vehicles = [
            Vehicle(registration_number="VAN-05", name="Transit Van Alpha", type="Van", max_capacity=500.0, odometer=12000, acquisition_cost=25000.0, status=VehicleStatus.AVAILABLE),
            Vehicle(registration_number="TRK-01", name="Heavy Hauler One", type="Truck", max_capacity=5000.0, odometer=45000, acquisition_cost=85000.0, status=VehicleStatus.ON_TRIP),
            Vehicle(registration_number="TRK-02", name="Heavy Hauler Two", type="Truck", max_capacity=5000.0, odometer=52000, acquisition_cost=85000.0, status=VehicleStatus.IN_SHOP),
            Vehicle(registration_number="VAN-99", name="Old Sprinter", type="Van", max_capacity=450.0, odometer=180000, acquisition_cost=20000.0, status=VehicleStatus.RETIRED),
            Vehicle(registration_number="CAR-01", name="Scout Car", type="Car", max_capacity=200.0, odometer=5000, acquisition_cost=18000.0, status=VehicleStatus.AVAILABLE),
        ]
        db.add_all(vehicles)
        db.commit()
        print("✅ Vehicles seeded.")

        # 3. SEED DRIVERS
        today = date.today()
        drivers = [
            Driver(name="Alex", license_num="DL-001", license_category="Heavy", license_expiry=today + timedelta(days=365), contact="555-0101", safety_score=100.0, status=DriverStatus.AVAILABLE),
            Driver(name="Sarah", license_num="DL-002", license_category="Heavy", license_expiry=today + timedelta(days=180), contact="555-0102", safety_score=95.5, status=DriverStatus.ON_TRIP),
            Driver(name="Mike", license_num="DL-003", license_category="Light", license_expiry=today - timedelta(days=10), contact="555-0103", safety_score=60.0, status=DriverStatus.SUSPENDED), # Expired license simulation
            Driver(name="John", license_num="DL-004", license_category="Heavy", license_expiry=today + timedelta(days=500), contact="555-0104", safety_score=88.0, status=DriverStatus.OFF_DUTY),
            Driver(name="Emma", license_num="DL-005", license_category="Light", license_expiry=today + timedelta(days=90), contact="555-0105", safety_score=98.0, status=DriverStatus.AVAILABLE),
        ]
        db.add_all(drivers)
        db.commit()
        print("✅ Drivers seeded.")

        # Fetch IDs for relational mapping
        v_on_trip = db.query(Vehicle).filter_by(registration_number="TRK-01").first().id
        v_in_shop = db.query(Vehicle).filter_by(registration_number="TRK-02").first().id
        v_avail = db.query(Vehicle).filter_by(registration_number="VAN-05").first().id
        d_on_trip = db.query(Driver).filter_by(name="Sarah").first().id
        d_avail = db.query(Driver).filter_by(name="Alex").first().id

        # 4. SEED TRIPS
        trips = [
            Trip(source="Warehouse A", destination="Store 42", vehicle_id=v_on_trip, driver_id=d_on_trip, cargo_weight=4000.0, planned_distance=150.0, status=TripStatus.DISPATCHED),
            Trip(source="Port", destination="Warehouse B", vehicle_id=v_avail, driver_id=d_avail, cargo_weight=450.0, planned_distance=50.0, status=TripStatus.COMPLETED, revenue=1200.0),
            Trip(source="Factory", destination="HQ", vehicle_id=v_avail, driver_id=d_avail, cargo_weight=100.0, planned_distance=20.0, status=TripStatus.COMPLETED, revenue=300.0),
            Trip(source="Store 12", destination="Store 15", vehicle_id=v_avail, driver_id=d_avail, cargo_weight=250.0, planned_distance=35.0, status=TripStatus.CANCELLED),
            Trip(source="HQ", destination="Client X", vehicle_id=v_avail, driver_id=d_avail, cargo_weight=50.0, planned_distance=10.0, status=TripStatus.DRAFT),
        ]
        db.add_all(trips)
        db.commit()
        print("✅ Trips seeded.")

        # 5. SEED MAINTENANCE LOGS
        m_logs = [
            MaintenanceLog(vehicle_id=v_in_shop, description="Blown transmission replacement", cost=4500.0, start_date=today - timedelta(days=2), is_closed=False),
            MaintenanceLog(vehicle_id=v_avail, description="Standard Oil Change", cost=120.0, start_date=today - timedelta(days=30), end_date=today - timedelta(days=29), is_closed=True),
            MaintenanceLog(vehicle_id=v_on_trip, description="Tire rotation", cost=400.0, start_date=today - timedelta(days=45), end_date=today - timedelta(days=44), is_closed=True),
            MaintenanceLog(vehicle_id=v_in_shop, description="Brake pad replacement", cost=300.0, start_date=today - timedelta(days=1), is_closed=False),
            MaintenanceLog(vehicle_id=v_avail, description="AC Repair", cost=250.0, start_date=today - timedelta(days=60), end_date=today - timedelta(days=59), is_closed=True),
        ]
        db.add_all(m_logs)
        db.commit()
        print("✅ Maintenance Logs seeded.")

        # 6. SEED FINANCIALS (Fuel & Expenses)
        fuel_logs = [
            FuelLog(vehicle_id=v_on_trip, liters=150.0, cost=225.0, date=today - timedelta(days=1)),
            FuelLog(vehicle_id=v_avail, liters=40.0, cost=60.0, date=today - timedelta(days=5)),
            FuelLog(vehicle_id=v_avail, liters=35.0, cost=52.5, date=today - timedelta(days=10)),
            FuelLog(vehicle_id=v_on_trip, liters=140.0, cost=210.0, date=today - timedelta(days=8)),
            FuelLog(vehicle_id=v_in_shop, liters=100.0, cost=150.0, date=today - timedelta(days=15)),
        ]
        expenses = [
            Expense(vehicle_id=v_on_trip, type=ExpenseType.TOLL, cost=15.0, date=today - timedelta(days=1), description="Highway 5 Toll"),
            Expense(vehicle_id=v_avail, type=ExpenseType.MISC, cost=25.0, date=today - timedelta(days=5), description="Parking fee"),
            Expense(vehicle_id=None, type=ExpenseType.MISC, cost=500.0, date=today - timedelta(days=2), description="Office supplies"), # General expense
            Expense(vehicle_id=v_on_trip, type=ExpenseType.TOLL, cost=30.0, date=today - timedelta(days=8), description="Bridge Toll"),
            Expense(vehicle_id=v_in_shop, type=ExpenseType.MAINTENANCE, cost=150.0, date=today - timedelta(days=15), description="Towing fee"),
        ]
        db.add_all(fuel_logs + expenses)
        db.commit()
        print("✅ Financials seeded.")

        print("🎉 Database successfully seeded with full relational mock data!")

    except Exception as e:
        db.rollback()
        print(f"❌ Error seeding database: {e}")
    finally:
        db.close()

if __name__ == "__main__":
    seed_database()
from sqlalchemy import text
from app.core.database import engine # Adjust this import if your engine is located elsewhere

def nuke_database():
    try:
        with engine.connect() as conn:
            # Drops everything in the default public schema, including ENUMs
            conn.execute(text("DROP SCHEMA public CASCADE;"))
            # Recreates the empty schema
            conn.execute(text("CREATE SCHEMA public;"))
            conn.execute(text("GRANT ALL ON SCHEMA public TO public;"))
            conn.commit()
        print("💥 Database schema completely wiped! ENUMs destroyed.")
    except Exception as e:
        print(f"❌ Error: {e}")

if __name__ == "__main__":
    nuke_database()

from src.db.database import get_database_connection
from src.db.models import Base

from sqlalchemy import create_engine
import os
from dotenv import load_dotenv

load_dotenv()


def create_tables():
    database_url = os.getenv("DATABASE_URL")

    if not database_url:
        raise ValueError("DATABASE_URL is not configured.")

    engine = create_engine(database_url)

    Base.metadata.create_all(bind=engine)

    print("Database tables created successfully!")

    engine.dispose()


if __name__ == "__main__":
    create_tables()

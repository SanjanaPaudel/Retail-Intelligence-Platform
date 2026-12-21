
import os

import psycopg
from dotenv import load_dotenv

load_dotenv()


def get_database_connection():
    database_url = os.getenv("DATABASE_URL")

    if not database_url:
        raise ValueError("DATABASE_URL is not configured.")

    connection = psycopg.connect(database_url)

    return connection


def test_database_connection():
    connection = get_database_connection()

    try:
        with connection.cursor() as cursor:
            cursor.execute("SELECT version();")
            result = cursor.fetchone()

        print("PostgreSQL connection successful!")
        print(result[0])

    finally:
        connection.close()


if __name__ == "__main__":
    test_database_connection()

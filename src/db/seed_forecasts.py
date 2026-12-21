
from pathlib import Path

import pandas as pd
from sqlalchemy import create_engine, delete
from sqlalchemy.orm import Session

from src.db.models import ForecastRecord

from dotenv import load_dotenv
import os

load_dotenv()


def seed_forecasts():
    database_url = os.getenv("DATABASE_URL")

    if not database_url:
        raise ValueError("DATABASE_URL is not configured.")

    project_root = Path(__file__).resolve().parents[2]
    csv_path = project_root / "models" / "forecast_comparison.csv"

    if not csv_path.exists():
        raise FileNotFoundError(f"File not found: {csv_path}")

    df = pd.read_csv(csv_path)

    required_columns = {
        "date",
        "actual_sales",
        "predicted_sales",
    }

    if not required_columns.issubset(df.columns):
        raise ValueError("Forecast CSV is missing required columns.")

    df["date"] = pd.to_datetime(df["date"]).dt.date

    records = [
        {
            "date": row.date,
            "actual_sales": float(row.actual_sales),
            "predicted_sales": float(row.predicted_sales),
            "model_name": "XGBoost",
        }
        for row in df.itertuples(index=False)
    ]

    engine = create_engine(database_url)

    try:
        with Session(engine) as session:
            session.execute(delete(ForecastRecord))
            session.add_all([
                ForecastRecord(**record) for record in records
            ])
            session.commit()

        print(f"Successfully inserted {len(records)} forecast records!")

    finally:
        engine.dispose()


if __name__ == "__main__":
    seed_forecasts()

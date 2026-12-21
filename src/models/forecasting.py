
from pathlib import Path

import joblib
import pandas as pd


PROJECT_ROOT = Path(__file__).resolve().parents[2]

MODEL_PATH = PROJECT_ROOT / "models" / "xgboost_sales_model.pkl"
DATA_PATH = PROJECT_ROOT / "data" / "processed" / "forecast_history.pkl"

model = joblib.load(MODEL_PATH)
train = pd.read_pickle(DATA_PATH)

train["date"] = pd.to_datetime(train["date"])

feature_columns = [
    "store_nbr",
    "family_encoded",
    "store_type_encoded",
    "city_encoded",
    "state_encoded",
    "cluster",
    "year",
    "month",
    "day",
    "day_of_week",
    "week",
    "day_of_year",
    "is_weekend",
    "onpromotion",
    "dcoilwtico",
    "is_holiday",
    "holiday_count",
    "sales_lag_1",
    "sales_lag_7",
    "sales_lag_14",
    "sales_lag_28",
    "sales_rolling_mean_7",
    "sales_rolling_mean_28"
]


def forecast_sales(store_number, product_family, forecast_date):

    forecast_date = pd.to_datetime(forecast_date)

    historical = train[
        (train["store_nbr"] == store_number) &
        (train["family"] == product_family) &
        (train["date"] < forecast_date)
    ].sort_values("date")

    if len(historical) < 28:
        raise ValueError(
            "At least 28 days of historical sales are required."
        )

    recent = historical.tail(28)
    last_row = recent.iloc[-1].copy()

    last_row["date"] = forecast_date
    last_row["year"] = forecast_date.year
    last_row["month"] = forecast_date.month
    last_row["day"] = forecast_date.day
    last_row["day_of_week"] = forecast_date.dayofweek
    last_row["week"] = int(forecast_date.isocalendar().week)
    last_row["day_of_year"] = forecast_date.dayofyear
    last_row["is_weekend"] = int(forecast_date.dayofweek >= 5)

    last_row["sales_lag_1"] = recent["sales"].iloc[-1]
    last_row["sales_lag_7"] = recent["sales"].iloc[-7]
    last_row["sales_lag_14"] = recent["sales"].iloc[-14]
    last_row["sales_lag_28"] = recent["sales"].iloc[-28]

    last_row["sales_rolling_mean_7"] = recent["sales"].tail(7).mean()
    last_row["sales_rolling_mean_28"] = recent["sales"].mean()

    X_future = pd.DataFrame([last_row])[feature_columns]

    prediction = model.predict(X_future)[0]

    return max(0, float(prediction))

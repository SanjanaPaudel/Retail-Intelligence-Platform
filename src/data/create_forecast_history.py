
from pathlib import Path
import pandas as pd

PROJECT_ROOT = Path(__file__).resolve().parents[2]

source_path = PROJECT_ROOT / "data" / "processed" / "train_features.pkl"
output_path = PROJECT_ROOT / "data" / "processed" / "forecast_history.pkl"

print("Loading training data...")
train = pd.read_pickle(source_path)

columns = [
    "date",
    "store_nbr",
    "family",
    "sales",
    "family_encoded",
    "store_type_encoded",
    "city_encoded",
    "state_encoded",
    "cluster",
    "onpromotion",
    "dcoilwtico",
    "is_holiday",
    "holiday_count",
]

print("Creating compact forecast history...")

train["date"] = pd.to_datetime(train["date"])

forecast_history = (
    train.sort_values("date")
    .groupby(["store_nbr", "family"], sort=False)
    .tail(28)[columns]
    .reset_index(drop=True)
)

forecast_history.to_pickle(output_path)

print("Compact forecast history created!")
print("Rows:", len(forecast_history))
print("File size (MB):", round(output_path.stat().st_size / 1024**2, 2))

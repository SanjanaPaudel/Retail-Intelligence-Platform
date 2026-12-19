
from pathlib import Path

import joblib
import pandas as pd
from sklearn.metrics import mean_absolute_error, mean_squared_error, r2_score
from xgboost import XGBRegressor

PROJECT_ROOT = Path(__file__).resolve().parents[2]

DATA_PATH = PROJECT_ROOT / "data" / "processed" / "train_features.pkl"
MODEL_PATH = PROJECT_ROOT / "models" / "xgboost_sales_model.pkl"
RESULT_PATH = PROJECT_ROOT / "models" / "model_metrics.csv"

FEATURE_COLUMNS = [
    "store_nbr", "family_encoded", "store_type_encoded",
    "city_encoded", "state_encoded", "cluster",
    "year", "month", "day", "day_of_week", "week",
    "day_of_year", "is_weekend", "onpromotion",
    "dcoilwtico", "is_holiday", "holiday_count",
    "sales_lag_1", "sales_lag_7", "sales_lag_14",
    "sales_lag_28", "sales_rolling_mean_7",
    "sales_rolling_mean_28"
]


def train_model():
    data = pd.read_pickle(DATA_PATH)
    data = data.sort_values("date").copy()

    data = data.dropna(
        subset=FEATURE_COLUMNS + ["sales"]
    )

    # Chronological split: latest 14 days for validation
    validation_start = data["date"].max() - pd.Timedelta(days=13)

    train_data = data[data["date"] < validation_start]
    validation_data = data[data["date"] >= validation_start]

    X_train = train_data[FEATURE_COLUMNS]
    y_train = train_data["sales"]

    X_val = validation_data[FEATURE_COLUMNS]
    y_val = validation_data["sales"]

    model = XGBRegressor(
        n_estimators=200,
        max_depth=8,
        learning_rate=0.05,
        subsample=0.8,
        colsample_bytree=0.8,
        objective="reg:squarederror",
        n_jobs=-1,
        random_state=42
    )

    model.fit(X_train, y_train)

    predictions = model.predict(X_val)

    metrics = {
        "MAE": mean_absolute_error(y_val, predictions),
        "RMSE": mean_squared_error(y_val, predictions) ** 0.5,
        "R2": r2_score(y_val, predictions)
    }

    MODEL_PATH.parent.mkdir(parents=True, exist_ok=True)

    joblib.dump(model, MODEL_PATH)
    pd.DataFrame([metrics]).to_csv(RESULT_PATH, index=False)

    print("Model training completed.")
    print("Training rows:", len(train_data))
    print("Validation rows:", len(validation_data))
    print("MAE:", metrics["MAE"])
    print("RMSE:", metrics["RMSE"])
    print("R2:", metrics["R2"])
    print("Model saved to:", MODEL_PATH)


if __name__ == "__main__":
    train_model()

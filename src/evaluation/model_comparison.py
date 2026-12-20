
from pathlib import Path

import pandas as pd
from sklearn.ensemble import RandomForestRegressor
from sklearn.linear_model import LinearRegression
from sklearn.metrics import mean_absolute_error, mean_squared_error, r2_score
from xgboost import XGBRegressor

PROJECT_ROOT = Path(__file__).resolve().parents[2]

DATA_PATH = PROJECT_ROOT / "data" / "processed" / "train_features.pkl"
OUTPUT_PATH = PROJECT_ROOT / "models" / "model_comparison.csv"
PREDICTIONS_PATH = PROJECT_ROOT / "models" / "forecast_comparison.csv"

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


def evaluate_model(name, model, X_train, y_train, X_val, y_val):
    print(f"\nTraining {name}...")

    model.fit(X_train, y_train)
    predictions = model.predict(X_val)

    return {
        "Model": name,
        "MAE": mean_absolute_error(y_val, predictions),
        "RMSE": mean_squared_error(y_val, predictions) ** 0.5,
        "R2": r2_score(y_val, predictions)
    }


def run_comparison():
    data = pd.read_pickle(DATA_PATH)
    data = data.sort_values("date").copy()

    data = data.dropna(subset=FEATURE_COLUMNS + ["sales"])

    validation_start = data["date"].max() - pd.Timedelta(days=13)

    train_data = data[data["date"] < validation_start]
    validation_data = data[data["date"] >= validation_start]

    X_train = train_data[FEATURE_COLUMNS]
    y_train = train_data["sales"]

    X_val = validation_data[FEATURE_COLUMNS]
    y_val = validation_data["sales"]

    models = [
        ("Linear Regression", LinearRegression()),
        (
            "Random Forest",
            RandomForestRegressor(
                n_estimators=50,
                max_depth=15,
                n_jobs=-1,
                random_state=42
            )
        ),
        (
            "XGBoost",
            XGBRegressor(
                n_estimators=200,
                max_depth=8,
                learning_rate=0.05,
                subsample=0.8,
                colsample_bytree=0.8,
                objective="reg:squarederror",
                n_jobs=-1,
                random_state=42
            )
        )
    ]

    results = []
    forecast_comparison = None

    for name, model in models:
        result = evaluate_model(
            name, model, X_train, y_train, X_val, y_val
        )
        results.append(result)

        if name == "XGBoost":
            predictions = model.predict(X_val)

            forecast_comparison = pd.DataFrame({
                "date": validation_data["date"].values,
                "actual_sales": y_val.values,
                "predicted_sales": predictions
            })

            forecast_comparison = forecast_comparison.sort_values("date")

    results_df = pd.DataFrame(results)
    results_df = results_df.sort_values("RMSE")

    OUTPUT_PATH.parent.mkdir(parents=True, exist_ok=True)

    results_df.to_csv(OUTPUT_PATH, index=False)

    if forecast_comparison is not None:
        forecast_comparison.to_csv(PREDICTIONS_PATH, index=False)
        print("\nSaved forecast comparison to:", PREDICTIONS_PATH)

    print("\nModel Comparison Results:")
    print(results_df.to_string(index=False))

    print("\nSaved results to:", OUTPUT_PATH)


if __name__ == "__main__":
    run_comparison()

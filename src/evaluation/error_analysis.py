
from pathlib import Path

import joblib
import pandas as pd

PROJECT_ROOT = Path(__file__).resolve().parents[2]

DATA_PATH = PROJECT_ROOT / "data" / "processed" / "train_features.pkl"
MODEL_PATH = PROJECT_ROOT / "models" / "xgboost_sales_model.pkl"
STORE_OUTPUT = PROJECT_ROOT / "models" / "store_error_analysis.csv"
FAMILY_OUTPUT = PROJECT_ROOT / "models" / "family_error_analysis.csv"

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


def calculate_error_metrics(data, group_column):
    errors = (
        data.groupby(group_column)
        .agg(
            MAE=("absolute_error", "mean"),
            actual_sales=("sales", "sum"),
            predicted_sales=("predicted_sales", "sum"),
            total_error=("absolute_error", "sum")
        )
        .reset_index()
    )

    errors["WAPE (%)"] = (
        errors["total_error"] / errors["actual_sales"] * 100
    )

    errors["prediction_bias"] = (
        errors["predicted_sales"] - errors["actual_sales"]
    )

    return errors.sort_values("WAPE (%)", ascending=False)


def run_error_analysis():
    data = pd.read_pickle(DATA_PATH)
    model = joblib.load(MODEL_PATH)

    data = data.sort_values("date").copy()

    validation_start = (
        data["date"].max() - pd.Timedelta(days=13)
    )

    validation_data = data[
        data["date"] >= validation_start
    ].copy()

    validation_data = validation_data.dropna(
        subset=FEATURE_COLUMNS + ["sales"]
    )

    predictions = model.predict(
        validation_data[FEATURE_COLUMNS]
    )

    validation_data["predicted_sales"] = predictions

    validation_data["absolute_error"] = (
        validation_data["sales"] -
        validation_data["predicted_sales"]
    ).abs()

    # Store-level error analysis
    store_errors = calculate_error_metrics(
        validation_data, "store_nbr"
    )

    # Product-family error analysis
    family_errors = calculate_error_metrics(
        validation_data, "family"
    )

    # Filter out low-volume product families
    meaningful_family_errors = family_errors[
        family_errors["actual_sales"] >= 10000
    ].copy()

    # Save results
    STORE_OUTPUT.parent.mkdir(parents=True, exist_ok=True)

    store_errors.to_csv(STORE_OUTPUT, index=False)
    family_errors.to_csv(FAMILY_OUTPUT, index=False)

    print("\nStore error analysis:")
    print(store_errors.head(10).to_string(index=False))

    print("\nProduct family error analysis:")
    print(family_errors.head(10).to_string(index=False))

    print("\nProduct families with at least 10,000 actual sales:")
    print(
        meaningful_family_errors[
            [
                "family", "MAE", "actual_sales",
                "WAPE (%)", "prediction_bias"
            ]
        ].head(10).to_string(index=False)
    )

    print("\nSaved:", STORE_OUTPUT)
    print("Saved:", FAMILY_OUTPUT)


if __name__ == "__main__":
    run_error_analysis()

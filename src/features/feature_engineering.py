
import pandas as pd


def add_date_features(data):
    """Extract date-based features."""

    data = data.copy()

    data["year"] = data["date"].dt.year
    data["month"] = data["date"].dt.month
    data["day"] = data["date"].dt.day
    data["day_of_week"] = data["date"].dt.dayofweek
    data["week"] = data["date"].dt.isocalendar().week.astype(int)
    data["day_of_year"] = data["date"].dt.dayofyear
    data["is_weekend"] = (
        data["day_of_week"] >= 5
    ).astype(int)

    return data


def encode_categorical_features(data):
    """Encode categorical store and product features."""

    data = data.copy()

    categorical_columns = {
        "family": "family_encoded",
        "type": "store_type_encoded",
        "city": "city_encoded",
        "state": "state_encoded"
    }

    for column, encoded_column in categorical_columns.items():
        data[encoded_column] = (
            data[column].astype("category").cat.codes
        )

    return data


def add_lag_features(data):
    """Create historical sales lag and rolling features."""

    data = data.copy()

    data = data.sort_values(
        ["store_nbr", "family", "date"]
    ).reset_index(drop=True)

    grouped = data.groupby(
        ["store_nbr", "family"],
        sort=False
    )["sales"]

    data["sales_lag_1"] = grouped.shift(1)
    data["sales_lag_7"] = grouped.shift(7)
    data["sales_lag_14"] = grouped.shift(14)
    data["sales_lag_28"] = grouped.shift(28)

    previous_sales = data.groupby(
        ["store_nbr", "family"],
        sort=False
    )["sales"].shift(1)

    data["sales_rolling_mean_7"] = (
        previous_sales.groupby(
            [data["store_nbr"], data["family"]],
            sort=False
        ).rolling(7).mean()
        .reset_index(level=[0, 1], drop=True)
    )

    data["sales_rolling_mean_28"] = (
        previous_sales.groupby(
            [data["store_nbr"], data["family"]],
            sort=False
        ).rolling(28).mean()
        .reset_index(level=[0, 1], drop=True)
    )

    return data


def create_features(data):
    """Run the complete feature engineering pipeline."""

    data = add_date_features(data)
    data = encode_categorical_features(data)
    data = add_lag_features(data)

    return data

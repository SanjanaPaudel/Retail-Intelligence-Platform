
from src.data.preprocessing import (
    load_raw_data,
    prepare_oil_data,
    prepare_holiday_data,
    merge_data,
    complete_oil_calendar
)

from src.features.feature_engineering import create_features


train, stores, oil, holidays, transactions = load_raw_data()

oil = prepare_oil_data(oil)
holiday_calendar = prepare_holiday_data(holidays)

processed_data = merge_data(
    train,
    stores,
    oil,
    holiday_calendar,
    transactions
)

processed_data = complete_oil_calendar(processed_data)

featured_data = create_features(processed_data)

print("Final dataset shape:", featured_data.shape)

print(
    featured_data[
        [
            "store_nbr",
            "family",
            "date",
            "sales",
            "sales_lag_7",
            "sales_rolling_mean_7"
        ]
    ].head(35)
)

print("\nMissing feature values:")
print(
    featured_data[
        [
            "sales_lag_1",
            "sales_lag_7",
            "sales_lag_14",
            "sales_lag_28",
            "sales_rolling_mean_7",
            "sales_rolling_mean_28"
        ]
    ].isna().sum()
)

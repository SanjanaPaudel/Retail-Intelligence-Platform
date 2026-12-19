from src.data.preprocessing import (
    load_raw_data,
    prepare_oil_data,
    prepare_holiday_data,
    merge_data,
    complete_oil_calendar
)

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

print(
    "Missing oil prices:",
    processed_data["dcoilwtico"].isna().sum()
)
print("Processed shape:", processed_data.shape)
print(processed_data.head())
print("Missing values:\n", processed_data.isnull().sum())
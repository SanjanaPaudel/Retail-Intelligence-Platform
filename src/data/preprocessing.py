
from pathlib import Path

import pandas as pd


PROJECT_ROOT = Path(__file__).resolve().parents[2]
RAW_DATA_PATH = PROJECT_ROOT / "data" / "raw"


def load_raw_data():
    """Load the original retail dataset files."""

    train = pd.read_csv(RAW_DATA_PATH / "train.csv")
    stores = pd.read_csv(RAW_DATA_PATH / "stores.csv")
    oil = pd.read_csv(RAW_DATA_PATH / "oil.csv")
    holidays = pd.read_csv(RAW_DATA_PATH / "holidays_events.csv")
    transactions = pd.read_csv(RAW_DATA_PATH / "transactions.csv")

    for df in [train, oil, holidays, transactions]:
        df["date"] = pd.to_datetime(df["date"])

    return train, stores, oil, holidays, transactions


def prepare_oil_data(oil):
    """Fill missing oil prices and remove duplicate dates."""

    oil = oil.sort_values("date").drop_duplicates("date").copy()

    oil["dcoilwtico"] = oil["dcoilwtico"].interpolate(
        method="linear"
    )

    oil["dcoilwtico"] = oil["dcoilwtico"].ffill().bfill()

    return oil


def prepare_holiday_data(holidays):
    """Create a daily holiday calendar."""

    holidays = holidays.copy()

    holidays["is_holiday"] = (
        holidays["type"] != "Work Day"
    ).astype(int)

    holiday_calendar = (
        holidays.groupby("date")
        .agg(
            is_holiday=("is_holiday", "max"),
            holiday_count=("description", "nunique")
        )
        .reset_index()
    )

    return holiday_calendar


def merge_data(train, stores, oil, holiday_calendar, transactions):
    """Merge supporting datasets with retail sales."""

    transactions = transactions.rename(
        columns={"transactions": "daily_transactions"}
    )

    data = train.merge(stores, on="store_nbr", how="left")
    data = data.merge(oil, on="date", how="left")
    data = data.merge(holiday_calendar, on="date", how="left")
    data = data.merge(
        transactions,
        on=["date", "store_nbr"],
        how="left"
    )

    data["is_holiday"] = data["is_holiday"].fillna(0)
    data["holiday_count"] = data["holiday_count"].fillna(0)

    return data

def complete_oil_calendar(data):
    """Fill missing dates in the daily oil-price series."""

    oil_series = (
        data[["date", "dcoilwtico"]]
        .drop_duplicates("date")
        .set_index("date")
        .sort_index()
    )

    full_dates = pd.date_range(
        start=data["date"].min(),
        end=data["date"].max(),
        freq="D"
    )

    oil_series = oil_series.reindex(full_dates)

    oil_series["dcoilwtico"] = (
        oil_series["dcoilwtico"]
        .interpolate(method="linear")
        .ffill()
        .bfill()
    )

    oil_series.index.name = "date"

    return data.drop(columns=["dcoilwtico"]).merge(
        oil_series.reset_index(),
        on="date",
        how="left"
    )
from fastapi import FastAPI, HTTPException
import io
import pandas as pd
from functools import lru_cache

from fastapi import UploadFile, File, HTTPException
from src.api.schemas import (
    ForecastRequest,
    ForecastResponse,
    InventoryRequest,
    InventoryResponse,
)

from src.models.forecasting import forecast_sales, train
from src.features.inventory import recommend_inventory
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI(
    title="Retail Intelligence API",
    description="Sales forecasting and inventory recommendation API",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "https://retail-intelligence-platform-three.vercel.app",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
def home():
    return {
        "message": "Retail Intelligence API is running"
    }


@app.get("/health")
def health():
    return {
        "status": "healthy",
        "model": "XGBoost"
    }


@app.get("/dashboard/overview")
@lru_cache(maxsize=1)
def dashboard_overview():
    # Calculate overall dataset statistics
    total_sales = float(train["sales"].sum())

    active_stores = int(train["store_nbr"].nunique())

    product_families = int(train["family"].nunique())

    # Calculate daily sales
    daily_sales = (
        train.groupby("date")["sales"]
        .sum()
        .reset_index()
        .sort_values("date")
        .tail(30)
    )

    daily_sales["date"] = (
        daily_sales["date"].dt.strftime("%Y-%m-%d")
    )

    daily_sales["sales"] = daily_sales["sales"].round(2)

    return {
        "total_sales": round(total_sales, 2),
        "active_stores": active_stores,
        "product_families": product_families,
        "daily_sales": daily_sales.to_dict(orient="records")
    }


@app.post("/forecast", response_model=ForecastResponse)
def forecast(request: ForecastRequest):
    try:
        prediction = forecast_sales(
            store_number=request.store_number,
            product_family=request.product_family,
            forecast_date=request.forecast_date,
        )

        return ForecastResponse(
            store_number=request.store_number,
            product_family=request.product_family,
            forecast_date=request.forecast_date,
            predicted_sales=prediction,
        )

    except (ValueError, KeyError) as error:
        raise HTTPException(
            status_code=400,
            detail=str(error)
        )


@app.post(
    "/inventory/recommend",
    response_model=InventoryResponse
)
def inventory_recommendation(request: InventoryRequest):
    result = recommend_inventory(
        predicted_daily_demand=request.predicted_daily_demand,
        current_stock=request.current_stock,
        lead_time_days=request.lead_time_days,
        safety_stock_days=request.safety_stock_days,
    )

    return InventoryResponse(**result)


@app.post("/data-analysis/upload")
async def analyze_uploaded_file(file: UploadFile = File(...)):
    filename = file.filename.lower()

    if not filename.endswith((".csv", ".xlsx", ".xls")):
        raise HTTPException(
            status_code=400,
            detail="Only CSV and Excel files are supported."
        )

    try:
        contents = await file.read()

        if not contents:
            raise HTTPException(
                status_code=400,
                detail="The uploaded file is empty."
            )

        if filename.endswith(".csv"):
            df = pd.read_csv(io.BytesIO(contents))
        else:
            df = pd.read_excel(io.BytesIO(contents))

        if df.empty:
            raise HTTPException(
                status_code=400,
                detail="The uploaded dataset contains no rows."
            )

        columns = []

        for column in df.columns:
            columns.append({
                "name": str(column),
                "data_type": str(df[column].dtype),
                "missing_values": int(df[column].isna().sum()),
                "missing_percentage": round(
                    float(df[column].isna().mean() * 100), 2
                ),
                "unique_values": int(df[column].nunique())
            })

        numeric_summary = {}

        for column in df.select_dtypes(include="number").columns:
            series = df[column].dropna()

            if not series.empty:
                numeric_summary[str(column)] = {
                    "mean": round(float(series.mean()), 2),
                    "median": round(float(series.median()), 2),
                    "minimum": round(float(series.min()), 2),
                    "maximum": round(float(series.max()), 2),
                    "standard_deviation": round(float(series.std()), 2)
                }

        # Generate correlation matrix
        numeric_df = df.select_dtypes(include="number")

        correlation_matrix = {}

        if numeric_df.shape[1] >= 2:
            correlation = numeric_df.corr()

            correlation_matrix = {
                column: {
                    other_column: round(float(value), 3)
                    for other_column, value in correlation[column].items()
                }
                for column in correlation.columns
            }

        # Detect date columns
        date_summary = {}
        date_columns = []

        for column in df.select_dtypes(include=["object", "category"]).columns:
            parsed_dates = pd.to_datetime(df[column], errors="coerce")

            valid_dates = parsed_dates.notna().sum()
            total_values = df[column].notna().sum()

            if total_values > 0 and valid_dates / total_values >= 0.8:
                date_columns.append(column)

                date_summary[str(column)] = {
                    "earliest_date": parsed_dates.min().strftime("%Y-%m-%d"),
                    "latest_date": parsed_dates.max().strftime("%Y-%m-%d"),
                    "unique_dates": int(parsed_dates.nunique()),
                    "days_covered": int(
                        (parsed_dates.max() - parsed_dates.min()).days + 1
                    ),
                }

        # Categorical summary (excluding detected date columns)
        categorical_summary = {}

        for column in df.select_dtypes(include=["object", "category", "bool"]).columns:
            if column not in date_columns:
                categorical_summary[str(column)] = {
                    "top_values": {
                        str(key): int(value)
                        for key, value in df[column].value_counts().head(5).items()
                    }
                }

        # Generate time-series data
        time_series_data = {}

        for date_column in date_columns:
            parsed_dates = pd.to_datetime(df[date_column], errors="coerce")

            numeric_columns = df.select_dtypes(include="number").columns

            for numeric_column in numeric_columns:
                trend_df = pd.DataFrame({
                    "date": parsed_dates,
                    "value": df[numeric_column]
                })

                trend_df = trend_df.dropna()

                if trend_df.empty:
                    continue

                # Group values by date and calculate daily averages
                trend_df = (
                    trend_df.groupby("date")["value"]
                    .mean()
                    .reset_index()
                    .sort_values("date")
                )

                time_series_data[numeric_column] = [
                    {
                        "date": row["date"].strftime("%Y-%m-%d"),
                        "value": round(float(row["value"]), 2)
                    }
                    for _, row in trend_df.iterrows()
                ]

        return {
            "filename": file.filename,
            "total_rows": int(df.shape[0]),
            "total_columns": int(df.shape[1]),
            "duplicate_rows": int(df.duplicated().sum()),
            "columns": columns,
            "numeric_summary": numeric_summary,
            "date_summary": date_summary,
            "time_series_data": time_series_data,
            "categorical_summary": categorical_summary,
            "correlation_matrix": correlation_matrix,
            
        }

    except HTTPException:
        raise

    except Exception as error:
        raise HTTPException(
            status_code=400,
            detail=f"Could not analyze file: {str(error)}"
        )

    finally:
        await file.close()



@lru_cache(maxsize=1)
def load_forecast_comparison():
    from pathlib import Path

    file_path = (
        Path(__file__).resolve().parents[2]
        / "models"
        / "forecast_comparison.csv"
    )

    if not file_path.exists():
        raise HTTPException(
            status_code=404,
            detail="Forecast comparison file not found."
        )

    df = pd.read_csv(file_path)

    df["date"] = pd.to_datetime(df["date"])

    # Aggregate sales across all stores and product families by date
    daily_comparison = (
        df.groupby("date", as_index=False)[
            ["actual_sales", "predicted_sales"]
        ]
        .sum()
        .sort_values("date")
    )

    daily_comparison["date"] = (
        daily_comparison["date"].dt.strftime("%Y-%m-%d")
    )

    return daily_comparison.to_dict(orient="records")


@app.get("/forecast/comparison")
def get_forecast_comparison():
    return load_forecast_comparison()



@app.get("/forecast/metrics")
@lru_cache(maxsize=1)
def get_forecast_metrics():
    from pathlib import Path

    file_path = (
        Path(__file__).resolve().parents[2]
        / "models"
        / "forecast_comparison.csv"
    )

    if not file_path.exists():
        raise HTTPException(
            status_code=404,
            detail="Forecast comparison file not found."
        )

    df = pd.read_csv(file_path)

    if df.empty:
        raise HTTPException(
            status_code=400,
            detail="Forecast comparison data is empty."
        )

    actual = df["actual_sales"]
    predicted = df["predicted_sales"]

    errors = actual - predicted
    absolute_errors = errors.abs()

    mae = absolute_errors.mean()
    rmse = (errors.pow(2).mean()) ** 0.5

    total_actual = actual.sum()

    wape = (
        absolute_errors.sum() / total_actual * 100
        if total_actual != 0
        else None
    )

    non_zero_actual = actual != 0

    mape = (
        (
            absolute_errors[non_zero_actual]
            / actual[non_zero_actual].abs()
        ).mean() * 100
        if non_zero_actual.any()
        else None
    )

    accuracy = 100 - wape if wape is not None else None

    return {
        "total_actual_sales": round(float(total_actual), 2),
        "total_predicted_sales": round(float(predicted.sum()), 2),
        "mae": round(float(mae), 2),
        "rmse": round(float(rmse), 2),
        "wape": round(float(wape), 2) if wape is not None else None,
        "mape": round(float(mape), 2) if mape is not None else None,
        "forecast_accuracy": round(float(accuracy), 2) if accuracy is not None else None,
        "validation_records": int(len(df))
    }

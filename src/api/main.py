from fastapi import FastAPI, HTTPException
import io
import pandas as pd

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
    allow_origins=["http://localhost:5173"],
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

        categorical_summary = {}

        for column in df.select_dtypes(
            include=["object", "category", "bool"]
        ).columns:
            categorical_summary[str(column)] = {
                "top_values": {
                    str(key): int(value)
                    for key, value in df[column]
                    .value_counts()
                    .head(5)
                    .items()
                }
            }

        return {
            "filename": file.filename,
            "total_rows": int(df.shape[0]),
            "total_columns": int(df.shape[1]),
            "duplicate_rows": int(df.duplicated().sum()),
            "columns": columns,
            "numeric_summary": numeric_summary,
            "categorical_summary": categorical_summary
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

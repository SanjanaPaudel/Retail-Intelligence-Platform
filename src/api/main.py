from fastapi import FastAPI, HTTPException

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


from fastapi import FastAPI, HTTPException

from src.api.schemas import (
    ForecastRequest,
    ForecastResponse,
    InventoryRequest,
    InventoryResponse,
)

from src.models.forecasting import forecast_sales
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

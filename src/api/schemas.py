
from datetime import date

from pydantic import BaseModel, Field


class ForecastRequest(BaseModel):
    store_number: int = Field(gt=0)
    product_family: str = Field(min_length=1)
    forecast_date: date


class ForecastResponse(BaseModel):
    store_number: int
    product_family: str
    forecast_date: date
    predicted_sales: float


class InventoryRequest(BaseModel):
    predicted_daily_demand: float = Field(ge=0)
    current_stock: float = Field(ge=0)
    lead_time_days: int = Field(gt=0)
    safety_stock_days: int = Field(default=3, ge=0)


class InventoryResponse(BaseModel):
    predicted_daily_demand: float
    expected_lead_time_demand: float
    safety_stock: float
    reorder_level: float
    recommended_order: float

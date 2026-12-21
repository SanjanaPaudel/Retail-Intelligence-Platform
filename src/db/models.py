
from sqlalchemy import (
    Column,
    Date,
    DateTime,
    Float,
    Integer,
    String,
    func,
)
from sqlalchemy.orm import declarative_base

Base = declarative_base()


class ForecastRecord(Base):
    __tablename__ = "forecast_records"

    id = Column(Integer, primary_key=True, index=True)
    date = Column(Date, nullable=False, index=True)
    actual_sales = Column(Float, nullable=False)
    predicted_sales = Column(Float, nullable=False)
    model_name = Column(String(100), default="XGBoost")


class InventoryRecommendation(Base):
    __tablename__ = "inventory_recommendations"

    id = Column(Integer, primary_key=True, index=True)
    product_name = Column(String(150), nullable=False)
    predicted_demand = Column(Float, nullable=False)
    current_stock = Column(Float, nullable=False)
    lead_time = Column(Integer, nullable=False)
    safety_stock = Column(Float, nullable=False)
    reorder_quantity = Column(Float, nullable=False)
    created_at = Column(DateTime, server_default=func.now())

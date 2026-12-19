from src.features.inventory import recommend_inventory

result = recommend_inventory(
    predicted_daily_demand=120,
    current_stock=250,
    lead_time_days=5,
    safety_stock_days=3
)

print(result)
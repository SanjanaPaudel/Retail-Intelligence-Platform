def recommend_inventory(
    predicted_daily_demand,
    current_stock,
    lead_time_days,
    safety_stock_days=3
):
    expected_demand = predicted_daily_demand * lead_time_days

    safety_stock = predicted_daily_demand * safety_stock_days

    reorder_level = expected_demand + safety_stock

    recommended_order = max(
        0,
        reorder_level - current_stock
    )

    return {
        "predicted_daily_demand": round(predicted_daily_demand, 2),
        "expected_lead_time_demand": round(expected_demand, 2),
        "safety_stock": round(safety_stock, 2),
        "reorder_level": round(reorder_level, 2),
        "recommended_order": round(recommended_order, 2)
    }
from src.models.forecasting import forecast_sales

prediction = forecast_sales(
    store_number=1,
    product_family="GROCERY I",
    forecast_date="2017-08-16"
)

print("Predicted sales:", prediction)
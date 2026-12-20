
import { useState } from "react";
import { recommendInventory } from "./services/api";
import { Package, Calculator, TrendingUp } from "lucide-react";

export default function InventoryPage() {
  const [dailyDemand, setDailyDemand] = useState("120");
  const [currentStock, setCurrentStock] = useState("250");
  const [leadTime, setLeadTime] = useState("5");
  const [safetyStockDays, setSafetyStockDays] = useState("3");

  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleRecommendation = async (event) => {
    event.preventDefault();

    setLoading(true);
    setError("");
    setResult(null);

    try {
      const response = await recommendInventory({
        predicted_daily_demand: Number(dailyDemand),
        current_stock: Number(currentStock),
        lead_time_days: Number(leadTime),
        safety_stock_days: Number(safetyStockDays),
      });

      setResult(response);
    } catch (err) {
      setError(
        err.response?.data?.detail ||
        "Unable to calculate inventory recommendation."
      );
    } finally {
      setLoading(false);
    }
  };

  const formatNumber = (value) =>
    Number(value).toLocaleString("en-US", {
      maximumFractionDigits: 2,
    });

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-gray-800">
          Inventory Planning
        </h1>
        <p className="mt-2 text-gray-500">
          Calculate inventory requirements using predicted demand.
        </p>
      </div>

      <div className="grid gap-8 lg:grid-cols-2">
        <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
          <div className="mb-6 flex items-center gap-3">
            <div className="rounded-lg bg-blue-100 p-3">
              <Package className="text-blue-600" size={24} />
            </div>

            <div>
              <h2 className="font-semibold text-gray-800">
                Inventory Configuration
              </h2>
              <p className="text-sm text-gray-500">
                Enter your inventory details.
              </p>
            </div>
          </div>

          <form onSubmit={handleRecommendation} className="space-y-5">
            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Predicted Daily Demand
              </label>
              <input
                type="number"
                min="0"
                step="any"
                required
                value={dailyDemand}
                onChange={(e) => setDailyDemand(e.target.value)}
                className="w-full rounded-lg border border-gray-300 p-3 outline-none focus:border-blue-500"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Current Stock
              </label>
              <input
                type="number"
                min="0"
                step="any"
                required
                value={currentStock}
                onChange={(e) => setCurrentStock(e.target.value)}
                className="w-full rounded-lg border border-gray-300 p-3 outline-none focus:border-blue-500"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Supplier Lead Time (Days)
              </label>
              <input
                type="number"
                min="0"
                step="any"
                required
                value={leadTime}
                onChange={(e) => setLeadTime(e.target.value)}
                className="w-full rounded-lg border border-gray-300 p-3 outline-none focus:border-blue-500"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Safety Stock (Days)
              </label>
              <input
                type="number"
                min="0"
                step="any"
                required
                value={safetyStockDays}
                onChange={(e) => setSafetyStockDays(e.target.value)}
                className="w-full rounded-lg border border-gray-300 p-3 outline-none focus:border-blue-500"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-blue-600 px-5 py-3 font-medium text-white transition hover:bg-blue-700 disabled:opacity-60"
            >
              <Calculator size={18} />
              {loading ? "Calculating..." : "Calculate Recommendation"}
            </button>
          </form>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
          <h2 className="mb-6 font-semibold text-gray-800">
            Inventory Recommendation
          </h2>

          {!result && !error && !loading && (
            <div className="flex min-h-64 flex-col items-center justify-center text-center">
              <TrendingUp size={42} className="mb-3 text-gray-300" />
              <p className="font-medium text-gray-500">
                No recommendation generated yet
              </p>
              <p className="mt-1 text-sm text-gray-400">
                Submit your inventory details to see the results.
              </p>
            </div>
          )}

          {loading && (
            <p className="py-12 text-center text-blue-600">
              Calculating inventory requirements...
            </p>
          )}

          {error && (
            <div className="rounded-lg bg-red-50 p-4 text-sm text-red-600">
              {error}
            </div>
          )}

          {result && (
            <div className="space-y-4">
              <div className="rounded-xl bg-blue-50 p-6">
                <p className="text-sm font-medium text-blue-700">
                  Recommended Order Quantity
                </p>
                <p className="mt-2 text-3xl font-bold text-blue-900">
                  {formatNumber(result.recommended_order)}
                </p>
                <p className="mt-2 text-sm text-blue-600">
                  Units recommended for replenishment
                </p>
              </div>

              <div className="space-y-4">
                <div className="flex justify-between border-b pb-3">
                  <span className="text-sm text-gray-500">
                    Predicted Daily Demand
                  </span>
                  <strong>{formatNumber(result.predicted_daily_demand)}</strong>
                </div>

                <div className="flex justify-between border-b pb-3">
                  <span className="text-sm text-gray-500">
                    Expected Lead Time Demand
                  </span>
                  <strong>{formatNumber(result.expected_lead_time_demand)}</strong>
                </div>

                <div className="flex justify-between border-b pb-3">
                  <span className="text-sm text-gray-500">
                    Safety Stock
                  </span>
                  <strong>{formatNumber(result.safety_stock)}</strong>
                </div>

                <div className="flex justify-between">
                  <span className="text-sm text-gray-500">
                    Reorder Level
                  </span>
                  <strong>{formatNumber(result.reorder_level)}</strong>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

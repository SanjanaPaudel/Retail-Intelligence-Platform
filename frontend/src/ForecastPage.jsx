
import { useState } from "react";
import { forecastSales } from "./services/api";
import { BrainCircuit, TrendingUp } from "lucide-react";

const productFamilies = [
  "AUTOMOTIVE",
  "BABY CARE",
  "BEAUTY",
  "BEVERAGES",
  "BOOKS",
  "BREAD/BAKERY",
  "CELEBRATION",
  "CLEANING",
  "DAIRY",
  "DELI",
  "EGGS",
  "FROZEN FOODS",
  "GROCERY I",
  "GROCERY II",
  "HARDWARE",
  "HOME AND KITCHEN I",
  "HOME AND KITCHEN II",
  "HOME APPLIANCES",
  "HOME CARE",
  "LADIESWEAR",
  "LAWN AND GARDEN",
  "LINGERIE",
  "LIQUOR,WINE,BEER",
  "MAGAZINES",
  "MEATS",
  "PERSONAL CARE",
  "PET SUPPLIES",
  "PLAYERS AND ELECTRONICS",
  "POULTRY",
  "PREPARED FOODS",
  "PRODUCE",
  "SCHOOL AND OFFICE SUPPLIES",
  "SEAFOOD",
];

export default function ForecastPage() {
  const [storeNumber, setStoreNumber] = useState("1");
  const [productFamily, setProductFamily] = useState("GROCERY I");
  const [forecastDate, setForecastDate] = useState("2017-08-16");

  const [prediction, setPrediction] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleForecast = async (event) => {
    event.preventDefault();

    setLoading(true);
    setError("");
    setPrediction(null);

    try {
      const result = await forecastSales({
        store_number: Number(storeNumber),
        product_family: productFamily,
        forecast_date: forecastDate,
      });

      setPrediction(result);
    } catch (err) {
      setError(
        err.response?.data?.detail ||
        "Unable to generate forecast. Please check the backend."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-gray-800">
          Sales Forecasting
        </h1>
        <p className="mt-2 text-gray-500">
          Predict retail sales using the trained XGBoost model.
        </p>
      </div>

      <div className="grid gap-8 lg:grid-cols-2">
        <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
          <div className="mb-6 flex items-center gap-3">
            <div className="rounded-lg bg-blue-100 p-3">
              <BrainCircuit className="text-blue-600" size={24} />
            </div>
            <div>
              <h2 className="font-semibold text-gray-800">
                Forecast Configuration
              </h2>
              <p className="text-sm text-gray-500">
                Enter the details below.
              </p>
            </div>
          </div>

          <form onSubmit={handleForecast} className="space-y-5">
            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Store Number
              </label>
              <select
                value={storeNumber}
                onChange={(e) => setStoreNumber(e.target.value)}
                className="w-full rounded-lg border border-gray-300 p-3 outline-none focus:border-blue-500"
              >
                {Array.from({ length: 54 }, (_, i) => i + 1).map((store) => (
                  <option key={store} value={store}>
                    Store {store}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Product Family
              </label>
              <select
                value={productFamily}
                onChange={(e) => setProductFamily(e.target.value)}
                className="w-full rounded-lg border border-gray-300 p-3 outline-none focus:border-blue-500"
              >
                {productFamilies.map((family) => (
                  <option key={family} value={family}>
                    {family}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Forecast Date
              </label>
              <input
                type="date"
                value={forecastDate}
                onChange={(e) => setForecastDate(e.target.value)}
                className="w-full rounded-lg border border-gray-300 p-3 outline-none focus:border-blue-500"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-blue-600 px-5 py-3 font-medium text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <TrendingUp size={18} />
              {loading ? "Generating..." : "Generate Forecast"}
            </button>
          </form>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
          <h2 className="mb-6 font-semibold text-gray-800">
            Forecast Results
          </h2>

          {!prediction && !error && (
            <div className="flex min-h-64 flex-col items-center justify-center text-center">
              <TrendingUp size={42} className="mb-3 text-gray-300" />
              <p className="font-medium text-gray-500">
                No forecast generated yet
              </p>
              <p className="mt-1 text-sm text-gray-400">
                Submit the form to see predicted sales.
              </p>
            </div>
          )}

          {loading && (
            <p className="py-12 text-center text-blue-600">
              Your model is generating a prediction...
            </p>
          )}

          {error && (
            <div className="rounded-lg bg-red-50 p-4 text-sm text-red-600">
              {error}
            </div>
          )}

          {prediction && (
            <div className="space-y-5">
              <div className="rounded-xl bg-blue-50 p-6">
                <p className="text-sm font-medium text-blue-700">
                  Predicted Sales
                </p>
                <p className="mt-2 text-3xl font-bold text-blue-900">
                  {Number(prediction.predicted_sales).toLocaleString(
                    "en-US",
                    { maximumFractionDigits: 2 }
                  )}
                </p>
                <p className="mt-2 text-sm text-blue-600">
                  Forecast generated by XGBoost
                </p>
              </div>

              <div className="space-y-2 text-sm text-gray-600">
                <p>Store: <strong>{storeNumber}</strong></p>
                <p>Product Family: <strong>{productFamily}</strong></p>
                <p>Forecast Date: <strong>{forecastDate}</strong></p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

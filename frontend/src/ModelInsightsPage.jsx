
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";

import { BrainCircuit, Award, ChartNoAxesCombined } from "lucide-react";

const modelResults = [
  {
    model: "Linear Regression",
    mae: 79.73,
    rmse: 226.73,
    r2: 0.966025,
  },
  {
    model: "Random Forest",
    mae: 66.53,
    rmse: 221.77,
    r2: 0.967498,
  },
  {
    model: "XGBoost",
    mae: 63.28,
    rmse: 215.19,
    r2: 0.969396,
  },
];

const featureImportance = [
  { feature: "Rolling Mean (7)", importance: 0.5390 },
  { feature: "Sales Lag (7)", importance: 0.1787 },
  { feature: "Rolling Mean (28)", importance: 0.1136 },
  { feature: "Sales Lag (14)", importance: 0.0658 },
  { feature: "Sales Lag (28)", importance: 0.0224 },
];

export default function ModelInsightsPage() {
  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-gray-800">
          Model Insights
        </h1>
        <p className="mt-2 text-gray-500">
          Understand model performance and the features influencing sales predictions.
        </p>
      </div>

      {/* Best Model */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <div className="bg-white border border-gray-200 rounded-xl p-5">
          <div className="flex items-center gap-3">
            <div className="bg-blue-100 p-3 rounded-lg">
              <BrainCircuit className="text-blue-600" size={22} />
            </div>
            <div>
              <p className="text-sm text-gray-500">Best Performing Model</p>
              <h3 className="font-bold text-lg">XGBoost</h3>
            </div>
          </div>
        </div>

        <div className="bg-white border border-gray-200 rounded-xl p-5">
          <div className="flex items-center gap-3">
            <div className="bg-green-100 p-3 rounded-lg">
              <Award className="text-green-600" size={22} />
            </div>
            <div>
              <p className="text-sm text-gray-500">R² Score</p>
              <h3 className="font-bold text-lg">0.9694</h3>
            </div>
          </div>
        </div>

        <div className="bg-white border border-gray-200 rounded-xl p-5">
          <div className="flex items-center gap-3">
            <div className="bg-purple-100 p-3 rounded-lg">
              <ChartNoAxesCombined className="text-purple-600" size={22} />
            </div>
            <div>
              <p className="text-sm text-gray-500">Mean Absolute Error</p>
              <h3 className="font-bold text-lg">63.28</h3>
            </div>
          </div>
        </div>
      </div>

      {/* Model Comparison */}
      <div className="bg-white border border-gray-200 rounded-xl p-6">
        <h2 className="font-semibold text-gray-800 text-lg">
          Model Performance Comparison
        </h2>

        <p className="text-sm text-gray-500 mt-1">
          Evaluation on the chronological 14-day holdout dataset.
        </p>

        <div className="overflow-x-auto mt-6">
          <table className="w-full text-sm text-left">
            <thead className="bg-gray-50 text-gray-500">
              <tr>
                <th className="p-4">Model</th>
                <th className="p-4">MAE ↓</th>
                <th className="p-4">RMSE ↓</th>
                <th className="p-4">R² ↑</th>
              </tr>
            </thead>

            <tbody>
              {modelResults.map((model) => (
                <tr
                  key={model.model}
                  className="border-t border-gray-100"
                >
                  <td className="p-4 font-medium">{model.model}</td>
                  <td className="p-4">{model.mae.toFixed(2)}</td>
                  <td className="p-4">{model.rmse.toFixed(2)}</td>
                  <td className="p-4 font-semibold">
                    {model.r2.toFixed(4)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* R2 Comparison */}
      <div className="bg-white border border-gray-200 rounded-xl p-6">
        <h2 className="font-semibold text-gray-800 text-lg">
          Model R² Score Comparison
        </h2>

        <p className="text-sm text-gray-500 mt-1">
          Comparing the predictive performance of all three models.
        </p>

        <div className="h-72 mt-6">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={modelResults}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="model" tick={{ fontSize: 11 }} />
              <YAxis domain={[0.95, 1]} />
              <Tooltip />
              <Bar dataKey="r2" fill="#2563eb" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Feature Importance */}
      <div className="bg-white border border-gray-200 rounded-xl p-6">
        <h2 className="font-semibold text-gray-800 text-lg">
          XGBoost Feature Importance
        </h2>

        <p className="text-sm text-gray-500 mt-1">
          Features contributing to the model's predictions.
        </p>

        <div className="h-80 mt-6">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={featureImportance}
              layout="vertical"
              margin={{ left: 25, right: 25 }}
            >
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis type="number" />
              <YAxis
                type="category"
                dataKey="feature"
                width={140}
                tick={{ fontSize: 11 }}
              />
              <Tooltip />
              <Bar
                dataKey="importance"
                fill="#2563eb"
                radius={[0, 6, 6, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <p className="text-sm text-gray-500 mt-4">
          Historical rolling averages and lagged sales are among the
          most influential features in the trained model.
        </p>
      </div>
    </div>
  );
}

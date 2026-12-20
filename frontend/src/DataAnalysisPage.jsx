
import { useState } from "react";
import { uploadDataset } from "./services/api";

import {
  ResponsiveContainer,
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";

import {
  Upload,
  FileSpreadsheet,
  Database,
} from "lucide-react";

export default function DataAnalysisPage() {
  const [file, setFile] = useState(null);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Prepare numeric chart data
  const chartData = result
    ? Object.entries(result.numeric_summary).flatMap(
        ([name, stats]) =>
          Object.entries(stats).map(([key, value]) => ({
            column: name,
            metric: key.replaceAll("_", " "),
            value: value,
          }))
      )
    : [];

    // Prepare correlation matrix data
    const correlationColumns = Object.keys(
    result?.correlation_matrix || {}
    );

  // Prepare missing values chart data
  const missingData = result
    ? result.columns.map((column) => ({
        name: column.name,
        missing: column.missing_values,
      }))
    : [];

  // Calculate dataset quality
  const totalCells = result
    ? result.total_rows * result.total_columns
    : 0;

  const missingCells = result
    ? result.columns.reduce(
        (total, column) => total + column.missing_values,
        0
      )
    : 0;

  const dataQuality =
    totalCells > 0
      ? ((totalCells - missingCells) / totalCells) * 100
      : 0;

  // Generate automatic dataset insights
  const insights = result
    ? [
        {
          title: "Dataset Size",
          description: `Your dataset contains ${result.total_rows.toLocaleString()} rows and ${result.total_columns} columns.`,
        },
        {
          title: "Duplicate Records",
          description:
            result.duplicate_rows === 0
              ? "No duplicate rows were found."
              : `${result.duplicate_rows} duplicate rows were found.`,
        },
        {
          title: "Missing Values",
          description:
            missingCells === 0
              ? "Your dataset has no missing values."
              : `Your dataset contains ${missingCells} missing cells.`,
        },
        {
          title: "Data Completeness",
          description: `${dataQuality.toFixed(2)}% of your dataset is complete.`,
        },
      ]
    : [];

  // Upload and analyze dataset
  const handleUpload = async () => {
    if (!file) {
      setError("Please select a CSV or Excel file.");
      return;
    }

    const formData = new FormData();
    formData.append("file", file);

    try {
      setLoading(true);
      setError("");
      setResult(null);

      const data = await uploadDataset(formData);

      setResult(data);
    } catch (err) {
      console.error("Upload error:", err);

      const detail = err.response?.data?.detail;

      if (Array.isArray(detail)) {
        setError(detail.map((item) => item.msg).join(", "));
      } else if (typeof detail === "string") {
        setError(detail);
      } else {
        setError(err.message || "Unknown upload error");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Page heading */}
      <div>
        <h1 className="text-2xl font-bold text-gray-800">
          Data Analysis
        </h1>

        <p className="mt-1 text-gray-500">
          Upload your dataset and automatically explore its structure.
        </p>
      </div>

      {/* Dataset upload */}
      <div className="rounded-xl border border-dashed border-gray-300 bg-white p-8 text-center">
        <FileSpreadsheet
          size={42}
          className="mx-auto text-blue-600"
        />

        <h2 className="mt-4 text-lg font-semibold text-gray-800">
          Upload your dataset
        </h2>

        <p className="mt-2 text-sm text-gray-500">
          Supported formats: CSV and Excel
        </p>

        <input
          type="file"
          accept=".csv,.xlsx,.xls"
          onChange={(e) => {
            setFile(e.target.files[0]);
            setResult(null);
            setError("");
          }}
          className="mx-auto mt-5 block max-w-full text-sm"
        />

        {file && (
          <p className="mt-3 text-sm text-gray-600">
            Selected: {file.name}
          </p>
        )}

        <button
          onClick={handleUpload}
          disabled={loading}
          className="mt-5 inline-flex items-center gap-2 rounded-lg bg-blue-600 px-6 py-3 text-white hover:bg-blue-700 disabled:opacity-50"
        >
          <Upload size={18} />
          {loading ? "Analyzing..." : "Analyze Dataset"}
        </button>

        {error && (
          <p className="mt-4 text-sm text-red-600">
            {error}
          </p>
        )}
      </div>

      {/* Analysis results */}
      {result && (
        <div className="space-y-6">

            {/* Date analysis */}
            {Object.keys(result.date_summary || {}).length > 0 && (
            <div className="rounded-xl bg-white p-6 shadow-sm">
                <h2 className="text-lg font-semibold text-gray-800">
                Date Analysis
                </h2>

                <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {Object.entries(result.date_summary).map(([column, summary]) => (
                    <div
                    key={column}
                    className="rounded-lg border border-gray-100 bg-gray-50 p-4"
                    >
                    <p className="text-sm text-gray-500">
                        {column} · Earliest Date
                    </p>
                    <p className="mt-2 font-semibold text-gray-800">
                        {summary.earliest_date}
                    </p>

                    <p className="mt-4 text-sm text-gray-500">
                        Latest Date
                    </p>
                    <p className="mt-1 font-semibold text-gray-800">
                        {summary.latest_date}
                    </p>

                    <p className="mt-4 text-sm text-gray-500">
                        Unique Dates
                    </p>
                    <p className="mt-1 font-semibold text-gray-800">
                        {summary.unique_dates.toLocaleString()}
                    </p>

                    <p className="mt-4 text-sm text-gray-500">
                        Days Covered
                    </p>
                    <p className="mt-1 font-semibold text-gray-800">
                        {summary.days_covered.toLocaleString()}
                    </p>
                    </div>
                ))}
                </div>
            </div>
            )}

          {/* Dataset quality */}
          <div className="rounded-xl bg-white p-6 shadow-sm">
            <h2 className="text-lg font-semibold text-gray-800">
              Dataset Quality
            </h2>

            <div className="mt-4 flex items-center justify-between">
              <span className="text-sm text-gray-500">
                Data Completeness
              </span>

              <span className="text-2xl font-bold text-blue-600">
                {dataQuality.toFixed(2)}%
              </span>
            </div>

            <div className="mt-3 h-3 w-full rounded-full bg-gray-200">
              <div
                className="h-3 rounded-full bg-blue-600"
                style={{ width: `${dataQuality}%` }}
              />
            </div>

            <p className="mt-3 text-sm text-gray-500">
              {missingCells.toLocaleString()} missing cells out of{" "}
              {totalCells.toLocaleString()} total cells.
            </p>
          </div>

          {/* Dataset overview cards */}
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            {[
              ["Total Rows", result.total_rows],
              ["Total Columns", result.total_columns],
              ["Duplicate Rows", result.duplicate_rows],
            ].map(([label, value]) => (
              <div
                key={label}
                className="rounded-xl bg-white p-5 shadow-sm"
              >
                <p className="text-sm text-gray-500">{label}</p>

                <p className="mt-2 text-2xl font-bold text-gray-800">
                  {value.toLocaleString()}
                </p>
              </div>
            ))}
          </div>

          {/* Column overview */}
          <div className="rounded-xl bg-white p-6 shadow-sm">
            <h2 className="mb-4 flex items-center gap-2 text-lg font-semibold">
              <Database size={20} />
              Column Overview
            </h2>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-gray-50 text-gray-600">
                  <tr>
                    <th className="p-3">Column</th>
                    <th className="p-3">Data Type</th>
                    <th className="p-3">Missing Values</th>
                    <th className="p-3">Missing %</th>
                    <th className="p-3">Unique Values</th>
                  </tr>
                </thead>

                <tbody>
                  {result.columns.map((column) => (
                    <tr
                      key={column.name}
                      className="border-b"
                    >
                      <td className="p-3 font-medium">
                        {column.name}
                      </td>
                      <td className="p-3">{column.data_type}</td>
                      <td className="p-3">{column.missing_values}</td>
                      <td className="p-3">
                        {column.missing_percentage}%
                      </td>
                      <td className="p-3">{column.unique_values}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Automated insights */}
          <div className="rounded-xl bg-white p-6 shadow-sm">
            <h2 className="mb-4 text-lg font-semibold text-gray-800">
              Automated Dataset Insights
            </h2>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {insights.map((insight) => (
                <div
                  key={insight.title}
                  className="rounded-lg border border-gray-100 bg-gray-50 p-4"
                >
                  <h3 className="font-semibold text-gray-800">
                    {insight.title}
                  </h3>

                  <p className="mt-2 text-sm text-gray-600">
                    {insight.description}
                  </p>
                </div>
              ))}
            </div>
          </div>

        {/* Time-series analysis */}
        {Object.keys(result.time_series_data || {}).map((column) => (
        <div
            key={column}
            className="rounded-xl bg-white p-6 shadow-sm"
        >
            <h2 className="mb-4 text-lg font-semibold text-gray-800">
            Time-Series Analysis: {column}
            </h2>

            <div className="h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
                <LineChart data={result.time_series_data[column]}>
                <CartesianGrid strokeDasharray="3 3" />

                <XAxis
                    dataKey="date"
                    tick={{ fontSize: 11 }}
                    minTickGap={40}
                />

                <YAxis />

                <Tooltip />

                <Line
                    type="monotone"
                    dataKey="value"
                    stroke="#2563eb"
                    strokeWidth={2}
                    dot={false}
                />
                </LineChart>
            </ResponsiveContainer>
            </div>
        </div>
        ))}

        {/* Correlation Analysis */}
        <div className="rounded-xl bg-white p-6 shadow-sm">
        <h2 className="mb-2 text-lg font-semibold text-gray-800">
            Correlation Analysis
        </h2>

        <p className="mb-5 text-sm text-gray-500">
            Understand the relationships between numerical variables.
        </p>

        {correlationColumns.length >= 2 ? (
            <div className="overflow-x-auto">
            <table className="w-full text-center text-sm">
                <thead>
                <tr>
                    <th className="p-3"></th>
                    {correlationColumns.map((column) => (
                    <th key={column} className="p-3 font-semibold">
                        {column}
                    </th>
                    ))}
                </tr>
                </thead>

                <tbody>
                {correlationColumns.map((row) => (
                    <tr key={row}>
                    <td className="p-3 text-left font-semibold">
                        {row}
                    </td>

                    {correlationColumns.map((column) => {
                        const value =
                        result.correlation_matrix[row][column];

                        return (
                        <td
                            key={column}
                            className="p-3 font-medium"
                            style={{
                            backgroundColor: `rgba(37, 99, 235, ${Math.abs(value)})`,
                            color: Math.abs(value) > 0.55 ? "white" : "#1f2937",
                            }}
                        >
                            {value.toFixed(2)}
                        </td>
                        );
                    })}
                    </tr>
                ))}
                </tbody>
            </table>
            </div>
        ) : (
            <p className="rounded-lg bg-gray-50 p-4 text-sm text-gray-500">
            Correlation analysis requires at least two numeric columns.
            </p>
        )}
        </div>

          {/* Missing values chart */}
          <div className="rounded-xl bg-white p-6 shadow-sm">
            <h2 className="mb-4 text-lg font-semibold">
              Missing Values Analysis
            </h2>

            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={missingData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis allowDecimals={false} />
                  <Tooltip />

                  <Bar
                    dataKey="missing"
                    fill="#ef4444"
                    radius={[5, 5, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Numeric and categorical summaries */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            {/* Numeric summary */}
            <div className="rounded-xl bg-white p-6 shadow-sm">
              <h2 className="mb-4 text-lg font-semibold">
                Numeric Summary
              </h2>

              {chartData.length > 0 && (
                <div className="mb-8">
                  <h3 className="mb-3 text-sm font-medium text-gray-600">
                    Numeric Statistics Visualization
                  </h3>

                  <div className="h-72 w-full">
                    <ResponsiveContainer
                      width="100%"
                      height="100%"
                    >
                      <BarChart data={chartData}>
                        <CartesianGrid strokeDasharray="3 3" />

                        <XAxis
                          dataKey="metric"
                          tick={{ fontSize: 12 }}
                        />

                        <YAxis />
                        <Tooltip />

                        <Bar
                          dataKey="value"
                          fill="#2563eb"
                          radius={[5, 5, 0, 0]}
                        />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              )}

              {Object.entries(result.numeric_summary).map(
                ([name, stats]) => (
                  <div
                    key={name}
                    className="mb-5 border-b pb-4"
                  >
                    <h3 className="mb-2 font-medium text-gray-800">
                      {name}
                    </h3>

                    <div className="grid grid-cols-2 gap-2 text-sm text-gray-600">
                      {Object.entries(stats).map(([key, value]) => (
                        <p key={key}>
                          <span className="capitalize">
                            {key.replaceAll("_", " ")}:
                          </span>{" "}
                          <strong>{value.toLocaleString()}</strong>
                        </p>
                      ))}
                    </div>
                  </div>
                )
              )}

              {Object.keys(result.numeric_summary).length === 0 && (
                <p className="text-sm text-gray-500">
                  No numeric columns found.
                </p>
              )}
            </div>

            {/* Categorical summary */}
            <div className="rounded-xl bg-white p-6 shadow-sm">
              <h2 className="mb-4 text-lg font-semibold">
                Categorical Summary
              </h2>

              {Object.entries(result.categorical_summary).map(
                ([name, summary]) => (
                  <div
                    key={name}
                    className="mb-5 border-b pb-4"
                  >
                    <h3 className="mb-2 font-medium text-gray-800">
                      {name}
                    </h3>

                    {Object.entries(summary.top_values).map(
                      ([value, count]) => (
                        <p
                          key={value}
                          className="text-sm text-gray-600"
                        >
                          {value}: <strong>{count}</strong>
                        </p>
                      )
                    )}
                  </div>
                )
              )}

              {Object.keys(result.categorical_summary).length === 0 && (
                <p className="text-sm text-gray-500">
                  No categorical columns found.
                </p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

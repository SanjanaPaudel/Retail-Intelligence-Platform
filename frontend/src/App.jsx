
import { useEffect, useState } from "react";
import ForecastPage from "./ForecastPage";

import {
  LayoutDashboard,
  TrendingUp,
  Package,
  BrainCircuit,
  Settings,
  Search,
  Bell,
  CalendarDays,
  ArrowUpRight,
} from "lucide-react";

import {
  getHealth,
  getDashboardOverview,
} from "./services/api";

import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";

function App() {
  const [backendStatus, setBackendStatus] = useState("Checking...");
  const [dashboardData, setDashboardData] = useState(null);
  const [dashboardLoading, setDashboardLoading] = useState(true);
  const [dashboardError, setDashboardError] = useState("");
  const [activePage, setActivePage] = useState("Overview");

  useEffect(() => {
    const checkBackend = async () => {
      try {
        const data = await getHealth();
        setBackendStatus(data.status);
      } catch (error) {
        console.error("Backend connection failed:", error);
        setBackendStatus("Disconnected");
      }
    };

    checkBackend();
  }, []);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const data = await getDashboardOverview();
        setDashboardData(data);
      } catch (error) {
        console.error("Failed to load dashboard data:", error);
        setDashboardError("Unable to load dashboard data.");
      } finally {
        setDashboardLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  const navigation = [
    { name: "Overview", icon: LayoutDashboard },
    { name: "Sales Forecasting", icon: TrendingUp },
    { name: "Inventory Planning", icon: Package },
    { name: "Model Insights", icon: BrainCircuit },
    { name: "Settings", icon: Settings },
  ];

  const metrics = [
    {
      title: "Total Sales",
      value: dashboardLoading
        ? "Loading..."
        : dashboardData
          ? dashboardData.total_sales.toLocaleString()
          : "—",
      subtitle: "Total historical sales",
    },
    {
      title: "Forecasted Sales",
      value: "—",
      subtitle: "Model predictions",
    },
    {
      title: "Active Stores",
      value: dashboardData?.active_stores ?? "—",
      subtitle: "Stores in dataset",
    },
    {
      title: "Product Families",
      value: dashboardData?.product_families ?? "—",
      subtitle: "Product categories",
    },
  ];

  const renderOverview = () => (
    <>
      <div className="flex justify-between items-center mb-8">
        <div>
          <h3 className="text-2xl font-bold">
            Dashboard Overview
          </h3>

          <p className="text-slate-500 mt-1">
            Monitor sales performance and predictive insights.
          </p>
        </div>

        <div className="flex items-center gap-2 bg-white border border-slate-200 rounded-lg px-4 py-2 text-sm">
          <CalendarDays size={16} />
          Historical Data
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
        {metrics.map((metric) => (
          <div
            key={metric.title}
            className="bg-white border border-slate-200 rounded-xl p-5"
          >
            <p className="text-sm text-slate-500">
              {metric.title}
            </p>

            <h4 className="text-2xl font-bold mt-3">
              {metric.value}
            </h4>

            <p className="text-xs text-slate-400 mt-2">
              {metric.subtitle}
            </p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-5 mt-6">
        <div className="xl:col-span-2 bg-white border border-slate-200 rounded-xl p-6">
          <div className="flex justify-between items-center">
            <div>
              <h4 className="font-semibold">
                Sales Analytics
              </h4>

              <p className="text-sm text-slate-500 mt-1">
                Daily historical sales — latest 30 days
              </p>
            </div>

            <ArrowUpRight className="text-slate-400" />
          </div>

          <div className="h-72 mt-6">
            {dashboardError ? (
              <p className="text-red-500 text-sm">
                {dashboardError}
              </p>
            ) : dashboardLoading ? (
              <p className="text-slate-400 text-sm text-center pt-20">
                Loading sales data...
              </p>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={dashboardData.daily_sales}>
                  <defs>
                    <linearGradient
                      id="salesGradient"
                      x1="0"
                      y1="0"
                      x2="0"
                      y2="1"
                    >
                      <stop
                        offset="5%"
                        stopColor="#2563eb"
                        stopOpacity={0.3}
                      />
                      <stop
                        offset="95%"
                        stopColor="#2563eb"
                        stopOpacity={0}
                      />
                    </linearGradient>
                  </defs>

                  <CartesianGrid strokeDasharray="3 3" />

                  <XAxis
                    dataKey="date"
                    tickFormatter={(date) => date.slice(5)}
                    tick={{ fontSize: 11 }}
                  />

                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip />

                  <Area
                    type="monotone"
                    dataKey="sales"
                    stroke="#2563eb"
                    fill="url(#salesGradient)"
                    strokeWidth={2}
                  />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-6">
          <h4 className="font-semibold">
            Model Performance
          </h4>

          <p className="text-sm text-slate-500 mt-1">
            XGBoost validation results
          </p>

          <div className="mt-8">
            <p className="text-sm text-slate-500">R² Score</p>
            <h3 className="text-3xl font-bold mt-2">0.9694</h3>
          </div>

          <div className="mt-6">
            <p className="text-sm text-slate-500">MAE</p>
            <h3 className="text-xl font-semibold mt-2">63.28</h3>
          </div>

          <div className="mt-6">
            <p className="text-sm text-slate-500">RMSE</p>
            <h3 className="text-xl font-semibold mt-2">215.19</h3>
          </div>
        </div>
      </div>
    </>
  );

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex">
      <aside className="w-64 bg-slate-950 text-white p-6 hidden md:flex flex-col">
        <h1 className="text-xl font-bold tracking-tight">
          Retail<span className="text-blue-400">IQ</span>
        </h1>

        <p className="text-xs text-slate-400 mt-1">
          Intelligence Platform
        </p>

        <nav className="mt-12 space-y-2">
          {navigation.map((item) => {
            const Icon = item.icon;
            const isActive = activePage === item.name;

            return (
              <button
                key={item.name}
                onClick={() => setActivePage(item.name)}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm ${
                  isActive
                    ? "bg-blue-600 text-white"
                    : "text-slate-400 hover:bg-slate-800 hover:text-white"
                }`}
              >
                <Icon size={18} />
                {item.name}
              </button>
            );
          })}
        </nav>

        <div className="mt-auto text-xs text-slate-500">
          Retail Intelligence Platform
          <br />
          Version 1.0
        </div>
      </aside>

      <main className="flex-1 min-w-0">
        <header className="h-20 bg-white border-b border-slate-200 px-8 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-semibold">
              {activePage}
            </h2>

            <p className="text-sm text-slate-500">
              Retail analytics and forecasting
            </p>
          </div>

          <div className="flex items-center gap-5">
            <span className="text-sm text-slate-500">
              Backend: {backendStatus}
            </span>

            <Search className="text-slate-500" size={20} />
            <Bell className="text-slate-500" size={20} />

            <div className="w-9 h-9 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center font-semibold">
              S
            </div>
          </div>
        </header>

        <section className="p-8">
          {activePage === "Overview" && renderOverview()}

          {activePage === "Sales Forecasting" && (
            <ForecastPage />
          )}

          {activePage === "Inventory Planning" && (
            <div className="bg-white rounded-xl border border-slate-200 p-8">
              <h3 className="text-xl font-bold">Inventory Planning</h3>
              <p className="text-slate-500 mt-2">
                Inventory recommendations will be added here.
              </p>
            </div>
          )}

          {activePage === "Model Insights" && (
            <div className="bg-white rounded-xl border border-slate-200 p-8">
              <h3 className="text-xl font-bold">Model Insights</h3>
              <p className="text-slate-500 mt-2">
                Model analysis and feature importance will be added here.
              </p>
            </div>
          )}

          {activePage === "Settings" && (
            <div className="bg-white rounded-xl border border-slate-200 p-8">
              <h3 className="text-xl font-bold">Settings</h3>
              <p className="text-slate-500 mt-2">
                Platform settings will be added here.
              </p>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

export default App;

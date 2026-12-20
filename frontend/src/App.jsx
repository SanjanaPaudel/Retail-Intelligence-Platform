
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

function App() {
  const navigation = [
    { name: "Overview", icon: LayoutDashboard, active: true },
    { name: "Sales Forecasting", icon: TrendingUp },
    { name: "Inventory Planning", icon: Package },
    { name: "Model Insights", icon: BrainCircuit },
    { name: "Settings", icon: Settings },
  ];

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex">
      {/* Sidebar */}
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

            return (
              <button
                key={item.name}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm ${
                  item.active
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

      {/* Main content */}
      <main className="flex-1 min-w-0">
        {/* Topbar */}
        <header className="h-20 bg-white border-b border-slate-200 px-8 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-semibold">Overview</h2>
            <p className="text-sm text-slate-500">
              Retail analytics and forecasting
            </p>
          </div>

          <div className="flex items-center gap-5">
            <Search className="text-slate-500" size={20} />
            <Bell className="text-slate-500" size={20} />
            <div className="w-9 h-9 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center font-semibold">
              S
            </div>
          </div>
        </header>

        {/* Dashboard */}
        <section className="p-8">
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

          {/* Metrics */}
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
            {[
              {
                title: "Total Sales",
                value: "—",
                subtitle: "Historical sales data",
              },
              {
                title: "Forecasted Sales",
                value: "—",
                subtitle: "Model predictions",
              },
              {
                title: "Active Stores",
                value: "54",
                subtitle: "Stores in dataset",
              },
              {
                title: "Product Families",
                value: "33",
                subtitle: "Product categories",
              },
            ].map((metric) => (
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

          {/* Analytics */}
          <div className="grid grid-cols-1 xl:grid-cols-3 gap-5 mt-6">
            <div className="xl:col-span-2 bg-white border border-slate-200 rounded-xl p-6">
              <div className="flex justify-between items-center">
                <div>
                  <h4 className="font-semibold">Sales Analytics</h4>
                  <p className="text-sm text-slate-500 mt-1">
                    Historical sales performance
                  </p>
                </div>
                <ArrowUpRight className="text-slate-400" />
              </div>

              <div className="h-64 flex items-center justify-center text-slate-400 text-sm">
                Sales chart will appear here
              </div>
            </div>

            <div className="bg-white border border-slate-200 rounded-xl p-6">
              <h4 className="font-semibold">Model Performance</h4>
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
        </section>
      </main>
    </div>
  );
}

export default App;

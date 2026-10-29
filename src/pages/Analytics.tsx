import { useState } from "react";
import { useNavigate } from "react-router";
import {
  AreaChart, Area, BarChart, Bar, LineChart, Line,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend,
} from "recharts";
import BottomNav from "../components/BottomNav";

// ── Data ────────────────────────────────────────────────────────────────────

const MONTHLY_REVENUE = [
  { month: "Jan", revenue: 74000, expenses: 18000, net: 56000 },
  { month: "Feb", revenue: 74000, expenses: 15500, net: 58500 },
  { month: "Mar", revenue: 92500, expenses: 21000, net: 71500 },
  { month: "Apr", revenue: 92500, expenses: 19200, net: 73300 },
  { month: "May", revenue: 92500, expenses: 22800, net: 69700 },
  { month: "Jun", revenue: 111000, expenses: 25000, net: 86000 },
  { month: "Jul", revenue: 111000, expenses: 23400, net: 87600 },
  { month: "Aug", revenue: 111000, expenses: 26100, net: 84900 },
  { month: "Sep", revenue: 129500, expenses: 28000, net: 101500 },
];

const PROPERTY_REVENUE = [
  { name: "BGC Studio", revenue: 37000, occupancy: 100 },
  { name: "Makati 1BR", revenue: 28500, occupancy: 95 },
  { name: "Pasig Room", revenue: 22000, occupancy: 88 },
  { name: "QC Bedspace", revenue: 18500, occupancy: 92 },
  { name: "Mandaluyong", revenue: 23500, occupancy: 100 },
];

const PAYMENT_STATUS = [
  { name: "Paid on time", value: 68, color: "#22C55E" },
  { name: "Paid late", value: 18, color: "#F59E0B" },
  { name: "Pending", value: 9, color: "#3B82F6" },
  { name: "Overdue", value: 5, color: "#EF4444" },
];

const WEEKLY_COLLECTIONS = [
  { week: "W1 Aug", amount: 55000 },
  { week: "W2 Aug", amount: 18500 },
  { week: "W3 Aug", amount: 37000 },
  { week: "W4 Aug", amount: 500 },
  { week: "W1 Sep", amount: 74000 },
  { week: "W2 Sep", amount: 37000 },
  { week: "W3 Sep", amount: 18500 },
];

const TRANSACTIONS = [
  { id: "TXN-0091", tenant: "Carlo M.", property: "BGC Studio", amount: 18500, date: "Sep 7, 2026", status: "paid", method: "GCash" },
  { id: "TXN-0090", tenant: "Aisha R.", property: "Makati 1BR", amount: 28500, date: "Sep 5, 2026", status: "paid", method: "Bank transfer" },
  { id: "TXN-0089", tenant: "Jerome T.", property: "QC Bedspace", amount: 18500, date: "Sep 3, 2026", status: "late", method: "Cash" },
  { id: "TXN-0088", tenant: "Patricia L.", property: "Pasig Room", amount: 22000, date: "Sep 1, 2026", status: "paid", method: "Maya" },
  { id: "TXN-0087", tenant: "Marco A.", property: "Mandaluyong", amount: 23500, date: "Aug 31, 2026", status: "paid", method: "GCash" },
  { id: "TXN-0086", tenant: "Diana S.", property: "BGC Studio", amount: 18500, date: "Aug 28, 2026", status: "overdue", method: "—" },
  { id: "TXN-0085", tenant: "Luis B.", property: "Makati 1BR", amount: 28500, date: "Aug 25, 2026", status: "paid", method: "GCash" },
  { id: "TXN-0084", tenant: "Sara N.", property: "QC Bedspace", amount: 18500, date: "Aug 20, 2026", status: "pending", method: "—" },
];

const STAT_COLORS: Record<string, string> = {
  paid: "bg-emerald-100 text-emerald-700",
  late: "bg-amber-100 text-amber-700",
  pending: "bg-blue-100 text-blue-700",
  overdue: "bg-red-100 text-red-700",
};

const fmt = (n: number) => `₱${n.toLocaleString()}`;

function StatCard({ label, value, sub, trend, trendUp }: { label: string; value: string; sub?: string; trend?: string; trendUp?: boolean }) {
  return (
    <div className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm space-y-1.5">
      <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide">{label}</p>
      <p className="text-2xl font-bold text-gray-900">{value}</p>
      {sub && <p className="text-xs text-gray-400">{sub}</p>}
      {trend && (
        <div className={`inline-flex items-center gap-1 text-xs font-semibold px-2 py-0.5 rounded-full ${trendUp ? "bg-emerald-50 text-emerald-700" : "bg-red-50 text-red-600"}`}>
          {trendUp ? "↑" : "↓"} {trend}
        </div>
      )}
    </div>
  );
}

const PERIODS = ["3M", "6M", "9M", "All"] as const;
type Period = typeof PERIODS[number];

export default function Analytics() {
  const navigate = useNavigate();
  const [period, setPeriod] = useState<Period>("All");
  const [activeTab, setActiveTab] = useState<"overview" | "transactions">("overview");

  const sliceMap: Record<Period, number> = { "3M": 3, "6M": 6, "9M": 9, All: 12 };
  const chartData = MONTHLY_REVENUE.slice(-sliceMap[period]);

  const totalRevenue = chartData.reduce((s, r) => s + r.revenue, 0);
  const totalExpenses = chartData.reduce((s, r) => s + r.expenses, 0);
  const totalNet = chartData.reduce((s, r) => s + r.net, 0);

  return (
    <div className="min-h-screen bg-gray-50 pb-24">

      {/* Header */}
      <header className="sticky top-0 z-40 bg-white border-b border-gray-100 shadow-sm">
        <div className="max-w-5xl mx-auto px-3 sm:px-5 h-14 flex items-center justify-between gap-2">
          <button onClick={() => navigate("/dashboard")} className="flex items-center gap-2 text-sm font-medium text-gray-600 hover:text-blue-600 transition-colors">
            <svg viewBox="0 0 20 20" className="w-4 h-4 fill-current" aria-hidden="true">
              <path fillRule="evenodd" d="M9.707 16.707a1 1 0 0 1-1.414 0l-6-6a1 1 0 0 1 0-1.414l6-6a1 1 0 0 1 1.414 1.414L5.414 9H17a1 1 0 1 1 0 2H5.414l4.293 4.293a1 1 0 0 1 0 1.414z" clipRule="evenodd" />
            </svg>
            <span className="hidden sm:inline">Dashboard</span>
          </button>
          <span className="font-bold text-sm sm:text-base text-gray-900 text-center">Revenue Analytics</span>
          <button className="flex items-center gap-1.5 text-sm font-medium text-blue-600 border border-blue-200 px-3 py-1.5 rounded-full hover:bg-blue-50 transition-colors">
            <svg viewBox="0 0 20 20" className="w-4 h-4 fill-current" aria-hidden="true">
              <path fillRule="evenodd" d="M3 17a1 1 0 0 1 1-1h12a1 1 0 1 1 0 2H4a1 1 0 0 1-1-1zm3.293-7.707a1 1 0 0 1 1.414 0L9 10.586V3a1 1 0 1 1 2 0v7.586l1.293-1.293a1 1 0 1 1 1.414 1.414l-3 3a1 1 0 0 1-1.414 0l-3-3a1 1 0 0 1 0-1.414z" clipRule="evenodd" />
            </svg>
            <span className="hidden sm:inline">Export</span>
          </button>
        </div>
      </header>

      <div className="max-w-5xl mx-auto px-3 sm:px-5 py-5 sm:py-6 space-y-5 sm:space-y-6">

        {/* Period filter */}
        <div className="flex items-center justify-between flex-wrap gap-3">
          <div>
            <h1 className="text-xl font-bold text-gray-900">Revenue Report</h1>
            <p className="text-sm text-gray-400 mt-0.5">Jan – Sep 2026 · All properties</p>
          </div>
          <div className="flex gap-1 bg-gray-100 p-1 rounded-xl">
            {PERIODS.map((p) => (
              <button key={p} onClick={() => setPeriod(p)} className={`px-4 py-1.5 rounded-lg text-sm font-semibold transition-colors ${period === p ? "bg-white text-blue-600 shadow-sm" : "text-gray-500 hover:text-gray-700"}`}>
                {p}
              </button>
            ))}
          </div>
        </div>

        {/* KPI cards */}
        <div className="grid grid-cols-1 min-[380px]:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          <StatCard label="Total revenue" value={fmt(totalRevenue)} sub={`Last ${chartData.length} months`} trend="14.2% vs prior" trendUp />
          <StatCard label="Total expenses" value={fmt(totalExpenses)} sub="Maintenance + fees" trend="3.1% vs prior" trendUp={false} />
          <StatCard label="Net income" value={fmt(totalNet)} sub="Revenue minus expenses" trend="19.6% vs prior" trendUp />
          <StatCard label="Collection rate" value="93.4%" sub="of expected rent" trend="2.1% vs prior" trendUp />
        </div>

        {/* Tabs */}
        <div className="flex gap-1 border-b border-gray-200">
          {(["overview", "transactions"] as const).map((t) => (
            <button key={t} onClick={() => setActiveTab(t)} className={`px-4 py-2.5 text-sm font-semibold capitalize border-b-2 -mb-px transition-colors ${activeTab === t ? "border-blue-600 text-blue-600" : "border-transparent text-gray-500 hover:text-gray-700"}`}>
              {t}
            </button>
          ))}
        </div>

        {activeTab === "overview" && (
          <>
            {/* Revenue vs Expenses area chart */}
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 space-y-4">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <div>
                  <h2 className="font-bold text-gray-900">Revenue vs Expenses</h2>
                  <p className="text-xs text-gray-400 mt-0.5">Monthly comparison</p>
                </div>
                <div className="flex items-center gap-4 text-xs font-medium">
                  <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded-full bg-blue-500" />Revenue</span>
                  <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded-full bg-red-400" />Expenses</span>
                  <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded-full bg-emerald-400" />Net</span>
                </div>
              </div>
              <ResponsiveContainer width="100%" height={220}>
                <AreaChart data={chartData} margin={{ top: 4, right: 4, left: -16, bottom: 0 }}>
                  <defs>
                    <linearGradient id="gRev" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.15} />
                      <stop offset="95%" stopColor="#3B82F6" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="gNet" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#22C55E" stopOpacity={0.12} />
                      <stop offset="95%" stopColor="#22C55E" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" vertical={false} />
                  <XAxis dataKey="month" tick={{ fontSize: 11, fill: "#94A3B8" }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 11, fill: "#94A3B8" }} axisLine={false} tickLine={false} tickFormatter={(v) => `₱${(v / 1000).toFixed(0)}k`} />
                  <Tooltip formatter={(v) => [fmt(Number(v)), ""]} contentStyle={{ borderRadius: 12, border: "1px solid #E2E8F0", fontSize: 12 }} />
                  <Area type="monotone" dataKey="revenue" stroke="#3B82F6" strokeWidth={2} fill="url(#gRev)" dot={false} name="Revenue" />
                  <Area type="monotone" dataKey="net" stroke="#22C55E" strokeWidth={2} fill="url(#gNet)" dot={false} name="Net income" />
                  <Line type="monotone" dataKey="expenses" stroke="#F87171" strokeWidth={2} dot={false} name="Expenses" />
                </AreaChart>
              </ResponsiveContainer>
            </div>

            {/* Two columns: property breakdown + payment status */}
            <div className="grid md:grid-cols-2 gap-4">

              {/* Per-property revenue bar */}
              <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 space-y-4">
                <div>
                  <h2 className="font-bold text-gray-900">Revenue by Property</h2>
                  <p className="text-xs text-gray-400 mt-0.5">Monthly contribution</p>
                </div>
                <ResponsiveContainer width="100%" height={200}>
                  <BarChart data={PROPERTY_REVENUE} layout="vertical" margin={{ top: 0, right: 8, left: 0, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" horizontal={false} />
                    <XAxis type="number" tick={{ fontSize: 10, fill: "#94A3B8" }} axisLine={false} tickLine={false} tickFormatter={(v) => `₱${v / 1000}k`} />
                    <YAxis type="category" dataKey="name" tick={{ fontSize: 11, fill: "#64748B" }} axisLine={false} tickLine={false} width={90} />
                    <Tooltip formatter={(v) => [fmt(Number(v)), "Revenue"]} contentStyle={{ borderRadius: 12, border: "1px solid #E2E8F0", fontSize: 12 }} />
                    <Bar dataKey="revenue" radius={[0, 6, 6, 0]} fill="#3B82F6" />
                  </BarChart>
                </ResponsiveContainer>
                <div className="space-y-2">
                  {PROPERTY_REVENUE.map((p) => (
                    <div key={p.name} className="flex items-center justify-between text-sm">
                      <span className="text-gray-600">{p.name}</span>
                      <div className="flex items-center gap-3">
                        <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${p.occupancy === 100 ? "bg-emerald-100 text-emerald-700" : "bg-blue-100 text-blue-700"}`}>
                          {p.occupancy}% occ.
                        </span>
                        <span className="font-semibold text-gray-900">{fmt(p.revenue)}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Payment status donut */}
              <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 space-y-4">
                <div>
                  <h2 className="font-bold text-gray-900">Payment Status</h2>
                  <p className="text-xs text-gray-400 mt-0.5">All tenants this month</p>
                </div>
                <div className="flex items-center gap-4">
                  <ResponsiveContainer width={160} height={160}>
                    <PieChart>
                      <Pie data={PAYMENT_STATUS} innerRadius={48} outerRadius={72} paddingAngle={3} dataKey="value" startAngle={90} endAngle={-270}>
                        {PAYMENT_STATUS.map((entry, i) => <Cell key={i} fill={entry.color} />)}
                      </Pie>
                      <Tooltip formatter={(v) => [`${v}%`, ""]} contentStyle={{ borderRadius: 12, border: "1px solid #E2E8F0", fontSize: 12 }} />
                    </PieChart>
                  </ResponsiveContainer>
                  <div className="flex-1 space-y-3">
                    {PAYMENT_STATUS.map((s) => (
                      <div key={s.name} className="flex items-center gap-2.5">
                        <span className="w-3 h-3 rounded-full shrink-0" style={{ background: s.color }} />
                        <div className="flex-1">
                          <div className="flex items-center justify-between text-sm">
                            <span className="text-gray-600">{s.name}</span>
                            <span className="font-semibold text-gray-900">{s.value}%</span>
                          </div>
                          <div className="h-1.5 bg-gray-100 rounded-full mt-1">
                            <div className="h-full rounded-full" style={{ width: `${s.value}%`, background: s.color }} />
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Weekly collections bar */}
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 space-y-4">
              <div>
                <h2 className="font-bold text-gray-900">Weekly Collections</h2>
                <p className="text-xs text-gray-400 mt-0.5">Aug – Sep 2026</p>
              </div>
              <ResponsiveContainer width="100%" height={180}>
                <BarChart data={WEEKLY_COLLECTIONS} margin={{ top: 4, right: 4, left: -16, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" vertical={false} />
                  <XAxis dataKey="week" tick={{ fontSize: 11, fill: "#94A3B8" }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 11, fill: "#94A3B8" }} axisLine={false} tickLine={false} tickFormatter={(v) => `₱${v / 1000}k`} />
                  <Tooltip formatter={(v) => [fmt(Number(v)), "Collected"]} contentStyle={{ borderRadius: 12, border: "1px solid #E2E8F0", fontSize: 12 }} />
                  <Bar dataKey="amount" radius={[6, 6, 0, 0]} fill="#2563EB" />
                </BarChart>
              </ResponsiveContainer>
            </div>

            {/* Summary cards */}
            <div className="grid sm:grid-cols-3 gap-4">
              {[
                { label: "Highest earning month", value: "Sep 2026", sub: fmt(129500), icon: "🏆", color: "bg-amber-50 border-amber-200" },
                { label: "Avg monthly revenue", value: fmt(Math.round(totalRevenue / chartData.length)), sub: `Over ${chartData.length} months`, icon: "📊", color: "bg-blue-50 border-blue-200" },
                { label: "Projected (Oct)", value: fmt(140000), sub: "Based on trend", icon: "📈", color: "bg-emerald-50 border-emerald-200" },
              ].map((c) => (
                <div key={c.label} className={`rounded-2xl border p-4 space-y-1 ${c.color}`}>
                  <span className="text-2xl">{c.icon}</span>
                  <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mt-2">{c.label}</p>
                  <p className="text-xl font-bold text-gray-900">{c.value}</p>
                  <p className="text-xs text-gray-500">{c.sub}</p>
                </div>
              ))}
            </div>
          </>
        )}

        {activeTab === "transactions" && (
          <div className="space-y-4">

            {/* Filters */}
            <div className="flex flex-wrap gap-2">
              {["All", "Paid", "Late", "Pending", "Overdue"].map((f) => (
                <button key={f} className={`text-sm font-medium px-3 py-1.5 rounded-full border transition-colors ${f === "All" ? "bg-blue-600 border-blue-600 text-white" : "border-gray-200 text-gray-600 hover:border-blue-400 hover:text-blue-600"}`}>
                  {f}
                </button>
              ))}
              <div className="ml-auto flex items-center gap-2 border border-gray-200 rounded-xl px-3 py-1.5 text-sm text-gray-500">
                <svg viewBox="0 0 20 20" className="w-4 h-4 fill-current" aria-hidden="true">
                  <path fillRule="evenodd" d="M8 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM2 8a6 6 0 1 1 10.89 3.476l4.817 4.817a1 1 0 0 1-1.414 1.414l-4.816-4.816A6 6 0 0 1 2 8z" clipRule="evenodd" />
                </svg>
                Search
              </div>
            </div>

            {/* Table */}
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-gray-100 bg-gray-50">
                      {["Transaction", "Tenant", "Property", "Amount", "Date", "Method", "Status"].map((h) => (
                        <th key={h} className="text-left px-4 py-3 text-xs font-semibold text-gray-400 uppercase tracking-wide whitespace-nowrap">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50">
                    {TRANSACTIONS.map((tx) => (
                      <tr
                        key={tx.id}
                        onClick={() => tx.status === "pending" && navigate("/booking-confirmation")}
                        className={`hover:bg-gray-50 transition-colors ${tx.status === "pending" ? "cursor-pointer" : ""}`}
                      >
                        <td className="px-4 py-3.5 font-mono text-xs text-gray-500">{tx.id}</td>
                        <td className="px-4 py-3.5 font-medium text-gray-900 whitespace-nowrap">{tx.tenant}</td>
                        <td className="px-4 py-3.5 text-gray-600 whitespace-nowrap">{tx.property}</td>
                        <td className="px-4 py-3.5 font-semibold text-gray-900">{fmt(tx.amount)}</td>
                        <td className="px-4 py-3.5 text-gray-500 whitespace-nowrap">{tx.date}</td>
                        <td className="px-4 py-3.5 text-gray-500">{tx.method}</td>
                        <td className="px-4 py-3.5">
                          <span className={`text-xs font-semibold px-2.5 py-1 rounded-full capitalize ${STAT_COLORS[tx.status]}`}>
                            {tx.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="px-4 py-3 border-t border-gray-100 flex items-center justify-between text-sm text-gray-500">
                <span>Showing {TRANSACTIONS.length} of 148 transactions</span>
                <div className="flex gap-1">
                  <button className="px-3 py-1.5 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors">← Prev</button>
                  <button className="px-3 py-1.5 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors">Next →</button>
                </div>
              </div>
            </div>

            {/* Totals summary */}
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {[
                { label: "Total collected", value: fmt(TRANSACTIONS.filter((t) => t.status === "paid" || t.status === "late").reduce((s, t) => s + t.amount, 0)), color: "text-emerald-600" },
                { label: "Pending", value: fmt(TRANSACTIONS.filter((t) => t.status === "pending").reduce((s, t) => s + t.amount, 0)), color: "text-blue-600" },
                { label: "Overdue", value: fmt(TRANSACTIONS.filter((t) => t.status === "overdue").reduce((s, t) => s + t.amount, 0)), color: "text-red-500" },
                { label: "Late fees earned", value: "₱2,850", color: "text-amber-600" },
              ].map((s) => (
                <div key={s.label} className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4">
                  <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide">{s.label}</p>
                  <p className={`text-xl font-bold mt-1 ${s.color}`}>{s.value}</p>
                </div>
              ))}
            </div>
          </div>
        )}

      </div>

      <BottomNav />
    </div>
  );
}

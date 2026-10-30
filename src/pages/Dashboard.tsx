import { useState } from "react";
import { useNavigate } from "react-router";
import BottomNav from "../components/BottomNav";
import {
  AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, Cell, PieChart, Pie,
} from "recharts";

// ── Palette (blue brand, validated for CVD separation) ──
const C = {
  blue:    "#2563EB",
  blueL:   "#DBEAFE",
  indigo:  "#6366F1",
  teal:    "#0D9488",
  amber:   "#D97706",
  rose:    "#E11D48",
  gray:    "#64748B",
  surface: "#F8FAFC",
};

// ── Data ──
const REVENUE_DATA = [
  { month: "Apr", revenue: 124000, target: 110000 },
  { month: "May", revenue: 138000, target: 125000 },
  { month: "Jun", revenue: 155000, target: 140000 },
  { month: "Jul", revenue: 149000, target: 145000 },
  { month: "Aug", revenue: 167000, target: 155000 },
  { month: "Sep", revenue: 182000, target: 165000 },
  { month: "Oct", revenue: 174000, target: 170000 },
  { month: "Nov", revenue: 196000, target: 180000 },
  { month: "Dec", revenue: 213000, target: 195000 },
];

const OCCUPANCY_DATA = [
  { name: "Makati BH", occupied: 8, vacant: 2 },
  { name: "BGC Studio", occupied: 12, vacant: 1 },
  { name: "QC Apts", occupied: 6, vacant: 4 },
  { name: "Pasig Condo", occupied: 5, vacant: 0 },
  { name: "Alabang Rm", occupied: 7, vacant: 3 },
];

const CATEGORY_DATA = [
  { name: "Boarding House", value: 38, color: C.blue },
  { name: "Studio Unit",    value: 29, color: C.indigo },
  { name: "Apartment",      value: 19, color: C.teal },
  { name: "Condominium",    value: 14, color: C.amber },
];

const INQUIRIES = [
  { id: 1, name: "Carlo Mendoza",  avatar: "CM", color: "bg-blue-600",   listing: "Modern Studio near BGC",           time: "5m ago",   status: "new",     message: "Hi, is the unit still available for December?" },
  { id: 2, name: "Aisha Reyes",    avatar: "AR", color: "bg-violet-500", listing: "Bed Space — Sampaloc Dorm",         time: "23m ago",  status: "new",     message: "Can I schedule a viewing this Saturday morning?" },
  { id: 3, name: "Jerome Tan",     avatar: "JT", color: "bg-emerald-500",listing: "2BR Condo, Ortigas",               time: "1h ago",   status: "replied", message: "What documents do I need to submit?" },
  { id: 4, name: "Maria Santos",   avatar: "MS", color: "bg-rose-500",   listing: "Bright 1BR Apartment, QC",         time: "3h ago",   status: "replied", message: "Is the ₱14,000 inclusive of water?" },
  { id: 5, name: "Ben Torres",     avatar: "BT", color: "bg-amber-500",  listing: "Private Room — Makati BH",         time: "5h ago",   status: "closed",  message: "Thanks! I'll sign the contract tomorrow." },
];

const PROPERTIES = [
  { id: 1, title: "Makati Boarding House",    units: 10, occupied: 8,  price: 8500,  status: "active",   revenue: 68000,  img: "https://images.unsplash.com/photo-1721521906533-7d763cbcd0a4?w=120&h=80&fit=crop&auto=format" },
  { id: 2, title: "BGC Studio Units",         units: 13, occupied: 12, price: 18500, status: "active",   revenue: 222000, img: "https://images.unsplash.com/photo-1633505765486-e404bbbec654?w=120&h=80&fit=crop&auto=format" },
  { id: 3, title: "QC Apartments",            units: 10, occupied: 6,  price: 14000, status: "active",   revenue: 84000,  img: "https://images.unsplash.com/photo-1585412727339-54e4bae3bbf9?w=120&h=80&fit=crop&auto=format" },
  { id: 4, title: "Ortigas 2BR Condo",        units: 5,  occupied: 5,  price: 32000, status: "active",   revenue: 160000, img: "https://images.unsplash.com/photo-1702014862053-946a122b920d?w=120&h=80&fit=crop&auto=format" },
  { id: 5, title: "Alabang Furnished Rooms",  units: 10, occupied: 7,  price: 22000, status: "pending",  revenue: 154000, img: "https://images.unsplash.com/photo-1585128792103-0b591f96512e?w=120&h=80&fit=crop&auto=format" },
];

const RECENT_ACTIVITY = [
  { icon: "✅", text: "New lease signed — Carlo Mendoza, BGC Studio", time: "10m ago", color: "text-emerald-600" },
  { icon: "💬", text: "5 new inquiries received today", time: "1h ago", color: "text-blue-600" },
  { icon: "⚠️", text: "QC Apartment unit 3B — maintenance request", time: "2h ago", color: "text-amber-600" },
  { icon: "🔄", text: "Lease renewed — Jerome Tan, Ortigas Condo", time: "4h ago", color: "text-indigo-600" },
  { icon: "📋", text: "New listing published — Mandaluyong Studio", time: "Yesterday", color: "text-gray-500" },
];

// ── Subcomponents ──
function StatCard({ label, value, sub, icon, trend, trendUp }: {
  label: string; value: string; sub: string; icon: string; trend: string; trendUp: boolean;
}) {
  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 space-y-3">
      <div className="flex items-center justify-between">
        <span className="text-2xl">{icon}</span>
        <span className={`text-xs font-semibold px-2 py-1 rounded-full flex items-center gap-1 ${trendUp ? "bg-emerald-50 text-emerald-700" : "bg-rose-50 text-rose-600"}`}>
          {trendUp ? "▲" : "▼"} {trend}
        </span>
      </div>
      <div>
        <p className="text-2xl font-bold text-gray-900">{value}</p>
        <p className="text-sm text-gray-500 mt-0.5">{label}</p>
      </div>
      <p className="text-xs text-gray-400 border-t border-gray-50 pt-2">{sub}</p>
    </div>
  );
}

function StatusBadge({ status }: { status: string }) {
  const map: Record<string, string> = {
    new:     "bg-blue-50 text-blue-700 border-blue-200",
    replied: "bg-amber-50 text-amber-700 border-amber-200",
    closed:  "bg-gray-100 text-gray-500 border-gray-200",
    active:  "bg-emerald-50 text-emerald-700 border-emerald-200",
    pending: "bg-amber-50 text-amber-700 border-amber-200",
  };
  return (
    <span className={`text-xs font-semibold px-2.5 py-1 rounded-full border capitalize ${map[status] ?? ""}`}>
      {status}
    </span>
  );
}

const REVENUE_TOOLTIP = ({ active, payload, label }: any) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-white border border-gray-200 rounded-xl shadow-lg px-4 py-3 text-sm">
      <p className="font-semibold text-gray-700 mb-1">{label}</p>
      <p className="text-blue-600 font-bold">Revenue: ₱{payload[0]?.value?.toLocaleString()}</p>
      <p className="text-gray-400">Target: ₱{payload[1]?.value?.toLocaleString()}</p>
    </div>
  );
};

const OCCUPANCY_TOOLTIP = ({ active, payload, label }: any) => {
  if (!active || !payload?.length) return null;
  const total = (payload[0]?.value ?? 0) + (payload[1]?.value ?? 0);
  return (
    <div className="bg-white border border-gray-200 rounded-xl shadow-lg px-4 py-3 text-sm">
      <p className="font-semibold text-gray-700 mb-1">{label}</p>
      <p className="text-blue-600 font-bold">Occupied: {payload[0]?.value} / {total}</p>
      <p className="text-gray-400">Vacant: {payload[1]?.value}</p>
    </div>
  );
};

export default function Dashboard() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<"properties" | "inquiries">("properties");
  const [period, setPeriod] = useState<"6m" | "9m" | "all">("9m");

  const revenueSlice = period === "6m" ? REVENUE_DATA.slice(-6) : period === "9m" ? REVENUE_DATA : REVENUE_DATA;
  const totalRevenue  = PROPERTIES.reduce((s, p) => s + p.revenue, 0);
  const totalUnits    = PROPERTIES.reduce((s, p) => s + p.units, 0);
  const totalOccupied = PROPERTIES.reduce((s, p) => s + p.occupied, 0);

  return (
    <div className="flex h-dvh min-h-0 bg-gray-50 overflow-hidden">

      {/* ── Main ── */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">

        {/* Topbar */}
        <header className="h-16 bg-white border-b border-gray-100 flex items-center justify-between px-5 gap-4 shrink-0">
          <div className="flex items-center gap-3">
            <div>
              <h1 className="text-base font-bold text-gray-900">Dashboard</h1>
              <p className="text-xs text-gray-400 hidden sm:block">Monday, September 7, 2026</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button className="relative p-2 rounded-xl hover:bg-gray-100 transition-colors">
              <svg viewBox="0 0 24 24" className="w-5 h-5 fill-none stroke-current text-gray-600" strokeWidth="2" aria-hidden="true">
                <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9M13.73 21a2 2 0 0 1-3.46 0" />
              </svg>
              <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-blue-600 rounded-full" />
            </button>
            <button onClick={() => navigate("/add-listing")} className="hidden sm:flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold px-4 py-2 rounded-xl transition-colors">
              <svg viewBox="0 0 20 20" className="w-4 h-4 fill-current" aria-hidden="true">
                <path fillRule="evenodd" d="M10 3a1 1 0 0 1 1 1v5h5a1 1 0 1 1 0 2h-5v5a1 1 0 1 1-2 0v-5H4a1 1 0 1 1 0-2h5V4a1 1 0 0 1 1-1z" clipRule="evenodd" />
              </svg>
              Add listing
            </button>
          </div>
        </header>

        {/* Scrollable content */}
        <main className="flex-1 overflow-y-auto overscroll-contain p-3 sm:p-5 pb-24 space-y-4 sm:space-y-6">

          {/* ── Stat cards ── */}
          <div className="grid grid-cols-1 min-[380px]:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            <StatCard icon="💰" label="Monthly revenue"     value={`₱${(totalRevenue / 1000).toFixed(0)}k`} sub="↑ ₱17k vs last month"         trend="8.9%"  trendUp={true}  />
            <StatCard icon="🏠" label="Total units"         value={`${totalUnits}`}                          sub={`${totalOccupied} occupied, ${totalUnits - totalOccupied} vacant`} trend="2 new" trendUp={true}  />
            <StatCard icon="📋" label="Active bookings"     value="38"                                        sub="3 leases expiring this month"   trend="12.5%" trendUp={true}  />
            <StatCard icon="💬" label="Pending inquiries"   value="5"                                         sub="Avg. response time: 1.4h"       trend="2"     trendUp={false} />
          </div>

          {/* ── Charts row ── */}
          <div className="grid lg:grid-cols-3 gap-5">

            {/* Revenue area chart — 2/3 width */}
            <div className="lg:col-span-2 bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
              <div className="flex items-start justify-between mb-5 flex-wrap gap-3">
                <div>
                  <h2 className="font-bold text-gray-900">Revenue over time</h2>
                  <p className="text-xs text-gray-400 mt-0.5">Monthly revenue vs target</p>
                </div>
                <div className="flex items-center gap-1 bg-gray-100 rounded-xl p-1">
                  {(["6m", "9m", "all"] as const).map((p) => (
                    <button key={p} onClick={() => setPeriod(p)} className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors ${period === p ? "bg-white text-gray-900 shadow-sm" : "text-gray-500 hover:text-gray-700"}`}>
                      {p === "all" ? "All" : p.toUpperCase()}
                    </button>
                  ))}
                </div>
              </div>

              {/* Legend */}
              <div className="flex items-center gap-5 mb-4 text-xs text-gray-500">
                <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded-full bg-blue-500 inline-block" />Revenue</span>
                <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded-full bg-gray-300 inline-block" />Target</span>
              </div>

              <ResponsiveContainer width="100%" height={220}>
                <AreaChart data={revenueSlice} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%"  stopColor={C.blue}   stopOpacity={0.15} />
                      <stop offset="95%" stopColor={C.blue}   stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" vertical={false} />
                  <XAxis dataKey="month" tick={{ fontSize: 11, fill: "#94A3B8" }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 11, fill: "#94A3B8" }} axisLine={false} tickLine={false} tickFormatter={(v) => `₱${(v / 1000).toFixed(0)}k`} />
                  <Tooltip content={<REVENUE_TOOLTIP />} cursor={{ stroke: C.blue, strokeWidth: 1, strokeDasharray: "4 4" }} />
                  <Area type="monotone" dataKey="revenue" stroke={C.blue} strokeWidth={2} fill="url(#revGrad)" dot={false} activeDot={{ r: 5, fill: C.blue, strokeWidth: 2, stroke: "white" }} />
                  <Area type="monotone" dataKey="target"  stroke="#CBD5E1" strokeWidth={1.5} fill="none" strokeDasharray="4 4" dot={false} activeDot={{ r: 4, fill: "#CBD5E1", strokeWidth: 2, stroke: "white" }} />
                </AreaChart>
              </ResponsiveContainer>
            </div>

            {/* Category donut — 1/3 width */}
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 flex flex-col">
              <h2 className="font-bold text-gray-900 mb-1">Listing types</h2>
              <p className="text-xs text-gray-400 mb-4">By category share</p>

              <div className="flex-1 flex items-center justify-center">
                <ResponsiveContainer width="100%" height={180}>
                  <PieChart>
                    <Pie
                      data={CATEGORY_DATA}
                      cx="50%" cy="50%"
                      innerRadius={52} outerRadius={80}
                      paddingAngle={3}
                      dataKey="value"
                      stroke="none"
                    >
                      {CATEGORY_DATA.map((entry, i) => (
                        <Cell key={i} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip formatter={(val) => [`${val}%`, ""]} contentStyle={{ borderRadius: 12, border: "1px solid #E2E8F0", fontSize: 12 }} />
                  </PieChart>
                </ResponsiveContainer>
              </div>

              <div className="space-y-2 mt-2">
                {CATEGORY_DATA.map((d) => (
                  <div key={d.name} className="flex items-center justify-between text-xs">
                    <span className="flex items-center gap-2 text-gray-600">
                      <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: d.color }} />
                      {d.name}
                    </span>
                    <span className="font-semibold text-gray-900">{d.value}%</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* ── Occupancy bar chart ── */}
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
            <div className="flex items-start justify-between mb-5 flex-wrap gap-3">
              <div>
                <h2 className="font-bold text-gray-900">Occupancy by property</h2>
                <p className="text-xs text-gray-400 mt-0.5">Occupied vs vacant units</p>
              </div>
              <div className="flex items-center gap-5 text-xs text-gray-500">
                <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded-sm bg-blue-500 inline-block" />Occupied</span>
                <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded-sm bg-blue-100 inline-block" />Vacant</span>
              </div>
            </div>
            <ResponsiveContainer width="100%" height={180}>
              <BarChart data={OCCUPANCY_DATA} barGap={4} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" vertical={false} />
                <XAxis dataKey="name" tick={{ fontSize: 11, fill: "#94A3B8" }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: "#94A3B8" }} axisLine={false} tickLine={false} allowDecimals={false} />
                <Tooltip content={<OCCUPANCY_TOOLTIP />} cursor={{ fill: "#F8FAFC" }} />
                <Bar dataKey="occupied" stackId="a" fill={C.blue}   radius={[0, 0, 0, 0]} maxBarSize={44} />
                <Bar dataKey="vacant"   stackId="a" fill={C.blueL}  radius={[4, 4, 0, 0]} maxBarSize={44} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* ── Properties / Inquiries tabs ── */}
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
            <div className="flex items-center justify-between px-5 pt-5 pb-0 gap-4 flex-wrap">
              <div className="flex gap-1 bg-gray-100 rounded-xl p-1">
                {(["properties", "inquiries"] as const).map((t) => (
                  <button
                    key={t}
                    onClick={() => setActiveTab(t)}
                    className={`px-4 py-2 text-sm font-semibold rounded-lg capitalize transition-colors ${activeTab === t ? "bg-white text-gray-900 shadow-sm" : "text-gray-500 hover:text-gray-700"}`}
                  >
                    {t}
                    {t === "inquiries" && <span className="ml-2 bg-blue-600 text-white text-xs font-bold px-1.5 py-0.5 rounded-full">5</span>}
                  </button>
                ))}
              </div>
              <button className="text-sm text-blue-600 font-semibold hover:underline">View all</button>
            </div>

            {/* Properties table */}
            {activeTab === "properties" && (
              <div className="overflow-x-auto mt-4">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-gray-100">
                      <th className="text-left text-xs font-semibold text-gray-400 uppercase tracking-wide px-5 py-3">Property</th>
                      <th className="text-left text-xs font-semibold text-gray-400 uppercase tracking-wide px-4 py-3 hidden sm:table-cell">Units</th>
                      <th className="text-left text-xs font-semibold text-gray-400 uppercase tracking-wide px-4 py-3">Occupancy</th>
                      <th className="text-left text-xs font-semibold text-gray-400 uppercase tracking-wide px-4 py-3 hidden md:table-cell">Price/mo</th>
                      <th className="text-left text-xs font-semibold text-gray-400 uppercase tracking-wide px-4 py-3 hidden lg:table-cell">Revenue</th>
                      <th className="text-left text-xs font-semibold text-gray-400 uppercase tracking-wide px-4 py-3">Status</th>
                      <th className="px-5 py-3" />
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50">
                    {PROPERTIES.map((p) => {
                      const pct = Math.round((p.occupied / p.units) * 100);
                      return (
                        <tr key={p.id} className="hover:bg-gray-50 transition-colors group">
                          <td className="px-5 py-4">
                            <div className="flex items-center gap-3">
                              <div className="w-12 h-10 rounded-xl overflow-hidden bg-blue-50 shrink-0">
                                <img src={p.img} alt={p.title} className="w-full h-full object-cover" />
                              </div>
                              <span className="font-semibold text-gray-900 line-clamp-1">{p.title}</span>
                            </div>
                          </td>
                          <td className="px-4 py-4 text-gray-600 hidden sm:table-cell">{p.units}</td>
                          <td className="px-4 py-4">
                            <div className="flex items-center gap-2">
                              <div className="w-20 h-1.5 bg-gray-100 rounded-full overflow-hidden">
                                <div className="h-full bg-blue-500 rounded-full" style={{ width: `${pct}%` }} />
                              </div>
                              <span className="text-gray-700 font-medium text-xs">{pct}%</span>
                            </div>
                          </td>
                          <td className="px-4 py-4 text-gray-600 hidden md:table-cell">₱{p.price.toLocaleString()}</td>
                          <td className="px-4 py-4 font-semibold text-gray-900 hidden lg:table-cell">₱{p.revenue.toLocaleString()}</td>
                          <td className="px-4 py-4"><StatusBadge status={p.status} /></td>
                          <td className="px-5 py-4 text-right">
                            <button className="opacity-0 group-hover:opacity-100 text-xs font-semibold text-blue-600 hover:underline transition-opacity">Edit</button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}

            {/* Inquiries list */}
            {activeTab === "inquiries" && (
              <div className="divide-y divide-gray-50 mt-2">
                {INQUIRIES.map((inq) => (
                  <div key={inq.id} className="flex items-start gap-4 px-5 py-4 hover:bg-gray-50 transition-colors group">
                    <div className={`w-9 h-9 rounded-full ${inq.color} flex items-center justify-center text-white text-xs font-bold shrink-0 mt-0.5`}>
                      {inq.avatar}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2 flex-wrap">
                        <p className="font-semibold text-gray-900 text-sm">{inq.name}</p>
                        <div className="flex items-center gap-2 shrink-0">
                          <StatusBadge status={inq.status} />
                          <span className="text-xs text-gray-400">{inq.time}</span>
                        </div>
                      </div>
                      <p className="text-xs text-blue-600 font-medium mt-0.5">{inq.listing}</p>
                      <p className="text-sm text-gray-500 mt-1 line-clamp-1">"{inq.message}"</p>
                    </div>
                    <button className="opacity-0 group-hover:opacity-100 shrink-0 text-xs font-semibold text-blue-600 border border-blue-200 px-3 py-1.5 rounded-lg hover:bg-blue-50 transition-all mt-1">
                      Reply
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* ── Bottom row: activity + quick actions ── */}
          <div className="grid md:grid-cols-2 gap-5 pb-24 md:pb-4">

            {/* Recent activity */}
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
              <h2 className="font-bold text-gray-900 mb-4">Recent activity</h2>
              <div className="space-y-4">
                {RECENT_ACTIVITY.map((a, i) => (
                  <div key={i} className="flex items-start gap-3">
                    <span className="text-lg shrink-0 mt-0.5">{a.icon}</span>
                    <div className="flex-1 min-w-0">
                      <p className={`text-sm font-medium ${a.color} leading-snug`}>{a.text}</p>
                      <p className="text-xs text-gray-400 mt-0.5">{a.time}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Quick actions */}
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
              <h2 className="font-bold text-gray-900 mb-4">Quick actions</h2>
              <div className="grid grid-cols-2 gap-3">
                {[
                  { icon: "🏠", label: "Add new listing",    color: "bg-blue-50 text-blue-700 hover:bg-blue-100",    path: "/add-listing" },
                  { icon: "🗺️", label: "View on map",        color: "bg-indigo-50 text-indigo-700 hover:bg-indigo-100", path: "/listings?view=map" },
                  { icon: "👤", label: "Tenant profile",     color: "bg-emerald-50 text-emerald-700 hover:bg-emerald-100", path: "/profile" },
                  { icon: "📊", label: "My listings",        color: "bg-amber-50 text-amber-700 hover:bg-amber-100",  path: "/my-listings" },
                  { icon: "💬", label: "View inquiries",     color: "bg-violet-50 text-violet-700 hover:bg-violet-100", path: "/dashboard" },
                  { icon: "⚙️", label: "Settings",           color: "bg-gray-50 text-gray-700 hover:bg-gray-100",    path: "/profile" },
                ].map((action) => (
                  <button
                    key={action.label}
                    onClick={() => navigate(action.path)}
                    className={`flex items-center gap-2.5 px-4 py-3 rounded-xl text-sm font-semibold border border-transparent transition-colors text-left ${action.color}`}
                  >
                    <span className="text-lg shrink-0">{action.icon}</span>
                    {action.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

        </main>

        <BottomNav />

      </div>
    </div>
  );
}

import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import Navbar from "../Components/common/Navbar";
import {
  Users,
  Compass,
  MapPin,
  DollarSign,
  Activity,
  Layers,
  Globe,
  Trash2,
  ExternalLink,
  ShieldCheck,
  TrendingUp,
  Loader2,
  CheckCircle,
  BarChart3,
  Calendar,
} from "lucide-react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";
import { adminApi } from "../api/adminApi";

const CATEGORY_COLORS = ["#003433", "#E8734A", "#3B82F6", "#8B5CF6", "#10B981", "#F59E0B"];
const ACTIVITY_COLORS = {
  Transport: "#3B82F6",
  Stay: "#8B5CF6",
  Activity: "#10B981",
  Food: "#F59E0B",
};

export default function AdminDashboardPage() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("overview"); // 'overview' | 'users' | 'trips'
  const [deletingId, setDeletingId] = useState(null);
  const [message, setMessage] = useState("");

  const fetchStats = async () => {
    setLoading(true);
    try {
      const res = await adminApi.getStats();
      if (res.data.success) {
        setStats(res.data.data);
      }
    } catch (err) {
      console.error("Admin stats fetch error:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, []);

  const handleDeleteUser = async (userId) => {
    if (!window.confirm("Are you sure you want to delete this user and all their associated trips?")) {
      return;
    }
    setDeletingId(userId);
    try {
      const res = await adminApi.deleteUser(userId);
      if (res.data.success) {
        setMessage("User deleted successfully.");
        setTimeout(() => setMessage(""), 3000);
        await fetchStats();
      }
    } catch (err) {
      console.error("Delete user error:", err);
      alert("Failed to delete user.");
    } finally {
      setDeletingId(null);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#FAF8F5] flex flex-col">
        <Navbar />
        <div className="flex-grow flex items-center justify-center">
          <div className="flex flex-col items-center gap-3">
            <Loader2 className="animate-spin text-orange-600" size={36} />
            <p className="text-sm font-semibold text-slate-600">Loading Platform Intelligence & Analytics...</p>
          </div>
        </div>
      </div>
    );
  }

  const { metrics, tripsByCategory, activityCategoryBreakdown, topDestinations, recentTrips, users } =
    stats || {
      metrics: {},
      tripsByCategory: [],
      activityCategoryBreakdown: [],
      topDestinations: [],
      recentTrips: [],
      users: [],
    };

  return (
    <div className="min-h-screen bg-[#FAF8F5] text-slate-800 flex flex-col">
      <Navbar />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 w-full flex-grow space-y-8">
        
        {/* Admin Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#ECE8E0] pb-6">
          <div className="flex items-center gap-3">
            <div className="p-3 rounded-2xl bg-[#003433] text-white shadow-md">
              <ShieldCheck size={28} />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="font-serif-heading text-3xl sm:text-4xl font-bold text-[#003433]">
                  Admin & Analytics Console
                </h1>
                <span className="px-2.5 py-0.5 rounded-full bg-orange-100 text-orange-700 text-xs font-bold uppercase tracking-wider">
                  Live
                </span>
              </div>
              <p className="text-sm text-slate-500 mt-1">
                Real-time platform adoption, travel itinerary trends, user engagement, and data controls
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 self-start sm:self-auto">
            <button
              onClick={fetchStats}
              className="inline-flex items-center gap-1.5 bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 px-4 py-2 rounded-full text-xs font-semibold shadow-xs transition-colors cursor-pointer"
            >
              <Activity size={14} className="text-orange-500" />
              Refresh Data
            </button>
            <Link
              to="/create"
              className="inline-flex items-center gap-1.5 bg-[#E8734A] hover:bg-[#d6643c] text-white px-5 py-2 rounded-full text-xs font-bold shadow-sm transition-all"
            >
              <Compass size={14} />
              Plan New Trip
            </Link>
          </div>
        </div>

        {message && (
          <div className="p-3.5 rounded-2xl bg-emerald-50 text-emerald-800 text-xs font-semibold flex items-center gap-2 border border-emerald-200">
            <CheckCircle size={16} />
            {message}
          </div>
        )}

        {/* ---------------- 1. Key Platform Metrics Grid ---------------- */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
          
          <div className="bg-white p-5 rounded-2xl border border-[#ECE8E0] shadow-xs">
            <div className="flex items-center justify-between text-slate-400 mb-2">
              <span className="text-[10px] font-bold uppercase tracking-wider">Total Users</span>
              <Users size={16} className="text-blue-500" />
            </div>
            <span className="text-2xl font-extrabold text-[#003433]">{metrics.totalUsers || 0}</span>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-[#ECE8E0] shadow-xs">
            <div className="flex items-center justify-between text-slate-400 mb-2">
              <span className="text-[10px] font-bold uppercase tracking-wider">Total Trips</span>
              <Compass size={16} className="text-orange-500" />
            </div>
            <span className="text-2xl font-extrabold text-[#003433]">{metrics.totalTrips || 0}</span>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-[#ECE8E0] shadow-xs">
            <div className="flex items-center justify-between text-slate-400 mb-2">
              <span className="text-[10px] font-bold uppercase tracking-wider">City Stops</span>
              <MapPin size={16} className="text-emerald-500" />
            </div>
            <span className="text-2xl font-extrabold text-[#003433]">{metrics.totalStops || 0}</span>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-[#ECE8E0] shadow-xs">
            <div className="flex items-center justify-between text-slate-400 mb-2">
              <span className="text-[10px] font-bold uppercase tracking-wider">Activities</span>
              <Layers size={16} className="text-purple-500" />
            </div>
            <span className="text-2xl font-extrabold text-[#003433]">{metrics.totalActivities || 0}</span>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-[#ECE8E0] shadow-xs">
            <div className="flex items-center justify-between text-slate-400 mb-2">
              <span className="text-[10px] font-bold uppercase tracking-wider">Public Shared</span>
              <Globe size={16} className="text-teal-500" />
            </div>
            <span className="text-2xl font-extrabold text-emerald-700">{metrics.publicTripsCount || 0}</span>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-[#ECE8E0] shadow-xs">
            <div className="flex items-center justify-between text-slate-400 mb-2">
              <span className="text-[10px] font-bold uppercase tracking-wider">Total Budget</span>
              <DollarSign size={16} className="text-amber-500" />
            </div>
            <span className="text-xl font-extrabold text-[#003433] font-mono">
              ${Number(metrics.totalBudget || 0).toLocaleString()}
            </span>
          </div>

        </div>

        {/* ---------------- Navigation Tabs ---------------- */}
        <div className="flex border-b border-slate-200 gap-6">
          <button
            onClick={() => setActiveTab("overview")}
            className={`pb-3 text-sm font-bold transition-all cursor-pointer ${
              activeTab === "overview"
                ? "text-[#003433] border-b-2 border-[#003433]"
                : "text-slate-500 hover:text-slate-800"
            }`}
          >
            Analytics & Trends
          </button>
          <button
            onClick={() => setActiveTab("users")}
            className={`pb-3 text-sm font-bold transition-all cursor-pointer ${
              activeTab === "users"
                ? "text-[#003433] border-b-2 border-[#003433]"
                : "text-slate-500 hover:text-slate-800"
            }`}
          >
            User Accounts Management ({users.length})
          </button>
          <button
            onClick={() => setActiveTab("trips")}
            className={`pb-3 text-sm font-bold transition-all cursor-pointer ${
              activeTab === "trips"
                ? "text-[#003433] border-b-2 border-[#003433]"
                : "text-slate-500 hover:text-slate-800"
            }`}
          >
            Platform Itineraries ({recentTrips.length})
          </button>
        </div>

        {/* ---------------- Tab 1: Analytics & Charts ---------------- */}
        {activeTab === "overview" && (
          <div className="space-y-8">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              
              {/* Chart 1: Trips by Category */}
              <div className="bg-white p-6 sm:p-7 rounded-3xl border border-[#ECE8E0] shadow-sm space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-serif-heading text-lg font-bold text-[#003433]">
                      Itineraries by Travel Category
                    </h3>
                    <p className="text-xs text-slate-400">Distribution of planned travel themes</p>
                  </div>
                  <BarChart3 size={20} className="text-orange-500" />
                </div>

                <div className="h-64 w-full pt-4">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={tripsByCategory}>
                      <XAxis dataKey="name" stroke="#94A3B8" fontSize={11} />
                      <YAxis stroke="#94A3B8" fontSize={11} allowDecimals={false} />
                      <Tooltip
                        contentStyle={{ backgroundColor: "#FFFFFF", borderRadius: "12px", border: "1px solid #E2E8F0" }}
                      />
                      <Bar dataKey="count" fill="#003433" radius={[8, 8, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Chart 2: Activity Cost Breakdown */}
              <div className="bg-white p-6 sm:p-7 rounded-3xl border border-[#ECE8E0] shadow-sm space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-serif-heading text-lg font-bold text-[#003433]">
                      Global Activity Expense Distribution
                    </h3>
                    <p className="text-xs text-slate-400">Aggregated spending across categories ($ USD)</p>
                  </div>
                  <DollarSign size={20} className="text-emerald-500" />
                </div>

                <div className="h-64 w-full pt-4">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={activityCategoryBreakdown}
                        dataKey="spend"
                        nameKey="name"
                        cx="50%"
                        cy="50%"
                        innerRadius={55}
                        outerRadius={80}
                        paddingAngle={4}
                      >
                        {activityCategoryBreakdown.map((entry) => (
                          <Cell
                            key={`cell-${entry.name}`}
                            fill={ACTIVITY_COLORS[entry.name] || "#003433"}
                          />
                        ))}
                      </Pie>
                      <Tooltip
                        formatter={(val) => [`$${Number(val).toLocaleString()}`, "Total Spend"]}
                        contentStyle={{ backgroundColor: "#FFFFFF", borderRadius: "12px", border: "1px solid #E2E8F0" }}
                      />
                      <Legend />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </div>

            </div>

            {/* Top Destinations Leaderboard */}
            <div className="bg-white p-6 sm:p-7 rounded-3xl border border-[#ECE8E0] shadow-sm space-y-4">
              <h3 className="font-serif-heading text-lg font-bold text-[#003433]">
                Top Trending Travel Destinations
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {topDestinations.map((dest, i) => (
                  <div
                    key={dest.destination}
                    className="p-4 rounded-2xl bg-[#FAF8F5] border border-slate-200/80 flex items-center justify-between"
                  >
                    <div className="flex items-center gap-3">
                      <span className="w-8 h-8 rounded-full bg-[#003433] text-white flex items-center justify-center font-bold text-xs">
                        #{i + 1}
                      </span>
                      <div>
                        <h4 className="font-bold text-slate-800 text-sm truncate max-w-[180px]">
                          {dest.destination}
                        </h4>
                        <span className="text-xs text-slate-400">Popularity Rank</span>
                      </div>
                    </div>
                    <span className="font-bold text-xs bg-orange-100 text-orange-700 px-2.5 py-1 rounded-full">
                      {dest.count} {dest.count === 1 ? "Trip" : "Trips"}
                    </span>
                  </div>
                ))}
              </div>
            </div>

          </div>
        )}

        {/* ---------------- Tab 2: Users Management Table ---------------- */}
        {activeTab === "users" && (
          <div className="bg-white rounded-3xl border border-[#ECE8E0] shadow-sm overflow-hidden">
            <div className="p-6 border-b border-slate-100 flex items-center justify-between">
              <div>
                <h3 className="font-serif-heading text-lg font-bold text-[#003433]">Registered Explorers</h3>
                <p className="text-xs text-slate-400">Manage user accounts and view trip creation activity</p>
              </div>
              <span className="text-xs font-bold px-3 py-1 bg-slate-100 text-slate-700 rounded-full">
                {users.length} Users Total
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#FAF8F5] text-slate-500 font-semibold border-b border-slate-200">
                  <tr>
                    <th className="px-6 py-3.5">User</th>
                    <th className="px-6 py-3.5">Email</th>
                    <th className="px-6 py-3.5">Location</th>
                    <th className="px-6 py-3.5 text-center">Trips Created</th>
                    <th className="px-6 py-3.5">Joined Date</th>
                    <th className="px-6 py-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {users.map((u) => (
                    <tr key={u.id} className="hover:bg-slate-50 transition-colors">
                      <td className="px-6 py-4 flex items-center gap-3">
                        {u.profilePhotoUrl ? (
                          <img
                            src={u.profilePhotoUrl}
                            alt={u.firstName}
                            className="w-8 h-8 rounded-full object-cover border border-slate-200"
                          />
                        ) : (
                          <div className="w-8 h-8 rounded-full bg-[#003433] text-white flex items-center justify-center font-bold text-xs">
                            {u.firstName?.charAt(0)}
                          </div>
                        )}
                        <span className="font-semibold text-slate-800">
                          {u.firstName} {u.lastName}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-slate-600">{u.email}</td>
                      <td className="px-6 py-4 text-slate-600">
                        {u.city ? `${u.city}${u.country ? `, ${u.country}` : ""}` : "—"}
                      </td>
                      <td className="px-6 py-4 text-center">
                        <span className="px-2.5 py-0.5 bg-orange-50 text-orange-700 rounded-full font-bold">
                          {u._count?.trips || 0}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-slate-400">
                        {new Date(u.createdAt).toLocaleDateString()}
                      </td>
                      <td className="px-6 py-4 text-right">
                        <button
                          onClick={() => handleDeleteUser(u.id)}
                          disabled={deletingId === u.id}
                          className="text-slate-400 hover:text-red-600 p-1.5 rounded-lg hover:bg-red-50 transition-colors cursor-pointer"
                          title="Delete User"
                        >
                          {deletingId === u.id ? <Loader2 size={15} className="animate-spin" /> : <Trash2 size={15} />}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ---------------- Tab 3: Platform Itineraries Table ---------------- */}
        {activeTab === "trips" && (
          <div className="bg-white rounded-3xl border border-[#ECE8E0] shadow-sm overflow-hidden">
            <div className="p-6 border-b border-slate-100 flex items-center justify-between">
              <div>
                <h3 className="font-serif-heading text-lg font-bold text-[#003433]">All Platform Itineraries</h3>
                <p className="text-xs text-slate-400">Inspect trips, destinations, stops, and budgets</p>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#FAF8F5] text-slate-500 font-semibold border-b border-slate-200">
                  <tr>
                    <th className="px-6 py-3.5">Trip Title</th>
                    <th className="px-6 py-3.5">Destination</th>
                    <th className="px-6 py-3.5">Author</th>
                    <th className="px-6 py-3.5">Stops</th>
                    <th className="px-6 py-3.5">Budget</th>
                    <th className="px-6 py-3.5">Visibility</th>
                    <th className="px-6 py-3.5 text-right">Open</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {recentTrips.map((trip) => (
                    <tr key={trip.id} className="hover:bg-slate-50 transition-colors">
                      <td className="px-6 py-4 font-bold text-slate-800">{trip.title}</td>
                      <td className="px-6 py-4 text-slate-600">{trip.destination}</td>
                      <td className="px-6 py-4 text-slate-600">
                        {trip.user ? `${trip.user.firstName} ${trip.user.lastName}` : "Community Explorer"}
                      </td>
                      <td className="px-6 py-4 text-slate-600 font-medium">
                        {trip._count?.stops || 0} stops
                      </td>
                      <td className="px-6 py-4 font-mono font-bold text-[#003433]">
                        ${Number(trip.budget || 0).toLocaleString()}
                      </td>
                      <td className="px-6 py-4">
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                            trip.isPublic
                              ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                              : "bg-slate-100 text-slate-600"
                          }`}
                        >
                          {trip.isPublic ? "Public" : "Private"}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <Link
                          to={`/itinerary/${trip.id}`}
                          className="inline-flex items-center gap-1 text-orange-600 hover:text-orange-700 font-semibold"
                        >
                          View <ExternalLink size={13} />
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

      </main>

      <footer className="border-t border-[#E8E4DC] py-8 bg-[#F4F1EB] mt-auto text-center text-xs text-slate-500">
        <p>© {new Date().getFullYear()} GlobeTrotter — Empowering Personalized Travel Planning (Admin Console)</p>
      </footer>
    </div>
  );
}

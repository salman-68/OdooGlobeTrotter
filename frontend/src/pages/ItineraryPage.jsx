import { useState, useEffect, useCallback } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import Navbar from "../Components/common/Navbar";
import {
  Calendar,
  MapPin,
  Share2,
  Globe,
  Lock,
  Plus,
  Trash2,
  DollarSign,
  Clock,
  Car,
  Hotel,
  Compass,
  Utensils,
  ChevronRight,
  ArrowLeft,
  Check,
  AlertTriangle,
  Loader2,
  TrendingUp,
  LayoutList,
  CalendarDays,
  Copy,
} from "lucide-react";
import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip } from "recharts";
import { itineraryApi } from "../api/itineraryApi";
import { useAuth } from "../context/AuthContext";

const CATEGORY_STYLES = {
  Transport: {
    bg: "bg-blue-50 text-blue-700 border-blue-200",
    icon: Car,
    color: "#3B82F6",
  },
  Stay: {
    bg: "bg-purple-50 text-purple-700 border-purple-200",
    icon: Hotel,
    color: "#8B5CF6",
  },
  Activity: {
    bg: "bg-emerald-50 text-emerald-700 border-emerald-200",
    icon: Compass,
    color: "#10B981",
  },
  Food: {
    bg: "bg-amber-50 text-amber-700 border-amber-200",
    icon: Utensils,
    color: "#F59E0B",
  },
};

export default function ItineraryPage() {
  const { tripId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [trip, setTrip] = useState(null);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);
  const [viewMode, setViewMode] = useState("timeline"); // 'timeline' | 'cities'
  
  // Quick add activity modal / inline state
  const [activeStopId, setActiveStopId] = useState(null);
  const [newActivity, setNewActivity] = useState({
    name: "",
    category: "Activity",
    cost: "",
    duration: "2 hours",
    time: "10:00 AM",
  });
  const [addingActivity, setAddingActivity] = useState(false);

  // Fetch full trip with stops and activities
  const fetchItinerary = useCallback(async () => {
    setLoading(true);
    try {
      const res = await itineraryApi.getFullItinerary(tripId);
      if (res.data.success) {
        setTrip(res.data.data);
      }
    } catch (err) {
      console.error("Fetch itinerary error:", err);
    } finally {
      setLoading(false);
    }
  }, [tripId]);

  useEffect(() => {
    fetchItinerary();
  }, [fetchItinerary]);

  // Toggle Visibility
  const handleToggleVisibility = async () => {
    if (!trip) return;
    const nextState = !trip.isPublic;
    try {
      await itineraryApi.updateVisibility(trip.id, nextState);
      setTrip((prev) => ({ ...prev, isPublic: nextState }));
    } catch (err) {
      console.error("Update visibility error:", err);
    }
  };

  // Copy Share Link
  const handleCopyLink = () => {
    const shareUrl = `${window.location.origin}/share/${trip.id}`;
    navigator.clipboard.writeText(shareUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  // Add Activity to Stop
  const handleAddActivitySubmit = async (e, stopId) => {
    e.preventDefault();
    if (!newActivity.name.trim()) return;

    setAddingActivity(true);
    try {
      await itineraryApi.addActivity(stopId, {
        ...newActivity,
        cost: parseFloat(newActivity.cost) || 0,
      });
      setNewActivity({
        name: "",
        category: "Activity",
        cost: "",
        duration: "2 hours",
        time: "10:00 AM",
      });
      setActiveStopId(null);
      await fetchItinerary();
    } catch (err) {
      console.error("Add activity error:", err);
    } finally {
      setAddingActivity(false);
    }
  };

  // Delete Activity
  const handleDeleteActivity = async (actId) => {
    if (!window.confirm("Remove this activity?")) return;
    try {
      await itineraryApi.deleteActivity(actId);
      await fetchItinerary();
    } catch (err) {
      console.error("Delete activity error:", err);
    }
  };

  // Delete Stop
  const handleDeleteStop = async (stopId) => {
    if (!window.confirm("Remove this entire city stop and its activities?")) return;
    try {
      await itineraryApi.deleteStop(stopId);
      await fetchItinerary();
    } catch (err) {
      console.error("Delete stop error:", err);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#FAF8F5] flex flex-col">
        <Navbar />
        <div className="flex-grow flex items-center justify-center">
          <div className="flex flex-col items-center gap-3">
            <Loader2 className="animate-spin text-orange-600" size={36} />
            <p className="text-sm font-semibold text-slate-600">Loading full journey itinerary...</p>
          </div>
        </div>
      </div>
    );
  }

  if (!trip) {
    return (
      <div className="min-h-screen bg-[#FAF8F5] flex flex-col">
        <Navbar />
        <div className="flex-grow flex items-center justify-center p-4">
          <div className="text-center bg-white p-8 rounded-3xl border border-slate-200 max-w-md shadow-sm">
            <h2 className="text-xl font-bold text-slate-800">Trip Not Found</h2>
            <p className="text-sm text-slate-500 mt-2 mb-6">The requested trip could not be loaded.</p>
            <Link to="/" className="bg-[#003433] text-white px-5 py-2.5 rounded-full text-xs font-semibold">
              Return to Dashboard
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // Compute stats
  const totalCost = trip.calculatedTotalCost || 0;
  const budget = trip.budget || 0;
  const isOverBudget = budget > 0 && totalCost > budget;

  // Calculate day count
  const start = new Date(trip.startDate);
  const end = new Date(trip.endDate);
  const diffDays = Math.max(1, Math.ceil(Math.abs(end - start) / (1000 * 60 * 60 * 24)) + 1);
  const avgCostPerDay = Math.round(totalCost / diffDays);

  // Pie chart data
  const chartData = [
    { name: "Transport", value: trip.breakdown?.Transport || 0, color: "#3B82F6" },
    { name: "Stay", value: trip.breakdown?.Stay || 0, color: "#8B5CF6" },
    { name: "Activity", value: trip.breakdown?.Activity || 0, color: "#10B981" },
    { name: "Food", value: trip.breakdown?.Food || 0, color: "#F59E0B" },
  ].filter((item) => item.value > 0);

  return (
    <div className="min-h-screen bg-[#FAF8F5] text-slate-800 flex flex-col">
      <Navbar />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full flex-grow">
        
        {/* Top Breadcrumb & Controls */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <button
            onClick={() => navigate("/")}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-[#003433] transition-colors cursor-pointer"
          >
            <ArrowLeft size={16} />
            Back to Dashboard
          </button>

          <div className="flex items-center gap-3">
            {/* Visibility Toggle */}
            <button
              onClick={handleToggleVisibility}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium border transition-all cursor-pointer ${
                trip.isPublic
                  ? "bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100"
                  : "bg-slate-100 text-slate-600 border-slate-200 hover:bg-slate-200"
              }`}
            >
              {trip.isPublic ? <Globe size={13} /> : <Lock size={13} />}
              <span>{trip.isPublic ? "Public Trip" : "Private Trip"}</span>
            </button>

            {/* Share & Copy Link */}
            <button
              onClick={handleCopyLink}
              className="inline-flex items-center gap-1.5 bg-[#003433] hover:bg-[#004d4b] text-white px-4 py-1.5 rounded-full text-xs font-semibold shadow-sm transition-all cursor-pointer"
            >
              {copied ? <Check size={14} className="text-emerald-400" /> : <Copy size={14} />}
              <span>{copied ? "Link Copied!" : "Copy Share Link"}</span>
            </button>
          </div>
        </div>

        {/* ---------------- Trip Hero Header Banner ---------------- */}
        <div className="relative rounded-3xl overflow-hidden shadow-sm border border-[#ECE8E0] bg-white mb-8">
          <div className="h-56 sm:h-72 w-full relative">
            <img
              src={trip.coverImage || "https://images.unsplash.com/photo-1488646953014-85cb44e25828?auto=format&fit=crop&w=1000&q=80"}
              alt={trip.title}
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/35 to-transparent" />
            
            <div className="absolute bottom-6 left-6 right-6 text-white flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div>
                <div className="flex items-center gap-2 mb-2 flex-wrap">
                  <span className="px-3 py-1 bg-orange-600 text-white text-xs font-semibold rounded-md uppercase tracking-wider">
                    {trip.status || "Upcoming"}
                  </span>
                  <span className="px-3 py-1 bg-white/20 backdrop-blur-md text-white text-xs font-medium rounded-md border border-white/20">
                    {trip.category || "Adventure"}
                  </span>
                  {trip.isPublic && (
                    <span className="px-3 py-1 bg-emerald-500/80 backdrop-blur-md text-white text-xs font-medium rounded-md">
                      Publicly Sharable
                    </span>
                  )}
                </div>
                
                <h1 className="font-serif-heading text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight drop-shadow-md">
                  {trip.title}
                </h1>
                
                <div className="mt-2 flex items-center gap-4 text-xs sm:text-sm text-slate-200">
                  <span className="flex items-center gap-1">
                    <MapPin size={14} className="text-orange-400" />
                    {trip.destination}
                  </span>
                  <span>·</span>
                  <span className="flex items-center gap-1">
                    <Calendar size={14} className="text-orange-400" />
                    {trip.startDate} to {trip.endDate} ({diffDays} Days)
                  </span>
                </div>
              </div>

              {trip.description && (
                <p className="text-xs text-slate-300 max-w-md line-clamp-2 leading-relaxed">
                  {trip.description}
                </p>
              )}
            </div>
          </div>
        </div>

        {/* ---------------- Main Content Layout: 2 Columns ---------------- */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* ================= Left Column: Itinerary Timeline ================= */}
          <div className="lg:col-span-8 space-y-6">
            
            {/* Timeline Controls Header */}
            <div className="flex items-center justify-between bg-white p-4 rounded-2xl border border-[#ECE8E0]">
              <div className="flex items-center gap-2">
                <span className="font-serif-heading text-xl font-bold text-[#003433]">
                  Itinerary Schedule
                </span>
                <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-slate-100 text-slate-600">
                  {trip.stops?.length || 0} Cities
                </span>
              </div>

              {/* View Toggle */}
              <div className="flex items-center bg-[#FAF8F5] p-1 rounded-xl border border-slate-200">
                <button
                  onClick={() => setViewMode("timeline")}
                  className={`flex items-center gap-1 px-3 py-1 text-xs font-semibold rounded-lg transition-all cursor-pointer ${
                    viewMode === "timeline"
                      ? "bg-[#003433] text-white shadow-sm"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  <CalendarDays size={13} />
                  <span>Timeline</span>
                </button>
                <button
                  onClick={() => setViewMode("cities")}
                  className={`flex items-center gap-1 px-3 py-1 text-xs font-semibold rounded-lg transition-all cursor-pointer ${
                    viewMode === "cities"
                      ? "bg-[#003433] text-white shadow-sm"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  <LayoutList size={13} />
                  <span>City List</span>
                </button>
              </div>
            </div>

            {/* Stops & Days Timeline */}
            {trip.stops && trip.stops.length > 0 ? (
              <div className="space-y-8">
                {trip.stops.map((stop, stopIndex) => (
                  <div
                    key={stop.id}
                    className="bg-white rounded-3xl p-6 sm:p-7 border border-[#ECE8E0] shadow-sm relative"
                  >
                    {/* Stop Header */}
                    <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-4 mb-5">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-2xl bg-[#003433] text-white flex items-center justify-center font-bold text-sm shadow-md">
                          #{stopIndex + 1}
                        </div>
                        <div>
                          <h3 className="font-serif-heading text-2xl font-bold text-[#003433]">
                            {stop.city}
                            {stop.country && <span className="text-slate-400 font-normal text-lg">, {stop.country}</span>}
                          </h3>
                          <p className="text-xs text-slate-500 flex items-center gap-1 mt-0.5">
                            <Calendar size={12} className="text-orange-500" />
                            {new Date(stop.startDate).toLocaleDateString("en-US", { month: "short", day: "numeric" })} —{" "}
                            {new Date(stop.endDate).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => setActiveStopId(activeStopId === stop.id ? null : stop.id)}
                          className="inline-flex items-center gap-1 bg-orange-50 text-orange-600 hover:bg-orange-100 px-3 py-1.5 rounded-full text-xs font-semibold transition-colors cursor-pointer"
                        >
                          <Plus size={14} />
                          Add Activity
                        </button>
                        <button
                          onClick={() => handleDeleteStop(stop.id)}
                          className="text-slate-300 hover:text-red-500 p-1.5 rounded-lg hover:bg-red-50 transition-colors"
                          title="Remove Stop"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </div>

                    {/* Inline Quick Add Activity Form */}
                    {activeStopId === stop.id && (
                      <form
                        onSubmit={(e) => handleAddActivitySubmit(e, stop.id)}
                        className="mb-6 p-4 rounded-2xl bg-[#FAF8F5] border border-orange-200 animate-in fade-in zoom-in-95 duration-100"
                      >
                        <h4 className="text-xs font-bold text-slate-800 mb-3 flex items-center gap-1">
                          <Plus size={14} className="text-orange-500" />
                          New Activity in {stop.city}
                        </h4>
                        
                        <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 mb-3">
                          <div className="sm:col-span-4">
                            <input
                              type="text"
                              placeholder="Activity Name"
                              value={newActivity.name}
                              onChange={(e) => setNewActivity({ ...newActivity, name: e.target.value })}
                              required
                              className="w-full bg-white px-3 py-2 border border-slate-200 rounded-xl text-xs outline-none focus:border-orange-500"
                            />
                          </div>
                          
                          <div className="sm:col-span-3">
                            <select
                              value={newActivity.category}
                              onChange={(e) => setNewActivity({ ...newActivity, category: e.target.value })}
                              className="w-full bg-white px-3 py-2 border border-slate-200 rounded-xl text-xs outline-none focus:border-orange-500 font-semibold"
                            >
                              <option value="Transport">🚗 Transport</option>
                              <option value="Stay">🏨 Stay</option>
                              <option value="Activity">🎯 Activity</option>
                              <option value="Food">🍽️ Food</option>
                            </select>
                          </div>

                          <div className="sm:col-span-2">
                            <input
                              type="number"
                              placeholder="Cost ($)"
                              value={newActivity.cost}
                              onChange={(e) => setNewActivity({ ...newActivity, cost: e.target.value })}
                              className="w-full bg-white px-3 py-2 border border-slate-200 rounded-xl text-xs outline-none focus:border-orange-500 text-right font-semibold"
                            />
                          </div>

                          <div className="sm:col-span-3">
                            <input
                              type="text"
                              placeholder="Duration / Time"
                              value={newActivity.duration}
                              onChange={(e) => setNewActivity({ ...newActivity, duration: e.target.value })}
                              className="w-full bg-white px-3 py-2 border border-slate-200 rounded-xl text-xs outline-none focus:border-orange-500"
                            />
                          </div>
                        </div>

                        <div className="flex justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => setActiveStopId(null)}
                            className="px-3 py-1.5 text-xs text-slate-500 hover:bg-slate-200 rounded-lg"
                          >
                            Cancel
                          </button>
                          <button
                            type="submit"
                            disabled={addingActivity}
                            className="bg-[#E8734A] text-white px-4 py-1.5 rounded-lg text-xs font-bold shadow-sm"
                          >
                            {addingActivity ? "Adding..." : "Save Activity"}
                          </button>
                        </div>
                      </form>
                    )}

                    {/* Activity Cards Timeline */}
                    <div className="relative pl-6 space-y-4 before:absolute before:left-2 before:top-2 before:bottom-2 before:w-0.5 before:bg-slate-200">
                      {stop.activities && stop.activities.length > 0 ? (
                        stop.activities.map((act) => {
                          const catInfo = CATEGORY_STYLES[act.category] || CATEGORY_STYLES.Activity;
                          const IconComp = catInfo.icon;

                          return (
                            <div
                              key={act.id}
                              className="relative group bg-[#FAF8F5] p-4 rounded-2xl border border-slate-200/80 hover:border-slate-300 hover:bg-white transition-all shadow-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3"
                            >
                              {/* Timeline Bullet Node */}
                              <div className="absolute -left-[30px] top-5 w-3.5 h-3.5 rounded-full bg-white border-3 border-[#003433]" />

                              {/* Activity Main Info */}
                              <div className="flex items-start gap-3 flex-grow">
                                <div className={`p-2.5 rounded-xl border shrink-0 ${catInfo.bg}`}>
                                  <IconComp size={18} />
                                </div>

                                <div>
                                  <div className="flex items-center gap-2">
                                    <h4 className="font-semibold text-slate-800 text-sm sm:text-base">
                                      {act.name}
                                    </h4>
                                    <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full border ${catInfo.bg}`}>
                                      {act.category}
                                    </span>
                                  </div>

                                  <div className="flex items-center gap-3 text-xs text-slate-500 mt-1">
                                    {act.time && (
                                      <span className="flex items-center gap-1">
                                        <Clock size={12} className="text-slate-400" />
                                        {act.time}
                                      </span>
                                    )}
                                    {act.duration && (
                                      <span>· {act.duration}</span>
                                    )}
                                  </div>
                                </div>
                              </div>

                              {/* Cost & Delete Action */}
                              <div className="flex items-center gap-3 self-end sm:self-center">
                                <span className="font-mono font-bold text-sm text-[#003433] bg-white px-3 py-1 rounded-xl border border-slate-200">
                                  ${parseFloat(act.cost).toLocaleString()}
                                </span>
                                <button
                                  onClick={() => handleDeleteActivity(act.id)}
                                  className="opacity-0 group-hover:opacity-100 text-slate-300 hover:text-red-500 p-1.5 rounded-lg transition-all"
                                  title="Delete Activity"
                                >
                                  <Trash2 size={15} />
                                </button>
                              </div>
                            </div>
                          );
                        })
                      ) : (
                        <p className="text-xs text-slate-400 italic py-2">
                          No activities added for this stop yet. Click "+ Add Activity" to plan your visit.
                        </p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-16 bg-white rounded-3xl border border-slate-200 p-6">
                <p className="text-sm text-slate-500 mb-4">No city stops have been defined for this itinerary yet.</p>
                <Link
                  to="/create"
                  className="inline-flex items-center gap-2 bg-[#003433] text-white px-6 py-2.5 rounded-full text-xs font-semibold"
                >
                  <Plus size={15} />
                  Configure Stops in Builder
                </Link>
              </div>
            )}
          </div>

          {/* ================= Right Column: Sticky Financial Dashboard ================= */}
          <div className="lg:col-span-4 space-y-6">
            
            {/* Sticky Container */}
            <div className="sticky top-24 space-y-6">
              
              {/* Main Financial Card */}
              <div className="bg-white rounded-3xl p-6 border border-[#ECE8E0] shadow-sm space-y-6">
                <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                  <div>
                    <h3 className="font-serif-heading text-lg font-bold text-[#003433]">
                      Budget & Cost Breakdown
                    </h3>
                    <p className="text-xs text-slate-400">Automated financial tracking</p>
                  </div>
                  <DollarSign size={20} className="text-emerald-600" />
                </div>

                {/* Overbudget Warning */}
                {isOverBudget && (
                  <div className="p-3.5 rounded-2xl bg-amber-50 border border-amber-200 text-amber-800 text-xs flex items-start gap-2">
                    <AlertTriangle size={16} className="shrink-0 text-amber-600 mt-0.5" />
                    <div>
                      <span className="font-bold block">Budget Alert</span>
                      Estimated spending exceeds target budget by ${(totalCost - budget).toLocaleString()}.
                    </div>
                  </div>
                )}

                {/* Metrics Grid */}
                <div className="grid grid-cols-2 gap-3">
                  <div className="bg-[#FAF8F5] p-3.5 rounded-2xl border border-slate-200/80">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                      TOTAL ESTIMATE
                    </span>
                    <span className="text-xl font-extrabold text-[#003433] font-mono mt-1 block">
                      ${totalCost.toLocaleString()}
                    </span>
                  </div>

                  <div className="bg-[#FAF8F5] p-3.5 rounded-2xl border border-slate-200/80">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                      DAILY AVERAGE
                    </span>
                    <span className="text-xl font-extrabold text-slate-700 font-mono mt-1 block">
                      ${avgCostPerDay.toLocaleString()}
                      <span className="text-[10px] font-normal text-slate-400">/day</span>
                    </span>
                  </div>
                </div>

                {/* Budget Progress Bar */}
                {budget > 0 && (
                  <div>
                    <div className="flex justify-between text-xs font-semibold mb-1">
                      <span className="text-slate-600">Budget Utilization</span>
                      <span className={isOverBudget ? "text-red-600 font-bold" : "text-emerald-700"}>
                        {Math.round((totalCost / budget) * 100)}% (${budget.toLocaleString()})
                      </span>
                    </div>
                    <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-500 ${
                          isOverBudget ? "bg-red-500" : "bg-emerald-600"
                        }`}
                        style={{ width: `${Math.min(100, (totalCost / budget) * 100)}%` }}
                      />
                    </div>
                  </div>
                )}

                {/* Recharts Pie / Donut Chart */}
                {chartData.length > 0 ? (
                  <div className="pt-2">
                    <span className="text-xs font-bold text-slate-700 uppercase tracking-wider block mb-2 text-center">
                      Expense Distribution by Category
                    </span>
                    <div className="h-48 w-full">
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <Pie
                            data={chartData}
                            cx="50%"
                            cy="50%"
                            innerRadius={50}
                            outerRadius={75}
                            paddingAngle={4}
                            dataKey="value"
                          >
                            {chartData.map((entry, index) => (
                              <Cell key={`cell-${index}`} fill={entry.color} />
                            ))}
                          </Pie>
                          <Tooltip
                            formatter={(value) => [`$${Number(value).toLocaleString()}`, "Spend"]}
                            contentStyle={{ backgroundColor: "#FFFFFF", borderRadius: "12px", border: "1px solid #E2E8F0" }}
                          />
                        </PieChart>
                      </ResponsiveContainer>
                    </div>

                    {/* Chart Legend & Subtotals */}
                    <div className="grid grid-cols-2 gap-2 mt-3">
                      {chartData.map((item) => (
                        <div
                          key={item.name}
                          className="flex items-center justify-between p-2 rounded-xl bg-[#FAF8F5] border border-slate-100 text-xs"
                        >
                          <div className="flex items-center gap-1.5">
                            <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: item.color }} />
                            <span className="font-medium text-slate-700">{item.name}</span>
                          </div>
                          <span className="font-mono font-semibold text-slate-900">${item.value}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                ) : (
                  <p className="text-xs text-slate-400 text-center py-4 italic">
                    Add activities with costs to view the visual expense breakdown chart.
                  </p>
                )}

              </div>

              {/* Public Share Link Card */}
              <div className="bg-[#003433] text-white rounded-3xl p-6 shadow-md space-y-4">
                <div className="flex items-center gap-2">
                  <Share2 size={18} className="text-orange-400" />
                  <h4 className="font-serif-heading text-base font-bold">Share Your Itinerary</h4>
                </div>
                <p className="text-xs text-slate-300 leading-relaxed">
                  Publishing this trip makes it accessible via a public URL where friends and community travelers can explore your route and clone it.
                </p>
                <div className="pt-1 flex items-center gap-2">
                  <button
                    onClick={handleCopyLink}
                    className="flex-grow bg-[#E8734A] hover:bg-[#d6643c] text-white py-2.5 rounded-xl text-xs font-bold shadow-sm transition-colors text-center cursor-pointer"
                  >
                    {copied ? "Link Copied!" : "Copy Share Link"}
                  </button>
                  <Link
                    to={`/share/${trip.id}`}
                    target="_blank"
                    className="bg-white/10 hover:bg-white/20 text-white px-3 py-2.5 rounded-xl text-xs font-medium transition-colors"
                  >
                    Preview
                  </Link>
                </div>
              </div>

            </div>

          </div>

        </div>

      </main>
    </div>
  );
}

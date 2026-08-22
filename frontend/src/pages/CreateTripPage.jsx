import { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import Navbar from "../Components/common/Navbar";
import {
  Plus,
  Trash2,
  Calendar,
  MapPin,
  DollarSign,
  Tag,
  Clock,
  Car,
  Hotel,
  Compass,
  Utensils,
  Sparkles,
  ArrowLeft,
  Loader2,
  Globe,
  Lock,
} from "lucide-react";
import { itineraryApi } from "../api/itineraryApi";

const CATEGORIES = [
  { name: "Transport", icon: Car, color: "bg-blue-50 text-blue-700 border-blue-200 hover:bg-blue-100", dot: "bg-blue-500" },
  { name: "Stay", icon: Hotel, color: "bg-purple-50 text-purple-700 border-purple-200 hover:bg-purple-100", dot: "bg-purple-500" },
  { name: "Activity", icon: Compass, color: "bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100", dot: "bg-emerald-500" },
  { name: "Food", icon: Utensils, color: "bg-amber-50 text-amber-700 border-amber-200 hover:bg-amber-100", dot: "bg-amber-500" },
];

const PRESET_IMAGES = [
  { label: "Mountains", url: "https://images.unsplash.com/photo-1502784444187-359ac186c5bb?auto=format&fit=crop&w=1000&q=80" },
  { label: "Culture", url: "https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?auto=format&fit=crop&w=1000&q=80" },
  { label: "Beach", url: "https://images.unsplash.com/photo-1514282401047-d79a71a590e8?auto=format&fit=crop&w=1000&q=80" },
  { label: "Coast", url: "https://images.unsplash.com/photo-1533105079780-92b9be482077?auto=format&fit=crop&w=1000&q=80" },
  { label: "Desert", url: "https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&w=1000&q=80" },
  { label: "Highlands", url: "https://images.unsplash.com/photo-1506377247377-2a5b3b417ebb?auto=format&fit=crop&w=1000&q=80" },
];

export default function CreateTripPage() {
  const navigate = useNavigate();
  const location = useLocation();

  // Prepopulate destination if passed via state
  const initialDest = location.state?.destination || "";

  // Trip Meta State
  const [tripData, setTripData] = useState({
    title: initialDest ? `Trip to ${initialDest}` : "",
    destination: initialDest || "",
    description: "",
    startDate: new Date().toISOString().split("T")[0],
    endDate: new Date(Date.now() + 7 * 86400000).toISOString().split("T")[0],
    category: "Adventure",
    budget: 2000,
    coverImage: PRESET_IMAGES[0].url,
    isPublic: false,
  });

  // Dynamic Stops State (Multi-City Itinerary)
  const [stops, setStops] = useState([
    {
      id: "stop-1",
      city: initialDest ? initialDest.split(",")[0].trim() : "",
      country: initialDest && initialDest.includes(",") ? initialDest.split(",")[1].trim() : "",
      startDate: new Date().toISOString().split("T")[0],
      endDate: new Date(Date.now() + 4 * 86400000).toISOString().split("T")[0],
      activities: [
        {
          id: "act-1",
          name: "Arrival & Hotel Check-in",
          category: "Stay",
          cost: 250,
          duration: "Overnight",
          time: "02:00 PM",
        },
        {
          id: "act-2",
          name: "City Walking Tour & Sightseeing",
          category: "Activity",
          cost: 40,
          duration: "3 hours",
          time: "04:30 PM",
        },
      ],
    },
  ]);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Calculate live financial summary
  const totalEstimatedCost = stops.reduce((sum, stop) => {
    return (
      sum +
      stop.activities.reduce((actSum, act) => actSum + (parseFloat(act.cost) || 0), 0)
    );
  }, 0);

  const budgetBreakdown = stops.reduce(
    (acc, stop) => {
      stop.activities.forEach((act) => {
        const cat = act.category || "Activity";
        const cost = parseFloat(act.cost) || 0;
        if (acc[cat] !== undefined) acc[cat] += cost;
        else acc["Activity"] += cost;
      });
      return acc;
    },
    { Transport: 0, Stay: 0, Activity: 0, Food: 0 }
  );

  // Add Stop
  const handleAddStop = () => {
    const newStop = {
      id: `stop-${Date.now()}`,
      city: "",
      country: "",
      startDate: tripData.startDate,
      endDate: tripData.endDate,
      activities: [
        {
          id: `act-${Date.now()}`,
          name: "City Exploration",
          category: "Activity",
          cost: 50,
          duration: "2 hours",
          time: "10:00 AM",
        },
      ],
    };
    setStops([...stops, newStop]);
  };

  // Remove Stop
  const handleRemoveStop = (index) => {
    if (stops.length === 1) {
      alert("A trip must have at least one city stop.");
      return;
    }
    setStops(stops.filter((_, i) => i !== index));
  };

  // Update Stop
  const handleUpdateStop = (index, field, value) => {
    const updated = [...stops];
    updated[index][field] = value;
    setStops(updated);
  };

  // Add Activity to Stop
  const handleAddActivity = (stopIndex) => {
    const updated = [...stops];
    updated[stopIndex].activities.push({
      id: `act-${Date.now()}`,
      name: "",
      category: "Activity",
      cost: 0,
      duration: "1 hour",
      time: "12:00 PM",
    });
    setStops(updated);
  };

  // Remove Activity from Stop
  const handleRemoveActivity = (stopIndex, actIndex) => {
    const updated = [...stops];
    updated[stopIndex].activities = updated[stopIndex].activities.filter((_, i) => i !== actIndex);
    setStops(updated);
  };

  // Update Activity
  const handleUpdateActivity = (stopIndex, actIndex, field, value) => {
    const updated = [...stops];
    updated[stopIndex].activities[actIndex][field] = value;
    setStops(updated);
  };

  // Submit Itinerary
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!tripData.title.trim() || !tripData.destination.trim()) {
      setError("Please fill in the Trip Title and Primary Destination.");
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }

    // Validate stops
    for (let i = 0; i < stops.length; i++) {
      if (!stops[i].city.trim()) {
        setError(`Please enter a city name for Stop #${i + 1}`);
        return;
      }
    }

    setLoading(true);
    setError("");

    try {
      const payload = {
        ...tripData,
        budget: parseFloat(tripData.budget) || null,
        stops: stops.map((s, idx) => ({
          city: s.city.trim(),
          country: s.country.trim(),
          startDate: s.startDate,
          endDate: s.endDate,
          order: idx + 1,
          activities: s.activities.map((a, aIdx) => ({
            name: a.name.trim() || "Planned Activity",
            category: a.category,
            cost: parseFloat(a.cost) || 0,
            duration: a.duration,
            time: a.time,
            order: aIdx + 1,
          })),
        })),
      };

      const res = await itineraryApi.createFullItinerary(payload);
      if (res.data.success) {
        navigate(`/itinerary/${res.data.data.id}`);
      }
    } catch (err) {
      console.error("Create itinerary failed:", err);
      setError(err.response?.data?.message || "Failed to create trip itinerary.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FAF8F5] text-slate-800 flex flex-col">
      <Navbar />

      <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 w-full flex-grow">
        
        {/* Navigation Breadcrumb */}
        <div className="mb-6 flex items-center justify-between">
          <button
            onClick={() => navigate(-1)}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-[#0F2D37] transition-colors cursor-pointer"
          >
            <ArrowLeft size={16} />
            Back to Dashboard
          </button>

          <span className="text-xs text-slate-400 font-medium">Itinerary Builder · Step 1 of 1</span>
        </div>

        {/* Page Title */}
        <div className="mb-8">
          <h1 className="font-serif-heading text-3xl sm:text-4xl font-bold text-[#0F2D37]">
            Build Your Multi-City Itinerary
          </h1>
          <p className="mt-2 text-sm text-slate-600">
            Structure your trip, add travel stops, organize daily activities by category, and forecast your budget automatically.
          </p>
        </div>

        {error && (
          <div className="mb-6 p-4 rounded-2xl bg-red-50 border border-red-200 text-red-700 text-sm font-medium">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-8">
          
          {/* ---------------- 1. Trip Essentials Card ---------------- */}
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-[#ECE8E0] shadow-sm">
            <div className="flex items-center gap-2.5 mb-6 border-b border-slate-100 pb-4">
              <span className="p-2 rounded-xl bg-orange-50 text-orange-600">
                <Sparkles size={20} />
              </span>
              <div>
                <h2 className="font-serif-heading text-xl font-bold text-[#0F2D37]">1. Trip Essentials</h2>
                <p className="text-xs text-slate-400">Core overview and estimated travel timeline</p>
              </div>
            </div>

            <div className="space-y-5">
              {/* Trip Title */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Trip Title *
                </label>
                <input
                  type="text"
                  value={tripData.title}
                  onChange={(e) => setTripData({ ...tripData, title: e.target.value })}
                  placeholder="e.g. Grand European Summer Tour"
                  required
                  className="w-full px-4 py-3 bg-[#FAF8F5] border border-slate-300 rounded-2xl focus:bg-white focus:border-orange-500 focus:ring-2 focus:ring-orange-100 outline-none text-sm"
                />
              </div>

              {/* Destination & Category */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5 flex items-center gap-1">
                    <MapPin size={14} className="text-orange-500" />
                    Primary Destination / Region *
                  </label>
                  <input
                    type="text"
                    value={tripData.destination}
                    onChange={(e) => setTripData({ ...tripData, destination: e.target.value })}
                    placeholder="e.g. France, Italy & Switzerland"
                    required
                    className="w-full px-4 py-3 bg-[#FAF8F5] border border-slate-300 rounded-2xl focus:bg-white focus:border-orange-500 focus:ring-2 focus:ring-orange-100 outline-none text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5 flex items-center gap-1">
                    <Tag size={14} className="text-orange-500" />
                    Trip Theme / Category
                  </label>
                  <select
                    value={tripData.category}
                    onChange={(e) => setTripData({ ...tripData, category: e.target.value })}
                    className="w-full px-4 py-3 bg-[#FAF8F5] border border-slate-300 rounded-2xl focus:bg-white focus:border-orange-500 focus:ring-2 focus:ring-orange-100 outline-none text-sm"
                  >
                    <option value="Adventure">Adventure</option>
                    <option value="Cultural Heritage">Cultural Heritage</option>
                    <option value="Hiking & Mountain">Hiking & Mountain</option>
                    <option value="Beach & Leisure">Beach & Leisure</option>
                    <option value="Food & Wine Tour">Food & Wine Tour</option>
                    <option value="Roadtrip">Roadtrip</option>
                  </select>
                </div>
              </div>

              {/* Dates & Budget & Visibility */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5 flex items-center gap-1">
                    <Calendar size={14} className="text-orange-500" />
                    Start Date
                  </label>
                  <input
                    type="date"
                    value={tripData.startDate}
                    onChange={(e) => setTripData({ ...tripData, startDate: e.target.value })}
                    className="w-full px-4 py-3 bg-[#FAF8F5] border border-slate-300 rounded-2xl focus:bg-white focus:border-orange-500 focus:ring-2 focus:ring-orange-100 outline-none text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5 flex items-center gap-1">
                    <Calendar size={14} className="text-orange-500" />
                    End Date
                  </label>
                  <input
                    type="date"
                    value={tripData.endDate}
                    onChange={(e) => setTripData({ ...tripData, endDate: e.target.value })}
                    className="w-full px-4 py-3 bg-[#FAF8F5] border border-slate-300 rounded-2xl focus:bg-white focus:border-orange-500 focus:ring-2 focus:ring-orange-100 outline-none text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5 flex items-center gap-1">
                    <DollarSign size={14} className="text-emerald-600" />
                    Target Budget ($ USD)
                  </label>
                  <input
                    type="number"
                    value={tripData.budget}
                    onChange={(e) => setTripData({ ...tripData, budget: e.target.value })}
                    placeholder="e.g. 3000"
                    className="w-full px-4 py-3 bg-[#FAF8F5] border border-slate-300 rounded-2xl focus:bg-white focus:border-orange-500 focus:ring-2 focus:ring-orange-100 outline-none text-sm font-semibold text-emerald-800"
                  />
                </div>
              </div>

              {/* Public sharing toggle */}
              <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                <div>
                  <span className="text-xs font-semibold text-slate-800 flex items-center gap-1.5">
                    {tripData.isPublic ? <Globe size={15} className="text-emerald-600" /> : <Lock size={15} className="text-slate-400" />}
                    {tripData.isPublic ? "Public Itinerary" : "Private Itinerary"}
                  </span>
                  <p className="text-[11px] text-slate-500">
                    {tripData.isPublic
                      ? "Anyone with the share link can view and clone your trip."
                      : "Only you can see this trip."}
                  </p>
                </div>

                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={tripData.isPublic}
                    onChange={(e) => setTripData({ ...tripData, isPublic: e.target.checked })}
                    className="sr-only peer"
                  />
                  <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#003433]" />
                </label>
              </div>

              {/* Cover Image Presets */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-2">
                  Select Trip Cover Theme
                </label>
                <div className="grid grid-cols-3 sm:grid-cols-6 gap-3">
                  {PRESET_IMAGES.map((img) => (
                    <button
                      type="button"
                      key={img.label}
                      onClick={() => setTripData({ ...tripData, coverImage: img.url })}
                      className={`relative aspect-[4/3] rounded-xl overflow-hidden border-2 transition-all cursor-pointer ${
                        tripData.coverImage === img.url
                          ? "border-orange-500 ring-2 ring-orange-200 scale-105"
                          : "border-slate-200 opacity-70 hover:opacity-100"
                      }`}
                    >
                      <img src={img.url} alt={img.label} className="w-full h-full object-cover" />
                      <span className="absolute bottom-0 inset-x-0 bg-black/60 text-white text-[10px] font-medium py-0.5 text-center">
                        {img.label}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* ---------------- 2. Multi-City Stops & Activities ---------------- */}
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="font-serif-heading text-2xl font-bold text-[#0F2D37]">
                  2. Itinerary Stops & Daily Activities
                </h2>
                <p className="text-xs text-slate-500">
                  Assign cities, travel dates, and activity blocks with cost estimates
                </p>
              </div>

              <button
                type="button"
                onClick={handleAddStop}
                className="inline-flex items-center gap-1.5 bg-[#003433] hover:bg-[#004d4b] text-white px-4 py-2 rounded-full text-xs font-semibold shadow-sm transition-all cursor-pointer"
              >
                <Plus size={15} />
                Add City Stop
              </button>
            </div>

            {stops.map((stop, stopIndex) => (
              <div
                key={stop.id}
                className="bg-white rounded-3xl p-6 sm:p-7 border border-[#ECE8E0] shadow-sm relative space-y-5"
              >
                {/* Stop Header */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
                  <div className="flex items-center gap-3">
                    <span className="flex items-center justify-center w-8 h-8 rounded-full bg-orange-100 text-orange-700 font-bold text-xs">
                      #{stopIndex + 1}
                    </span>
                    <div>
                      <h3 className="font-bold text-slate-800 text-base">
                        Stop #{stopIndex + 1}: {stop.city || "New Destination"}
                      </h3>
                      <span className="text-xs text-slate-400">
                        {stop.activities.length} activities planned
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => handleRemoveStop(stopIndex)}
                      className="text-slate-400 hover:text-red-600 transition-colors p-1.5 rounded-lg hover:bg-red-50 cursor-pointer"
                      title="Remove this stop"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>

                {/* Stop City & Dates Inputs */}
                <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                  <div className="sm:col-span-2">
                    <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                      City Name *
                    </label>
                    <input
                      type="text"
                      value={stop.city}
                      onChange={(e) => handleUpdateStop(stopIndex, "city", e.target.value)}
                      placeholder="e.g. Interlaken, Kyoto, Paris"
                      required
                      className="w-full px-3.5 py-2.5 bg-[#FAF8F5] border border-slate-300 rounded-xl focus:bg-white focus:border-orange-500 text-sm outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                      Country
                    </label>
                    <input
                      type="text"
                      value={stop.country}
                      onChange={(e) => handleUpdateStop(stopIndex, "country", e.target.value)}
                      placeholder="e.g. Switzerland"
                      className="w-full px-3.5 py-2.5 bg-[#FAF8F5] border border-slate-300 rounded-xl focus:bg-white focus:border-orange-500 text-sm outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                      Stop Duration
                    </label>
                    <input
                      type="date"
                      value={stop.startDate}
                      onChange={(e) => handleUpdateStop(stopIndex, "startDate", e.target.value)}
                      className="w-full px-3 py-2.5 bg-[#FAF8F5] border border-slate-300 rounded-xl text-xs outline-none"
                    />
                  </div>
                </div>

                {/* Activities for this Stop */}
                <div className="pt-2">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                      Planned Activities & Expenses
                    </span>
                    <button
                      type="button"
                      onClick={() => handleAddActivity(stopIndex)}
                      className="text-xs font-semibold text-orange-600 hover:text-orange-700 flex items-center gap-1 cursor-pointer"
                    >
                      <Plus size={14} />
                      Add Activity
                    </button>
                  </div>

                  <div className="space-y-3">
                    {stop.activities.map((act, actIndex) => (
                      <div
                        key={act.id}
                        className="bg-[#FAF8F5] p-3.5 rounded-2xl border border-slate-200/80 flex flex-col sm:flex-row items-start sm:items-center gap-3 transition-all hover:border-slate-300"
                      >
                        {/* Activity Name */}
                        <div className="flex-grow w-full sm:w-auto">
                          <input
                            type="text"
                            value={act.name}
                            onChange={(e) =>
                              handleUpdateActivity(stopIndex, actIndex, "name", e.target.value)
                            }
                            placeholder="Activity name (e.g. Scuba diving, Museum tour)"
                            className="w-full bg-white px-3 py-2 border border-slate-200 rounded-xl text-xs font-medium text-slate-800 focus:border-orange-500 outline-none"
                          />
                        </div>

                        {/* Category Selector */}
                        <div className="w-full sm:w-36">
                          <select
                            value={act.category}
                            onChange={(e) =>
                              handleUpdateActivity(stopIndex, actIndex, "category", e.target.value)
                            }
                            className="w-full bg-white px-3 py-2 border border-slate-200 rounded-xl text-xs font-semibold text-slate-700 focus:border-orange-500 outline-none"
                          >
                            <option value="Transport">🚗 Transport</option>
                            <option value="Stay">🏨 Stay</option>
                            <option value="Activity">🎯 Activity</option>
                            <option value="Food">🍽️ Food</option>
                          </select>
                        </div>

                        {/* Cost Input */}
                        <div className="w-full sm:w-28 relative">
                          <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400 text-xs">$</span>
                          <input
                            type="number"
                            value={act.cost}
                            onChange={(e) =>
                              handleUpdateActivity(stopIndex, actIndex, "cost", e.target.value)
                            }
                            placeholder="Cost"
                            className="w-full bg-white pl-6 pr-2 py-2 border border-slate-200 rounded-xl text-xs font-semibold text-slate-800 focus:border-orange-500 outline-none text-right"
                          />
                        </div>

                        {/* Duration / Time */}
                        <div className="w-full sm:w-28">
                          <input
                            type="text"
                            value={act.duration || ""}
                            onChange={(e) =>
                              handleUpdateActivity(stopIndex, actIndex, "duration", e.target.value)
                            }
                            placeholder="e.g. 2 hrs"
                            className="w-full bg-white px-3 py-2 border border-slate-200 rounded-xl text-xs text-slate-600 focus:border-orange-500 outline-none"
                          />
                        </div>

                        {/* Remove Activity */}
                        <button
                          type="button"
                          onClick={() => handleRemoveActivity(stopIndex, actIndex)}
                          className="text-slate-400 hover:text-red-600 transition-colors p-1.5 rounded-lg hover:bg-white"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* ---------------- 3. Sticky Financial Overview Bar ---------------- */}
          <div className="sticky bottom-4 z-30 bg-[#003433] text-white p-5 rounded-3xl shadow-2xl border border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div>
              <span className="text-xs text-slate-300 font-medium block">
                TOTAL ESTIMATED EXPENSE
              </span>
              <div className="flex items-baseline gap-2">
                <span className="text-2xl font-bold text-white font-mono">
                  ${totalEstimatedCost.toLocaleString()}
                </span>
                <span className="text-xs text-slate-400">
                  / Target ${Number(tripData.budget || 0).toLocaleString()}
                </span>
              </div>
            </div>

            {/* Category Subtotals */}
            <div className="hidden md:flex items-center gap-3 text-xs">
              <span className="px-2.5 py-1 rounded-full bg-blue-500/20 text-blue-300 border border-blue-400/30">
                🚗 ${budgetBreakdown.Transport}
              </span>
              <span className="px-2.5 py-1 rounded-full bg-purple-500/20 text-purple-300 border border-purple-400/30">
                🏨 ${budgetBreakdown.Stay}
              </span>
              <span className="px-2.5 py-1 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-400/30">
                🎯 ${budgetBreakdown.Activity}
              </span>
              <span className="px-2.5 py-1 rounded-full bg-amber-500/20 text-amber-300 border border-amber-400/30">
                🍽️ ${budgetBreakdown.Food}
              </span>
            </div>

            {/* Submit Action */}
            <div className="flex items-center gap-3 w-full sm:w-auto justify-end">
              <button
                type="button"
                onClick={() => navigate(-1)}
                className="px-4 py-2.5 text-xs text-slate-300 hover:text-white font-medium cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={loading}
                className="inline-flex items-center gap-2 bg-[#E8734A] hover:bg-[#d6643c] text-white px-7 py-3 rounded-full text-sm font-bold shadow-lg transition-all transform hover:-translate-y-0.5 disabled:opacity-50 cursor-pointer"
              >
                {loading && <Loader2 size={16} className="animate-spin" />}
                {loading ? "Generating Plan..." : "Save & View Itinerary"}
              </button>
            </div>
          </div>

        </form>
      </main>
    </div>
  );
}

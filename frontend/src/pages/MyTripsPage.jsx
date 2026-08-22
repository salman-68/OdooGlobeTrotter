import { useState, useEffect, useCallback } from "react";
import { Link, useNavigate } from "react-router-dom";
import Navbar from "../Components/common/Navbar";
import {
  Compass,
  Plus,
  Search,
  Filter,
  ArrowUpDown,
  Calendar,
  MapPin,
  Loader2,
  Trash2,
  Edit,
  Globe,
  Lock,
} from "lucide-react";
import { tripsApi } from "../api/tripsApi";
import TripCard from "../Components/dashboard/TripCard";
import FilterControls from "../Components/dashboard/FilterControls";

export default function MyTripsPage() {
  const navigate = useNavigate();

  const [trips, setTrips] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterValue, setFilterValue] = useState("All");
  const [sortValue, setSortValue] = useState("newest");
  const [searchQuery, setSearchQuery] = useState("");

  const fetchTrips = useCallback(async () => {
    setLoading(true);
    try {
      const params = {};
      if (filterValue !== "All") params.status = filterValue;
      if (sortValue !== "newest") params.sortBy = sortValue;
      if (searchQuery.trim()) params.search = searchQuery.trim();

      const res = await tripsApi.getTrips(params);
      if (res.data.success) {
        setTrips(res.data.data);
      }
    } catch (err) {
      console.error("Failed to load my trips:", err);
    } finally {
      setLoading(false);
    }
  }, [filterValue, sortValue, searchQuery]);

  useEffect(() => {
    fetchTrips();
  }, [fetchTrips]);

  return (
    <div className="min-h-screen bg-[#FAF8F5] text-slate-800 flex flex-col">
      <Navbar searchQuery={searchQuery} setSearchQuery={setSearchQuery} />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 w-full flex-grow space-y-8">
        
        {/* Page Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#ECE8E0] pb-6">
          <div>
            <h1 className="font-serif-heading text-3xl sm:text-4xl font-bold text-[#003433]">
              My Travel Itineraries
            </h1>
            <p className="text-sm text-slate-500 mt-1">
              Manage and review all your planned, in-progress, and completed journeys
            </p>
          </div>

          <Link
            to="/create"
            className="inline-flex items-center gap-2 bg-[#E8734A] hover:bg-[#d6643c] text-white px-6 py-3 rounded-full text-sm font-bold shadow-md transition-all self-start sm:self-auto"
          >
            <Plus size={16} strokeWidth={2.5} />
            <span>Plan New Trip</span>
          </Link>
        </div>

        {/* Filter Controls Bar */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-white p-4 rounded-2xl border border-[#ECE8E0] shadow-xs">
          <div className="relative w-full sm:w-80">
            <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Search by city, title..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-2 bg-[#FAF8F5] border border-slate-200 rounded-xl text-xs outline-none focus:bg-white focus:border-orange-500"
            />
          </div>

          <FilterControls
            filterValue={filterValue}
            onFilterChange={setFilterValue}
            sortValue={sortValue}
            onSortChange={setSortValue}
            groupByValue="none"
            onGroupByChange={() => {}}
          />
        </div>

        {/* Trips Grid */}
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <div className="flex flex-col items-center gap-3">
              <Loader2 className="animate-spin text-orange-600" size={32} />
              <p className="text-sm font-medium text-slate-500">Loading your itineraries...</p>
            </div>
          </div>
        ) : trips.length === 0 ? (
          <div className="text-center py-16 bg-white rounded-3xl border border-slate-200 p-8 shadow-xs">
            <div className="w-14 h-14 bg-orange-50 text-orange-600 rounded-full flex items-center justify-center mx-auto mb-3">
              <Compass size={28} />
            </div>
            <h3 className="text-lg font-bold text-slate-800">No journeys found</h3>
            <p className="text-sm text-slate-500 max-w-sm mx-auto mt-1 mb-6">
              You haven't planned any trips matching these filters. Start planning your next dream itinerary!
            </p>
            <Link
              to="/create"
              className="inline-flex items-center gap-2 bg-[#003433] text-white px-6 py-2.5 rounded-full text-xs font-bold shadow-sm"
            >
              <Plus size={15} />
              Create a Trip
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {trips.map((trip) => (
              <TripCard
                key={trip.id}
                trip={trip}
                onClick={() => navigate(`/itinerary/${trip.id}`)}
              />
            ))}
          </div>
        )}

      </main>

      <footer className="border-t border-[#E8E4DC] py-8 bg-[#F4F1EB] mt-auto text-center text-xs text-slate-500">
        <p>© {new Date().getFullYear()} GlobeTrotter — Empowering Personalized Travel Planning</p>
      </footer>
    </div>
  );
}

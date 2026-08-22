import { useState, useEffect } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import {
  Calendar,
  MapPin,
  Share2,
  Copy,
  Check,
  Compass,
  Car,
  Hotel,
  Utensils,
  Sparkles,
  User,
  Loader2,
  Lock,
  ArrowRight,
} from "lucide-react";
import { itineraryApi } from "../api/itineraryApi";
import { useAuth } from "../context/AuthContext";

const CATEGORY_STYLES = {
  Transport: { bg: "bg-blue-50 text-blue-700 border-blue-200", icon: Car },
  Stay: { bg: "bg-purple-50 text-purple-700 border-purple-200", icon: Hotel },
  Activity: { bg: "bg-emerald-50 text-emerald-700 border-emerald-200", icon: Compass },
  Food: { bg: "bg-amber-50 text-amber-700 border-amber-200", icon: Utensils },
};

export default function SharedTripPage() {
  const { tripId } = useParams();
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();

  const [trip, setTrip] = useState(null);
  const [loading, setLoading] = useState(true);
  const [cloning, setCloning] = useState(false);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchShared = async () => {
      setLoading(true);
      try {
        const res = await itineraryApi.getSharedTrip(tripId);
        if (res.data.success) {
          setTrip(res.data.data);
        }
      } catch (err) {
        console.error("Shared trip load error:", err);
        setError(err.response?.data?.message || "This trip is private or does not exist.");
      } finally {
        setLoading(false);
      }
    };
    fetchShared();
  }, [tripId]);

  const handleCopyLink = () => {
    navigator.clipboard.writeText(window.location.href);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const handleCloneTrip = async () => {
    if (!isAuthenticated) {
      // Save redirect in state and go to login
      navigate("/login", { state: { returnUrl: `/share/${tripId}` } });
      return;
    }

    setCloning(true);
    try {
      const res = await itineraryApi.cloneSharedTrip(tripId);
      if (res.data.success) {
        alert("Trip cloned successfully to your GlobeTrotter account!");
        navigate(`/itinerary/${res.data.data.id}`);
      }
    } catch (err) {
      console.error("Clone error:", err);
      alert("Failed to clone trip. Please try again.");
    } finally {
      setCloning(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#FAF8F5] flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="animate-spin text-orange-600" size={36} />
          <p className="text-sm font-semibold text-slate-600">Loading public travel itinerary...</p>
        </div>
      </div>
    );
  }

  if (error || !trip) {
    return (
      <div className="min-h-screen bg-[#FAF8F5] flex flex-col items-center justify-center p-4">
        <div className="bg-white p-8 rounded-3xl border border-slate-200 max-w-md text-center shadow-md">
          <div className="w-12 h-12 bg-red-50 text-red-500 rounded-full flex items-center justify-center mx-auto mb-3">
            <Lock size={22} />
          </div>
          <h2 className="text-xl font-bold text-slate-800">Private Itinerary</h2>
          <p className="text-sm text-slate-500 mt-2 mb-6">
            {error || "This trip has not been made public by its planner."}
          </p>
          <Link
            to="/"
            className="inline-block bg-[#003433] text-white px-6 py-2.5 rounded-full text-xs font-semibold"
          >
            Explore GlobeTrotter
          </Link>
        </div>
      </div>
    );
  }

  const plannerName = trip.user
    ? `${trip.user.firstName} ${trip.user.lastName}`
    : "GlobeTrotter Explorer";

  return (
    <div className="min-h-screen bg-[#FAF8F5] text-slate-800 flex flex-col">
      
      {/* Top Banner */}
      <header className="bg-[#003433] text-white py-3.5 px-4 sm:px-8 border-b border-white/10 sticky top-0 z-40">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2">
            <span className="font-serif-heading text-xl font-bold tracking-tight text-white">
              GlobalTrotter
            </span>
          </Link>

          <div className="flex items-center gap-3">
            <button
              onClick={handleCopyLink}
              className="inline-flex items-center gap-1.5 bg-white/15 hover:bg-white/25 text-white px-3.5 py-1.5 rounded-full text-xs font-medium transition-colors"
            >
              {copied ? <Check size={14} className="text-emerald-400" /> : <Copy size={14} />}
              <span>{copied ? "Link Copied!" : "Share"}</span>
            </button>

            <button
              onClick={handleCloneTrip}
              disabled={cloning}
              className="inline-flex items-center gap-1.5 bg-[#E8734A] hover:bg-[#d6643c] text-white px-5 py-1.5 rounded-full text-xs font-bold shadow-sm transition-all"
            >
              {cloning && <Loader2 size={14} className="animate-spin" />}
              <span>{cloning ? "Cloning..." : "Clone This Trip"}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 w-full flex-grow space-y-8">
        
        {/* Shared Badge */}
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1.5 bg-orange-100 text-orange-800 text-xs font-semibold px-3 py-1 rounded-full">
            <Sparkles size={13} className="text-orange-600" />
            Shared Public Itinerary
          </span>
        </div>

        {/* Hero Section */}
        <div className="relative rounded-3xl overflow-hidden shadow-md bg-white border border-[#ECE8E0]">
          <div className="h-64 sm:h-80 w-full relative">
            <img
              src={trip.coverImage || "https://images.unsplash.com/photo-1488646953014-85cb44e25828?auto=format&fit=crop&w=1000&q=80"}
              alt={trip.title}
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/35 to-transparent" />

            <div className="absolute bottom-6 left-6 right-6 text-white flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div>
                <span className="px-3 py-1 bg-white/20 backdrop-blur-md text-white text-xs font-semibold rounded-md uppercase tracking-wider mb-2 inline-block">
                  {trip.category || "Adventure"}
                </span>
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
                    {trip.startDate} to {trip.endDate}
                  </span>
                </div>
              </div>

              {/* Planner Attribution */}
              <div className="flex items-center gap-3 bg-white/10 backdrop-blur-md px-4 py-2.5 rounded-2xl border border-white/20 self-start sm:self-auto">
                {trip.user?.profilePhotoUrl ? (
                  <img
                    src={trip.user.profilePhotoUrl}
                    alt={plannerName}
                    className="w-9 h-9 rounded-full object-cover border border-white/40"
                  />
                ) : (
                  <div className="w-9 h-9 rounded-full bg-[#003433] text-white flex items-center justify-center font-bold text-xs">
                    {plannerName.charAt(0)}
                  </div>
                )}
                <div>
                  <span className="text-[10px] text-slate-300 block uppercase tracking-wider">PLANNED BY</span>
                  <span className="text-xs font-bold text-white">{plannerName}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Overview & Budget Summary Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
          <div className="bg-white p-5 rounded-2xl border border-[#ECE8E0] shadow-xs">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">TOTAL STOPS</span>
            <span className="text-2xl font-extrabold text-[#003433] mt-1 block">{trip.stops?.length || 0} Cities</span>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-[#ECE8E0] shadow-xs">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">TOTAL ACTIVITIES</span>
            <span className="text-2xl font-extrabold text-[#003433] mt-1 block">
              {trip.stops?.reduce((sum, s) => sum + (s.activities?.length || 0), 0) || 0} Events
            </span>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-[#ECE8E0] shadow-xs">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">ESTIMATED EXPENSE</span>
            <span className="text-2xl font-extrabold text-[#003433] font-mono mt-1 block">
              ${(trip.calculatedTotalCost || 0).toLocaleString()}
            </span>
          </div>

          <div className="bg-[#003433] text-white p-5 rounded-2xl shadow-xs flex flex-col justify-between">
            <div>
              <span className="text-[10px] text-slate-300 uppercase tracking-wider block">LIKE THIS PLAN?</span>
              <span className="text-xs font-semibold block mt-0.5">Duplicate and customize for yourself</span>
            </div>
            <button
              onClick={handleCloneTrip}
              disabled={cloning}
              className="mt-3 inline-flex items-center justify-center gap-1.5 bg-[#E8734A] hover:bg-[#d6643c] text-white py-1.5 px-3 rounded-xl text-xs font-bold transition-colors cursor-pointer"
            >
              <span>Clone Trip</span>
              <ArrowRight size={13} />
            </button>
          </div>
        </div>

        {/* Read-Only Timeline */}
        <div className="space-y-6">
          <h2 className="font-serif-heading text-2xl font-bold text-[#003433]">
            Journey Itinerary & Daily Schedule
          </h2>

          <div className="space-y-6">
            {trip.stops?.map((stop, sIndex) => (
              <div
                key={stop.id}
                className="bg-white rounded-3xl p-6 sm:p-7 border border-[#ECE8E0] shadow-sm space-y-4"
              >
                {/* Stop Header */}
                <div className="flex items-center gap-3 border-b border-slate-100 pb-3">
                  <span className="w-8 h-8 rounded-full bg-[#003433] text-white flex items-center justify-center font-bold text-xs">
                    #{sIndex + 1}
                  </span>
                  <div>
                    <h3 className="font-serif-heading text-xl font-bold text-[#003433]">
                      {stop.city}
                      {stop.country && <span className="text-slate-400 text-base font-normal">, {stop.country}</span>}
                    </h3>
                  </div>
                </div>

                {/* Activities */}
                <div className="space-y-3 pt-2">
                  {stop.activities?.map((act) => {
                    const catInfo = CATEGORY_STYLES[act.category] || CATEGORY_STYLES.Activity;
                    const IconComp = catInfo.icon;

                    return (
                      <div
                        key={act.id}
                        className="bg-[#FAF8F5] p-3.5 rounded-2xl border border-slate-200/80 flex items-center justify-between gap-3"
                      >
                        <div className="flex items-center gap-3">
                          <div className={`p-2 rounded-xl border shrink-0 ${catInfo.bg}`}>
                            <IconComp size={16} />
                          </div>
                          <div>
                            <h4 className="font-semibold text-slate-800 text-sm">{act.name}</h4>
                            <div className="flex items-center gap-2 text-xs text-slate-500 mt-0.5">
                              <span className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full border ${catInfo.bg}`}>
                                {act.category}
                              </span>
                              {act.duration && <span>· {act.duration}</span>}
                            </div>
                          </div>
                        </div>

                        <span className="font-mono font-semibold text-xs text-slate-700 bg-white px-2.5 py-1 rounded-lg border border-slate-200">
                          ${parseFloat(act.cost).toLocaleString()}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>

      </main>

      {/* Footer */}
      <footer className="border-t border-[#E8E4DC] py-8 bg-[#F4F1EB] mt-auto text-center text-xs text-slate-500">
        <p>© {new Date().getFullYear()} GlobeTrotter — Empowering Personalized Travel Planning</p>
      </footer>

    </div>
  );
}

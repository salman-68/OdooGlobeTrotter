import { useState, useEffect, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import Navbar from "../Components/common/Navbar";
import {
  User,
  Mail,
  Phone,
  MapPin,
  Camera,
  Calendar,
  DollarSign,
  Compass,
  Edit3,
  Check,
  Loader2,
  LogOut,
  Sparkles,
  ArrowRight,
  ShieldCheck,
  Upload,
  Image as ImageIcon,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { authApi } from "../api/authApi";
import { tripsApi } from "../api/tripsApi";
import TripCard from "../Components/dashboard/TripCard";

const PRESET_AVATARS = [
  "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80",
  "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=400&q=80",
  "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=400&q=80",
  "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=400&q=80",
  "https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=400&q=80",
  "https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&w=400&q=80",
];

export default function ProfilePage() {
  const { user, loginUser, logoutUser } = useAuth();
  const navigate = useNavigate();
  const fileInputRef = useRef(null);

  const [activeTab, setActiveTab] = useState("upcoming"); // 'upcoming' | 'completed' | 'settings'
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    firstName: user?.firstName || "",
    lastName: user?.lastName || "",
    phoneNumber: user?.phoneNumber || "",
    city: user?.city || "",
    country: user?.country || "",
    additionalInfo: user?.additionalInfo || "",
    profilePhotoUrl: user?.profilePhotoUrl || "",
  });

  const [trips, setTrips] = useState([]);
  const [loadingTrips, setLoadingTrips] = useState(true);
  const [savingProfile, setSavingProfile] = useState(false);
  const [message, setMessage] = useState("");

  // Sync user changes to form
  useEffect(() => {
    if (user) {
      setFormData({
        firstName: user.firstName || "",
        lastName: user.lastName || "",
        phoneNumber: user.phoneNumber || "",
        city: user.city || "",
        country: user.country || "",
        additionalInfo: user.additionalInfo || "",
        profilePhotoUrl: user.profilePhotoUrl || "",
      });
    }
  }, [user]);

  // Fetch User Trips
  useEffect(() => {
    const fetchUserTrips = async () => {
      setLoadingTrips(true);
      try {
        const res = await tripsApi.getTrips();
        if (res.data.success) {
          setTrips(res.data.data);
        }
      } catch (err) {
        console.error("Failed to fetch user trips:", err);
      } finally {
        setLoadingTrips(false);
      }
    };
    fetchUserTrips();
  }, []);

  // Handle local file upload and convert to base64
  const handleImageFileUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Check size limit (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      alert("Please select an image smaller than 5MB.");
      return;
    }

    const reader = new FileReader();
    reader.onloadend = async () => {
      const base64String = reader.result;
      setFormData((prev) => ({ ...prev, profilePhotoUrl: base64String }));
      setIsEditing(true);

      // Auto-save photo immediately
      try {
        setSavingProfile(true);
        const res = await authApi.updateProfile({
          ...formData,
          profilePhotoUrl: base64String,
        });
        if (res.data.success) {
          loginUser(localStorage.getItem("token"), res.data.user);
          setMessage("Profile photo updated successfully!");
          setTimeout(() => setMessage(""), 3000);
        }
      } catch (err) {
        console.error("Auto photo update error:", err);
      } finally {
        setSavingProfile(false);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setSavingProfile(true);
    setMessage("");

    try {
      const res = await authApi.updateProfile(formData);
      if (res.data.success) {
        loginUser(localStorage.getItem("token"), res.data.user);
        setMessage("Profile updated successfully!");
        setIsEditing(false);
        setTimeout(() => setMessage(""), 3000);
      }
    } catch (err) {
      console.error("Save profile error:", err);
      setMessage("Failed to update profile.");
    } finally {
      setSavingProfile(false);
    }
  };

  const upcomingTrips = trips.filter((t) => t.status === "Upcoming" || t.status === "In Progress");
  const completedTrips = trips.filter((t) => t.status === "Completed");
  const totalBudgetManaged = trips.reduce((sum, t) => sum + (parseFloat(t.budget) || 0), 0);

  return (
    <div className="min-h-screen bg-[#FAF8F5] text-slate-800 flex flex-col">
      <Navbar />

      {/* Hidden File Input for direct avatar uploads */}
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleImageFileUpload}
        accept="image/*"
        className="hidden"
      />

      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 w-full flex-grow space-y-8">
        
        {/* Profile Card Header */}
        <div className="bg-white rounded-3xl border border-[#ECE8E0] shadow-sm overflow-hidden">
          {/* Top Banner Cover */}
          <div className="h-36 sm:h-44 w-full bg-gradient-to-r from-[#003433] via-[#0A4B49] to-[#002827] relative">
            <div className="absolute inset-0 bg-[radial-gradient(#ffffff15_1px,transparent_1px)] [background-size:16px_16px] opacity-40" />
            <div className="absolute top-4 right-4 flex items-center gap-2">
              <span className="px-3 py-1 bg-white/15 backdrop-blur-md text-white text-[11px] font-medium rounded-full border border-white/20">
                Explorer Profile
              </span>
            </div>
          </div>

          {/* Profile Details Bar */}
          <div className="px-6 sm:px-8 pb-8 pt-0 relative">
            <div className="flex flex-col sm:flex-row items-start sm:items-end justify-between gap-5 -mt-14 sm:-mt-16 mb-2">
              
              {/* Avatar & Main Info */}
              <div className="flex flex-col sm:flex-row items-start sm:items-end gap-5">
                <div className="relative group shrink-0">
                  {formData.profilePhotoUrl || user?.profilePhotoUrl ? (
                    <img
                      src={formData.profilePhotoUrl || user.profilePhotoUrl}
                      alt={user?.firstName || "Profile"}
                      className="w-28 h-28 sm:w-32 sm:h-32 rounded-full object-cover border-4 border-white shadow-xl bg-white ring-1 ring-slate-200"
                    />
                  ) : (
                    <div className="w-28 h-28 sm:w-32 sm:h-32 rounded-full bg-[#003433] text-white flex items-center justify-center font-serif-heading font-bold text-4xl border-4 border-white shadow-xl ring-1 ring-slate-200">
                      {user?.firstName?.charAt(0) || "U"}
                    </div>
                  )}

                  {/* Camera Upload Trigger Badge */}
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    title="Change Profile Photo"
                    className="absolute bottom-1 right-1 w-9 h-9 rounded-full bg-[#E8734A] hover:bg-[#d6643c] text-white flex items-center justify-center shadow-lg border-2 border-white transition-all transform hover:scale-110 cursor-pointer"
                  >
                    <Camera size={16} />
                  </button>
                </div>

                <div className="pb-1 space-y-1">
                  <h1 className="font-serif-heading text-2xl sm:text-3xl lg:text-4xl font-bold text-[#003433] tracking-tight">
                    {user?.firstName} {user?.lastName}
                  </h1>
                  <p className="text-xs sm:text-sm text-slate-500 flex items-center gap-2 flex-wrap">
                    <span>{user?.email}</span>
                    {user?.city && (
                      <>
                        <span className="text-slate-300">·</span>
                        <span className="flex items-center gap-1 text-slate-600 font-medium">
                          <MapPin size={13} className="text-orange-500" />
                          {user.city}{user.country ? `, ${user.country}` : ""}
                        </span>
                      </>
                    )}
                  </p>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center gap-3 w-full sm:w-auto self-stretch sm:self-auto pb-1">
                <button
                  onClick={() => setIsEditing((prev) => !prev)}
                  className="flex-grow sm:flex-grow-0 inline-flex items-center justify-center gap-1.5 bg-[#FAF8F5] hover:bg-slate-100 text-slate-700 px-5 py-2.5 rounded-full text-xs font-bold border border-slate-300 transition-colors cursor-pointer shadow-2xs"
                >
                  <Edit3 size={14} />
                  <span>{isEditing ? "Close Editor" : "Edit Profile"}</span>
                </button>

                <Link
                  to="/create"
                  className="flex-grow sm:flex-grow-0 inline-flex items-center justify-center gap-1.5 bg-[#E8734A] hover:bg-[#d6643c] text-white px-6 py-2.5 rounded-full text-xs font-bold shadow-md transition-all transform hover:-translate-y-0.5"
                >
                  <Sparkles size={14} />
                  <span>Plan Trip</span>
                </Link>
              </div>

            </div>

          {/* Inline Edit Form */}
          {isEditing && (
            <form onSubmit={handleSaveProfile} className="mt-8 pt-6 border-t border-slate-100 space-y-5 animate-in fade-in zoom-in-95 duration-150">
              
              {/* Profile Photo Manager */}
              <div className="bg-[#FAF8F5] p-4 sm:p-5 rounded-2xl border border-slate-200/80 space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider">
                      Profile Picture Options
                    </h3>
                    <p className="text-xs text-slate-500">Upload a photo from your computer or pick a travel avatar</p>
                  </div>

                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="inline-flex items-center gap-1.5 bg-[#003433] hover:bg-[#004d4b] text-white px-3.5 py-1.5 rounded-xl text-xs font-semibold shadow-xs transition-colors cursor-pointer"
                  >
                    <Upload size={13} />
                    Upload from Device
                  </button>
                </div>

                {/* Preset Avatars */}
                <div>
                  <span className="text-[11px] font-semibold text-slate-600 block mb-2">Or choose a preset traveler avatar:</span>
                  <div className="flex items-center gap-3 overflow-x-auto pb-1">
                    {PRESET_AVATARS.map((url, idx) => (
                      <button
                        type="button"
                        key={idx}
                        onClick={() => setFormData({ ...formData, profilePhotoUrl: url })}
                        className={`w-12 h-12 rounded-full overflow-hidden border-2 transition-all shrink-0 cursor-pointer ${
                          formData.profilePhotoUrl === url
                            ? "border-orange-500 ring-2 ring-orange-200 scale-110"
                            : "border-slate-200 opacity-70 hover:opacity-100"
                        }`}
                      >
                        <img src={url} alt={`Avatar ${idx + 1}`} className="w-full h-full object-cover" />
                      </button>
                    ))}
                  </div>
                </div>

                {/* Direct Image URL input */}
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                    Or Image URL (Web link)
                  </label>
                  <input
                    type="url"
                    value={formData.profilePhotoUrl}
                    onChange={(e) => setFormData({ ...formData, profilePhotoUrl: e.target.value })}
                    placeholder="https://images.unsplash.com/..."
                    className="w-full px-3.5 py-2 text-xs bg-white border border-slate-300 rounded-xl outline-none focus:border-orange-500"
                  />
                </div>
              </div>

              {/* Personal Info Fields */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">First Name *</label>
                  <input
                    type="text"
                    value={formData.firstName}
                    onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
                    className="w-full px-3.5 py-2 text-sm bg-[#FAF8F5] border border-slate-300 rounded-xl outline-none focus:bg-white focus:border-orange-500"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Last Name *</label>
                  <input
                    type="text"
                    value={formData.lastName}
                    onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
                    className="w-full px-3.5 py-2 text-sm bg-[#FAF8F5] border border-slate-300 rounded-xl outline-none focus:bg-white focus:border-orange-500"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Phone Number</label>
                  <input
                    type="tel"
                    value={formData.phoneNumber}
                    onChange={(e) => setFormData({ ...formData, phoneNumber: e.target.value })}
                    placeholder="+1 555-0199"
                    className="w-full px-3.5 py-2 text-sm bg-[#FAF8F5] border border-slate-300 rounded-xl outline-none focus:bg-white focus:border-orange-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">City</label>
                  <input
                    type="text"
                    value={formData.city}
                    onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                    placeholder="e.g. San Francisco"
                    className="w-full px-3.5 py-2 text-sm bg-[#FAF8F5] border border-slate-300 rounded-xl outline-none focus:bg-white focus:border-orange-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Country</label>
                  <input
                    type="text"
                    value={formData.country}
                    onChange={(e) => setFormData({ ...formData, country: e.target.value })}
                    placeholder="e.g. United States"
                    className="w-full px-3.5 py-2 text-sm bg-[#FAF8F5] border border-slate-300 rounded-xl outline-none focus:bg-white focus:border-orange-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Travel Bio & Personal Preferences</label>
                <textarea
                  value={formData.additionalInfo}
                  onChange={(e) => setFormData({ ...formData, additionalInfo: e.target.value })}
                  rows={2}
                  placeholder="Passionate mountain hiker, food enthusiast, exploring historic European villages..."
                  className="w-full px-3.5 py-2 text-sm bg-[#FAF8F5] border border-slate-300 rounded-xl outline-none focus:bg-white focus:border-orange-500 resize-none"
                />
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setIsEditing(false)}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-full cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingProfile}
                  className="inline-flex items-center gap-1.5 bg-[#003433] hover:bg-[#004d4b] text-white px-6 py-2 rounded-full text-xs font-bold shadow-sm cursor-pointer"
                >
                  {savingProfile && <Loader2 size={14} className="animate-spin" />}
                  <span>Save Profile Details</span>
                </button>
              </div>
            </form>
          )}

          {message && (
            <div className="mt-4 p-3 rounded-xl bg-emerald-50 text-emerald-700 text-xs font-semibold flex items-center gap-1.5 border border-emerald-200">
              <Check size={14} />
              {message}
            </div>
          )}
          </div>
        </div>

        {/* ---------------- Metrics Summary Grid ---------------- */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-white p-5 rounded-2xl border border-[#ECE8E0] shadow-xs flex items-center gap-4">
            <div className="p-3 bg-orange-50 text-orange-600 rounded-2xl">
              <Compass size={24} />
            </div>
            <div>
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">TOTAL TRIPS</span>
              <span className="text-2xl font-extrabold text-[#003433]">{trips.length} Itineraries</span>
            </div>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-[#ECE8E0] shadow-xs flex items-center gap-4">
            <div className="p-3 bg-emerald-50 text-emerald-600 rounded-2xl">
              <Calendar size={24} />
            </div>
            <div>
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">ACTIVE / UPCOMING</span>
              <span className="text-2xl font-extrabold text-emerald-700">{upcomingTrips.length} Upcoming</span>
            </div>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-[#ECE8E0] shadow-xs flex items-center gap-4">
            <div className="p-3 bg-blue-50 text-blue-600 rounded-2xl">
              <DollarSign size={24} />
            </div>
            <div>
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">BUDGET MANAGED</span>
              <span className="text-2xl font-extrabold text-[#003433] font-mono">${totalBudgetManaged.toLocaleString()}</span>
            </div>
          </div>
        </div>

        {/* ---------------- Segmented Tabs ---------------- */}
        <div className="space-y-6">
          <div className="flex border-b border-slate-200 gap-6">
            <button
              onClick={() => setActiveTab("upcoming")}
              className={`pb-3 text-sm font-bold transition-all cursor-pointer ${
                activeTab === "upcoming"
                  ? "text-[#003433] border-b-2 border-[#003433]"
                  : "text-slate-500 hover:text-slate-800"
              }`}
            >
              Upcoming & Active Trips ({upcomingTrips.length})
            </button>
            <button
              onClick={() => setActiveTab("completed")}
              className={`pb-3 text-sm font-bold transition-all cursor-pointer ${
                activeTab === "completed"
                  ? "text-[#003433] border-b-2 border-[#003433]"
                  : "text-slate-500 hover:text-slate-800"
              }`}
            >
              Completed Journeys ({completedTrips.length})
            </button>
            <button
              onClick={() => setActiveTab("settings")}
              className={`pb-3 text-sm font-bold transition-all cursor-pointer ${
                activeTab === "settings"
                  ? "text-[#003433] border-b-2 border-[#003433]"
                  : "text-slate-500 hover:text-slate-800"
              }`}
            >
              Account Preferences
            </button>
          </div>

          {/* Tab Content */}
          {activeTab === "upcoming" && (
            <div>
              {upcomingTrips.length === 0 ? (
                <div className="text-center py-12 bg-white rounded-3xl border border-slate-200 p-6">
                  <p className="text-sm text-slate-500 mb-4">You have no upcoming trips scheduled.</p>
                  <Link
                    to="/create"
                    className="inline-flex items-center gap-2 bg-[#003433] text-white px-5 py-2.5 rounded-full text-xs font-semibold"
                  >
                    <Sparkles size={14} />
                    Plan a Journey Now
                  </Link>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {upcomingTrips.map((trip) => (
                    <TripCard
                      key={trip.id}
                      trip={trip}
                      onClick={() => navigate(`/itinerary/${trip.id}`)}
                    />
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === "completed" && (
            <div>
              {completedTrips.length === 0 ? (
                <div className="text-center py-12 bg-white rounded-3xl border border-slate-200 p-6">
                  <p className="text-sm text-slate-500">No completed journeys logged yet.</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {completedTrips.map((trip) => (
                    <TripCard
                      key={trip.id}
                      trip={trip}
                      onClick={() => navigate(`/itinerary/${trip.id}`)}
                    />
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === "settings" && (
            <div className="bg-white rounded-3xl p-6 sm:p-8 border border-[#ECE8E0] shadow-sm space-y-6 max-w-xl">
              <div>
                <h3 className="font-bold text-slate-800 text-base">Account Security & Preferences</h3>
                <p className="text-xs text-slate-500 mt-1">Manage your active session and preferences.</p>
              </div>

              <div className="space-y-4 pt-2">
                <div className="flex items-center justify-between p-4 bg-[#FAF8F5] rounded-2xl border border-slate-200">
                  <div>
                    <span className="text-xs font-bold text-slate-800 block">Session Management</span>
                    <span className="text-xs text-slate-500">Currently authenticated as {user?.email}</span>
                  </div>
                  <button
                    onClick={() => {
                      logoutUser();
                      navigate("/login");
                    }}
                    className="inline-flex items-center gap-1.5 bg-red-50 text-red-600 hover:bg-red-100 px-4 py-2 rounded-xl text-xs font-bold transition-colors cursor-pointer"
                  >
                    <LogOut size={14} />
                    Sign Out
                  </button>
                </div>

                <div className="flex items-center justify-between p-4 bg-[#FAF8F5] rounded-2xl border border-slate-200">
                  <div>
                    <span className="text-xs font-bold text-slate-800 block">Admin Console</span>
                    <span className="text-xs text-slate-500">View platform analytics & user management</span>
                  </div>
                  <Link
                    to="/admin"
                    className="inline-flex items-center gap-1.5 bg-[#003433] hover:bg-[#004d4b] text-white px-4 py-2 rounded-xl text-xs font-bold transition-colors"
                  >
                    <ShieldCheck size={14} />
                    Open Console
                  </Link>
                </div>
              </div>
            </div>
          )}

        </div>

      </main>

      <footer className="border-t border-[#E8E4DC] py-8 bg-[#F4F1EB] mt-auto text-center text-xs text-slate-500">
        <p>© {new Date().getFullYear()} GlobeTrotter — Empowering Personalized Travel Planning</p>
      </footer>
    </div>
  );
}

import { useState } from "react";
import { X, Calendar, MapPin, DollarSign, Tag, Trash2, Edit3, Loader2 } from "lucide-react";
import { tripsApi } from "../../api/tripsApi";

export default function TripDetailsModal({ trip, isOpen, onClose, onTripUpdated, onTripDeleted }) {
  const [isEditing, setIsEditing] = useState(false);
  const [editData, setEditData] = useState(trip ? { ...trip } : {});
  const [loading, setLoading] = useState(false);

  if (!isOpen || !trip) return null;

  const handleUpdate = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await tripsApi.updateTrip(trip.id, editData);
      if (onTripUpdated) onTripUpdated(res.data.data);
      setIsEditing(false);
    } catch (err) {
      console.error("Update error:", err);
      alert("Failed to update trip.");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!window.confirm(`Are you sure you want to delete "${trip.title}"?`)) return;
    setLoading(true);
    try {
      await tripsApi.deleteTrip(trip.id);
      if (onTripDeleted) onTripDeleted(trip.id);
      onClose();
    } catch (err) {
      console.error("Delete error:", err);
      alert("Failed to delete trip.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={onClose} />

      <div className="relative z-10 w-full max-w-2xl bg-white rounded-3xl shadow-2xl border border-slate-100 overflow-hidden max-h-[90vh] flex flex-col animate-in fade-in zoom-in-95 duration-150">
        
        {/* Cover Header */}
        <div className="relative h-60 w-full bg-slate-100">
          <img
            src={trip.coverImage || "https://images.unsplash.com/photo-1488646953014-85cb44e25828?auto=format&fit=crop&w=1000&q=80"}
            alt={trip.title}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />
          
          <button
            onClick={onClose}
            className="absolute top-4 right-4 p-2 bg-black/40 hover:bg-black/70 text-white rounded-full transition-colors"
          >
            <X size={18} />
          </button>

          <div className="absolute bottom-4 left-6 right-6 text-white">
            <span className="inline-block px-3 py-1 bg-orange-600/90 text-white text-xs font-semibold rounded-md uppercase tracking-wider mb-2">
              {trip.status}
            </span>
            <h2 className="font-serif-heading text-2xl sm:text-3xl font-bold">{trip.title}</h2>
          </div>
        </div>

        {/* Content Body */}
        <div className="p-6 overflow-y-auto space-y-5 custom-scrollbar">
          {isEditing ? (
            <form onSubmit={handleUpdate} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Title</label>
                <input
                  type="text"
                  value={editData.title || ""}
                  onChange={(e) => setEditData({ ...editData, title: e.target.value })}
                  className="w-full p-2.5 text-sm border border-slate-300 rounded-xl"
                  required
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Destination</label>
                  <input
                    type="text"
                    value={editData.destination || ""}
                    onChange={(e) => setEditData({ ...editData, destination: e.target.value })}
                    className="w-full p-2.5 text-sm border border-slate-300 rounded-xl"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Status</label>
                  <select
                    value={editData.status || "Completed"}
                    onChange={(e) => setEditData({ ...editData, status: e.target.value })}
                    className="w-full p-2.5 text-sm border border-slate-300 rounded-xl"
                  >
                    <option value="Upcoming">Upcoming</option>
                    <option value="In Progress">In Progress</option>
                    <option value="Completed">Completed</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Description</label>
                <textarea
                  value={editData.description || ""}
                  onChange={(e) => setEditData({ ...editData, description: e.target.value })}
                  rows={3}
                  className="w-full p-2.5 text-sm border border-slate-300 rounded-xl resize-none"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsEditing(false)}
                  className="px-4 py-2 text-xs font-medium text-slate-600 hover:bg-slate-100 rounded-full"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="px-5 py-2 text-xs font-semibold bg-[#E06A4E] text-white rounded-full shadow-sm"
                >
                  {loading ? "Saving..." : "Save Changes"}
                </button>
              </div>
            </form>
          ) : (
            <>
              {/* Meta Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-[#FAF8F5] p-4 rounded-2xl border border-slate-200/80">
                <div>
                  <span className="text-[11px] font-medium text-slate-400 block mb-1">DESTINATION</span>
                  <div className="flex items-center gap-1 text-xs font-semibold text-slate-800">
                    <MapPin size={13} className="text-orange-500 shrink-0" />
                    <span className="truncate">{trip.destination}</span>
                  </div>
                </div>

                <div>
                  <span className="text-[11px] font-medium text-slate-400 block mb-1">DATES</span>
                  <div className="flex items-center gap-1 text-xs font-semibold text-slate-800">
                    <Calendar size={13} className="text-orange-500 shrink-0" />
                    <span className="truncate">{trip.startDate} - {trip.endDate}</span>
                  </div>
                </div>

                <div>
                  <span className="text-[11px] font-medium text-slate-400 block mb-1">CATEGORY</span>
                  <div className="flex items-center gap-1 text-xs font-semibold text-slate-800">
                    <Tag size={13} className="text-orange-500 shrink-0" />
                    <span className="truncate">{trip.category || "General"}</span>
                  </div>
                </div>

                <div>
                  <span className="text-[11px] font-medium text-slate-400 block mb-1">BUDGET</span>
                  <div className="flex items-center gap-1 text-xs font-semibold text-emerald-700">
                    <DollarSign size={13} className="text-emerald-600 shrink-0" />
                    <span>{trip.budget ? `$${Number(trip.budget).toLocaleString()}` : "Not set"}</span>
                  </div>
                </div>
              </div>

              {/* Description */}
              <div>
                <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                  Trip Overview & Itinerary Details
                </h4>
                <p className="text-sm text-slate-700 leading-relaxed bg-white p-4 rounded-2xl border border-slate-100">
                  {trip.description || "No specific itinerary notes recorded for this journey."}
                </p>
              </div>

              {/* Action Buttons */}
              <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                <button
                  onClick={handleDelete}
                  disabled={loading}
                  className="flex items-center gap-1.5 text-xs font-semibold text-red-600 hover:text-red-700 hover:bg-red-50 px-3 py-2 rounded-xl transition-colors cursor-pointer"
                >
                  <Trash2 size={15} />
                  Delete Trip
                </button>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => {
                      setEditData({ ...trip });
                      setIsEditing(true);
                    }}
                    className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 px-4 py-2 rounded-full transition-colors cursor-pointer"
                  >
                    <Edit3 size={15} />
                    Edit Details
                  </button>
                  <button
                    onClick={onClose}
                    className="bg-[#0F2D37] hover:bg-[#1A424F] text-white text-xs font-semibold px-5 py-2 rounded-full transition-all cursor-pointer"
                  >
                    Close
                  </button>
                </div>
              </div>
            </>
          )}
        </div>

      </div>
    </div>
  );
}

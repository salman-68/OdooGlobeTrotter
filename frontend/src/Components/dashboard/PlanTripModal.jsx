import { useState } from "react";
import { X, Calendar, MapPin, DollarSign, Tag, Image as ImageIcon, Loader2, Sparkles } from "lucide-react";
import { tripsApi } from "../../api/tripsApi";

export default function PlanTripModal({ isOpen, onClose, onTripCreated, initialDestination = "" }) {
  const [formData, setFormData] = useState({
    title: initialDestination ? `Journey to ${initialDestination}` : "",
    destination: initialDestination || "",
    description: "",
    startDate: "",
    endDate: "",
    status: "Upcoming",
    category: "Adventure",
    budget: "",
    coverImage: "",
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  if (!isOpen) return null;

  const presetImages = [
    { label: "Mountains", url: "https://images.unsplash.com/photo-1502784444187-359ac186c5bb?auto=format&fit=crop&w=1000&q=80" },
    { label: "Culture & City", url: "https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?auto=format&fit=crop&w=1000&q=80" },
    { label: "Tropical Beach", url: "https://images.unsplash.com/photo-1514282401047-d79a71a590e8?auto=format&fit=crop&w=1000&q=80" },
    { label: "Coastal Cliff", url: "https://images.unsplash.com/photo-1533105079780-92b9be482077?auto=format&fit=crop&w=1000&q=80" },
    { label: "Desert Dunes", url: "https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&w=1000&q=80" },
  ];

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (error) setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.title.trim() || !formData.destination.trim()) {
      setError("Please provide a trip title and destination.");
      return;
    }

    setLoading(true);
    try {
      const res = await tripsApi.createTrip({
        ...formData,
        budget: formData.budget ? parseFloat(formData.budget) : undefined,
      });

      if (onTripCreated) {
        onTripCreated(res.data.data);
      }
      onClose();
    } catch (err) {
      console.error("Create trip error:", err);
      setError(err.response?.data?.message || "Failed to create trip. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-slate-900/50 backdrop-blur-sm" onClick={onClose} />

      {/* Modal Card */}
      <div className="relative z-10 w-full max-w-xl bg-white rounded-3xl shadow-2xl border border-slate-100 overflow-hidden max-h-[90vh] flex flex-col animate-in fade-in zoom-in-95 duration-150">
        
        {/* Header */}
        <div className="px-6 py-5 bg-[#FAF8F5] border-b border-[#ECE8E0] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="p-2 rounded-xl bg-orange-100 text-orange-600">
              <Sparkles size={20} />
            </span>
            <div>
              <h2 className="font-serif-heading text-xl font-bold text-[#0F2D37]">Plan a New Trip</h2>
              <p className="text-xs text-slate-500">Design your itinerary and track your travel details</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-full text-slate-400 hover:text-slate-700 hover:bg-slate-200 transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 overflow-y-auto space-y-4 custom-scrollbar">
          {error && (
            <div className="p-3 text-xs text-red-700 bg-red-50 border border-red-200 rounded-xl">
              {error}
            </div>
          )}

          {/* Title */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Trip Title *
            </label>
            <input
              type="text"
              name="title"
              value={formData.title}
              onChange={handleChange}
              placeholder="e.g. Summer in Swiss Alps"
              required
              className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F5] border border-slate-300 rounded-xl focus:bg-white focus:border-orange-500 focus:ring-2 focus:ring-orange-100 outline-none transition-all"
            />
          </div>

          {/* Destination & Category */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5 flex items-center gap-1">
                <MapPin size={13} className="text-orange-500" />
                Destination *
              </label>
              <input
                type="text"
                name="destination"
                value={formData.destination}
                onChange={handleChange}
                placeholder="City, Country"
                required
                className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F5] border border-slate-300 rounded-xl focus:bg-white focus:border-orange-500 focus:ring-2 focus:ring-orange-100 outline-none transition-all"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5 flex items-center gap-1">
                <Tag size={13} className="text-orange-500" />
                Category
              </label>
              <select
                name="category"
                value={formData.category}
                onChange={handleChange}
                className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F5] border border-slate-300 rounded-xl focus:bg-white focus:border-orange-500 focus:ring-2 focus:ring-orange-100 outline-none transition-all"
              >
                <option value="Adventure">Adventure</option>
                <option value="Culture & Heritage">Culture & Heritage</option>
                <option value="Hiking & Mountain">Hiking & Mountain</option>
                <option value="Beach & Leisure">Beach & Leisure</option>
                <option value="City Break">City Break</option>
                <option value="Roadtrip">Roadtrip</option>
              </select>
            </div>
          </div>

          {/* Dates & Status */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5 flex items-center gap-1">
                <Calendar size={13} className="text-orange-500" />
                Start Date
              </label>
              <input
                type="text"
                name="startDate"
                value={formData.startDate}
                onChange={handleChange}
                placeholder="e.g. Sep 10, 2024"
                className="w-full px-3 py-2 text-sm bg-[#FAF8F5] border border-slate-300 rounded-xl focus:bg-white focus:border-orange-500 focus:ring-2 focus:ring-orange-100 outline-none transition-all"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5 flex items-center gap-1">
                <Calendar size={13} className="text-orange-500" />
                End Date
              </label>
              <input
                type="text"
                name="endDate"
                value={formData.endDate}
                onChange={handleChange}
                placeholder="e.g. Sep 18, 2024"
                className="w-full px-3 py-2 text-sm bg-[#FAF8F5] border border-slate-300 rounded-xl focus:bg-white focus:border-orange-500 focus:ring-2 focus:ring-orange-100 outline-none transition-all"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Status
              </label>
              <select
                name="status"
                value={formData.status}
                onChange={handleChange}
                className="w-full px-3 py-2 text-sm bg-[#FAF8F5] border border-slate-300 rounded-xl focus:bg-white focus:border-orange-500 focus:ring-2 focus:ring-orange-100 outline-none transition-all"
              >
                <option value="Upcoming">Upcoming</option>
                <option value="In Progress">In Progress</option>
                <option value="Completed">Completed</option>
              </select>
            </div>
          </div>

          {/* Budget */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5 flex items-center gap-1">
              <DollarSign size={13} className="text-emerald-600" />
              Estimated Budget (USD)
            </label>
            <input
              type="number"
              name="budget"
              value={formData.budget}
              onChange={handleChange}
              placeholder="e.g. 2500"
              className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F5] border border-slate-300 rounded-xl focus:bg-white focus:border-orange-500 focus:ring-2 focus:ring-orange-100 outline-none transition-all"
            />
          </div>

          {/* Description */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Trip Description & Highlights
            </label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleChange}
              rows={2}
              placeholder="Brief summary of activities, highlights, and plans..."
              className="w-full px-3.5 py-2 text-sm bg-[#FAF8F5] border border-slate-300 rounded-xl focus:bg-white focus:border-orange-500 focus:ring-2 focus:ring-orange-100 outline-none transition-all resize-none"
            />
          </div>

          {/* Cover Image Presets */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5 flex items-center gap-1">
              <ImageIcon size={13} className="text-orange-500" />
              Cover Image Preset or URL
            </label>
            <div className="flex gap-2 overflow-x-auto pb-2 custom-scrollbar mb-2">
              {presetImages.map((img) => (
                <button
                  type="button"
                  key={img.label}
                  onClick={() => setFormData((prev) => ({ ...prev, coverImage: img.url }))}
                  className={`px-3 py-1 text-xs rounded-lg border shrink-0 transition-all cursor-pointer ${
                    formData.coverImage === img.url
                      ? "bg-[#0F2D37] text-white border-[#0F2D37]"
                      : "bg-white text-slate-600 border-slate-200 hover:bg-slate-50"
                  }`}
                >
                  {img.label}
                </button>
              ))}
            </div>
            <input
              type="url"
              name="coverImage"
              value={formData.coverImage}
              onChange={handleChange}
              placeholder="Or paste custom image URL"
              className="w-full px-3.5 py-2 text-xs bg-[#FAF8F5] border border-slate-300 rounded-xl focus:bg-white focus:border-orange-500 outline-none"
            />
          </div>

          {/* Footer Actions */}
          <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2.5 rounded-full text-sm font-medium text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="inline-flex items-center gap-2 bg-[#E06A4E] hover:bg-[#CF5A3D] text-white px-6 py-2.5 rounded-full text-sm font-semibold shadow-md transition-all disabled:opacity-50 cursor-pointer"
            >
              {loading && <Loader2 size={16} className="animate-spin" />}
              {loading ? "Saving Trip..." : "Save Trip"}
            </button>
          </div>
        </form>

      </div>
    </div>
  );
}

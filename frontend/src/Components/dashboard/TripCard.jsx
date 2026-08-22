import { Calendar, MapPin, MoreVertical } from "lucide-react";

export default function TripCard({ trip, onClick, onDelete }) {
  // Format date range nicely
  const formatDateDisplay = (start, end) => {
    if (!start && !end) return "Dates to be announced";
    if (start && !end) return start;
    if (!start && end) return end;
    return `${start} - ${end}`;
  };

  const getStatusBadgeClass = (status) => {
    switch (status) {
      case "Completed":
        return "bg-[#0F2D37]/85 text-white backdrop-blur-sm";
      case "Upcoming":
        return "bg-emerald-700/85 text-white backdrop-blur-sm";
      case "In Progress":
        return "bg-orange-600/85 text-white backdrop-blur-sm";
      default:
        return "bg-slate-700/85 text-white backdrop-blur-sm";
    }
  };

  return (
    <div
      onClick={() => onClick && onClick(trip)}
      className="group bg-white rounded-2xl overflow-hidden border border-[#ECE8E0] shadow-sm hover:shadow-lg transition-all duration-300 flex flex-col cursor-pointer transform hover:-translate-y-1"
    >
      {/* Cover Image Container */}
      <div className="relative aspect-[16/10] w-full overflow-hidden bg-slate-100">
        <img
          src={trip.coverImage || "https://images.unsplash.com/photo-1488646953014-85cb44e25828?auto=format&fit=crop&w=1000&q=80"}
          alt={trip.title}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          loading="lazy"
        />
        
        {/* Status Badge */}
        <div className="absolute top-3 right-3">
          <span
            className={`px-3 py-1 text-xs font-semibold rounded-md uppercase tracking-wider shadow-sm ${getStatusBadgeClass(
              trip.status
            )}`}
          >
            {trip.status || "Completed"}
          </span>
        </div>
      </div>

      {/* Card Body */}
      <div className="p-5 flex flex-col flex-grow justify-between">
        <div>
          <h3 className="font-semibold text-lg sm:text-xl text-[#0F2D37] group-hover:text-orange-600 transition-colors line-clamp-1">
            {trip.title}
          </h3>
          
          <p className="mt-2 text-sm text-slate-600 line-clamp-2 leading-relaxed">
            {trip.description || `Exploring the wonders of ${trip.destination}.`}
          </p>
        </div>

        {/* Card Footer: Date info */}
        <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500 font-medium">
          <div className="flex items-center gap-1.5 text-slate-600">
            <Calendar size={14} className="text-slate-400 shrink-0" />
            <span className="truncate">{formatDateDisplay(trip.startDate, trip.endDate)}</span>
          </div>

          {trip.budget && (
            <span className="text-emerald-700 font-semibold">
              ${Number(trip.budget).toLocaleString()}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}

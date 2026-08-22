import { MapPin, Sparkles } from "lucide-react";

export default function RegionalSelectionCard({ destination, onSelect }) {
  return (
    <div
      onClick={() => onSelect && onSelect(destination)}
      className="group relative aspect-[3/4] rounded-2xl overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 cursor-pointer transform hover:-translate-y-1"
    >
      {/* Background Image */}
      <img
        src={destination.coverImage}
        alt={destination.name}
        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700 ease-out"
        loading="lazy"
      />

      {/* Dark gradient overlay */}
      <div className="absolute inset-0 bg-gradient-to-t from-[#0F2D37]/90 via-[#0F2D37]/30 to-transparent opacity-80 group-hover:opacity-90 transition-opacity" />

      {/* Optional Top Tag if featured */}
      {destination.featured && (
        <div className="absolute top-3 left-3">
          <span className="inline-flex items-center gap-1 bg-white/20 backdrop-blur-md text-white text-[11px] font-medium px-2.5 py-1 rounded-full border border-white/30">
            <Sparkles size={11} className="text-amber-300" />
            Featured
          </span>
        </div>
      )}

      {/* Bottom Text Overlay */}
      <div className="absolute bottom-0 inset-x-0 p-5 text-white flex flex-col justify-end">
        <h3 className="font-bold text-lg sm:text-xl leading-snug drop-shadow-sm group-hover:text-amber-200 transition-colors">
          {destination.name}
        </h3>
        <div className="mt-1 flex items-center gap-1 text-xs text-slate-200 font-medium">
          <MapPin size={13} className="text-orange-400 shrink-0" />
          <span>{destination.country}</span>
          {destination.region && (
            <>
              <span className="text-white/40">·</span>
              <span className="text-white/80">{destination.region}</span>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

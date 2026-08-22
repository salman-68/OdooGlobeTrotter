import { Plus } from "lucide-react";

export default function HeroSection({ onPlanTrip }) {
  return (
    <section className="pt-12 pb-14 text-center px-4">
      <div className="max-w-3xl mx-auto">
        <h1 className="font-serif-heading text-4xl sm:text-5xl md:text-6xl font-extrabold tracking-tight text-[#0F2D37]">
          Where to next?
        </h1>
        <p className="mt-4 text-base sm:text-lg text-slate-600 max-w-xl mx-auto leading-relaxed">
          Your next adventure awaits. Craft the perfect itinerary or explore our curated selections.
        </p>
        <div className="mt-7">
          <button
            onClick={onPlanTrip}
            className="inline-flex items-center gap-2 bg-[#E06A4E] hover:bg-[#CF5A3D] text-white px-7 py-3.5 rounded-full font-semibold text-sm sm:text-base shadow-sm hover:shadow-md transition-all duration-200 transform hover:-translate-y-0.5 cursor-pointer"
          >
            <Plus size={18} strokeWidth={2.5} />
            <span>Plan a trip</span>
          </button>
        </div>
      </div>
    </section>
  );
}

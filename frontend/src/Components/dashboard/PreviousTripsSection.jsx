import { useState } from "react";
import TripCard from "./TripCard";
import FilterControls from "./FilterControls";
import { PlusCircle, Compass, Loader2 } from "lucide-react";

export default function PreviousTripsSection({
  trips = [],
  loading = false,
  onTripClick,
  onPlanTrip,
  filterValue,
  onFilterChange,
  sortValue,
  onSortChange,
  groupByValue,
  onGroupByChange,
}) {
  // If grouped
  const isGrouped = groupByValue && groupByValue !== "none";

  // Group trips helper
  const renderGroupedTrips = () => {
    const groups = {};
    trips.forEach((trip) => {
      let key = "Other";
      if (groupByValue === "status") key = trip.status || "Completed";
      if (groupByValue === "category") key = trip.category || "General";
      if (!groups[key]) groups[key] = [];
      groups[key].push(trip);
    });

    return Object.entries(groups).map(([groupTitle, groupTrips]) => (
      <div key={groupTitle} className="mb-8">
        <div className="flex items-center gap-2 mb-4">
          <span className="h-2 w-2 rounded-full bg-orange-500" />
          <h3 className="font-semibold text-lg text-[#0F2D37]">{groupTitle}</h3>
          <span className="text-xs text-slate-400 font-medium">({groupTrips.length})</span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {groupTrips.map((trip) => (
            <TripCard key={trip.id} trip={trip} onClick={onTripClick} />
          ))}
        </div>
      </div>
    ));
  };

  return (
    <section id="previous-trips" className="mb-14">
      {/* Section Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h2 className="font-serif-heading text-2xl sm:text-3xl font-bold text-[#0F2D37]">
            Previous Trips
          </h2>
        </div>

        {/* Filter Controls */}
        <FilterControls
          filterValue={filterValue}
          onFilterChange={onFilterChange}
          sortValue={sortValue}
          onSortChange={onSortChange}
          groupByValue={groupByValue}
          onGroupByChange={onGroupByChange}
        />
      </div>

      {/* Content */}
      {loading ? (
        <div className="flex items-center justify-center py-16 bg-white/50 rounded-2xl border border-dashed border-slate-200">
          <div className="flex flex-col items-center gap-3">
            <Loader2 className="animate-spin text-orange-600" size={32} />
            <p className="text-sm font-medium text-slate-500">Loading your journeys...</p>
          </div>
        </div>
      ) : trips.length === 0 ? (
        <div className="text-center py-16 px-4 bg-white rounded-2xl border border-slate-200 shadow-sm">
          <div className="w-14 h-14 bg-orange-50 text-orange-600 rounded-full flex items-center justify-center mx-auto mb-3">
            <Compass size={28} />
          </div>
          <h3 className="text-lg font-semibold text-slate-800">No trips found</h3>
          <p className="text-sm text-slate-500 max-w-md mx-auto mt-1 mb-5">
            You haven't recorded any trips matching your current filter. Start planning your next adventure today!
          </p>
          <button
            onClick={onPlanTrip}
            className="inline-flex items-center gap-2 bg-[#E06A4E] hover:bg-[#CF5A3D] text-white px-5 py-2.5 rounded-full text-sm font-semibold shadow-sm transition-all cursor-pointer"
          >
            <PlusCircle size={16} />
            Create Your First Trip
          </button>
        </div>
      ) : isGrouped ? (
        renderGroupedTrips()
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {trips.map((trip) => (
            <TripCard key={trip.id} trip={trip} onClick={onTripClick} />
          ))}
        </div>
      )}
    </section>
  );
}

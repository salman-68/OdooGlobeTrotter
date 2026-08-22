import { useState } from "react";
import RegionalSelectionCard from "./RegionalSelectionCard";
import FilterControls from "./FilterControls";
import { Compass, Loader2 } from "lucide-react";

export default function TopRegionalSelectionsSection({
  destinations = [],
  loading = false,
  onSelectDestination,
  regionFilter,
  onRegionFilterChange,
  sortValue,
  onSortChange,
}) {
  const regionOptions = [
    { label: "All Regions", value: "All" },
    { label: "Europe", value: "Europe" },
    { label: "South America", value: "South America" },
    { label: "Middle East", value: "Middle East" },
    { label: "Asia", value: "Asia" },
  ];

  const sortOptions = [
    { label: "Featured First", value: "featured" },
    { label: "Name (A-Z)", value: "name-asc" },
    { label: "Name (Z-A)", value: "name-desc" },
    { label: "Country (A-Z)", value: "country-asc" },
  ];

  return (
    <section id="regional-selections" className="mb-20">
      {/* Section Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h2 className="font-serif-heading text-2xl sm:text-3xl font-bold text-[#0F2D37]">
            Top Regional Selections
          </h2>
        </div>

        {/* Filter Controls */}
        <FilterControls
          filterValue={regionFilter}
          onFilterChange={onRegionFilterChange}
          filterOptions={regionOptions}
          sortValue={sortValue}
          onSortChange={onSortChange}
          sortOptions={sortOptions}
          groupByValue="none"
          onGroupByChange={() => {}}
        />
      </div>

      {/* Content Grid */}
      {loading ? (
        <div className="flex items-center justify-center py-16 bg-white/50 rounded-2xl border border-dashed border-slate-200">
          <div className="flex flex-col items-center gap-3">
            <Loader2 className="animate-spin text-orange-600" size={32} />
            <p className="text-sm font-medium text-slate-500">Discovering top regions...</p>
          </div>
        </div>
      ) : destinations.length === 0 ? (
        <div className="text-center py-12 bg-white rounded-2xl border border-slate-200">
          <p className="text-slate-500">No regional selections found matching this filter.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {destinations.map((dest) => (
            <RegionalSelectionCard
              key={dest.id}
              destination={dest}
              onSelect={onSelectDestination}
            />
          ))}
        </div>
      )}
    </section>
  );
}

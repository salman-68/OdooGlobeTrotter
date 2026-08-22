import { useState, useRef, useEffect } from "react";
import { SlidersHorizontal, ArrowUpDown, Layers, Check } from "lucide-react";

export default function FilterControls({
  filterValue,
  onFilterChange,
  filterOptions = [
    { label: "All Trips", value: "All" },
    { label: "Completed", value: "Completed" },
    { label: "Upcoming", value: "Upcoming" },
    { label: "In Progress", value: "In Progress" },
  ],
  sortValue,
  onSortChange,
  sortOptions = [
    { label: "Newest First", value: "newest" },
    { label: "Oldest First", value: "oldest" },
    { label: "Title (A-Z)", value: "title-asc" },
    { label: "Title (Z-A)", value: "title-desc" },
  ],
  groupByValue,
  onGroupByChange,
  groupByOptions = [
    { label: "No Grouping", value: "none" },
    { label: "By Status", value: "status" },
    { label: "By Category", value: "category" },
  ],
}) {
  const [openDropdown, setOpenDropdown] = useState(null); // 'group', 'filter', 'sort'
  const containerRef = useRef(null);

  useEffect(() => {
    function handleClickOutside(event) {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        setOpenDropdown(null);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const toggleDropdown = (name) => {
    setOpenDropdown((prev) => (prev === name ? null : name));
  };

  return (
    <div className="flex items-center gap-2 relative flex-wrap sm:flex-nowrap" ref={containerRef}>
      
      {/* Group By Button */}
      <div className="relative">
        <button
          onClick={() => toggleDropdown("group")}
          className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border transition-all cursor-pointer ${
            groupByValue && groupByValue !== "none"
              ? "bg-[#0F2D37] text-white border-[#0F2D37]"
              : "bg-white text-slate-700 border-slate-300 hover:border-slate-400 hover:bg-slate-50"
          }`}
        >
          <Layers size={13} />
          <span>Group by</span>
        </button>

        {openDropdown === "group" && (
          <div className="absolute right-0 mt-2 w-44 bg-white rounded-xl shadow-lg border border-slate-100 py-1.5 z-30 animate-in fade-in zoom-in-95 duration-100">
            <div className="px-3 py-1 text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
              Group Options
            </div>
            {groupByOptions.map((opt) => (
              <button
                key={opt.value}
                onClick={() => {
                  onGroupByChange(opt.value);
                  setOpenDropdown(null);
                }}
                className="w-full text-left px-3 py-1.5 text-xs text-slate-700 hover:bg-orange-50 hover:text-orange-600 flex items-center justify-between transition-colors cursor-pointer"
              >
                <span>{opt.label}</span>
                {groupByValue === opt.value && <Check size={14} className="text-orange-600" />}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Filter Button */}
      <div className="relative">
        <button
          onClick={() => toggleDropdown("filter")}
          className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border transition-all cursor-pointer ${
            filterValue && filterValue !== "All"
              ? "bg-[#0F2D37] text-white border-[#0F2D37]"
              : "bg-white text-slate-700 border-slate-300 hover:border-slate-400 hover:bg-slate-50"
          }`}
        >
          <SlidersHorizontal size={13} />
          <span>Filter</span>
        </button>

        {openDropdown === "filter" && (
          <div className="absolute right-0 mt-2 w-44 bg-white rounded-xl shadow-lg border border-slate-100 py-1.5 z-30 animate-in fade-in zoom-in-95 duration-100">
            <div className="px-3 py-1 text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
              Filter By
            </div>
            {filterOptions.map((opt) => (
              <button
                key={opt.value}
                onClick={() => {
                  onFilterChange(opt.value);
                  setOpenDropdown(null);
                }}
                className="w-full text-left px-3 py-1.5 text-xs text-slate-700 hover:bg-orange-50 hover:text-orange-600 flex items-center justify-between transition-colors cursor-pointer"
              >
                <span>{opt.label}</span>
                {filterValue === opt.value && <Check size={14} className="text-orange-600" />}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Sort By Button */}
      <div className="relative">
        <button
          onClick={() => toggleDropdown("sort")}
          className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border transition-all cursor-pointer ${
            sortValue && sortValue !== "newest"
              ? "bg-[#0F2D37] text-white border-[#0F2D37]"
              : "bg-white text-slate-700 border-slate-300 hover:border-slate-400 hover:bg-slate-50"
          }`}
        >
          <ArrowUpDown size={13} />
          <span>Sort by</span>
        </button>

        {openDropdown === "sort" && (
          <div className="absolute right-0 mt-2 w-44 bg-white rounded-xl shadow-lg border border-slate-100 py-1.5 z-30 animate-in fade-in zoom-in-95 duration-100">
            <div className="px-3 py-1 text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
              Sort By
            </div>
            {sortOptions.map((opt) => (
              <button
                key={opt.value}
                onClick={() => {
                  onSortChange(opt.value);
                  setOpenDropdown(null);
                }}
                className="w-full text-left px-3 py-1.5 text-xs text-slate-700 hover:bg-orange-50 hover:text-orange-600 flex items-center justify-between transition-colors cursor-pointer"
              >
                <span>{opt.label}</span>
                {sortValue === opt.value && <Check size={14} className="text-orange-600" />}
              </button>
            ))}
          </div>
        )}
      </div>

    </div>
  );
}

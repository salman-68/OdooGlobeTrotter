import { useState, useEffect, useCallback } from "react";
import Navbar from "../Components/common/Navbar";
import HeroSection from "../Components/dashboard/HeroSection";
import PreviousTripsSection from "../Components/dashboard/PreviousTripsSection";
import TopRegionalSelectionsSection from "../Components/dashboard/TopRegionalSelectionsSection";
import PlanTripModal from "../Components/dashboard/PlanTripModal";
import TripDetailsModal from "../Components/dashboard/TripDetailsModal";
import { tripsApi } from "../api/tripsApi";
import { destinationsApi } from "../api/destinationsApi";

export default function DashboardPage() {
  // State for Trips
  const [trips, setTrips] = useState([]);
  const [tripsLoading, setTripsLoading] = useState(true);
  const [tripFilter, setTripFilter] = useState("All");
  const [tripSort, setTripSort] = useState("newest");
  const [tripGroupBy, setTripGroupBy] = useState("none");

  // State for Regional Selections
  const [destinations, setDestinations] = useState([]);
  const [destinationsLoading, setDestinationsLoading] = useState(true);
  const [regionFilter, setRegionFilter] = useState("All");
  const [regionSort, setRegionSort] = useState("featured");

  // Search State (global across sections)
  const [searchQuery, setSearchQuery] = useState("");

  // Modal States
  const [isPlanModalOpen, setIsPlanModalOpen] = useState(false);
  const [planInitialDest, setPlanInitialDest] = useState("");
  const [selectedTrip, setSelectedTrip] = useState(null);

  // Fetch Trips from Backend
  const fetchTrips = useCallback(async () => {
    setTripsLoading(true);
    try {
      const params = {};
      if (tripFilter !== "All") params.status = tripFilter;
      if (tripSort !== "newest") params.sortBy = tripSort;
      if (searchQuery.trim()) params.search = searchQuery.trim();

      const res = await tripsApi.getTrips(params);
      if (res.data.success) {
        setTrips(res.data.data);
      }
    } catch (err) {
      console.error("Failed to fetch trips:", err);
    } finally {
      setTripsLoading(false);
    }
  }, [tripFilter, tripSort, searchQuery]);

  // Fetch Regional Selections from Backend
  const fetchDestinations = useCallback(async () => {
    setDestinationsLoading(true);
    try {
      const params = {};
      if (regionFilter !== "All") params.region = regionFilter;
      if (regionSort !== "featured") params.sortBy = regionSort;
      if (searchQuery.trim()) params.search = searchQuery.trim();

      const res = await destinationsApi.getDestinations(params);
      if (res.data.success) {
        setDestinations(res.data.data);
      }
    } catch (err) {
      console.error("Failed to fetch destinations:", err);
    } finally {
      setDestinationsLoading(false);
    }
  }, [regionFilter, regionSort, searchQuery]);

  // Initial Load
  useEffect(() => {
    fetchTrips();
  }, [fetchTrips]);

  useEffect(() => {
    fetchDestinations();
  }, [fetchDestinations]);

  // Handler when user clicks "+ Plan a trip" from Hero or Navbar
  const handleOpenPlanModal = (destinationName = "") => {
    setPlanInitialDest(typeof destinationName === "string" ? destinationName : "");
    setIsPlanModalOpen(true);
  };

  // Handler when trip is created
  const handleTripCreated = (newTrip) => {
    fetchTrips();
  };

  // Handler when trip is updated
  const handleTripUpdated = (updatedTrip) => {
    fetchTrips();
    setSelectedTrip(updatedTrip);
  };

  // Handler when trip is deleted
  const handleTripDeleted = (deletedTripId) => {
    setTrips((prev) => prev.filter((t) => t.id !== deletedTripId));
  };

  return (
    <div className="min-h-screen bg-[#FAF8F5] text-slate-800 flex flex-col selection:bg-orange-200">
      
      {/* Top Navigation */}
      <Navbar
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        onOpenPlanModal={() => handleOpenPlanModal("")}
      />

      {/* Main Page Container */}
      <main className="flex-grow max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
        
        {/* Hero Banner ("Where to next?") */}
        <HeroSection onPlanTrip={() => handleOpenPlanModal("")} />

        {/* Section 1: Previous Trips */}
        <PreviousTripsSection
          trips={trips}
          loading={tripsLoading}
          onTripClick={(trip) => setSelectedTrip(trip)}
          onPlanTrip={() => handleOpenPlanModal("")}
          filterValue={tripFilter}
          onFilterChange={setTripFilter}
          sortValue={tripSort}
          onSortChange={setTripSort}
          groupByValue={tripGroupBy}
          onGroupByChange={setTripGroupBy}
        />

        {/* Section 2: Top Regional Selections */}
        <TopRegionalSelectionsSection
          destinations={destinations}
          loading={destinationsLoading}
          onSelectDestination={(dest) => handleOpenPlanModal(dest.name)}
          regionFilter={regionFilter}
          onRegionFilterChange={setRegionFilter}
          sortValue={regionSort}
          onSortChange={setRegionSort}
        />

      </main>

      {/* Footer */}
      <footer className="border-t border-[#E8E4DC] py-10 bg-[#F4F1EB] mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <div className="flex items-center gap-2">
            <span className="font-serif-heading font-bold text-base text-[#0F2D37]">GlobalTrotter</span>
            <span>·</span>
            <span>Plan your journey. Explore new places. Travel your way.</span>
          </div>
          <p>© {new Date().getFullYear()} GlobeTrotter. All rights reserved.</p>
        </div>
      </footer>

      {/* Plan Trip Modal */}
      <PlanTripModal
        isOpen={isPlanModalOpen}
        onClose={() => setIsPlanModalOpen(false)}
        onTripCreated={handleTripCreated}
        initialDestination={planInitialDest}
      />

      {/* Trip Details Modal */}
      <TripDetailsModal
        trip={selectedTrip}
        isOpen={Boolean(selectedTrip)}
        onClose={() => setSelectedTrip(null)}
        onTripUpdated={handleTripUpdated}
        onTripDeleted={handleTripDeleted}
      />

    </div>
  );
}

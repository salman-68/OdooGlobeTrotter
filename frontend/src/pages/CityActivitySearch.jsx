import { useMemo, useState } from "react";
import { useSearchParams, Link } from "react-router-dom";
import {
  Search,
  SlidersHorizontal,
  ArrowUpDown,
  LayoutGrid,
  Star,
  Clock,
  MapPin,
  X,
  ChevronDown,
  Compass,
} from "lucide-react";

/**
 * Hardcoded activity catalogue — 42 cities across every major region.
 * In production, swap ACTIVITIES for a real /api/activities?... call,
 * keeping the same shape: { id, city, country, region, category, title,
 * description, image, price, rating, duration }.
 * Images are deterministic placeholder photos (picsum.photos/seed/<slug>)
 * so every card gets a distinct, stable banner without needing real
 * media yet — swap `image` for real photography per city when available.
 */
const REGIONS = ["Europe", "Asia", "Middle East", "Africa", "North America", "South America", "Oceania"];
const CATEGORIES = ["Adventure", "Culture", "Beach", "Nature", "Wildlife", "Nightlife", "Food", "Wellness"];

const ACTIVITIES = [
  { city: "Paris", country: "France", region: "Europe", category: "Culture", title: "Louvre Skip-the-Line & Seine Cruise", description: "Glide past the Mona Lisa before the crowds, then drift along the Seine as the city lights come on.", price: 85, rating: 4.8, duration: "5 hours" },
  { city: "Rome", country: "Italy", region: "Europe", category: "Culture", title: "Colosseum Underground Tour", description: "Descend into the gladiator chambers beneath the arena floor, off-limits on standard tickets.", price: 70, rating: 4.9, duration: "3 hours" },
  { city: "Barcelona", country: "Spain", region: "Europe", category: "Nightlife", title: "Gothic Quarter Tapas & Flamenco Night", description: "Wind through candlelit alleys for tapas, then feel the stomp of live flamenco.", price: 60, rating: 4.7, duration: "4 hours" },
  { city: "Amsterdam", country: "Netherlands", region: "Europe", category: "Culture", title: "Canal Cruise & Van Gogh Museum", description: "See the city's 17th-century canal ring from the water, then the world's largest Van Gogh collection.", price: 55, rating: 4.6, duration: "3 hours" },
  { city: "London", country: "United Kingdom", region: "Europe", category: "Culture", title: "Tower of London & Crown Jewels", description: "Walk the grounds of a 1,000-year-old fortress and stand before the Crown Jewels.", price: 65, rating: 4.7, duration: "2.5 hours" },
  { city: "Prague", country: "Czech Republic", region: "Europe", category: "Culture", title: "Old Town Walking & Castle Tour", description: "Cross Charles Bridge at golden hour and climb to Prague Castle's ramparts.", price: 40, rating: 4.6, duration: "3 hours" },
  { city: "Vienna", country: "Austria", region: "Europe", category: "Culture", title: "Schönbrunn Palace & Classical Concert", description: "Tour the imperial palace gardens, then close the night with a live orchestra.", price: 75, rating: 4.8, duration: "3.5 hours" },
  { city: "Santorini", country: "Greece", region: "Europe", category: "Beach", title: "Caldera Sunset Catamaran Cruise", description: "Sail the volcanic caldera, swim at the hot springs, and watch the famous sunset from the water.", price: 110, rating: 4.9, duration: "5 hours" },
  { city: "Istanbul", country: "Turkey", region: "Europe", category: "Culture", title: "Hagia Sophia & Bosphorus Cruise", description: "Stand beneath a 1,500-year-old dome, then cross two continents by boat.", price: 58, rating: 4.7, duration: "4 hours" },
  { city: "Reykjavik", country: "Iceland", region: "Europe", category: "Nature", title: "Northern Lights Hunt & Golden Circle", description: "Chase the aurora across black-sand plains after a day at geysers and waterfalls.", price: 130, rating: 4.8, duration: "8 hours" },
  { city: "Dubai", country: "United Arab Emirates", region: "Middle East", category: "Adventure", title: "Desert Safari with Dune Bashing", description: "Bomb over red dunes in a 4x4, then unwind at a Bedouin camp under the stars.", price: 95, rating: 4.7, duration: "6 hours" },
  { city: "Bali", country: "Indonesia", region: "Asia", category: "Beach", title: "Ubud Rice Terrace & Waterfall Trek", description: "Walk the emerald steps of Tegallalang and cool off beneath a jungle waterfall.", price: 45, rating: 4.8, duration: "6 hours" },
  { city: "Bangkok", country: "Thailand", region: "Asia", category: "Food", title: "Street Food Tuk-Tuk Night Tour", description: "Zip between night markets by tuk-tuk, tasting your way through six stops.", price: 38, rating: 4.8, duration: "4 hours" },
  { city: "Tokyo", country: "Japan", region: "Asia", category: "Culture", title: "Shibuya, Senso-ji & Sushi Making Class", description: "Cross the world's busiest intersection, visit Tokyo's oldest temple, and roll your own sushi.", price: 90, rating: 4.9, duration: "6 hours" },
  { city: "Kyoto", country: "Japan", region: "Asia", category: "Culture", title: "Arashiyama Bamboo Grove & Tea Ceremony", description: "Walk the towering bamboo path, then learn the quiet ritual of Japanese tea.", price: 70, rating: 4.9, duration: "4 hours" },
  { city: "Seoul", country: "South Korea", region: "Asia", category: "Culture", title: "Gyeongbokgung Palace & Hanbok Walk", description: "Dress in traditional hanbok and wander a five-century-old royal palace.", price: 42, rating: 4.6, duration: "3 hours" },
  { city: "Singapore", country: "Singapore", region: "Asia", category: "Nightlife", title: "Gardens by the Bay Night Light Show", description: "Watch the Supertrees come alive in a synchronized light and sound show.", price: 48, rating: 4.7, duration: "3 hours" },
  { city: "Hong Kong", country: "China", region: "Asia", category: "Adventure", title: "Victoria Peak Tram & Skyline Tour", description: "Ride the historic funicular for the city's most iconic skyline view.", price: 52, rating: 4.6, duration: "3 hours" },
  { city: "Jaipur", country: "India", region: "Asia", category: "Culture", title: "Amber Fort & City Palace Heritage Tour", description: "Explore the Pink City's hilltop fort and ornate royal palace in one day.", price: 32, rating: 4.7, duration: "5 hours" },
  { city: "Goa", country: "India", region: "Asia", category: "Beach", title: "Scuba Diving & Beach Shack Hopping", description: "Dive a coral reef in the morning, then hop between beach shacks by sunset.", price: 55, rating: 4.6, duration: "4 hours" },
  { city: "Munnar", country: "India", region: "Asia", category: "Nature", title: "Tea Plantation Trek & Spice Garden Tour", description: "Hike rolling green tea estates and sample spices fresh from the garden.", price: 28, rating: 4.7, duration: "5 hours" },
  { city: "Leh-Ladakh", country: "India", region: "Asia", category: "Adventure", title: "Pangong Lake Bike Expedition", description: "Ride the world's highest motorable passes to a lake that shifts through five blues.", price: 180, rating: 4.9, duration: "2 days" },
  { city: "Rishikesh", country: "India", region: "Asia", category: "Adventure", title: "White Water Rafting & Ganga Aarti", description: "Raft the Ganges rapids by day, then watch the riverside fire ceremony at dusk.", price: 30, rating: 4.7, duration: "4 hours" },
  { city: "Manali", country: "India", region: "Asia", category: "Nature", title: "Solang Valley Paragliding & Snow Trek", description: "Paraglide over the valley, then trek toward the snowline.", price: 40, rating: 4.6, duration: "5 hours" },
  { city: "Udaipur", country: "India", region: "Asia", category: "Culture", title: "City Palace & Lake Pichola Boat Ride", description: "Tour the lakeside City Palace, then drift past it by boat at golden hour.", price: 26, rating: 4.8, duration: "3 hours" },
  { city: "Cape Town", country: "South Africa", region: "Africa", category: "Wildlife", title: "Table Mountain & Penguin Beach Safari", description: "Cable up Table Mountain, then meet a colony of African penguins on the beach.", price: 80, rating: 4.8, duration: "6 hours" },
  { city: "Marrakech", country: "Morocco", region: "Africa", category: "Culture", title: "Medina Souks & Atlas Mountains Day Trip", description: "Haggle through the souks, then climb into the foothills of the Atlas range.", price: 65, rating: 4.7, duration: "7 hours" },
  { city: "Zanzibar", country: "Tanzania", region: "Africa", category: "Beach", title: "Spice Farm Tour & Sunset Dhow Cruise", description: "Tour an aromatic spice farm, then sail a traditional dhow into the sunset.", price: 50, rating: 4.7, duration: "4 hours" },
  { city: "Nairobi", country: "Kenya", region: "Africa", category: "Wildlife", title: "Nairobi National Park Safari", description: "Spot lions and giraffes on a game drive minutes from the city skyline.", price: 95, rating: 4.8, duration: "5 hours" },
  { city: "Cairo", country: "Egypt", region: "Africa", category: "Culture", title: "Pyramids of Giza & Sphinx Camel Ride", description: "Ride a camel across the sand to the last standing wonder of the ancient world.", price: 60, rating: 4.8, duration: "4 hours" },
  { city: "New York City", country: "United States", region: "North America", category: "Culture", title: "Statue of Liberty & Ellis Island Cruise", description: "Sail past the skyline to Lady Liberty and the immigration halls of Ellis Island.", price: 58, rating: 4.6, duration: "4 hours" },
  { city: "Cancun", country: "Mexico", region: "North America", category: "Beach", title: "Chichen Itza & Cenote Swim Day Trip", description: "Stand before a Mayan wonder, then swim in a crystal-clear jungle sinkhole.", price: 85, rating: 4.7, duration: "9 hours" },
  { city: "Vancouver", country: "Canada", region: "North America", category: "Nature", title: "Capilano Suspension Bridge & Rainforest Walk", description: "Cross a swaying bridge 70 meters above the canyon floor, deep in old-growth forest.", price: 54, rating: 4.6, duration: "4 hours" },
  { city: "Banff", country: "Canada", region: "North America", category: "Nature", title: "Lake Louise & Icefields Parkway Tour", description: "Drive one of the world's most scenic highways to a glacier-fed turquoise lake.", price: 120, rating: 4.9, duration: "8 hours" },
  { city: "Rio de Janeiro", country: "Brazil", region: "South America", category: "Adventure", title: "Christ the Redeemer & Sugarloaf Hike", description: "Stand beneath the iconic statue, then hike Sugarloaf for a 360° harbor view.", price: 70, rating: 4.8, duration: "6 hours" },
  { city: "Buenos Aires", country: "Argentina", region: "South America", category: "Nightlife", title: "Tango Show & San Telmo Night Walk", description: "Watch a passionate tango performance, then wander the cobblestones of San Telmo.", price: 62, rating: 4.7, duration: "4 hours" },
  { city: "Cusco", country: "Peru", region: "South America", category: "Adventure", title: "Machu Picchu Sunrise Trek", description: "Hike through cloud forest to watch dawn break over the lost Inca citadel.", price: 220, rating: 4.9, duration: "2 days" },
  { city: "Sydney", country: "Australia", region: "Oceania", category: "Adventure", title: "Sydney Harbour Bridge Climb", description: "Climb to the summit of the iconic arch for a rooftop view of the Opera House.", price: 180, rating: 4.9, duration: "3 hours" },
  { city: "Queenstown", country: "New Zealand", region: "Oceania", category: "Adventure", title: "Shotover Jet Boat & Bungy Combo", description: "Blast through a narrow canyon by jet boat, then take the leap on the original bungy.", price: 150, rating: 4.8, duration: "4 hours" },
  { city: "Bora Bora", country: "French Polynesia", region: "Oceania", category: "Beach", title: "Lagoon Snorkel & Overwater Bungalow Cruise", description: "Snorkel with rays in a turquoise lagoon, then cruise past iconic overwater bungalows.", price: 140, rating: 4.9, duration: "5 hours" },
  { city: "Maldives", country: "Maldives", region: "Asia", category: "Wellness", title: "Private Sandbank Picnic & Spa Retreat", description: "Picnic on a sandbank that vanishes with the tide, then unwind with an overwater spa treatment.", price: 160, rating: 4.9, duration: "Full day" },
  { city: "Da Nang", country: "Vietnam", region: "Asia", category: "Beach", title: "Ba Na Hills Golden Bridge Day Trip", description: "Ride a cable car into the clouds to the hands of the famous Golden Bridge.", price: 48, rating: 4.7, duration: "8 hours" },
].map((item, index) => ({
  id: `${index + 1}`,
  ...item,
  slug: item.city.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, ""),
  image: `https://picsum.photos/seed/${item.city.toLowerCase().replace(/\s+/g, "-")}-activity/640/420`,
}));

const SORT_OPTIONS = [
  { value: "rating-desc", label: "Rating: High to Low" },
  { value: "price-asc", label: "Price: Low to High" },
  { value: "price-desc", label: "Price: High to Low" },
  { value: "name-asc", label: "City: A to Z" },
];

function currency(value) {
  return `$${value.toLocaleString("en-US")}`;
}

/** Small pill-shaped toggle used inside the filter panel. */
function FilterPill({ label, active, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`rounded-full border px-3 py-1.5 text-xs font-medium transition ${
        active
          ? "border-orange-600 bg-orange-600 text-white"
          : "border-slate-300 bg-white text-slate-600 hover:border-orange-400 hover:text-orange-700"
      }`}
    >
      {label}
    </button>
  );
}

/** One activity result card. */
function ActivityCard({ activity }) {
  return (
    <div className="group overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm transition hover:shadow-lg">
      <div className="relative h-40 w-full overflow-hidden bg-slate-100">
        <img
          src={activity.image}
          alt={`${activity.title} in ${activity.city}`}
          className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
        />
        <span className="absolute left-3 top-3 rounded-full bg-black/60 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide text-white backdrop-blur">
          {activity.category}
        </span>
        <span className="absolute right-3 top-3 flex items-center gap-1 rounded-full bg-white/95 px-2 py-1 text-xs font-semibold text-slate-800 shadow">
          <Star size={12} className="fill-amber-400 text-amber-400" />
          {activity.rating.toFixed(1)}
        </span>
      </div>

      <div className="p-4">
        <p className="flex items-center gap-1 text-xs font-medium text-orange-700">
          <MapPin size={12} />
          {activity.city}, {activity.country}
        </p>
        <h3 className="mt-1 text-sm font-semibold leading-snug text-slate-900">{activity.title}</h3>
        <p className="mt-1.5 line-clamp-2 text-xs text-slate-500">{activity.description}</p>

        <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-3">
          <span className="flex items-center gap-1 text-xs text-slate-500">
            <Clock size={12} />
            {activity.duration}
          </span>
          <span className="text-sm font-bold text-slate-900">
            {currency(activity.price)}
            <span className="ml-0.5 text-xs font-normal text-slate-400">/ person</span>
          </span>
        </div>

        <button
          type="button"
          className="mt-3 w-full rounded-lg bg-orange-600 py-2 text-xs font-semibold text-white transition hover:bg-orange-700"
        >
          View details
        </button>
      </div>
    </div>
  );
}

function CityActivitySearchPage() {
  const [searchParams] = useSearchParams();
  const initialSearch = searchParams.get("label") || searchParams.get("city") || "";

  const [searchTerm, setSearchTerm] = useState(initialSearch);
  const [selectedRegions, setSelectedRegions] = useState([]);
  const [selectedCategories, setSelectedCategories] = useState([]);
  const [sortBy, setSortBy] = useState("rating-desc");
  const [groupBy, setGroupBy] = useState("none");
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [isSortOpen, setIsSortOpen] = useState(false);
  const [isGroupOpen, setIsGroupOpen] = useState(false);

  const toggleInArray = (setter) => (value) => {
    setter((prev) => (prev.includes(value) ? prev.filter((item) => item !== value) : [...prev, value]));
  };
  const toggleRegion = toggleInArray(setSelectedRegions);
  const toggleCategory = toggleInArray(setSelectedCategories);

  const filtered = useMemo(() => {
    const term = searchTerm.trim().toLowerCase();

    let results = ACTIVITIES.filter((activity) => {
      const matchesTerm =
        !term ||
        activity.city.toLowerCase().includes(term) ||
        activity.country.toLowerCase().includes(term) ||
        activity.title.toLowerCase().includes(term) ||
        activity.category.toLowerCase().includes(term);

      const matchesRegion = selectedRegions.length === 0 || selectedRegions.includes(activity.region);
      const matchesCategory = selectedCategories.length === 0 || selectedCategories.includes(activity.category);

      return matchesTerm && matchesRegion && matchesCategory;
    });

    results = results.sort((a, b) => {
      switch (sortBy) {
        case "price-asc":
          return a.price - b.price;
        case "price-desc":
          return b.price - a.price;
        case "name-asc":
          return a.city.localeCompare(b.city);
        case "rating-desc":
        default:
          return b.rating - a.rating;
      }
    });

    return results;
  }, [searchTerm, selectedRegions, selectedCategories, sortBy]);

  const grouped = useMemo(() => {
    if (groupBy === "none") return [{ label: null, items: filtered }];
    const key = groupBy === "region" ? "region" : "category";
    const order = groupBy === "region" ? REGIONS : CATEGORIES;
    const buckets = new Map();
    filtered.forEach((activity) => {
      const bucketKey = activity[key];
      if (!buckets.has(bucketKey)) buckets.set(bucketKey, []);
      buckets.get(bucketKey).push(activity);
    });
    return order
      .filter((label) => buckets.has(label))
      .map((label) => ({ label, items: buckets.get(label) }));
  }, [filtered, groupBy]);

  const activeFilterCount = selectedRegions.length + selectedCategories.length;

  const clearFilters = () => {
    setSelectedRegions([]);
    setSelectedCategories([]);
  };

  return (
    <div className="min-h-screen bg-slate-100">
      {/* Hero banner */}
      <div className="relative h-64 w-full overflow-hidden sm:h-80">
        <img
          src="https://picsum.photos/seed/globaltrotter-hero-banner/1600/500"
          alt="Collage of destinations around the world"
          className="h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-900/90 via-slate-900/50 to-slate-900/10" />

        <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 px-4 text-center">
          <span className="flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs font-medium uppercase tracking-wide text-white backdrop-blur">
            <Compass size={13} />
            Activity & City Search
          </span>
          <h1 className="max-w-2xl text-2xl font-bold text-white sm:text-4xl">
            Find things to do, anywhere in the world
          </h1>
          <p className="max-w-xl text-sm text-slate-200 sm:text-base">
            {ACTIVITIES.length}+ curated experiences across {REGIONS.length} regions — search by city, country, or
            activity.
          </p>

          <div className="mt-2 flex w-full max-w-xl items-center gap-2 rounded-xl bg-white p-2 shadow-xl">
            <Search size={18} className="ml-2 shrink-0 text-slate-400" />
            <input
              type="text"
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
              placeholder="Try “Paragliding”, “Bali”, or “Food tour”"
              className="w-full border-none bg-transparent text-sm text-slate-800 outline-none placeholder:text-slate-400"
            />
            {searchTerm && (
              <button
                type="button"
                onClick={() => setSearchTerm("")}
                className="rounded-full p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
                aria-label="Clear search"
              >
                <X size={15} />
              </button>
            )}
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-6xl space-y-6 p-4 sm:p-6">
        {/* Toolbar: Group by / Filter / Sort by */}
        <div className="flex flex-wrap items-center gap-2 rounded-2xl bg-white p-3 shadow-sm">
          {/* Group by */}
          <div className="relative">
            <button
              type="button"
              onClick={() => {
                setIsGroupOpen((open) => !open);
                setIsFilterOpen(false);
                setIsSortOpen(false);
              }}
              className="flex items-center gap-1.5 rounded-lg border border-slate-300 px-3 py-2 text-xs font-semibold text-slate-600 transition hover:border-orange-400 hover:text-orange-700"
            >
              <LayoutGrid size={14} />
              Group by
              <ChevronDown size={13} />
            </button>
            {isGroupOpen && (
              <div className="absolute left-0 z-20 mt-2 w-44 rounded-xl border border-slate-200 bg-white p-1.5 shadow-lg">
                {[
                  { value: "none", label: "None" },
                  { value: "region", label: "Region" },
                  { value: "category", label: "Category" },
                ].map((option) => (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() => {
                      setGroupBy(option.value);
                      setIsGroupOpen(false);
                    }}
                    className={`block w-full rounded-lg px-3 py-2 text-left text-xs font-medium transition ${
                      groupBy === option.value
                        ? "bg-orange-50 text-orange-700"
                        : "text-slate-600 hover:bg-slate-50"
                    }`}
                  >
                    {option.label}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Filter */}
          <div className="relative">
            <button
              type="button"
              onClick={() => {
                setIsFilterOpen((open) => !open);
                setIsGroupOpen(false);
                setIsSortOpen(false);
              }}
              className="flex items-center gap-1.5 rounded-lg border border-slate-300 px-3 py-2 text-xs font-semibold text-slate-600 transition hover:border-orange-400 hover:text-orange-700"
            >
              <SlidersHorizontal size={14} />
              Filter
              {activeFilterCount > 0 && (
                <span className="ml-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-orange-600 text-[10px] font-bold text-white">
                  {activeFilterCount}
                </span>
              )}
              <ChevronDown size={13} />
            </button>

            {isFilterOpen && (
              <div className="absolute left-0 z-20 mt-2 w-72 rounded-xl border border-slate-200 bg-white p-4 shadow-lg">
                <div className="mb-3 flex items-center justify-between">
                  <span className="text-xs font-semibold uppercase tracking-wide text-slate-400">Region</span>
                  {activeFilterCount > 0 && (
                    <button
                      type="button"
                      onClick={clearFilters}
                      className="text-xs font-medium text-orange-700 hover:underline"
                    >
                      Clear all
                    </button>
                  )}
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {REGIONS.map((region) => (
                    <FilterPill
                      key={region}
                      label={region}
                      active={selectedRegions.includes(region)}
                      onClick={() => toggleRegion(region)}
                    />
                  ))}
                </div>

                <div className="mb-3 mt-4 text-xs font-semibold uppercase tracking-wide text-slate-400">
                  Category
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {CATEGORIES.map((category) => (
                    <FilterPill
                      key={category}
                      label={category}
                      active={selectedCategories.includes(category)}
                      onClick={() => toggleCategory(category)}
                    />
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Sort by */}
          <div className="relative">
            <button
              type="button"
              onClick={() => {
                setIsSortOpen((open) => !open);
                setIsFilterOpen(false);
                setIsGroupOpen(false);
              }}
              className="flex items-center gap-1.5 rounded-lg border border-slate-300 px-3 py-2 text-xs font-semibold text-slate-600 transition hover:border-orange-400 hover:text-orange-700"
            >
              <ArrowUpDown size={14} />
              Sort by: {SORT_OPTIONS.find((option) => option.value === sortBy)?.label}
              <ChevronDown size={13} />
            </button>
            {isSortOpen && (
              <div className="absolute left-0 z-20 mt-2 w-52 rounded-xl border border-slate-200 bg-white p-1.5 shadow-lg">
                {SORT_OPTIONS.map((option) => (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() => {
                      setSortBy(option.value);
                      setIsSortOpen(false);
                    }}
                    className={`block w-full rounded-lg px-3 py-2 text-left text-xs font-medium transition ${
                      sortBy === option.value ? "bg-orange-50 text-orange-700" : "text-slate-600 hover:bg-slate-50"
                    }`}
                  >
                    {option.label}
                  </button>
                ))}
              </div>
            )}
          </div>

          <span className="ml-auto text-xs font-medium text-slate-500">
            {filtered.length} result{filtered.length === 1 ? "" : "s"}
          </span>
        </div>

        {/* Active filter chips */}
        {(selectedRegions.length > 0 || selectedCategories.length > 0) && (
          <div className="flex flex-wrap items-center gap-1.5">
            {[...selectedRegions, ...selectedCategories].map((value) => (
              <span
                key={value}
                className="flex items-center gap-1 rounded-full bg-orange-100 px-2.5 py-1 text-xs font-medium text-orange-800"
              >
                {value}
                <button
                  type="button"
                  onClick={() =>
                    selectedRegions.includes(value) ? toggleRegion(value) : toggleCategory(value)
                  }
                  aria-label={`Remove ${value} filter`}
                >
                  <X size={12} />
                </button>
              </span>
            ))}
          </div>
        )}

        {/* Results */}
        {filtered.length === 0 ? (
          <div className="rounded-2xl border-2 border-dashed border-slate-200 bg-white/60 p-12 text-center text-sm text-slate-500">
            No activities match your search. Try a different city, or{" "}
            <button type="button" onClick={clearFilters} className="font-medium text-orange-700 hover:underline">
              clear your filters
            </button>
            .
          </div>
        ) : (
          <div className="space-y-8">
            {grouped.map((group) => (
              <section key={group.label || "all"}>
                {group.label && (
                  <h2 className="mb-3 text-sm font-bold uppercase tracking-wide text-slate-500">
                    {group.label}
                    <span className="ml-2 rounded-full bg-slate-200 px-2 py-0.5 text-xs font-medium text-slate-600">
                      {group.items.length}
                    </span>
                  </h2>
                )}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {group.items.map((activity) => (
                    <ActivityCard key={activity.id} activity={activity} />
                  ))}
                </div>
              </section>
            ))}
          </div>
        )}

        <div className="pb-4 text-center">
          <Link to="/profile" className="text-xs font-medium text-slate-400 hover:text-orange-700 hover:underline">
            ← Back to profile
          </Link>
        </div>
      </div>
    </div>
  );
}

export default CityActivitySearchPage;

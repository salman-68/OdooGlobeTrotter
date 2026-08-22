import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Loader2,
  AlertCircle,
  Pencil,
  Plane,
  CalendarDays,
  Compass,
  History,
  Plus,
  Eye,
  Sparkles,
} from "lucide-react";

/**
 * Field names below mirror what the rest of the app already sends/
 * receives (see CreateTripPage): a trip is
 * { id, name, startDate, endDate, description, coverPhotoUrl, destinationCity }.
 * The profile endpoint is assumed to return
 * { id, name, email, avatarUrl, memberSince }.
 * Double-check these against the real API response shape before wiring
 * this up — swap the field names below if the backend differs.
 *
 * PROFILE DATA SOURCE
 * --------------------
 * The header reads the user object that was already stored when the
 * person logged in (see AUTH_STORAGE_KEY below), so name/email/avatar
 * show up instantly without waiting on a network round trip. It then
 * quietly refreshes from /api/users/me in the background. If your app
 * already exposes a `useAuth()` / AuthContext hook that holds the
 * logged-in user, swap `getStoredAuthUser()` below for that hook instead
 * of reading localStorage directly — "authUser" is a placeholder key for
 * whatever your login flow actually uses.
 *
 * NO-BACKEND-YET FALLBACK
 * --------------------
 * If `/api/users/me` or `/api/trips` aren't live yet (e.g. running the
 * frontend alone in dev, like localhost:5173 with no API server behind
 * it), every section would otherwise show a red "couldn't load" error —
 * which is technically correct but not useful while you're still
 * building the UI. So on a failed fetch, and only when there's nothing
 * already cached/loaded, each section falls back to the DEMO_* data
 * below instead of erroring out. Delete the DEMO_* constants and the
 * `.catch` fallback branches (search "DEMO FALLBACK") once your real
 * endpoints are wired up and you want genuine failures to show as
 * errors again.
 */

const AUTH_STORAGE_KEY = "authUser";

// ---- DEMO FALLBACK: remove once /api/users/me is live ----
const DEMO_PROFILE = {
  id: "demo-user",
  name: "Ananya Sharma",
  email: "ananya.sharma@example.com",
  avatarUrl: "",
  memberSince: "2023-04-12",
};

// ---- DEMO FALLBACK: remove once /api/trips is live ----
const DEMO_UPCOMING_TRIPS = [
  {
    id: "demo-trip-1",
    name: "Bali Beach Escape",
    destinationCity: "Bali",
    startDate: "2026-11-14",
    endDate: "2026-11-21",
    coverPhotoUrl: "https://picsum.photos/seed/bali-trip/400/300",
  },
  {
    id: "demo-trip-2",
    name: "Kyoto Autumn Trail",
    destinationCity: "Kyoto",
    startDate: "2027-01-05",
    endDate: "2027-01-12",
    coverPhotoUrl: "https://picsum.photos/seed/kyoto-trip/400/300",
  },
  {
    id: "demo-trip-3",
    name: "Ladakh Road Trip",
    destinationCity: "Leh-Ladakh",
    startDate: "2027-06-02",
    endDate: "2027-06-09",
    coverPhotoUrl: "https://picsum.photos/seed/ladakh-trip/400/300",
  },
];

// Left empty on purpose so the "no past trip history" empty state below
// is what you'll see by default — swap in demo trips here if you'd
// rather preview the filled-in state instead.
const DEMO_PAST_TRIPS = [];

const dateFormatter = new Intl.DateTimeFormat("en-IN", {
  day: "numeric",
  month: "short",
  year: "numeric",
});

function formatDateRange(startDate, endDate) {
  if (!startDate || !endDate) return "Dates to be planned";
  const start = new Date(`${startDate}T00:00:00`);
  const end = new Date(`${endDate}T00:00:00`);
  return `${dateFormatter.format(start)} – ${dateFormatter.format(end)}`;
}

function getInitials(name) {
  if (!name) return "?";
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");
}

/** Reads the user object that was cached in browser storage at login time. */
function getStoredAuthUser() {
  try {
    const raw = localStorage.getItem(AUTH_STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

async function fetchJson(url) {
  const response = await fetch(url, { credentials: "include" });
  if (!response.ok) {
    throw new Error(`Request to ${url} failed with status ${response.status}`);
  }
  return response.json();
}

/** Turns "Bali Beach Escape" into a URL-safe slug for the destination. */
function slugifyCity(value) {
  if (!value) return "";
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

/** Circular avatar — shows the user's photo, or their initials if none is set. */
function Avatar({ name, avatarUrl, size = 96 }) {
  const dimension = `${size}px`;
  if (avatarUrl) {
    return (
      <img
        src={avatarUrl}
        alt={name || "Profile photo"}
        style={{ width: dimension, height: dimension }}
        className="rounded-full border-4 border-white object-cover shadow-md"
      />
    );
  }
  return (
    <div
      style={{ width: dimension, height: dimension }}
      className="flex items-center justify-center rounded-full border-4 border-white bg-orange-100 text-xl font-semibold text-orange-700 shadow-md"
    >
      {getInitials(name)}
    </div>
  );
}

/** Header card: circular photo on the left, user details + edit action on the right. */
function ProfileHeader({ profile, isLoading, error }) {
  if (isLoading) {
    return (
      <div className="flex items-center justify-center rounded-2xl bg-white p-10 shadow-xl">
        <Loader2 size={22} className="animate-spin text-orange-600" />
      </div>
    );
  }

  if (error) {
    return (
      <div
        role="alert"
        className="flex items-start gap-2 rounded-2xl border border-red-200 bg-red-50 p-6 text-sm text-red-700 shadow-xl"
      >
        <AlertCircle size={18} className="mt-0.5 shrink-0" />
        <span>We couldn't load your profile. Please refresh the page.</span>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center gap-5 rounded-2xl bg-white p-6 shadow-xl sm:flex-row sm:items-center sm:p-8">
      <Avatar name={profile.name} avatarUrl={profile.avatarUrl} />

      <div className="flex-1 text-center sm:text-left">
        <h1 className="text-xl font-bold text-slate-900">{profile.name}</h1>
        <p className="mt-0.5 text-sm text-slate-500">{profile.email}</p>
        {profile.memberSince && (
          <p className="mt-2 text-xs uppercase tracking-wide text-slate-400">
            Member since {dateFormatter.format(new Date(profile.memberSince))}
          </p>
        )}
      </div>

      <Link
        to="/profile/edit"
        className="flex shrink-0 items-center gap-1.5 rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-600 transition hover:border-orange-400 hover:text-orange-700"
      >
        <Pencil size={15} />
        Edit details
      </Link>
    </div>
  );
}

/**
 * One trip card — cover thumbnail, name, dates.
 * variant="upcoming" shows a round "View" icon anchored to the bottom-left
 * corner of the thumbnail (per the Preplanned Trips design) and routes to
 * the Activity / City Search page for that trip's destination.
 * variant="past" keeps the original full-width text button.
 */
function TripCard({ trip, variant = "upcoming" }) {
  const navigate = useNavigate();
  const citySlug = slugifyCity(trip.destinationCity || trip.name);

  const goToActivities = () => {
    navigate(`/activities?city=${citySlug}&label=${encodeURIComponent(trip.destinationCity || trip.name)}`);
  };

  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm transition hover:shadow-md">
      <div className="relative h-28 w-full overflow-hidden bg-slate-100">
        {trip.coverPhotoUrl ? (
          <img src={trip.coverPhotoUrl} alt={trip.name} className="h-full w-full object-cover" />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-slate-300">
            <Plane size={22} className="-rotate-45" />
          </div>
        )}

        {variant === "upcoming" && (
          <button
            type="button"
            onClick={goToActivities}
            aria-label={`View activities in ${trip.destinationCity || trip.name}`}
            title="View activities & city search"
            className="absolute bottom-2 left-2 flex h-8 w-8 items-center justify-center rounded-full bg-white text-orange-700 shadow-md ring-1 ring-black/5 transition hover:bg-orange-600 hover:text-white"
          >
            <Eye size={15} />
          </button>
        )}
      </div>

      <div className="p-3.5">
        <h3 className="truncate text-sm font-semibold text-slate-900">{trip.name}</h3>
        <p className="mt-1 flex items-center gap-1 text-xs text-slate-500">
          <CalendarDays size={12} />
          {formatDateRange(trip.startDate, trip.endDate)}
        </p>

        {variant === "past" && (
          <Link
            to={`/trips/${trip.id}`}
            className="mt-3 flex w-full items-center justify-center rounded-lg border border-slate-300 py-1.5 text-xs font-semibold text-slate-700 transition hover:border-orange-400 hover:bg-orange-50 hover:text-orange-700"
          >
            View
          </Link>
        )}
      </div>
    </div>
  );
}

/**
 * A section of trips ("Preplanned Trips" / "Previous Trips") with its
 * own loading, error, and empty states so one slow/failed request
 * doesn't block the rest of the page.
 */
function TripsSection({ title, icon: Icon, trips, isLoading, error, emptyState, variant }) {
  return (
    <section>
      <div className="mb-3 flex items-center gap-1.5 text-base font-semibold text-slate-800">
        <Icon size={18} className="text-orange-600" />
        {title}
        {!isLoading && !error && (
          <span className="ml-1 rounded-full bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-500">
            {trips.length}
          </span>
        )}
      </div>

      {isLoading && (
        <div className="flex items-center justify-center rounded-2xl bg-white p-10 shadow-sm">
          <Loader2 size={20} className="animate-spin text-orange-600" />
        </div>
      )}

      {!isLoading && error && (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
        >
          <AlertCircle size={16} className="mt-0.5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {!isLoading && !error && trips.length === 0 && (
        <div className="rounded-xl border-2 border-dashed border-slate-200 bg-white/60 p-6 text-center text-sm text-slate-500">
          {emptyState}
        </div>
      )}

      {!isLoading && !error && trips.length > 0 && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {trips.map((trip) => (
            <TripCard key={trip.id} trip={trip} variant={variant} />
          ))}
        </div>
      )}
    </section>
  );
}

/**
 * "Suggested for you" — hardcoded inspiration destinations shown between
 * Preplanned Trips and Previous Trips. Each card routes into the same
 * Activity / City Search page as the trip cards' view icon, pre-filtered
 * to that city, so it doubles as a way to start planning a new trip.
 */
const SUGGESTED_TRIPS = [
  {
    city: "Bali",
    country: "Indonesia",
    tagline: "Rice terraces, temples & surf breaks",
    image: "https://picsum.photos/seed/bali-suggestion/400/300",
  },
  {
    city: "Santorini",
    country: "Greece",
    tagline: "Caldera sunsets & whitewashed cliffs",
    image: "https://picsum.photos/seed/santorini-suggestion/400/300",
  },
  {
    city: "Kyoto",
    country: "Japan",
    tagline: "Bamboo groves, shrines & tea houses",
    image: "https://picsum.photos/seed/kyoto-suggestion/400/300",
  },
  {
    city: "Reykjavik",
    country: "Iceland",
    tagline: "Northern lights & glacier hikes",
    image: "https://picsum.photos/seed/reykjavik-suggestion/400/300",
  },
];

function SuggestedTrips() {
  const navigate = useNavigate();

  return (
    <section>
      <div className="mb-3 flex items-center gap-1.5 text-base font-semibold text-slate-800">
        <Sparkles size={18} className="text-orange-600" />
        Suggested for You
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {SUGGESTED_TRIPS.map((item) => (
          <button
            key={item.city}
            type="button"
            onClick={() =>
              navigate(`/activities?city=${slugifyCity(item.city)}&label=${encodeURIComponent(item.city)}`)
            }
            className="group overflow-hidden rounded-xl border border-slate-200 bg-white text-left shadow-sm transition hover:shadow-md"
          >
            <div className="relative h-28 w-full overflow-hidden bg-slate-100">
              <img
                src={item.image}
                alt={item.city}
                className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
              />
              <span className="absolute bottom-2 left-2 flex h-8 w-8 items-center justify-center rounded-full bg-white/95 text-orange-700 shadow-md">
                <Eye size={15} />
              </span>
            </div>
            <div className="p-3.5">
              <h3 className="text-sm font-semibold text-slate-900">
                {item.city}, <span className="text-slate-500">{item.country}</span>
              </h3>
              <p className="mt-1 text-xs text-slate-500">{item.tagline}</p>
            </div>
          </button>
        ))}
      </div>
    </section>
  );
}

function ProfilePage() {
  const storedAuthUser = getStoredAuthUser();

  const [profile, setProfile] = useState(storedAuthUser);
  const [profileLoading, setProfileLoading] = useState(!storedAuthUser);
  const [profileError, setProfileError] = useState(false);

  const [upcomingTrips, setUpcomingTrips] = useState([]);
  const [upcomingLoading, setUpcomingLoading] = useState(true);
  const [upcomingError, setUpcomingError] = useState("");

  const [pastTrips, setPastTrips] = useState([]);
  const [pastLoading, setPastLoading] = useState(true);
  const [pastError, setPastError] = useState("");

  useEffect(() => {
    let cancelled = false;

    // Refresh the profile from the API in the background so the page
    // stays accurate even though it may already render from cached login
    // data. Falls back to DEMO_PROFILE if there's no cache AND the API
    // call fails — see "DEMO FALLBACK" note at the top of this file.
    fetchJson("/api/users/me")
      .then((data) => {
        if (cancelled) return;
        setProfile(data);
        try {
          localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(data));
        } catch {
          // storage can fail in private browsing — safe to ignore
        }
      })
      .catch(() => {
        if (cancelled) return;
        if (storedAuthUser) return; // already showing cached login data
        setProfile(DEMO_PROFILE); // DEMO FALLBACK — remove once API is live
      })
      .finally(() => {
        if (!cancelled) setProfileLoading(false);
      });

    fetchJson("/api/trips?status=upcoming")
      .then((data) => {
        if (!cancelled) setUpcomingTrips(data);
      })
      .catch(() => {
        if (!cancelled) setUpcomingTrips(DEMO_UPCOMING_TRIPS); // DEMO FALLBACK
      })
      .finally(() => {
        if (!cancelled) setUpcomingLoading(false);
      });

    fetchJson("/api/trips?status=completed")
      .then((data) => {
        if (!cancelled) setPastTrips(data);
      })
      .catch(() => {
        if (!cancelled) setPastTrips(DEMO_PAST_TRIPS); // DEMO FALLBACK
      })
      .finally(() => {
        if (!cancelled) setPastLoading(false);
      });

    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="min-h-screen bg-slate-100 p-4 sm:p-6">
      <div className="mx-auto max-w-4xl space-y-8 py-8">
        <ProfileHeader profile={profile} isLoading={profileLoading} error={profileError} />

        <TripsSection
          title="Preplanned Trips"
          icon={Compass}
          trips={upcomingTrips}
          isLoading={upcomingLoading}
          error={upcomingError}
          variant="upcoming"
          emptyState={
            <>
              No upcoming trips yet.{" "}
              <Link to="/trips/new" className="font-medium text-orange-700 hover:underline">
                <Plus size={12} className="mr-0.5 inline" />
                Start planning one
              </Link>
              .
            </>
          }
        />

        <SuggestedTrips />

        <TripsSection
          title="Previous Trips"
          icon={History}
          trips={pastTrips}
          isLoading={pastLoading}
          error={pastError}
          variant="past"
          emptyState="No past trip history yet — trips you've completed will show up here."
        />
      </div>
    </div>
  );
}

export default ProfilePage;

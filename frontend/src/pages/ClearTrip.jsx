import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Plane,
  ImagePlus,
  X,
  Loader2,
  AlertCircle,
  CalendarDays,
  MapPin,
  Wallet,
  Sparkles,
} from "lucide-react";

const MAX_NAME_LENGTH = 80;
const MAX_DESCRIPTION_LENGTH = 500;
const MAX_PHOTO_BYTES = 5 * 1024 * 1024; // 5MB
const ACCEPTED_PHOTO_TYPES = ["image/jpeg", "image/png", "image/webp"];
const POPULAR_PLACES = ["Tokyo", "Bali", "Paris", "Rome", "Santorini", "New York"];

/**
 * Curated destination ideas shown beside the form while it's still
 * empty. Budgets are rough per-person estimates (not live pricing) —
 * swap `image` for real CDN/DAM URLs once assets are available.
 */
const SUGGESTED_TRIPS = [
  {
    id: "tokyo",
    title: "Tokyo, Japan",
    blurb: "Neon streets, quiet temples, and some of the best food on earth.",
    days: 7,
    budgetMin: 90000,
    budgetMax: 140000,
    image: "https://picsum.photos/seed/globetrotter-tokyo/480/360",
  },
  {
    id: "bali",
    title: "Bali, Indonesia",
    blurb: "Rice terraces, beach towns, and easy island-hopping.",
    days: 6,
    budgetMin: 55000,
    budgetMax: 85000,
    image: "https://picsum.photos/seed/globetrotter-bali/480/360",
  },
  {
    id: "paris",
    title: "Paris, France",
    blurb: "Museums, riverside walks, and pastry for breakfast.",
    days: 5,
    budgetMin: 110000,
    budgetMax: 170000,
    image: "https://picsum.photos/seed/globetrotter-paris/480/360",
  },
  {
    id: "rome",
    title: "Rome, Italy",
    blurb: "Ancient ruins and long dinners in the same afternoon.",
    days: 6,
    budgetMin: 100000,
    budgetMax: 150000,
    image: "https://picsum.photos/seed/globetrotter-rome/480/360",
  },
  {
    id: "santorini",
    title: "Santorini, Greece",
    blurb: "Whitewashed cliffs and sunsets that live up to the hype.",
    days: 5,
    budgetMin: 120000,
    budgetMax: 180000,
    image: "https://picsum.photos/seed/globetrotter-santorini/480/360",
  },
  {
    id: "new-york",
    title: "New York, USA",
    blurb: "Skyline views, Broadway nights, and a city that never slows down.",
    days: 6,
    budgetMin: 130000,
    budgetMax: 200000,
    image: "https://picsum.photos/seed/globetrotter-newyork/480/360",
  },
];

const budgetFormatter = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});

const INITIAL_FORM_STATE = {
  name: "",
  startDate: "",
  endDate: "",
  description: "",
};

/** Parses a yyyy-mm-dd <input type="date"> value as a local calendar date. */
function toDateOnly(value) {
  return value ? new Date(`${value}T00:00:00`) : null;
}

/** Pure validation — returns a field -> message map, empty when the form is valid. */
function validate(formData) {
  const errors = {};

  const name = formData.name.trim();
  if (!name) errors.name = "Give your trip a name.";
  else if (name.length > MAX_NAME_LENGTH)
    errors.name = `Keep it under ${MAX_NAME_LENGTH} characters.`;

  if (!formData.startDate) errors.startDate = "Choose a start date.";
  if (!formData.endDate) errors.endDate = "Choose an end date.";

  if (formData.startDate && formData.endDate) {
    const start = toDateOnly(formData.startDate);
    const end = toDateOnly(formData.endDate);
    if (end < start) errors.endDate = "End date can't be before the start date.";
  }

  if (formData.description.length > MAX_DESCRIPTION_LENGTH)
    errors.description = `Keep it under ${MAX_DESCRIPTION_LENGTH} characters.`;

  return errors;
}

const inputClasses = (hasError) =>
  `w-full rounded-lg border px-4 py-2.5 outline-none transition focus:ring-2 ${
    hasError
      ? "border-red-400 focus:border-red-500 focus:ring-red-100"
      : "border-slate-300 focus:border-orange-500 focus:ring-orange-100"
  }`;

/** Label + input/textarea wrapper that wires up ids, error text, and aria attributes consistently. */
function FormField({
  id,
  label,
  error,
  hint,
  registerRef,
  as: Field = "input",
  className = "",
  ...fieldProps
}) {
  const errorId = error ? `${id}-error` : undefined;

  return (
    <div className={className}>
      <div className="mb-1.5 flex items-center justify-between">
        <label htmlFor={id} className="text-sm font-medium text-slate-700">
          {label}
        </label>
        {hint && <span className="text-xs text-slate-400">{hint}</span>}
      </div>
      <Field
        id={id}
        ref={registerRef}
        aria-invalid={Boolean(error)}
        aria-describedby={errorId}
        className={inputClasses(Boolean(error))}
        {...fieldProps}
      />
      {error && (
        <p id={errorId} className="mt-1.5 text-xs text-red-600">
          {error}
        </p>
      )}
    </div>
  );
}

/** Single destination idea card — image, title, rough budget, and a one-click apply. */
function SuggestedTripCard({ trip, onUse }) {
  return (
    <div className="group overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm transition hover:shadow-md">
      <div className="relative h-28 w-full overflow-hidden bg-slate-100">
        <img
          src={trip.image}
          alt={trip.title}
          loading="lazy"
          className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
        />
        <span className="absolute bottom-2 left-2 rounded-full bg-slate-900/70 px-2 py-0.5 text-[11px] font-medium text-white">
          ~{trip.days} days
        </span>
      </div>

      <div className="p-3.5">
        <h3 className="text-sm font-semibold text-slate-900">{trip.title}</h3>
        <p className="mt-0.5 line-clamp-2 text-xs text-slate-500">{trip.blurb}</p>

        <div className="mt-2.5 flex items-center justify-between">
          <span className="flex items-center gap-1 text-xs font-medium text-slate-600">
            <Wallet size={12} className="text-orange-600" />
            {budgetFormatter.format(trip.budgetMin)}–{budgetFormatter.format(trip.budgetMax)}
          </span>
          <button
            type="button"
            onClick={() => onUse(trip)}
            className="rounded-full bg-orange-50 px-3 py-1 text-xs font-semibold text-orange-700 transition hover:bg-orange-100"
          >
            Use this
          </button>
        </div>
        <p className="mt-1.5 text-[10px] uppercase tracking-wide text-slate-400">
          Estimated budget, per person
        </p>
      </div>
    </div>
  );
}

const LEFT_SUGGESTED_TRIPS = SUGGESTED_TRIPS.slice(0, 3);
const RIGHT_SUGGESTED_TRIPS = SUGGESTED_TRIPS.slice(3, 6);

/**
 * One column of destination ideas, shown flanking the form while it's
 * still empty. `heading` only renders on the first column so the label
 * doesn't repeat on both sides.
 */
function SuggestedTripsColumn({ trips, onUse, heading }) {
  return (
    <aside className="lg:sticky lg:top-6">
      {heading && (
        <>
          <div className="mb-3 flex items-center gap-1.5 text-sm font-semibold text-slate-800">
            <Sparkles size={16} className="text-orange-600" />
            Need an idea? Try one of these
          </div>
          <p className="mb-4 text-xs text-slate-500">
            Budgets are rough estimates to help you plan — pick one to prefill the form, then
            adjust anything.
          </p>
        </>
      )}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-1">
        {trips.map((trip) => (
          <SuggestedTripCard key={trip.id} trip={trip} onUse={onUse} />
        ))}
      </div>
    </aside>
  );
}

function CreateTripPage() {
  const navigate = useNavigate();
  const fileInputRef = useRef(null);

  // Refs to the first three fields so a failed submit can move focus
  // to whichever one needs attention, instead of leaving the user to
  // hunt for the error.
  const fieldRefs = {
    name: useRef(null),
    startDate: useRef(null),
    endDate: useRef(null),
  };

  const [formData, setFormData] = useState(INITIAL_FORM_STATE);
  const [coverPhoto, setCoverPhoto] = useState(null); // File | null
  const [coverPreview, setCoverPreview] = useState(""); // object URL
  const [isDragging, setIsDragging] = useState(false);

  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const showSuggestions = formData.name.trim().length === 0;

  // Release the object URL whenever it changes or the page unmounts,
  // so a swapped-out or abandoned photo doesn't leak memory.
  useEffect(() => {
    return () => {
      if (coverPreview) URL.revokeObjectURL(coverPreview);
    };
  }, [coverPreview]);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: undefined }));
  };

  const applyPopularPlace = (place) => {
    setFormData((prev) => ({ ...prev, name: `Trip to ${place}` }));
    setErrors((prev) => ({ ...prev, name: undefined }));
  };

  const applySuggestedTrip = (trip) => {
    setFormData((prev) => ({
      ...prev,
      name: trip.title,
      description: trip.blurb,
    }));
    setErrors((prev) => ({ ...prev, name: undefined }));
    fieldRefs.startDate.current?.focus();
  };

  const applyPhoto = (file) => {
    if (!file) return;

    if (!ACCEPTED_PHOTO_TYPES.includes(file.type)) {
      setErrors((prev) => ({ ...prev, photo: "Use a JPG, PNG, or WEBP image." }));
      return;
    }
    if (file.size > MAX_PHOTO_BYTES) {
      setErrors((prev) => ({ ...prev, photo: "Image must be under 5MB." }));
      return;
    }

    setErrors((prev) => ({ ...prev, photo: undefined }));
    setCoverPhoto(file);
    setCoverPreview((prevUrl) => {
      if (prevUrl) URL.revokeObjectURL(prevUrl);
      return URL.createObjectURL(file);
    });
  };

  const handleFileSelect = (event) => {
    applyPhoto(event.target.files?.[0]);
    event.target.value = ""; // allow re-selecting the same file later
  };

  const handleDrop = (event) => {
    event.preventDefault();
    setIsDragging(false);
    applyPhoto(event.dataTransfer.files?.[0]);
  };

  const removePhoto = () => {
    setCoverPhoto(null);
    setCoverPreview((prevUrl) => {
      if (prevUrl) URL.revokeObjectURL(prevUrl);
      return "";
    });
  };

  const focusFirstInvalidField = (fieldErrors) => {
    const firstInvalid = ["name", "startDate", "endDate"].find((key) => fieldErrors[key]);
    fieldRefs[firstInvalid]?.current?.focus();
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setFormError("");

    const nextErrors = validate(formData);
    setErrors((prev) => ({ ...prev, ...nextErrors }));
    if (Object.keys(nextErrors).length > 0) {
      focusFirstInvalidField(nextErrors);
      return;
    }

    setIsSubmitting(true);
    try {
      const payload = new FormData();
      payload.append("name", formData.name.trim());
      payload.append("startDate", formData.startDate);
      payload.append("endDate", formData.endDate);
      payload.append("description", formData.description.trim());
      if (coverPhoto) payload.append("coverPhoto", coverPhoto);

      const response = await fetch("/api/trips", {
        method: "POST",
        credentials: "include",
        body: payload,
      });

      if (!response.ok) {
        setFormError("We couldn't save your trip. Please try again.");
        return;
      }

      const trip = await response.json();
      navigate(`/trips/${trip.id}`);
    } catch (err) {
      setFormError("Something went wrong. Check your connection and try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-100 p-4 sm:p-6">
      <div
        className={`mx-auto py-10 ${
          showSuggestions ? "max-w-6xl" : "max-w-xl"
        }`}
      >
        {/* Header */}
        <div className="mb-6 flex items-center justify-center gap-3">
  <span className="flex h-9 w-9 items-center justify-center rounded-full bg-orange-600 text-white">
    <Plane size={16} className="-rotate-45" />
  </span>

  <div>
    <h1 className="text-xl font-bold text-slate-900">
      Start a new trip
    </h1>
    <p className="text-sm text-slate-500">
      You can fill in the rest later.
    </p>
  </div>
</div>

        <div
          className={`grid grid-cols-1 gap-6 ${
            showSuggestions ? "lg:grid-cols-[240px_1fr_240px]" : ""
          }`}
        >
          {/* Left suggestions column — only while the trip name is still empty */}
          {showSuggestions && (
            <SuggestedTripsColumn trips={LEFT_SUGGESTED_TRIPS} onUse={applySuggestedTrip} heading />
          )}

          {/* Form column */}
          <div>
            <div className="rounded-2xl bg-white p-6 shadow-xl sm:p-8">
              {formError && (
                <div
                  role="alert"
                  aria-live="assertive"
                  className="mb-5 flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
                >
                  <AlertCircle size={18} className="mt-0.5 shrink-0" />
                  <span>{formError}</span>
                </div>
              )}

              <form onSubmit={handleSubmit} noValidate className="space-y-5">
                <FormField
                  id="name"
                  name="name"
                  label="Trip name"
                  type="text"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="e.g. Two weeks in Japan"
                  maxLength={MAX_NAME_LENGTH}
                  required
                  error={errors.name}
                  registerRef={fieldRefs.name}
                />

                {/* Dates */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div className="relative">
                    <FormField
                      id="startDate"
                      name="startDate"
                      label="Start date"
                      type="date"
                      value={formData.startDate}
                      onChange={handleChange}
                      required
                      error={errors.startDate}
                      registerRef={fieldRefs.startDate}
                      className="[&_input]:pr-10"
                    />
                    <CalendarDays
                      size={18}
                      className="pointer-events-none absolute right-3.5 top-[38px] text-slate-400"
                    />
                  </div>

                  <div className="relative">
                    <FormField
                      id="endDate"
                      name="endDate"
                      label="End date"
                      type="date"
                      value={formData.endDate}
                      onChange={handleChange}
                      min={formData.startDate || undefined}
                      required
                      error={errors.endDate}
                      registerRef={fieldRefs.endDate}
                      className="[&_input]:pr-10"
                    />
                    <CalendarDays
                      size={18}
                      className="pointer-events-none absolute right-3.5 top-[38px] text-slate-400"
                    />
                  </div>
                </div>

                <FormField
                  id="description"
                  name="description"
                  label="Description"
                  as="textarea"
                  rows={3}
                  value={formData.description}
                  onChange={handleChange}
                  placeholder="What's this trip about?"
                  maxLength={MAX_DESCRIPTION_LENGTH}
                  error={errors.description}
                  hint={`${formData.description.length}/${MAX_DESCRIPTION_LENGTH}`}
                  className="[&_textarea]:resize-none"
                />

                {/* Cover photo (optional) */}
                <div>
                  <div className="mb-1.5 flex items-center justify-between">
                    <label className="text-sm font-medium text-slate-700">Cover photo</label>
                    <span className="text-xs text-slate-400">Optional</span>
                  </div>

                  <input
                    ref={fileInputRef}
                    type="file"
                    accept={ACCEPTED_PHOTO_TYPES.join(",")}
                    onChange={handleFileSelect}
                    className="hidden"
                  />

                  {coverPreview ? (
                    <div className="relative overflow-hidden rounded-lg border border-slate-300">
                      <img
                        src={coverPreview}
                        alt="Selected cover"
                        className="h-32 w-full object-cover"
                      />
                      <button
                        type="button"
                        onClick={removePhoto}
                        aria-label="Remove cover photo"
                        className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full bg-slate-900/60 text-white transition hover:bg-slate-900/80"
                      >
                        <X size={16} />
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      onDragOver={(event) => {
                        event.preventDefault();
                        setIsDragging(true);
                      }}
                      onDragLeave={() => setIsDragging(false)}
                      onDrop={handleDrop}
                      aria-describedby={errors.photo ? "photo-error" : undefined}
                      className={`flex w-full items-center justify-center gap-2 rounded-lg border-2 border-dashed px-4 py-4 text-center transition ${
                        isDragging
                          ? "border-orange-500 bg-orange-50"
                          : "border-slate-300 hover:border-orange-400 hover:bg-orange-50/50"
                      }`}
                    >
                      <ImagePlus size={18} className="shrink-0 text-slate-400" />
                      <span className="text-sm text-slate-600">
                        <span className="font-medium text-orange-600">Click to upload</span> or
                        drag an image · JPG, PNG, WEBP, up to 5MB
                      </span>
                    </button>
                  )}

                  {errors.photo && (
                    <p id="photo-error" className="mt-1.5 text-xs text-red-600">
                      {errors.photo}
                    </p>
                  )}
                </div>

                {/* Actions */}
                <div className="flex items-center justify-end gap-3 pt-1">
                  <Link
                    to="/dashboard"
                    className="rounded-lg px-4 py-2.5 text-sm font-medium text-slate-600 transition hover:text-slate-900"
                  >
                    Cancel
                  </Link>
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="flex items-center justify-center gap-2 rounded-lg bg-orange-600 px-6 py-2.5 font-semibold text-white transition hover:bg-orange-700 focus:outline-none focus:ring-4 focus:ring-orange-200 disabled:cursor-not-allowed disabled:bg-orange-400"
                  >
                    {isSubmitting && <Loader2 size={18} className="animate-spin" />}
                    {isSubmitting ? "Saving…" : "Save trip"}
                  </button>
                </div>
              </form>
            </div>
          </div>

          {/* Right suggestions column — only while the trip name is still empty */}
          {showSuggestions && (
            <SuggestedTripsColumn trips={RIGHT_SUGGESTED_TRIPS} onUse={applySuggestedTrip} />
          )}
        </div>
      </div>
    </div>
  );
}

export default CreateTripPage;

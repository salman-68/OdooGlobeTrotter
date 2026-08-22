import { useState } from "react";
import { Link, useNavigate, useParams, useLocation } from "react-router-dom";
import {
  ChevronLeft,
  ChevronUp,
  ChevronDown,
  GripVertical,
  MapPin,
  Camera,
  Utensils,
  Sparkles,
  Trash2,
  Plus,
  Loader2,
  AlertCircle,
} from "lucide-react";

/**
 * Activity categories. `icon` + `accent` drive the small badge shown
 * next to each activity once a category is chosen.
 */
const ACTIVITY_CATEGORIES = [
  { value: "sightseeing", label: "Sightseeing", icon: MapPin, accent: "text-emerald-600 bg-emerald-50" },
  { value: "activity", label: "Activity", icon: Camera, accent: "text-purple-600 bg-purple-50" },
  { value: "food", label: "Food & Dining", icon: Utensils, accent: "text-rose-600 bg-rose-50" },
  { value: "custom", label: "Custom", icon: Sparkles, accent: "text-slate-600 bg-slate-100" },
];

function getActivityCategory(value) {
  return ACTIVITY_CATEGORIES.find((category) => category.value === value);
}

let idCounter = 0;
function nextId(prefix) {
  idCounter += 1;
  return `${prefix}-${Date.now()}-${idCounter}`;
}

function createEmptyActivity() {
  return {
    id: nextId("activity"),
    title: "",
    category: "sightseeing",
    time: "",
    notes: "",
  };
}

function createEmptyStop() {
  return {
    id: nextId("stop"),
    city: "",
    startDate: "",
    endDate: "",
    activities: [createEmptyActivity()],
  };
}

/** Validates a single stop (city/date fields only — activities are optional). */
function validateStop(stop) {
  const errors = {};

  if (!stop.city.trim()) errors.city = "Enter a city.";
  if (!stop.startDate) errors.startDate = "Choose an arrival date.";
  if (!stop.endDate) errors.endDate = "Choose a departure date.";

  if (stop.startDate && stop.endDate && stop.endDate < stop.startDate) {
    errors.endDate = "Departure can't be before arrival.";
  }

  return errors;
}

function validateAllStops(stops) {
  const errors = {};
  stops.forEach((stop) => {
    const stopErrors = validateStop(stop);
    if (Object.keys(stopErrors).length > 0) errors[stop.id] = stopErrors;
  });
  return errors;
}

/**
 * Placeholder for the real save call. Kept isolated so it's a single
 * spot to wire up once a backend endpoint for itineraries exists.
 */
async function saveItinerary(payload) {
  // TODO: replace with the real API call, e.g.
  // return fetch(`/api/trips/${payload.tripId}/itinerary`, {
  //   method: "POST",
  //   credentials: "include",
  //   headers: { "Content-Type": "application/json" },
  //   body: JSON.stringify(payload),
  // });
  console.log("Saving itinerary:", payload);
  return new Promise((resolve) => setTimeout(resolve, 600));
}

const inputClasses = (hasError) =>
  `w-full rounded-lg border px-3.5 py-2.5 text-sm outline-none transition focus:ring-2 ${
    hasError
      ? "border-red-400 focus:border-red-500 focus:ring-red-100"
      : "border-slate-300 focus:border-orange-500 focus:ring-orange-100"
  }`;

/** Label + input/select wrapper, consistent across every field. */
function Field({ id, label, required, error, as: Tag = "input", className = "", ...props }) {
  const errorId = error ? `${id}-error` : undefined;
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium text-slate-700">
        {label}
        {required && <span className="ml-0.5 text-orange-600">*</span>}
      </label>
      <Tag
        id={id}
        aria-invalid={Boolean(error)}
        aria-describedby={errorId}
        className={inputClasses(Boolean(error))}
        {...props}
      />
      {error && (
        <p id={errorId} className="mt-1.5 text-xs text-red-600">
          {error}
        </p>
      )}
    </div>
  );
}

function ActivityRow({ stopId, activity, onChange, onRemove, removable }) {
  const category = getActivityCategory(activity.category);
  const Icon = category?.icon ?? Sparkles;

  const update = (field) => (event) => onChange(stopId, activity.id, field, event.target.value);

  return (
    <div className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-slate-50/60 p-3.5 sm:flex-row sm:items-start">
      <span className={`mt-0.5 hidden h-8 w-8 shrink-0 items-center justify-center rounded-full sm:flex ${category.accent}`}>
        <Icon size={15} />
      </span>

      <div className="grid flex-1 grid-cols-1 gap-2.5 sm:grid-cols-[1.4fr_1fr_0.8fr]">
        <input
          type="text"
          aria-label="Activity name"
          placeholder="e.g. Louvre Museum visit"
          value={activity.title}
          onChange={update("title")}
          className={inputClasses(false)}
        />
        <select
          aria-label="Activity category"
          value={activity.category}
          onChange={update("category")}
          className={inputClasses(false)}
        >
          {ACTIVITY_CATEGORIES.map((c) => (
            <option key={c.value} value={c.value}>
              {c.label}
            </option>
          ))}
        </select>
        <input
          type="time"
          aria-label="Activity time"
          value={activity.time}
          onChange={update("time")}
          className={inputClasses(false)}
        />
      </div>

      <button
        type="button"
        onClick={() => onRemove(stopId, activity.id)}
        disabled={!removable}
        aria-label="Remove activity"
        className="flex h-9 w-9 shrink-0 items-center justify-center self-start rounded-full text-slate-400 transition hover:bg-red-50 hover:text-red-600 disabled:cursor-not-allowed disabled:opacity-30 disabled:hover:bg-transparent disabled:hover:text-slate-400"
      >
        <Trash2 size={16} />
      </button>
    </div>
  );
}

function StopCard({
  index,
  total,
  stop,
  errors,
  onFieldChange,
  onRemoveStop,
  onMoveStop,
  onAddActivity,
  onActivityChange,
  onRemoveActivity,
  onDragStart,
  onDragOver,
  onDrop,
  onDragEnd,
  isDragging,
  removable,
}) {
  const update = (field) => (event) => onFieldChange(stop.id, field, event.target.value);

  return (
    <div
      draggable
      onDragStart={(e) => onDragStart(e, stop.id)}
      onDragOver={(e) => onDragOver(e, stop.id)}
      onDrop={(e) => onDrop(e, stop.id)}
      onDragEnd={onDragEnd}
      className={`rounded-2xl bg-white p-6 shadow-xl transition sm:p-8 ${
        isDragging ? "opacity-40" : "opacity-100"
      }`}
    >
      {/* Stop header */}
      <div className="mb-6 flex items-center justify-between gap-3 border-b border-slate-100 pb-4">
        <div className="flex items-center gap-3">
          <span
            className="hidden cursor-grab items-center justify-center text-slate-300 transition hover:text-slate-500 active:cursor-grabbing sm:flex"
            aria-hidden="true"
          >
            <GripVertical size={18} />
          </span>
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-orange-50 text-sm font-semibold text-orange-700">
            {index + 1}
          </span>
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              Stop {index + 1}
              {stop.city && <span className="font-normal text-slate-500"> — {stop.city}</span>}
            </h2>
            <p className="text-xs text-slate-500">Drag the handle, or use the arrows, to reorder.</p>
          </div>
        </div>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => onMoveStop(stop.id, "up")}
            disabled={index === 0}
            aria-label={`Move stop ${index + 1} up`}
            className="flex h-8 w-8 items-center justify-center rounded-full text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 disabled:cursor-not-allowed disabled:opacity-30 disabled:hover:bg-transparent"
          >
            <ChevronUp size={16} />
          </button>
          <button
            type="button"
            onClick={() => onMoveStop(stop.id, "down")}
            disabled={index === total - 1}
            aria-label={`Move stop ${index + 1} down`}
            className="flex h-8 w-8 items-center justify-center rounded-full text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 disabled:cursor-not-allowed disabled:opacity-30 disabled:hover:bg-transparent"
          >
            <ChevronDown size={16} />
          </button>
          <button
            type="button"
            onClick={() => onRemoveStop(stop.id)}
            disabled={!removable}
            aria-label={`Remove stop ${index + 1}`}
            className="flex h-8 w-8 items-center justify-center rounded-full text-slate-400 transition hover:bg-red-50 hover:text-red-600 disabled:cursor-not-allowed disabled:opacity-30 disabled:hover:bg-transparent disabled:hover:text-slate-400"
          >
            <Trash2 size={16} />
          </button>
        </div>
      </div>

      <div className="space-y-5">
        {/* City + dates */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <Field
            id={`${stop.id}-city`}
            label="City"
            required
            type="text"
            placeholder="e.g. Paris, France"
            value={stop.city}
            onChange={update("city")}
            error={errors.city}
            className="sm:col-span-1"
          />
          <Field
            id={`${stop.id}-startDate`}
            label="Arrival date"
            required
            type="date"
            value={stop.startDate}
            onChange={update("startDate")}
            error={errors.startDate}
          />
          <Field
            id={`${stop.id}-endDate`}
            label="Departure date"
            required
            type="date"
            value={stop.endDate}
            onChange={update("endDate")}
            error={errors.endDate}
          />
        </div>

        {/* Activities */}
        <div>
          <div className="mb-2 flex items-center justify-between">
            <span className="text-sm font-medium text-slate-700">Activities</span>
          </div>

          <div className="space-y-2.5">
            {stop.activities.map((activity) => (
              <ActivityRow
                key={activity.id}
                stopId={stop.id}
                activity={activity}
                onChange={onActivityChange}
                onRemove={onRemoveActivity}
                removable={stop.activities.length > 1}
              />
            ))}
          </div>

          <button
            type="button"
            onClick={() => onAddActivity(stop.id)}
            className="mt-3 flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-sm font-medium text-orange-700 transition hover:bg-orange-50"
          >
            <Plus size={15} />
            Add activity
          </button>
        </div>
      </div>
    </div>
  );
}

function BuildItineraryPage() {
  const navigate = useNavigate();
  const { tripId } = useParams();
  const location = useLocation();
  const tripName = location.state?.tripName ?? "Your trip";

  const [stops, setStops] = useState([createEmptyStop()]);
  const [errors, setErrors] = useState({});
  const [pendingDeleteId, setPendingDeleteId] = useState(null);
  const [formError, setFormError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [draggedId, setDraggedId] = useState(null);

  const handleFieldChange = (stopId, field, value) => {
    setStops((prev) => prev.map((stop) => (stop.id === stopId ? { ...stop, [field]: value } : stop)));
    setErrors((prev) => {
      if (!prev[stopId]?.[field]) return prev;
      return { ...prev, [stopId]: { ...prev[stopId], [field]: undefined } };
    });
  };

  const handleAddStop = () => {
    setStops((prev) => [...prev, createEmptyStop()]);
  };

  const requestRemoveStop = (stopId) => {
    if (stops.length === 1) return;
    setPendingDeleteId(stopId);
  };

  const confirmRemoveStop = () => {
    setStops((prev) => prev.filter((stop) => stop.id !== pendingDeleteId));
    setErrors((prev) => {
      const next = { ...prev };
      delete next[pendingDeleteId];
      return next;
    });
    setPendingDeleteId(null);
  };

  const moveStop = (stopId, direction) => {
    setStops((prev) => {
      const index = prev.findIndex((s) => s.id === stopId);
      const targetIndex = direction === "up" ? index - 1 : index + 1;
      if (targetIndex < 0 || targetIndex >= prev.length) return prev;
      const next = [...prev];
      [next[index], next[targetIndex]] = [next[targetIndex], next[index]];
      return next;
    });
  };

  const reorderStops = (draggedStopId, targetStopId) => {
    if (draggedStopId === targetStopId) return;
    setStops((prev) => {
      const fromIndex = prev.findIndex((s) => s.id === draggedStopId);
      const toIndex = prev.findIndex((s) => s.id === targetStopId);
      if (fromIndex === -1 || toIndex === -1) return prev;
      const next = [...prev];
      const [moved] = next.splice(fromIndex, 1);
      next.splice(toIndex, 0, moved);
      return next;
    });
  };

  const handleDragStart = (event, stopId) => {
    setDraggedId(stopId);
    event.dataTransfer.effectAllowed = "move";
  };

  const handleDragOver = (event, stopId) => {
    event.preventDefault();
    if (!draggedId || draggedId === stopId) return;
    reorderStops(draggedId, stopId);
  };

  const handleDrop = (event) => {
    event.preventDefault();
    setDraggedId(null);
  };

  const handleDragEnd = () => {
    setDraggedId(null);
  };

  const handleAddActivity = (stopId) => {
    setStops((prev) =>
      prev.map((stop) =>
        stop.id === stopId ? { ...stop, activities: [...stop.activities, createEmptyActivity()] } : stop
      )
    );
  };

  const handleActivityChange = (stopId, activityId, field, value) => {
    setStops((prev) =>
      prev.map((stop) =>
        stop.id === stopId
          ? {
              ...stop,
              activities: stop.activities.map((activity) =>
                activity.id === activityId ? { ...activity, [field]: value } : activity
              ),
            }
          : stop
      )
    );
  };

  const handleRemoveActivity = (stopId, activityId) => {
    setStops((prev) =>
      prev.map((stop) => {
        if (stop.id !== stopId) return stop;
        if (stop.activities.length === 1) return stop;
        return { ...stop, activities: stop.activities.filter((a) => a.id !== activityId) };
      })
    );
  };

  const handleSave = async () => {
    setFormError("");

    const nextErrors = validateAllStops(stops);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      setFormError("Please fix the highlighted fields before saving.");
      return;
    }

    setIsSubmitting(true);
    try {
      const payload = {
        tripId,
        stops: stops.map((stop, index) => ({
          id: stop.id,
          order: index,
          city: stop.city,
          startDate: stop.startDate,
          endDate: stop.endDate,
          activities: stop.activities
            .filter((a) => a.title.trim())
            .map(({ id, title, category, time, notes }) => ({ id, title, category, time, notes })),
        })),
      };

      await saveItinerary(payload);
      navigate(`/trips/${tripId}`);
    } catch (err) {
      setFormError("We couldn't save your itinerary. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-100 p-4 sm:p-6">
      <div className="mx-auto max-w-6xl py-8">
        {/* Header */}
        <div className="mb-6">
          <Link
            to={`/trips/${tripId}`}
            className="mb-3 inline-flex items-center gap-1 text-sm font-medium text-slate-500 transition hover:text-orange-600"
          >
            <ChevronLeft size={16} />
            Back to trip
          </Link>

          <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h1 className="text-2xl font-bold text-slate-900">Build Itinerary</h1>
              <p className="mt-1 text-sm text-slate-500">
                Add each city you're visiting, set travel dates, and plan activities stop by stop.
              </p>
            </div>
            <span className="inline-flex w-fit items-center rounded-full bg-orange-50 px-3 py-1 text-sm font-medium text-orange-700">
              {tripName}
            </span>
          </div>
        </div>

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

        {/* Stops */}
        <div className="space-y-6">
          {stops.map((stop, index) => (
            <StopCard
              key={stop.id}
              index={index}
              total={stops.length}
              stop={stop}
              errors={errors[stop.id] ?? {}}
              onFieldChange={handleFieldChange}
              onRemoveStop={requestRemoveStop}
              onMoveStop={moveStop}
              onAddActivity={handleAddActivity}
              onActivityChange={handleActivityChange}
              onRemoveActivity={handleRemoveActivity}
              onDragStart={handleDragStart}
              onDragOver={handleDragOver}
              onDrop={handleDrop}
              onDragEnd={handleDragEnd}
              isDragging={draggedId === stop.id}
              removable={stops.length > 1}
            />
          ))}
        </div>

        {/* Add stop */}
        <button
          type="button"
          onClick={handleAddStop}
          className="mt-6 flex w-full items-center justify-center gap-2 rounded-lg border-2 border-dashed border-slate-300 py-4 text-sm font-semibold text-slate-600 transition hover:border-orange-400 hover:bg-orange-50/50 hover:text-orange-700"
        >
          <Plus size={18} />
          Add stop
        </button>

        {/* Actions */}
        <div className="mt-8 flex items-center justify-end gap-3">
          <Link
            to={`/trips/${tripId}`}
            className="rounded-lg px-4 py-2.5 text-sm font-medium text-slate-600 transition hover:text-slate-900"
          >
            Cancel
          </Link>
          <button
            type="button"
            onClick={handleSave}
            disabled={isSubmitting}
            className="flex items-center justify-center gap-2 rounded-lg bg-orange-600 px-6 py-2.5 font-semibold text-white transition hover:bg-orange-700 focus:outline-none focus:ring-4 focus:ring-orange-200 disabled:cursor-not-allowed disabled:bg-orange-400"
          >
            {isSubmitting && <Loader2 size={18} className="animate-spin" />}
            {isSubmitting ? "Saving…" : "Save itinerary"}
          </button>
        </div>
      </div>

      {/* Delete confirmation */}
      {pendingDeleteId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-slate-900/40 backdrop-blur-md"
            onClick={() => setPendingDeleteId(null)}
          />
          <div
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="confirm-delete-heading"
            className="relative z-10 w-full max-w-sm rounded-2xl bg-white p-6 shadow-2xl"
          >
            <h2 id="confirm-delete-heading" className="text-lg font-bold text-slate-900">
              Remove this stop?
            </h2>
            <p className="mt-2 text-sm text-slate-500">
              This will remove the city and all of its activities from the itinerary. This can't be undone.
            </p>
            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setPendingDeleteId(null)}
                className="rounded-lg px-4 py-2.5 text-sm font-medium text-slate-600 transition hover:text-slate-900"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={confirmRemoveStop}
                className="rounded-lg bg-red-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-red-700"
              >
                Remove stop
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default BuildItineraryPage;

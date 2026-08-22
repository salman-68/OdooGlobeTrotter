import axiosClient from "./axiosClient";

export const itineraryApi = {
  // Full Itinerary
  getFullItinerary: (tripId) => axiosClient.get(`/trips/${tripId}/full`),
  createFullItinerary: (data) => axiosClient.post("/trips/full", data),

  // Stops
  addStop: (tripId, data) => axiosClient.post(`/trips/${tripId}/stops`, data),
  deleteStop: (stopId) => axiosClient.delete(`/stops/${stopId}`),

  // Activities
  addActivity: (stopId, data) => axiosClient.post(`/stops/${stopId}/activities`, data),
  deleteActivity: (activityId) => axiosClient.delete(`/activities/${activityId}`),

  // Visibility
  updateVisibility: (tripId, isPublic) =>
    axiosClient.patch(`/trips/${tripId}/visibility`, { isPublic }),

  // Share & Clone
  getSharedTrip: (tripId) => axiosClient.get(`/share/${tripId}`),
  cloneSharedTrip: (tripId) => axiosClient.post(`/share/${tripId}/clone`),
};

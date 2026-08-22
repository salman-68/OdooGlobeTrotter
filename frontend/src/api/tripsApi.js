import axiosClient from "./axiosClient";

export const tripsApi = {
  getTrips: (params) => axiosClient.get("/trips", { params }),
  getTripById: (id) => axiosClient.get(`/trips/${id}`),
  createTrip: (data) => axiosClient.post("/trips", data),
  updateTrip: (id, data) => axiosClient.put(`/trips/${id}`, data),
  deleteTrip: (id) => axiosClient.delete(`/trips/${id}`),
};

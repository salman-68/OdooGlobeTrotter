import axiosClient from "./axiosClient";

export const destinationsApi = {
  getDestinations: (params) => axiosClient.get("/destinations", { params }),
  getDestinationById: (id) => axiosClient.get(`/destinations/${id}`),
  createDestination: (data) => axiosClient.post("/destinations", data),
};

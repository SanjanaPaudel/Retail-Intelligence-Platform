
import axios from "axios";

const api = axios.create({
  baseURL: "https://retail-intelligence-platform-t5gc.onrender.com",
});

export const getHealth = async () => {
  const response = await api.get("/health");
  return response.data;
};

export const forecastSales = async (data) => {
  const response = await api.post("/forecast", data);
  return response.data;
};

export const recommendInventory = async (data) => {
  const response = await api.post("/inventory/recommend", data);
  return response.data;
};

export const uploadDataset = async (formData) => {
  const response = await api.post("/data-analysis/upload", formData);
  return response.data;
};

export default api;

export const getDashboardOverview = async () => {
  const response = await api.get("/dashboard/overview");
  return response.data;
};

export const getForecastComparison = async () => {
  const response = await api.get("/forecast/comparison");
  return response.data;
};

export const getForecastMetrics = async () => {
  const response = await api.get("/forecast/metrics");
  return response.data;
};

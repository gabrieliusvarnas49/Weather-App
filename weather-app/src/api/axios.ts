import axios from "axios";
// import { setupCache } from "axios-cache-interceptor";

const api = axios.create({
  baseURL: "https://api.openweathermap.org/data/2.5",
  timeout: 10000,
});

export default api;
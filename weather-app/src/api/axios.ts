import axios from "axios";
// import { setupCache } from "axios-cache-interceptor";

const api = axios.create({
  baseURL: "https://api.openweathermap.org/data/2.5",
  timeout: 10000,
});

// Comment out caching for now – it triggers preflight headers
// setupCache(api, {
//   ttl: 1000 * 60 * 2,
//   interpretHeader: false,
// });

export default api;
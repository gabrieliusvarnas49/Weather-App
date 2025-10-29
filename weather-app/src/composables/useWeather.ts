import { ref } from "vue";
import api from "../api/axios";
import type { WeatherDTO, Forecast, SavedKey } from "../types/weather";

//api injection via Vite
const API_KEY = import.meta.env.VITE_OWM_API_KEY;
if (!API_KEY) console.warn("Missing VITE_OWM_API_KEY");


export function useWeather() {
  const loading = ref(false);
  const error = ref<string | null>(null); // simple fetch state

  //convert OpenWeather response to readability for table
  function normalize(dto: WeatherDTO, key: string): Forecast {
    return {
      key,
      city: dto.name,
      country: dto.sys.country,
      temp: Math.round(dto.main.temp),
      humidity: dto.main.humidity,
      wind: dto.wind.speed,
      pressure: dto.main.pressure,
      sunrise: dto.sys.sunrise * 1000,
      sunset: dto.sys.sunset * 1000,
      icon: dto.weather?.[0]?.icon ?? "",
      desc: dto.weather?.[0]?.description ?? ""
    };
  }

  function keyOf(saved: SavedKey): string {
    if (saved.type === "city") return `city:${saved.city},${saved.country ?? ""}`;
    if (saved.type === "zip") return `zip:${saved.zip},${saved.country ?? ""}`;
    return `geo:${saved.lat},${saved.lon}`;
  }
 
  //fetch forecast by given saved key
  async function fetchForecast(saved: SavedKey): Promise<Forecast | null> {
    loading.value = true;
    error.value = null;

    try {
      let response;

      if (saved.type === "city") {
        response = await api.get<WeatherDTO>("/weather", {
          params: { q: `${saved.city},${saved.country ?? ""}`, units: "metric", appid: API_KEY }
        });
      } 
      else if (saved.type === "zip") {
        //if a country is provided, include it as it could be either the USA or great britain
        const zipParam = saved.country ? `${saved.zip},${saved.country}` : saved.zip;

        response = await api.get<WeatherDTO>("/weather", {
          params: { zip: zipParam, units: "metric", appid: API_KEY }
        });
      } 
      else {
        response = await api.get<WeatherDTO>("/weather", {
          params: { lat: saved.lat, lon: saved.lon, units: "metric", appid: API_KEY }
        });
      }

      return normalize(response.data, keyOf(saved));
    } catch {
      error.value = "Failed to fetch weather."; //generic UI warning if failure to fetch
      return null;
    } finally {
      loading.value = false;
    }
  }

  return { loading, error, fetchForecast };
}

export interface WeatherDTO {
  name: string; //CIty Name
  sys: {
    country: string; //Country Code like US or GB or SE
    sunrise: number; // number in Unix(seconds)
    sunset: number; //number in Unix(seconds)
  };
  main: {
    temp: number; //temperature in celsius for metric
    humidity: number; //humidity percentage
    pressure: number; // Atmospheric pressure
  };
  wind: {
    speed: number; //wind speed in meters per second
  };
  weather: Array<{
    icon: string; //weather icon
    description: string; //Condition text
  }>;
}

export interface Forecast {
  key: string; //unique stored key
  city: string;
  country: string;
  temp: number;
  humidity: number;
  wind: number;
  pressure: number;
  sunrise: number; //converted to ms for JS date
  sunset: number; //converted to ms for JS date
  icon: string; //weather icon code
  desc: string; //conditions description 
}
//represents user selected location
export type SavedKey =
  | { type: "city"; city: string; country?: string }
  | { type: "zip"; zip: string; country?: string }
  | { type: "geo"; lat: number; lon: number };
// modes for forecast modal
export type SearchMode = "city" | "zip" | "geo";

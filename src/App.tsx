import { useState } from "react";
import axios from "axios";
import "./App.css";

interface WeatherData {
  temp: number;
  wind: number;
  weatherCode: number;
  description: string;
}

function App() {
  const [city, setCity] = useState<string>("");
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [error, setError] = useState<string>("");
  const [backgroundUrl, setBackgroundUrl] = useState<string>("https://images.unsplash.com/photo-1503264116251-35a269479413?auto=format&fit=crop&w=1470&q=80"); // default sunny

  // Map weather code to description & background image
  const weatherCodeToDesc = (code: number) => {
    if (code === 0) return "Clear";
    if (code <= 3) return "Cloudy";
    if (code <= 48) return "Foggy";
    if (code <= 77) return "Snowy";
    if (code <= 99) return "Rainy";
    return "Clear";
  };

  const weatherCodeToImage = (code: number) => {
    if (code === 0)
      return "https://images.unsplash.com/photo-1503264116251-35a269479413?auto=format&fit=crop&w=1470&q=80"; // sunny
    if (code <= 3)
      return "https://images.unsplash.com/photo-1499346030926-9a72daac6c63?auto=format&fit=crop&w=1470&q=80"; // cloudy
    if (code <= 48)
      return "https://images.unsplash.com/photo-1519699047748-de8e0a109162?auto=format&fit=crop&w=1470&q=80"; // fog
    if (code <= 77)
      return "https://images.unsplash.com/photo-1603111259561-4d5c5b6b31dc?auto=format&fit=crop&w=1470&q=80"; // snow
    if (code <= 99)
      return "https://images.unsplash.com/photo-1527761939624-3b2ca4f9f9d8?auto=format&fit=crop&w=1470&q=80"; // rain
    return "https://images.unsplash.com/photo-1503264116251-35a269479413?auto=format&fit=crop&w=1470&q=80";
  };

  const fetchWeather = async () => {
    if (!city) return;

    try {
      // 1. Get lat/lon from Nominatim
      const geoRes = await axios.get(
        "https://nominatim.openstreetmap.org/search",
        {
          params: { q: city, format: "json", limit: 1 },
        }
      );

      if (geoRes.data.length === 0) {
        setError("City not found");
        setWeather(null);
        return;
      }

      const { lat, lon } = geoRes.data[0];

      // 2. Get weather from Open-Meteo
      const weatherRes = await axios.get(
        "https://api.open-meteo.com/v1/forecast",
        {
          params: { latitude: lat, longitude: lon, current_weather: true },
        }
      );

      const current = weatherRes.data.current_weather;

      const desc = weatherCodeToDesc(current.weathercode);
      setWeather({
        temp: current.temperature,
        wind: current.windspeed,
        weatherCode: current.weathercode,
        description: desc,
      });
      setBackgroundUrl(weatherCodeToImage(current.weathercode));
      setError("");
    } catch (err) {
      console.error(err);
      setError("Failed to fetch weather");
      setWeather(null);
    }
  };

  // Reset weather when input is cleared
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setCity(val);
    if (val.trim() === "") {
      setWeather(null);
      setError("");
      setBackgroundUrl("https://images.unsplash.com/photo-1503264116251-35a269479413?auto=format&fit=crop&w=1470&q=80"); // default sunny
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") fetchWeather();
  };

  return (
    <div
      className="app"
      style={{ backgroundImage: `url(${backgroundUrl})` }}
    >
      <div className="weather-card">
        <h1>🌤 Weather App</h1>

        <div className="input-group">
          <input
            type="text"
            placeholder="Enter city..."
            value={city}
            onChange={handleInputChange}
            onKeyPress={handleKeyPress}
          />
          <button onClick={fetchWeather}>Search</button>
        </div>

        {error && <p className="error">{error}</p>}

        {weather && (
          <div className="weather-info">
            <h2>{city}</h2>
            <p className="temp">{weather.temp.toFixed(1)}°C</p>
            <p className="desc">{weather.description}</p>
            <div className="details">
              <p>Wind: {weather.wind.toFixed(1)} m/s</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default App;

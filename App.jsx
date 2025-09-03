import { useState, useEffect } from "react";
import "./index.css";

export default function App() {
  const [activeTab, setActiveTab] = useState("userWeather");
  const [coords, setCoords] = useState(null);
  const [weather, setWeather] = useState(null);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState("");

  // Load from sessionStorage
  useEffect(() => {
    const saved = sessionStorage.getItem("user-coordinates");
    if (saved) {
      setCoords(JSON.parse(saved));
    }
  }, []);

  useEffect(() => {
    if (coords) {
      fetchWeather(coords);
    }
  }, [coords]);

  async function fetchWeather({ lat, lon, city, state, country, country_code }) {
    setLoading(true);
    try {
      const res = await fetch(
        `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,cloud_cover,wind_speed_10m,weather_code`
      );
      const data = await res.json();

      const current = data.current;
      setWeather({
        temp: current.temperature_2m,
        humidity: current.relative_humidity_2m,
        clouds: current.cloud_cover,
        wind: current.wind_speed_10m,
        code: current.weather_code,
        city,
        state,
        country,
        country_code,
      });
    } catch (err) {
      alert("Failed to fetch weather");
    } finally {
      setLoading(false);
    }
  }

  async function handleSearch(e) {
    e.preventDefault();
    if (!search.trim()) return;

    setLoading(true);
    try {
      const res = await fetch(
        `https://geocoding-api.open-meteo.com/v1/search?name=${search}`
      );
      const data = await res.json();
      if (!data.results || data.results.length === 0) {
        alert("City not found");
        return;
      }
      const { latitude, longitude, name, admin1, country, country_code } =
        data.results[0];
      const newCoords = {
        lat: latitude,
        lon: longitude,
        city: name,
        state: admin1 || "",
        country,
        country_code,
      };
      sessionStorage.setItem("user-coordinates", JSON.stringify(newCoords));
      setCoords(newCoords);
    } catch (err) {
      alert("Error fetching city");
    } finally {
      setLoading(false);
    }
  }

  function grantAccess() {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition((pos) => {
        const newCoords = {
          lat: pos.coords.latitude,
          lon: pos.coords.longitude,
          city: "Your Location",
          state: "",
          country: "",
          country_code: "",
        };
        sessionStorage.setItem("user-coordinates", JSON.stringify(newCoords));
        setCoords(newCoords);
      });
    } else {
      alert("Geolocation not supported");
    }
  }

  // Map weather_code → icon + description
  const weatherMap = {
    0: { desc: "Clear Sky", icon: "/images/sun.png" },
    1: { desc: "Mainly Clear", icon: "/images/sun.png" },
    2: { desc: "Partly Cloudy", icon: "/images/cloud.png" },
    3: { desc: "Overcast", icon: "/images/cloud.png" },
    45: { desc: "Foggy", icon: "/images/cloud.png" },
    48: { desc: "Depositing Rime Fog", icon: "/images/cloud.png" },
    51: { desc: "Light Drizzle", icon: "/images/rain.png" },
    61: { desc: "Rain", icon: "/images/rain.png" },
    71: { desc: "Snowfall", icon: "/images/snow.png" },
    95: { desc: "Thunderstorm", icon: "/images/storm.png" },
  };

  const currentWeather =
    weather && weatherMap[weather.code]
      ? weatherMap[weather.code]
      : { desc: "Unknown", icon: "/images/sun.png" };

  return (
    <div className="wrapper">
      <h1>Weather App</h1>

      {/* Tabs */}
      <div className="tab-container">
        <p
          className={`tab ${activeTab === "userWeather" ? "current-tab" : ""}`}
          onClick={() => setActiveTab("userWeather")}
        >
          Your Weather
        </p>
        <p
          className={`tab ${activeTab === "searchWeather" ? "current-tab" : ""}`}
          onClick={() => setActiveTab("searchWeather")}
        >
          Search Weather
        </p>
      </div>

      <div className="weather-container">
        {/* Grant Location */}
        {activeTab === "userWeather" && !coords && (
          <div className="sub-container grant-location-container active">
            <img src="/images/location.png" width="80" height="80" alt="loc" />
            <p>Grant Location Access</p>
            <p>Allow Access to get weather Information</p>
            <button className="btn" onClick={grantAccess}>
              Grant Access
            </button>
          </div>
        )}

        {/* Search Form */}
        {activeTab === "searchWeather" && (
          <form className="form-container active" onSubmit={handleSearch}>
            <input
              placeholder="Search for Country or City..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            <button className="btn" type="submit">
              <img src="/images/search.png" width="20" height="20" alt="search" />
            </button>
          </form>
        )}

        {/* Loading */}
        {loading && (
          <div className="sub-container loading-container active">
            <img
              src="/images/loading.gif"
              width="150"
              height="150"
              alt="loading"
            />
            <p>Loading....</p>
          </div>
        )}

        {/* Weather Info */}
        {weather && !loading && (
          <div className="sub-container user-info-container active">
            <div className="name">
              <p>
                {weather.city}
                {weather.state ? `, ${weather.state}` : ""},{" "}
                {weather.country}
              </p>
              {weather.country_code && (
                <img
                  src={`https://flagcdn.com/48x36/${weather.country_code.toLowerCase()}.png`}
                  alt="flag"
                />
              )}
            </div>
            <p>{currentWeather.desc}</p>
            <img src={currentWeather.icon} alt="weather icon" />
            <p>{weather.temp} °C</p>

            <div className="parameter-container">
              <div className="parameter">
                <img src="/images/wind.png" alt="wind" />
                <p>Wind</p>
                <p>{weather.wind} km/h</p>
              </div>
              <div className="parameter">
                <img src="/images/humidity.png" alt="humidity" />
                <p>Humidity</p>
                <p>{weather.humidity} %</p>
              </div>
              <div className="parameter">
                <img src="/images/cloud.png" alt="clouds" />
                <p>Clouds</p>
                <p>{weather.clouds} %</p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}





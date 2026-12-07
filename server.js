const express = require("express");
const path = require("path");

const app = express();
const port = process.env.PORT || 3000;
app.use(express.static(path.join(__dirname, "public")));

app.get("/", (_req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

app.get("/api/weather", async (req, res) => {
  const city = String(req.query.city || "").trim();
  if (!city) return res.status(400).json({ error: "Enter a city name." });

  try {
    const geoResponse = await fetch(
      "https://geocoding-api.open-meteo.com/v1/search?name=" +
      encodeURIComponent(city) + "&count=1&language=en&format=json"
    );
    const geo = await geoResponse.json();
    const location = geo.results?.[0];
    if (!location) return res.status(404).json({ error: "City Not Found" });

    const weatherResponse = await fetch(
      "https://api.open-meteo.com/v1/forecast?latitude=" + location.latitude +
      "&longitude=" + location.longitude +
      "&current=temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m&temperature_unit=celsius&wind_speed_unit=kmh"
    );
    const weather = await weatherResponse.json();
    res.json({
      city: location.name,
      country: location.country,
      temperature: weather.current.temperature_2m,
      humidity: weather.current.relative_humidity_2m,
      windSpeed: weather.current.wind_speed_10m,
      description: describe(weather.current.weather_code)
    });
  } catch (error) {
    console.error(error);
    res.status(502).json({ error: "Weather service is temporarily unavailable." });
  }
});

function describe(code) {
  if (code === 0) return "Clear sky";
  if ([1, 2, 3].includes(code)) return "Partly cloudy";
  if ([45, 48].includes(code)) return "Foggy";
  if ([51, 53, 55, 56, 57].includes(code)) return "Drizzle";
  if ([61, 63, 65, 66, 67, 80, 81, 82].includes(code)) return "Rain showers";
  if ([71, 73, 75, 77, 85, 86].includes(code)) return "Snow";
  if ([95, 96, 99].includes(code)) return "Thunderstorm";
  return "Mixed conditions";
}

app.listen(port, () => console.log("TXON_04 running at http://localhost:" + port));

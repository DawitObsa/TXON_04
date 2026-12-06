const form = document.querySelector("#weather-form");
const result = document.querySelector("#result");

function safe(value) {
  return String(value).replace(/[&<>"']/g, (character) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;"
  }[character]));
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  const city = new FormData(form).get("city");
  result.innerHTML = '<p class="muted">Looking up current conditions...</p>';
  const response = await fetch("/api/weather?city=" + encodeURIComponent(city));
  const data = await response.json();
  if (!response.ok) {
    result.innerHTML = '<p class="muted">' + safe(data.error) + "</p>";
    return;
  }
  result.innerHTML = '<article class="weather"><div><p class="eyebrow">CURRENT CONDITIONS</p>' +
    '<h2>' + safe(data.city) + ", " + safe(data.country) + '</h2><p>' +
    safe(data.description) + '</p></div><div class="temp">' + data.temperature +
    "°C</div><p>Humidity " + data.humidity + "%<br>Wind " + data.windSpeed + " km/h</p></article>";
});

const form = document.querySelector("#weather-form");
const result = document.querySelector("#result");
const recent = document.querySelector("#recent");
let lastCity = "";
const recentCities = JSON.parse(localStorage.getItem("atmos-recent-cities") || "[]");

const safe = (value) => String(value).replace(/[&<>"']/g, (character) => ({
  "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#039;"
}[character]));

function iconFor(description) {
  if (/rain|drizzle/i.test(description)) return "◒";
  if (/snow/i.test(description)) return "❄";
  if (/thunder/i.test(description)) return "ϟ";
  if (/fog/i.test(description)) return "≋";
  if (/cloud/i.test(description)) return "◐";
  return "☼";
}

function renderRecent() {
  recent.innerHTML = recentCities.map((city) =>
    '<button type="button" data-city="' + safe(city) + '">' + safe(city) + "</button>"
  ).join("");
}

function saveRecent(city) {
  const next = [city, ...recentCities.filter((item) => item.toLowerCase() !== city.toLowerCase())].slice(0, 4);
  localStorage.setItem("atmos-recent-cities", JSON.stringify(next));
  recentCities.splice(0, recentCities.length, ...next);
  renderRecent();
}

async function showWeather(city) {
  lastCity = city;
  result.innerHTML = '<div class="empty-state"><span>◌</span><p>Reading the sky over ' + safe(city) + '...</p></div>';
  const response = await fetch("/api/weather?city=" + encodeURIComponent(city));
  const data = await response.json();
  if (!response.ok) {
    result.innerHTML = '<div class="empty-state"><span>!</span><p>' + safe(data.error) + "</p></div>";
    return;
  }
  saveRecent(data.city);
  result.innerHTML = '<article class="weather"><div><p class="eyebrow">CURRENT CONDITIONS / LIVE</p><h2 class="weather-place">' +
    safe(data.city) + ", " + safe(data.country) + '</h2><p class="weather-desc">' +
    safe(data.description) + '</p><div class="meta-grid"><div class="meta">HUMIDITY<b>' +
    data.humidity + '%</b></div><div class="meta">WIND SPEED<b>' + data.windSpeed +
    ' km/h</b></div></div></div><div class="weather-right"><span class="weather-icon">' +
    iconFor(data.description) + '</span><strong class="weather-temp">' + data.temperature + '°</strong></div></article>';
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  showWeather(new FormData(form).get("city"));
});
recent.addEventListener("click", (event) => {
  if (event.target.dataset.city) {
    form.city.value = event.target.dataset.city;
    showWeather(event.target.dataset.city);
  }
});
renderRecent();


setInterval(() => {
  if (lastCity) showWeather(lastCity);
}, 300000);

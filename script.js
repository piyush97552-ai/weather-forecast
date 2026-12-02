// Data: Open-Meteo (free, no API key): https://open-meteo.com
const GEO_URL = "https://geocoding-api.open-meteo.com/v1/search";
const WX_URL = "https://api.open-meteo.com/v1/forecast";

const $ = (id) => document.getElementById(id);
let unit = "celsius";
let place = null; // { name, lat, lon }

// Line icons (24x24 viewBox)
const CLOUD = "M17.5 15H7a4.5 4.5 0 0 1-.6-8.96A6 6 0 0 1 18 5a5 5 0 0 1-.5 10z";
const ICONS = {
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
  moon: '<path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"/>',
  partly: '<circle cx="8" cy="8" r="2.8"/><path d="M8 2v1.2M2 8h1.2M3.8 3.8l.9.9M12.2 3.8l-.9.9M18 20H10a3.5 3.5 0 0 1-.4-6.98A5 5 0 0 1 19 14a3 3 0 0 1-1 6z"/>',
  cloud: `<path d="${CLOUD}" transform="translate(0 3)"/>`,
  fog: '<path d="M4 8h16M6 12h12M4 16h16M8 20h8"/>',
  rain: `<path d="${CLOUD}"/><path d="M8 18l-1 3M12 18l-1 3M16 18l-1 3"/>`,
  snow: `<path d="${CLOUD}"/><path d="M8 19h.01M12 19h.01M16 19h.01M10 21.5h.01M14 21.5h.01"/>`,
  storm: `<path d="${CLOUD}"/><path d="M12.5 14l-2.5 4h3.5l-2.5 4"/>`,
};
const icon = (k) => `<svg viewBox="0 0 24 24" aria-hidden="true">${ICONS[k]}</svg>`;

// WMO weather codes -> [label, icon, sky theme]
function describe(code, isDay = 1) {
  if (code === 0) return isDay ? ["Clear sky", "sun", "clear-day"] : ["Clear sky", "moon", "clear-night"];
  if (code === 1) return isDay ? ["Mainly clear", "sun", "clear-day"] : ["Mainly clear", "moon", "clear-night"];
  if (code === 2) return ["Partly cloudy", "partly", "cloudy"];
  if (code === 3) return ["Overcast", "cloud", "cloudy"];
  if (code === 45 || code === 48) return ["Fog", "fog", "fog"];
  if (code >= 51 && code <= 57) return ["Drizzle", "rain", "rain"];
  if (code >= 61 && code <= 67) return ["Rain", "rain", "rain"];
  if (code >= 71 && code <= 77) return ["Snow", "snow", "snow"];
  if (code >= 80 && code <= 82) return ["Rain showers", "rain", "rain"];
  if (code === 85 || code === 86) return ["Snow showers", "snow", "snow"];
  if (code >= 95) return ["Thunderstorm", "storm", "storm"];
  return ["Unknown", "cloud", "cloudy"];
}

function setStatus(msg, isError = false) {
  const el = $("status");
  el.textContent = msg;
  el.className = isError ? "error" : "";
  el.hidden = !msg;
}

async function findCity(query) {
  const res = await fetch(`${GEO_URL}?name=${encodeURIComponent(query)}&count=1&language=en`);
  if (!res.ok) throw new Error("The city search is unavailable. Please try again shortly.");
  const data = await res.json();
  if (!data.results?.length) throw new Error(`No results for "${query}". Check the spelling or try a nearby city.`);
  const r = data.results[0];
  return { name: [r.name, r.admin1, r.country].filter(Boolean).join(", "), lat: r.latitude, lon: r.longitude };
}

async function loadWeather() {
  setStatus("Loading forecast…");
  const params = new URLSearchParams({
    latitude: place.lat,
    longitude: place.lon,
    current: "temperature_2m,apparent_temperature,relative_humidity_2m,wind_speed_10m,weather_code,is_day",
    hourly: "temperature_2m,weather_code,is_day",
    daily: "weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max",
    temperature_unit: unit,
    wind_speed_unit: unit === "celsius" ? "kmh" : "mph",
    timezone: "auto",
    forecast_days: 7,
  });
  const res = await fetch(`${WX_URL}?${params}`);
  if (!res.ok) throw new Error("Could not load the forecast. Please try again.");
  render(await res.json());
  setStatus("");
}

function render(d) {
  const deg = unit === "celsius" ? "°C" : "°F";
  const windUnit = unit === "celsius" ? "km/h" : "mph";
  const c = d.current;
  const [label, ico, sky] = describe(c.weather_code, c.is_day);

  document.body.dataset.sky = sky;
  $("place").textContent = place.name;
  $("updated").textContent = "Updated " + new Date(c.time).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" }) + " local time";
  $("temp").textContent = `${Math.round(c.temperature_2m)}°`;
  $("desc").textContent = label;
  $("heroIcon").innerHTML = icon(ico);

  $("stats").innerHTML = [
    ["Feels like", `${Math.round(c.apparent_temperature)}${deg}`],
    ["Humidity", `${c.relative_humidity_2m}%`],
    ["Wind", `${Math.round(c.wind_speed_10m)} ${windUnit}`],
    ["Chance of rain today", `${d.daily.precipitation_probability_max[0] ?? 0}%`],
  ].map(([k, v]) => `<div class="stat"><span>${k}</span><strong>${v}</strong></div>`).join("");

  // Next 24 hours from the current hour
  const h = d.hourly;
  const start = Math.max(0, h.time.findIndex((t) => t >= c.time));
  $("hourly").innerHTML = h.time.slice(start, start + 24).map((t, i) => {
    const k = start + i;
    const hr = new Date(t).toLocaleTimeString([], { hour: "numeric" });
    return `<div class="hour"><small>${i === 0 ? "Now" : hr}</small>${icon(describe(h.weather_code[k], h.is_day[k])[1])}<b>${Math.round(h.temperature_2m[k])}°</b></div>`;
  }).join("");

  // 7-day forecast with a range bar scaled to the week's min/max
  const dd = d.daily;
  const wMin = Math.min(...dd.temperature_2m_min);
  const wMax = Math.max(...dd.temperature_2m_max);
  const span = Math.max(wMax - wMin, 1);
  $("daily").innerHTML = dd.time.map((t, i) => {
    const day = i === 0 ? "Today" : new Date(t + "T12:00").toLocaleDateString([], { weekday: "long" });
    const lo = dd.temperature_2m_min[i], hi = dd.temperature_2m_max[i];
    const left = ((lo - wMin) / span) * 100, width = ((hi - lo) / span) * 100;
    return `<li class="day"><span>${day}</span>${icon(describe(dd.weather_code[i])[1])}
      <span class="pop">${dd.precipitation_probability_max[i] ?? 0}%</span>
      <span class="range"><i>${Math.round(lo)}°</i><span class="bar"><em style="left:${left}%;width:${Math.max(width, 4)}%"></em></span><b>${Math.round(hi)}°</b></span></li>`;
  }).join("");

  $("weather").hidden = false;
}

async function run(task) {
  try { await task(); }
  catch (err) { setStatus(err.message || "Something went wrong.", true); }
}

$("search").addEventListener("submit", (e) => {
  e.preventDefault();
  run(async () => {
    setStatus("Searching…");
    place = await findCity($("city").value.trim());
    await loadWeather();
  });
});

$("locate").addEventListener("click", () => {
  if (!navigator.geolocation) return setStatus("Your browser doesn't support location. Search for a city instead.", true);
  setStatus("Finding your location…");
  navigator.geolocation.getCurrentPosition(
    (pos) => run(async () => {
      place = { name: "Your location", lat: pos.coords.latitude, lon: pos.coords.longitude };
      await loadWeather();
    }),
    () => setStatus("Location access is blocked. Allow it in your browser settings, or search for a city.", true)
  );
});

function setUnit(u) {
  unit = u;
  [["unitC", "celsius"], ["unitF", "fahrenheit"]].forEach(([id, v]) => {
    $(id).classList.toggle("active", u === v);
    $(id).setAttribute("aria-pressed", u === v);
  });
  if (place) run(loadWeather);
}
$("unitC").addEventListener("click", () => setUnit("celsius"));
$("unitF").addEventListener("click", () => setUnit("fahrenheit"));

// Default city on first load
run(async () => {
  place = await findCity("London");
  await loadWeather();
});

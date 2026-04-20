// =========================
// ELEMENTS
// =========================
const cityInput = document.getElementById("cityInput");
const searchBtn = document.getElementById("searchBtn");
const locationBtn = document.getElementById("locationBtn");
const weatherResult = document.getElementById("weatherResult");
const forecastContainer = document.getElementById("forecast");
const themeToggle = document.getElementById("themeToggle");

// =========================
// API
// =========================
const apiKey = "e9c829b384cced210f97bd61793e5158";

// =========================
// STATE
// =========================
let isLoading = false;

// =========================
// LOCAL STORAGE (LAST CITY)
// =========================
function saveLastCity(city) {
  localStorage.setItem("lastCity", city);
}

function getLastCity() {
  return localStorage.getItem("lastCity");
}

// =========================
// DARK MODE
// =========================
function toggleTheme() {
  document.body.classList.toggle("dark");

  const isDark = document.body.classList.contains("dark");
  localStorage.setItem("theme", isDark ? "dark" : "light");
}

function loadTheme() {
  const theme = localStorage.getItem("theme");
  if (theme === "dark") {
    document.body.classList.add("dark");
  }
}

// =========================
// LOCATION
// =========================
function requestLocationWeather() {
  if (!navigator.geolocation) {
    fallbackToDefault();
    return;
  }

  weatherResult.innerHTML = "<p>Getting your location...</p>";

  navigator.geolocation.getCurrentPosition(success, locationError, {
    timeout: 5000,
  });
}

function success(position) {
  const lat = position.coords.latitude;
  const lon = position.coords.longitude;

  getWeatherByCoords(lat, lon);
}

function locationError() {
  fallbackToDefault();
}

function fallbackToDefault() {
  const lastCity = getLastCity();
  getWeather(lastCity || "Espoo");
}

// =========================
// WEATHER BY COORDS
// =========================
async function getWeatherByCoords(lat, lon) {
  if (isLoading) return;
  isLoading = true;

  try {
    const url = `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${apiKey}&units=metric`;

    const res = await fetch(url);
    const data = await res.json();

    displayWeather(data);
    getForecast(data.name);
  } finally {
    isLoading = false;
  }
}

// =========================
// WEATHER BY CITY
// =========================
async function getWeather(city) {
  if (!city || isLoading) return;
  isLoading = true;

  try {
    weatherResult.innerHTML = "<p>Loading...</p>";

    const url = `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${apiKey}&units=metric`;

    const res = await fetch(url);
    const data = await res.json();

    if (res.status === 404) {
      throw new Error("City not found");
    }

    displayWeather(data);
    getForecast(city);
    saveLastCity(city);
  } catch (err) {
    weatherResult.innerHTML = `<p style="color:red;">${err.message}</p>`;
  } finally {
    isLoading = false;
  }
}

// =========================
// DISPLAY CURRENT WEATHER
// =========================
function displayWeather(data) {
  const temp = data.main.temp;
  const condition = data.weather[0].description;
  const city = data.name;
  const icon = data.weather[0].icon;

  applyWeatherAnimation(condition);

  weatherResult.innerHTML = `
    <h2>${city}</h2>
    <img src="https://openweathermap.org/img/wn/${icon}@2x.png" />
    <p>🌡️ ${temp}°C</p>
    <p>${condition}</p>
  `;
}

// =========================
// 5-DAY FORECAST
// =========================
async function getForecast(city) {
  const url = `https://api.openweathermap.org/data/2.5/forecast?q=${city}&appid=${apiKey}&units=metric`;

  const res = await fetch(url);
  const data = await res.json();

  const daily = data.list.filter(item => item.dt_txt.includes("12:00:00"));

  forecastContainer.innerHTML = "";

  daily.slice(0, 5).forEach(day => {
    const div = document.createElement("div");
    div.classList.add("forecast-card");

    div.innerHTML = `
      <p>${new Date(day.dt_txt).toDateString().slice(0, 10)}</p>
      <img src="https://openweathermap.org/img/wn/${day.weather[0].icon}.png" />
      <p>${day.main.temp}°C</p>
    `;

    forecastContainer.appendChild(div);
  });
}

// =========================
// WEATHER ANIMATIONS
// =========================
function applyWeatherAnimation(condition) {
  document.body.classList.remove("rain", "sun", "cloud");

  const c = condition.toLowerCase();

  if (c.includes("rain")) document.body.classList.add("rain");
  else if (c.includes("clear")) document.body.classList.add("sun");
  else document.body.classList.add("cloud");
}

// =========================
// EVENTS
// =========================
searchBtn.addEventListener("click", () => {
  const city = cityInput.value.trim();
  getWeather(city);
});

locationBtn.addEventListener("click", requestLocationWeather);

cityInput.addEventListener("keypress", (e) => {
  if (e.key === "Enter") searchBtn.click();
});

themeToggle.addEventListener("click", toggleTheme);

// =========================
// INIT
// =========================
window.addEventListener("load", () => {
  loadTheme();
  requestLocationWeather();
});
const getElement = (id) => document.getElementById(id);
const WEATHER_ICONS = {
0: "☀️",
1: "🌤️",
2: "⛅",
3: "☁️",

45: "🌫️",
48: "🌫️",

51: "🌦️",
53: "🌦️",
55: "🌧️",

61: "🌧️",
63: "🌧️",
65: "🌧️",

71: "🌨️",
73: "🌨️",
75: "🌨️",
77: "🌨️",

80: "🌦️",
81: "🌧️",
82: "🌧️",

85: "🌨️",
86: "🌨️",

95: "⛈️",
96: "⛈️",
99: "⛈️",
};
const WEATHER_DESCRIPTIONS = {
0: "Clear Sky",
1: "Mainly Clear",
2: "Partly Cloudy",
3: "Overcast",

45: "Fog",
48: "Rime Fog",

51: "Light Drizzle",
53: "Moderate Drizzle",
55: "Dense Drizzle",

61: "Slight Rain",
63: "Moderate Rain",
65: "Heavy Rain",

71: "Slight Snow",
73: "Moderate Snow",
75: "Heavy Snow",
77: "Snow Grains",

80: "Slight Rain Showers",
81: "Moderate Rain Showers",
82: "Violent Rain Showers",

85: "Slight Snow Showers",
86: "Heavy Snow Showers",

95: "Thunderstorm",
96: "Thunderstorm with Hail",
99: "Thunderstorm with Heavy Hail",
};
const getWeatherIcon = (code) => WEATHER_ICONS[code] || "🌤️";
const getWeatherText = (code) => WEATHER_DESCRIPTIONS[code] || "unknown";

async function fetchCityCoordinates(cityName) {
let response = await fetch(
    `https://geocoding-api.open-meteo.com/v1/search?name=${cityName}&count=1`
);
let data = await response.json();
if (!data.results) throw "city not found";
return data.results[0];
}

async function fetchWeatherData(latitude, longitude) {
let response = await fetch(
    `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&daily=weather_code,temperature_2m_max,temperature_2m_min&hourly=temperature_2m,weather_code&current=temperature_2m,relative_humidity_2m,apparent_temperature,wind_speed_10m,pressure_msl,weather_code&timezone=auto`
);
return response.json();
}

function displayCurrentWeather(location, weatherData) {
let current = weatherData.current;
getElement(
    "location"
).textContent = `${location.name},${location.country}`;
getElement("date").textContent = new Date().toDateString();
getElement("currentIcon").textContent = getWeatherIcon(
    current.weather_code
);
getElement("temperature").textContent =
    Math.round(current.temperature_2m) + "°C";
getElement("description").textContent = getWeatherText(
    current.weather_code
);
getElement("feelslike").textContent =
    Math.round(current.apparent_temperature) + "°C";
getElement("humidity").textContent = current.relative_humidity_2m + "%";
getElement("windspeed").textContent =
    Math.round(current.wind_speed_10m) + "km/h";
getElement("pressure").textContent =
    Math.round(current.pressure_msl) + "hPa";
}

function displayHourlyForecast(weatherData) {
getElement("hourlyForecast").innerHTML = "";
for (let i = 0; i < 24; i++) {
    getElement("hourlyForecast").innerHTML += `
    <div class="hourly-item">
        <div>${new Date(weatherData.hourly.time[i]).getHours()}:00</div>
        <div>${getWeatherIcon(weatherData.hourly.weather_code[i])}</div>
        <div>${Math.round(weatherData.hourly.temperature_2m[i])}°C</div>
        </div>
        `;
}
}
function displayDailyForecast(weatherData) {
getElement("daysForecast").innerHTML = "";
for (let i = 0; i < 7; i++) {
    getElement("daysForecast").innerHTML += `
    <div>
    <div>${
        i === 0
        ? "Today"
        : new Date(weatherData.daily.time[i]).toLocaleDateString("en", {
            weekday: "short",
            })
    }</div>
    <div>${getWeatherIcon(weatherData.daily.weather_code[i])}</div>
        <div>
        <span style="color:red">
            ${Math.round(weatherData.daily.temperature_2m_max[i])}°</span>
        <span style="color:blue">
            ${Math.round(weatherData.daily.temperature_2m_min[i])}°</span>
        </div>
    </div>
    `;
}
}
async function searchAndLoadweather() {
try {
    getElement("loading").style.display = "block";
    getElement("weatherContent").style.display = "none";
    getElement("errorMsg").style.display = "none";
    let cityName = getElement("cityInput").value.trim();
    let location = await fetchCityCoordinates(cityName);
    let weatherData = await fetchWeatherData(
    location.latitude,
    location.longitude
    );
    displayCurrentWeather(location, weatherData);
    displayHourlyForecast(weatherData);
    displayDailyForecast(weatherData);

    getElement("loading").style.display = "none";
    getElement("weatherContent").style.display = "block";
} catch (error) {
    getElement("loading").style.display = "none";
    getElement("errorMsg").textContent = error;
    getElement("errorMsg").style.display = "block";
}
}
getElement("cityInput").addEventListener(
"keypress",
(e) => e.key === "Enter" && searchAndLoadweather()
);

searchAndLoadweather(); 
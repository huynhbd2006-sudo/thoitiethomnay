/*==========================================================
    Weather Dashboard Ultimate
    CORE MODULE
==========================================================*/

"use strict";

/*==========================================================
CONFIG
==========================================================*/

const CONFIG = {
    apiKey: API_KEY,
    baseURL: APP_CONFIG.BASE_URL,
    geoURL: APP_CONFIG.GEO_URL,
    iconURL: APP_CONFIG.ICON_URL,
    units: APP_CONFIG.UNITS,
    lang: APP_CONFIG.LANGUAGE,
    defaultCity: APP_CONFIG.DEFAULT_CITY,
    refreshInterval: APP_CONFIG.REFRESH_INTERVAL
};

/*==========================================================
SELECTOR
==========================================================*/

const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => document.querySelectorAll(selector);

/*==========================================================
DOM CACHE
==========================================================*/

const DOM = {

    loading: $("#loading"),

    cityInput: $("#cityInput"),
    searchBtn: $("#searchBtn"),

    gpsBtn: $("#gpsBtn"),
    refreshBtn: $("#refreshBtn"),
    themeBtn: $("#themeBtn"),

    heroIcon: $("#heroIcon"),

    cityName: $("#cityName"),
    dateTime: $("#dateTime"),

    weatherIcon: $("#weatherIcon"),
    temp: $("#temp"),
    weatherDesc: $("#weatherDesc"),

    feelsLike: $("#feelsLike"),
    humidity: $("#humidity"),
    wind: $("#wind"),
    pressure: $("#pressure"),
    visibility: $("#visibility"),
    cloud: $("#cloud"),

    sunrise: $("#sunrise"),
    sunset: $("#sunset"),
    localTime: $("#localTime"),

    hourlyForecast: $("#hourlyForecast"),
    dailyForecast: $("#dailyForecast"),

    maxTemp: $("#maxTemp"),
    minTemp: $("#minTemp"),
    rainChance: $("#rainChance"),
    dewPoint: $("#dewPoint"),
    uvIndex: $("#uvIndex"),
    aqiValue: $("#aqiValue"),

    aqiNumber: $("#aqiNumber"),
    aqiStatus: $("#aqiStatus"),

    pm25: $("#pm25"),
    pm10: $("#pm10"),
    co: $("#co"),
    no2: $("#no2"),
    o3: $("#o3"),

    tempChart: $("#tempChart"),

    weatherMap: $("#weatherMap"),

    favoriteBtn: $("#favoriteBtn"),
    favoriteList: $("#favoriteList"),

    historyList: $("#historyList"),

    weatherFact: $("#weatherFact"),

    toast: $("#toast"),
    toastMessage: $("#toastMessage"),

    quickButtons: $$(".quick-btn")

};

/*==========================================================
APPLICATION STATE
==========================================================*/

const App = {

    city: CONFIG.defaultCity,

    lat: null,
    lon: null,

    current: null,
    forecast: null,
    air: null,

    chart: null,
    map: null,
    marker: null,

    favorites: [],
    history: [],

    darkMode: false

};

/*==========================================================
LOCAL STORAGE
==========================================================*/

function loadStorage() {

    App.favorites = JSON.parse(
        localStorage.getItem("weather_favorites") || "[]"
    );

    App.history = JSON.parse(
        localStorage.getItem("weather_history") || "[]"
    );

    App.darkMode =
        localStorage.getItem("weather_theme") === "dark";

}

function saveFavorites() {

    localStorage.setItem(
        "weather_favorites",
        JSON.stringify(App.favorites)
    );

}

function saveHistory() {

    localStorage.setItem(
        "weather_history",
        JSON.stringify(App.history)
    );

}

function saveTheme() {

    localStorage.setItem(
        "weather_theme",
        App.darkMode ? "dark" : "light"
    );

}

/*==========================================================
HELPER FUNCTIONS
==========================================================*/

function capitalize(text = "") {

    return text.charAt(0).toUpperCase() + text.slice(1);

}

function formatTemp(value) {

    return `${Math.round(value)}°C`;

}

function formatWind(value) {

    return `${value.toFixed(1)} m/s`;

}

function formatPressure(value) {

    return `${value} hPa`;

}

function formatVisibility(value) {

    return `${(value / 1000).toFixed(1)} km`;

}

function formatHumidity(value) {

    return `${value}%`;

}

function formatTime(unix) {

    return new Date(unix * 1000).toLocaleTimeString(
        "vi-VN",
        {
            hour: "2-digit",
            minute: "2-digit"
        }
    );

}

function formatDate() {

    return new Date().toLocaleDateString(
        "vi-VN",
        {
            weekday: "long",
            day: "numeric",
            month: "long",
            year: "numeric"
        }
    );

}

/*==========================================================
WEATHER FACT
==========================================================*/

const WEATHER_FACTS = [

    "☀ Chỉ số UV mạnh nhất từ 11h đến 14h.",

    "🌧 Sau cơn mưa lớn không khí thường sạch hơn.",

    "🌬 Gió trên 10 m/s được xem là khá mạnh.",

    "🌈 Cầu vồng luôn xuất hiện đối diện Mặt Trời.",

    "💧 Độ ẩm cao làm cơ thể cảm thấy nóng hơn.",

    "⚡ Một tia sét nóng hơn bề mặt Mặt Trời.",

    "🌊 Ven biển thường có gió mạnh hơn."

];

function randomFact() {

    const random = Math.floor(
        Math.random() * WEATHER_FACTS.length
    );

    DOM.weatherFact.textContent =
        WEATHER_FACTS[random];

}

/*==========================================================
THEME
==========================================================*/

function applyTheme() {

    document.body.classList.toggle(
        "dark",
        App.darkMode
    );

    saveTheme();

}

/*==========================================================
LOADING
==========================================================*/

function showLoading() {

    DOM.loading.classList.remove("hidden");

}

function hideLoading() {

    DOM.loading.classList.add("hidden");

}

/*==========================================================
TOAST
==========================================================*/

function showToast(message) {

    DOM.toastMessage.textContent = message;

    DOM.toast.classList.add("show");

    clearTimeout(showToast.timer);

    showToast.timer = setTimeout(() => {

        DOM.toast.classList.remove("show");

    }, 3000);

}

/*==========================================================
AQI LEVEL
==========================================================*/

const AQI_TEXT = {

    1: "Tốt",

    2: "Khá",

    3: "Trung bình",

    4: "Kém",

    5: "Rất kém"

};

/*==========================================================
INITIALIZE CORE
==========================================================*/

loadStorage();

applyTheme();

randomFact();/*==========================================================
    API MODULE
==========================================================*/

/*----------------------------------------------------------
FETCH JSON
----------------------------------------------------------*/

async function fetchJSON(url) {

    const response = await fetch(url);

    if (!response.ok) {

        throw new Error(`HTTP ${response.status}`);

    }

    return await response.json();

}

/*----------------------------------------------------------
GEOCODING
----------------------------------------------------------*/

async function getCoordinates(city) {

    const url =
        `${CONFIG.geoURL}/direct?q=${encodeURIComponent(city)}&limit=1&appid=${CONFIG.apiKey}`;

    const data = await fetchJSON(url);

    if (!data.length) {

        throw new Error("Không tìm thấy thành phố.");

    }

    return {

        name: data[0].name,

        country: data[0].country,

        lat: data[0].lat,

        lon: data[0].lon

    };

}

/*----------------------------------------------------------
CURRENT WEATHER
----------------------------------------------------------*/

async function getCurrentWeather(lat, lon) {

    const url =
        `${CONFIG.baseURL}/weather?lat=${lat}&lon=${lon}&appid=${CONFIG.apiKey}&units=${CONFIG.units}&lang=${CONFIG.lang}`;

    return await fetchJSON(url);

}

/*----------------------------------------------------------
5 DAY FORECAST
----------------------------------------------------------*/

async function getForecast(lat, lon) {

    const url =
        `${CONFIG.baseURL}/forecast?lat=${lat}&lon=${lon}&appid=${CONFIG.apiKey}&units=${CONFIG.units}&lang=${CONFIG.lang}`;

    return await fetchJSON(url);

}

/*----------------------------------------------------------
AIR QUALITY
----------------------------------------------------------*/

async function getAirQuality(lat, lon) {

    const url =
        `${CONFIG.baseURL}/air_pollution?lat=${lat}&lon=${lon}&appid=${CONFIG.apiKey}`;

    return await fetchJSON(url);

}

/*----------------------------------------------------------
LOAD WEATHER
----------------------------------------------------------*/

async function loadWeather(city = CONFIG.defaultCity) {

    try {

        showLoading();

        const location = await getCoordinates(city);

        App.city = location.name;

        App.lat = location.lat;

        App.lon = location.lon;

        const [

            current,

            forecast,

            air

        ] = await Promise.all([

            getCurrentWeather(App.lat, App.lon),

            getForecast(App.lat, App.lon),

            getAirQuality(App.lat, App.lon)

        ]);

        App.current = current;

        App.forecast = forecast;

        App.air = air;

        renderCurrent();

        renderHourly();

        renderDaily();

        renderHighlights();

        renderAQI();

        renderChart();

        renderMap();

        renderFavorites();

        renderHistory();

        showToast(`Đã cập nhật ${App.city}`);

    }

    catch (error) {

        console.error(error);

        showToast(error.message);

    }

    finally {

        hideLoading();

    }

}

/*----------------------------------------------------------
GPS
----------------------------------------------------------*/

function loadCurrentLocation() {

    if (!navigator.geolocation) {

        showToast("Trình duyệt không hỗ trợ GPS.");

        return;

    }

    showLoading();

    navigator.geolocation.getCurrentPosition(

        async (position) => {

            try {

                App.lat = position.coords.latitude;

                App.lon = position.coords.longitude;

                const [

                    current,

                    forecast,

                    air

                ] = await Promise.all([

                    getCurrentWeather(App.lat, App.lon),

                    getForecast(App.lat, App.lon),

                    getAirQuality(App.lat, App.lon)

                ]);

                App.current = current;

                App.forecast = forecast;

                App.air = air;

                App.city = current.name;

                renderCurrent();

                renderHourly();

                renderDaily();

                renderHighlights();

                renderAQI();

                renderChart();

                renderMap();

                renderFavorites();

                renderHistory();

                showToast("Đã lấy vị trí hiện tại.");

            }

            catch (error) {

                console.error(error);

                showToast(error.message);

            }

            finally {

                hideLoading();

            }

        },

        () => {

            hideLoading();

            showToast("Không thể lấy vị trí.");

        }

    );

}

/*----------------------------------------------------------
AUTO REFRESH
----------------------------------------------------------*/

function startAutoRefresh() {

    setInterval(() => {

        if (App.city) {

            loadWeather(App.city);

        }

    }, CONFIG.refreshInterval);

}/*==========================================================
    RENDER MODULE
==========================================================*/

/*----------------------------------------------------------
CURRENT WEATHER
----------------------------------------------------------*/

function renderCurrent() {

    if (!App.current) return;

    const weather = App.current.weather[0];

    DOM.cityName.textContent = App.current.name;

    DOM.dateTime.textContent = formatDate();

    DOM.temp.textContent = formatTemp(App.current.main.temp);

    DOM.weatherDesc.textContent =
        capitalize(weather.description);

    DOM.feelsLike.textContent =
        formatTemp(App.current.main.feels_like);

    DOM.humidity.textContent =
        formatHumidity(App.current.main.humidity);

    DOM.wind.textContent =
        formatWind(App.current.wind.speed);

    DOM.pressure.textContent =
        formatPressure(App.current.main.pressure);

    DOM.visibility.textContent =
        formatVisibility(App.current.visibility);

    DOM.cloud.textContent =
        `${App.current.clouds.all}%`;

    DOM.sunrise.textContent =
        formatTime(App.current.sys.sunrise);

    DOM.sunset.textContent =
        formatTime(App.current.sys.sunset);

    DOM.localTime.textContent =
        new Date().toLocaleTimeString(
            "vi-VN",
            {
                hour: "2-digit",
                minute: "2-digit"
            }
        );

    const icon =
        `${CONFIG.iconURL}${weather.icon}@4x.png`;

    DOM.weatherIcon.src = icon;

    DOM.heroIcon.src = icon;

}

/*----------------------------------------------------------
HOURLY FORECAST
----------------------------------------------------------*/

function renderHourly() {

    if (!App.forecast) return;

    DOM.hourlyForecast.innerHTML = "";

    App.forecast.list
        .slice(0, 8)
        .forEach(item => {

            DOM.hourlyForecast.innerHTML += `

            <div class="hour-card glass">

                <h4>

                    ${item.dt_txt.slice(11,16)}

                </h4>

                <img
                    src="${CONFIG.iconURL}${item.weather[0].icon}@2x.png">

                <h3>

                    ${Math.round(item.main.temp)}°

                </h3>

                <p>

                    ${item.weather[0].description}

                </p>

            </div>

            `;

        });

}

/*----------------------------------------------------------
DAILY FORECAST
----------------------------------------------------------*/

function renderDaily() {

    if (!App.forecast) return;

    DOM.dailyForecast.innerHTML = "";

    const days = {};

    App.forecast.list.forEach(item => {

        const key = item.dt_txt.split(" ")[0];

        if (!days[key]) {

            days[key] = item;

        }

    });

    Object.values(days)
        .slice(0,7)
        .forEach(day => {

            DOM.dailyForecast.innerHTML += `

            <div class="day-card glass">

                <h3>

                    ${new Date(day.dt * 1000)
                        .toLocaleDateString(
                            "vi-VN",
                            { weekday:"long" })}

                </h3>

                <img
                    src="${CONFIG.iconURL}${day.weather[0].icon}@2x.png">

                <h2>

                    ${Math.round(day.main.temp)}°

                </h2>

                <p>

                    ${capitalize(day.weather[0].description)}

                </p>

            </div>

            `;

        });

}

/*----------------------------------------------------------
WEATHER HIGHLIGHTS
----------------------------------------------------------*/

function renderHighlights() {

    if (!App.current) return;

    DOM.maxTemp.textContent =
        formatTemp(App.current.main.temp_max);

    DOM.minTemp.textContent =
        formatTemp(App.current.main.temp_min);

    DOM.rainChance.textContent =

        App.forecast.list[0].pop
            ? `${Math.round(App.forecast.list[0].pop * 100)}%`
            : "0%";

    DOM.dewPoint.textContent =

        `${Math.round(
            App.current.main.temp -
            ((100 - App.current.main.humidity) / 5)
        )}°C`;

    DOM.uvIndex.textContent =
        "--";

    DOM.aqiValue.textContent =
        AQI_TEXT[
            App.air.list[0].main.aqi
        ];

}

/*----------------------------------------------------------
AQI
----------------------------------------------------------*/

function renderAQI() {

    if (!App.air) return;

    const air = App.air.list[0];

    DOM.aqiNumber.textContent =
        air.main.aqi;

    DOM.aqiStatus.textContent =
        AQI_TEXT[air.main.aqi];

    DOM.pm25.textContent =
        `${air.components.pm2_5.toFixed(1)} μg/m³`;

    DOM.pm10.textContent =
        `${air.components.pm10.toFixed(1)} μg/m³`;

    DOM.co.textContent =
        `${air.components.co.toFixed(0)}`;

    DOM.no2.textContent =
        `${air.components.no2.toFixed(1)}`;

    DOM.o3.textContent =
        `${air.components.o3.toFixed(1)}`;

}/*==========================================================
    CHART MODULE
==========================================================*/

/*----------------------------------------------------------
DESTROY CHART
----------------------------------------------------------*/

function destroyChart() {

    if (App.chart) {

        App.chart.destroy();

        App.chart = null;

    }

}

/*----------------------------------------------------------
PREPARE DATA
----------------------------------------------------------*/

function getChartData() {

    if (!App.forecast) return null;

    const labels = [];

    const temperatures = [];

    const feelsLike = [];

    App.forecast.list
        .slice(0, 8)
        .forEach(item => {

            labels.push(item.dt_txt.slice(11, 16));

            temperatures.push(

                Math.round(item.main.temp)

            );

            feelsLike.push(

                Math.round(item.main.feels_like)

            );

        });

    return {

        labels,

        temperatures,

        feelsLike

    };

}

/*----------------------------------------------------------
RENDER CHART
----------------------------------------------------------*/

function renderChart() {

    if (!DOM.tempChart) return;

    if (!App.forecast) return;

    const chartData = getChartData();

    if (!chartData) return;

    destroyChart();

    const ctx = DOM.tempChart.getContext("2d");

    App.chart = new Chart(ctx, {

        type: "line",

        data: {

            labels: chartData.labels,

            datasets: [

                {

                    label: "Nhiệt độ",

                    data: chartData.temperatures,

                    borderColor: "#3b82f6",

                    backgroundColor: "rgba(59,130,246,.15)",

                    borderWidth: 3,

                    fill: true,

                    tension: .4,

                    pointRadius: 4,

                    pointHoverRadius: 6

                },

                {

                    label: "Cảm giác",

                    data: chartData.feelsLike,

                    borderColor: "#f97316",

                    backgroundColor: "rgba(249,115,22,.1)",

                    borderWidth: 2,

                    borderDash: [6,6],

                    fill: false,

                    tension: .4,

                    pointRadius: 3

                }

            ]

        },

        options: {

            responsive: true,

            maintainAspectRatio: false,

            interaction: {

                intersect: false,

                mode: "index"

            },

            plugins: {

                legend: {

                    display: true,

                    position: "top"

                }

            },

            scales: {

                y: {

                    beginAtZero: false,

                    ticks: {

                        callback(value) {

                            return value + "°";

                        }

                    }

                }

            }

        }

    });

}

/*----------------------------------------------------------
UPDATE CHART
----------------------------------------------------------*/

function refreshChart() {

    if (!App.chart) {

        renderChart();

        return;

    }

    const data = getChartData();

    App.chart.data.labels = data.labels;

    App.chart.data.datasets[0].data =

        data.temperatures;

    App.chart.data.datasets[1].data =

        data.feelsLike;

    App.chart.update();

}/*==========================================================
    LEAFLET MAP MODULE
==========================================================*/

/*----------------------------------------------------------
INIT MAP
----------------------------------------------------------*/

function initMap() {

    if (!DOM.weatherMap) return;

    if (App.map) return;

    App.map = L.map(DOM.weatherMap, {

        zoomControl: true,

        attributionControl: true

    });

    L.tileLayer(

        "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",

        {

            maxZoom: 19,

            attribution: "&copy; OpenStreetMap"

        }

    ).addTo(App.map);

}
/*----------------------------------------------------------
CREATE MARKER
----------------------------------------------------------*/

function renderMap() {

    if (!DOM.weatherMap) return;

    if (!App.map) {

        initMap();

    }

    if (App.lat == null || App.lon == null) return;

    if (App.marker) {

        App.map.removeLayer(App.marker);

    }

    App.marker = L.marker([App.lat, App.lon]).addTo(App.map);

    App.marker.bindPopup(App.city);

    App.map.setView([App.lat, App.lon], 11);

}
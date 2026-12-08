
// ==========================================
// 1. SELECT HTML ELEMENTS
// ==========================================

const cityInput = document.querySelector("#city-input");
const searchBtn = document.querySelector("#search-btn");

const loading = document.querySelector("#loading");
const errorMessage = document.querySelector("#error-message");
const weatherContainer = document.querySelector("#weather-container");

const cityName = document.querySelector("#city-name");
const temperature = document.querySelector("#temperature");
const weatherCondition = document.querySelector("#weather-condition");
const humidity = document.querySelector("#humidity");
const windSpeed = document.querySelector("#wind-speed");


// ==========================================
// 2. CONVERT WEATHER CODE INTO DESCRIPTION
// ==========================================

function getWeatherDescription(code) {

    const weatherCodes = {
        0: "Clear Sky",
        1: "Mainly Clear",
        2: "Partly Cloudy",
        3: "Overcast",
        45: "Foggy",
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
        80: "Rain Showers",
        81: "Moderate Rain Showers",
        82: "Violent Rain Showers",
        95: "Thunderstorm",
        96: "Thunderstorm with Hail",
        99: "Heavy Thunderstorm with Hail"
    };

    return weatherCodes[code] ?? "Unknown Weather";
}


// ==========================================
// 3. MAIN SEARCH WEATHER FUNCTION
// ==========================================

async function searchWeather() {

    // Get city name from input
    const city = cityInput.value.trim();

    // Check empty input
    if (city === "") {
        errorMessage.textContent = "Please enter a city name";
        weatherContainer.hidden = true;
        return;
    }

    // Reset previous messages
    errorMessage.textContent = "";
    loading.textContent = "Searching...";
    weatherContainer.hidden = true;
    searchBtn.disabled = true;

    try {

        // ==================================
        // 4. FIRST API: GEOCODING
        // City name -> Coordinates
        // ==================================

        const geoUrl = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=en&format=json`;

        const geoResponse = await fetch(geoUrl);

        if (!geoResponse.ok) {
            throw new Error("Unable to search for city");
        }

        const geoData = await geoResponse.json();

        // Check whether city exists
        if (!geoData.results || geoData.results.length === 0) {
            throw new Error("City not found. Try another city.");
        }

        // Get first matching location
        const location = geoData.results[0];

        const latitude = location.latitude;
        const longitude = location.longitude;


        // ==================================
        // 5. SECOND API: WEATHER
        // Coordinates -> Weather information
        // ==================================

        const weatherUrl = `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,wind_speed_10m,weather_code`;

        const weatherResponse = await fetch(weatherUrl);

        if (!weatherResponse.ok) {
            throw new Error("Unable to fetch weather data");
        }

        const weatherData = await weatherResponse.json();


        // ==================================
        // 6. EXTRACT WEATHER VALUES
        // ==================================

        const current = weatherData.current;

        const temp = current.temperature_2m;
        const humidityValue = current.relative_humidity_2m;
        const wind = current.wind_speed_10m;
        const code = current.weather_code;

        const description = getWeatherDescription(code);


        // ==================================
        // 7. DISPLAY DATA ON WEBPAGE
        // ==================================

        cityName.textContent =
            `${location.name}, ${location.country}`;

        temperature.textContent = `${temp} °C`;

        weatherCondition.textContent = description;

        humidity.textContent = `${humidityValue}%`;

        windSpeed.textContent = `${wind} km/h`;

        // Show weather container
        weatherContainer.hidden = false;


    } catch (error) {

        // Display error message
        errorMessage.textContent = error.message;

    } finally {

        // Runs whether request succeeds or fails
        loading.textContent = "";
        searchBtn.disabled = false;

    }
}


// ==========================================
// 8. EVENT LISTENERS
// ==========================================

// Search button click
searchBtn.addEventListener("click", searchWeather);

// Search when Enter is pressed
cityInput.addEventListener("keydown", (event) => {

    if (event.key === "Enter") {
        searchWeather();
    }

});

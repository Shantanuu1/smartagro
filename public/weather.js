// 🌍 Region-wise crops
const regionProfile = {
  "pune": { crops: ["Wheat", "Maize", "Soybean", "Onion", "Jowar"] },
  "manchar": { crops: ["Jowar", "Bajra", "Onion", "Maize"] },
  "marathwada": { crops: ["Jowar", "Bajra", "Tur", "Moong"] },
  "jaipur": { crops: ["Bajra", "Mustard", "Jowar"] },
  "ludhiana": { crops: ["Wheat", "Rice", "Sugarcane"] },
  "default": { crops: ["Seasonal Vegetables", "Fodder Crops"] }
};

// Detect region
function getRegionData(location) {
  const loc = location.toLowerCase();
  for (let key in regionProfile) {
    if (loc.includes(key)) return regionProfile[key];
  }
  return regionProfile.default;
}

// 🌾 Crop logic (SAFE + FALLBACK)
function getCropSuggestions(avgTemp, totalRain, regionData) {

  let result = [];

  let rainType =
    totalRain < 20 ? "low" :
    totalRain <= 60 ? "medium" : "high";

  let tempType =
    avgTemp < 15 ? "cold" :
    avgTemp <= 25 ? "moderate" :
    avgTemp <= 32 ? "hot" : "very_hot";

  regionData.crops.forEach(crop => {

    if (tempType === "cold") result.push(crop);

    if (tempType === "moderate") result.push(crop);

    if (tempType === "hot" && rainType !== "low") result.push(crop);

    if (tempType === "very_hot" && rainType === "low") {
      if (["Bajra", "Jowar", "Tur", "Moong"].includes(crop))
        result.push(crop);
    }
  });

  // 🔥 FALLBACK (IMPORTANT)
  if (result.length === 0) {
    result = regionData.crops;
  }

  return [...new Set(result)].slice(0, 5);
}

// ================= MAIN FUNCTION =================
function getWeather() {

  const location = document.getElementById("locationInput").value;
  const status = document.getElementById("status");
  const output = document.getElementById("output");
  const cropList = document.getElementById("cropSuggestion");

  if (!location.trim()) {
    status.textContent = "Please enter a location";
    return;
  }

  status.textContent = "Finding location...";
  output.innerHTML = "";
  cropList.innerHTML = "";

  const geoURL =
    "https://geocoding-api.open-meteo.com/v1/search?name=" +
    encodeURIComponent(location) + "&count=1";

  fetch(geoURL)
    .then(res => res.json())
    .then(geoData => {

      if (!geoData.results || geoData.results.length === 0) {
        status.textContent = "Location not found";
        throw new Error("Invalid location");
      }

      const lat = geoData.results[0].latitude;
      const lon = geoData.results[0].longitude;

      status.textContent = "Loading forecast...";

      const weatherURL =
        "https://api.open-meteo.com/v1/forecast" +
        "?latitude=" + lat +
        "&longitude=" + lon +
        "&daily=temperature_2m_max,temperature_2m_min,precipitation_sum" +
        "&forecast_days=16&timezone=Asia/Kolkata";

      return fetch(weatherURL);
    })
    .then(res => res.json())
    .then(data => {

      if (!data.daily) {
        status.textContent = "Weather data unavailable";
        return;
      }

      status.textContent = "Forecast loaded";

      const d = data.daily;
      let totalTemp = 0;
      let totalRain = 0;
      let days = 0;

      for (let i = 1; i < d.time.length; i++) {

        totalTemp += d.temperature_2m_max[i];
        totalRain += d.precipitation_sum[i];
        days++;

        output.innerHTML += `
          <div class="card">
            <strong>${d.time[i]}</strong><br><br>
            🌡 Max: ${d.temperature_2m_max[i]} °C<br>
            🌡 Min: ${d.temperature_2m_min[i]} °C<br>
            🌧 Rain: ${d.precipitation_sum[i]} mm
          </div>
        `;
      }

      const avgTemp = totalTemp / days;

      const regionData = getRegionData(location);
      const crops = getCropSuggestions(avgTemp, totalRain, regionData);

      crops.forEach(crop => {
        cropList.innerHTML += `<li>${crop}</li>`;
      });
    })
    .catch(err => {
      console.error(err);
      status.textContent = "Error loading weather data";
    });
}
function openMenu() {
    document.querySelector('.nav-links').classList.add('active');
    document.querySelector('.menu-toggle').style.display = 'none';
}
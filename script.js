const apiKey = "f8501038ac080f05587f2b6f8e15e624";
let chart;

// 🌦️ GET WEATHER
async function getWeather() {
  let city = document.getElementById("city").value.trim();

  if (city === "") {
    showPopup("⚠️ Please enter city name");
    return;
  }

  let url = `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${apiKey}`;

  try {
    let res = await fetch(url);
    let data = await res.json();

    if (data.cod != 200) {
      showPopup("❌ City not found");
      return;
    }

    showWeather(data);

  } catch (err) {
    showPopup("⚠️ Error fetching data");
  }
}

// 📍 LOCATION
function getLocation() {
  navigator.geolocation.getCurrentPosition(async (pos) => {

    let lat = pos.coords.latitude;
    let lon = pos.coords.longitude;

    let url = `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${apiKey}`;

    let res = await fetch(url);
    let data = await res.json();

    showWeather(data);
  });
}

// 🌟 MAIN DISPLAY
function showWeather(data) {

  let temp = data.main.temp - 273.15;
  let humidity = data.main.humidity;
  let wind = data.wind.speed;
  let condition = data.weather[0].main.toLowerCase();

// 🔥 CALL ANIMATION
updateAnimation(condition);

  // 🌈 Emoji
  let emoji = "🌦️";
  if (condition.includes("clear")) emoji = "☀️";
  else if (condition.includes("cloud")) emoji = "☁️";
  else if (condition.includes("rain")) emoji = "🌧️";
  else if (condition.includes("haze")) emoji = "🌫️";
  else if (condition.includes("snow")) emoji = "❄️";

  // 📊 Display
  document.getElementById("city-name").innerText = "📍 " + data.name;
  document.getElementById("temp").innerText = "🌡️ " + temp.toFixed(2) + " °C";
  document.getElementById("humidity").innerText = "💧 " + humidity + "%";
  document.getElementById("wind").innerText = "💨 " + wind + " m/s";
  document.getElementById("condition").innerText = emoji + " " + condition;

  // 💾 Save
  localStorage.setItem("city", data.name);
  localStorage.setItem("temp", temp);
  localStorage.setItem("humidity", humidity);
  localStorage.setItem("wind", wind);
  localStorage.setItem("condition", condition);

  // 📊 Graph
  if (chart) chart.destroy();

  chart = new Chart(document.getElementById("chart"), {
    type: 'line',
    data: {
      labels: ["Day1","Day2","Day3","Day4","Day5"],
      datasets: [{
        label: "Temperature",
        data: [temp, temp+2, temp-1, temp+3, temp],
        borderWidth: 2
      }]
    }
  });

  // 🚨 AUTO ALERT BASED ON WEATHER
  generateAlert(temp, humidity, wind, condition);
  updateAnimation(condition);
  
}

// 🚨 SMART ALERT SYSTEM
function generateAlert(temp, humidity, wind, condition) {

  let msg = "";

  // 🎯 PRIORITY BASED (only ONE alert)

  if (condition.includes("rain")) {
    msg = "🌧️ Heavy Rain Alert";
  }
  else if (temp > 30) {
    msg = "🔥 Heatwave Alert";
  }
  else if (temp < 8) {
    msg = "❄️ Frost Alert";
  }
  else if (wind > 12) {
    msg = "🌪️ Strong Wind Alert";
  }

  // 👉 ONLY show if alert exists
  if (msg !== "") {
    showPopup(msg);
  }
}

// 🚨 TEST BUTTON → POPUP
function testAlert() {

  // 👉 Sirf ONE condition test karo
  let temp = 28;
  let humidity = 80;
  let wind = 5;
  let condition = "rain";

  generateAlert(temp, humidity, wind, condition);
}

// 💬 CUSTOM POPUP (IMPORTANT 🔥)
function showPopup(message) {

  let popup = document.createElement("div");
  popup.className = "custom-popup";
  popup.innerText = message;

  document.body.appendChild(popup);

  setTimeout(() => {
    popup.remove();
  }, 5000);
}

// ➡️ NEXT PAGE
function goToAdvisory() {
  if (!localStorage.getItem("temp")) {
    showPopup("⚠️ Search weather first");
    return;
  }

  window.location.href = "agriculture.html";
}

function sendMessage() {
  let input = document.getElementById("chat-input");
  let msg = input.value.toLowerCase();

  if (msg === "") return;

  let chatBody = document.getElementById("chat-body");

  // 👤 User message
  chatBody.innerHTML += "<p><b>You:</b> " + msg + "</p>";

  let reply = "";

  let temp = parseFloat(localStorage.getItem("temp"));
  let humidity = parseFloat(localStorage.getItem("humidity"));
  let condition = localStorage.getItem("condition");

  // 🤖 BOT LOGIC
  if (msg.includes("crop")) {
    if (condition.includes("rain")) reply = "🌱 Rice is suitable";
    else if (temp > 30) reply = "🌽 Corn is suitable";
    else reply = "🌾 Wheat is suitable";
  }
  else if (msg.includes("irrigation")) {
    if (condition.includes("rain")) reply = "💧 No irrigation needed";
    else if (humidity < 40) reply = "💧 Increase watering";
    else reply = "💧 Normal watering is fine";
  }
  else if (msg.includes("weather")) {
    reply = `🌡️ Temp: ${temp.toFixed(1)}°C, 💧 Humidity: ${humidity}%`;
  }
  else {
    reply = "🤖 Ask about crop, irrigation, or weather";
  }

  // 🤖 Bot reply
  chatBody.innerHTML += "<p><b>Bot:</b> " + reply + "</p>";

  input.value = "";
}

function openChat() {
  let temp = localStorage.getItem("temp");

  if (!temp) {
    showPopup("⚠️ Pehle weather search karo");
    return;
  }

  window.location.href = "chat.html";
}

function updateAnimation(condition) {
  const container = document.getElementById("weather-animation");
  container.innerHTML = "";

  condition = condition.toLowerCase(); // 🔥 IMPORTANT

  // ☀️ SUNNY
  if (condition.includes("clear")) {
    let sun = document.createElement("div");
    sun.className = "sun";
    container.appendChild(sun);
  }

  // ☁️ CLOUDS
  if (condition.includes("cloud")) {
    for (let i = 0; i < 3; i++) {
      let cloud = document.createElement("div");
      cloud.className = "cloud";
      cloud.style.top = (50 + i * 60) + "px";
      cloud.style.animationDuration = (20 + i * 5) + "s";
      container.appendChild(cloud);
    }
  }

  // 🌧️ RAIN
  if (condition.includes("rain")) {
    for (let i = 0; i < 60; i++) {
      let drop = document.createElement("div");
      drop.className = "rain";
      drop.style.left = Math.random() * 100 + "vw";
      drop.style.animationDuration = (0.3 + Math.random()) + "s";
      container.appendChild(drop);
    }
  }
}

updateAnimation("rain");
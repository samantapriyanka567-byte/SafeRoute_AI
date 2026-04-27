var map = L.map('map').setView([22.5726, 88.3639], 13);

L.tileLayer('https://{s}.tile.openstreetmap.fr/hot/{z}/{x}/{y}.png').addTo(map);

let currentMarker, vehicleMarker, routeLine;
let routeStatus = "";
let safetyScore = 0;

let tollCost = 0;
let tollCount = 0;
let trafficLevel = 0;

// 🌙 NIGHT MODE
function applyNightMode() {
  let hour = new Date().getHours();
  if (hour >= 18 || hour <= 5) {
    document.body.classList.add("night");
    return true;
  } else {
    document.body.classList.remove("night");
    return false;
  }
}

// 📍 LOCATION
function getLocation() {
  navigator.geolocation.getCurrentPosition(pos => {
    let lat = pos.coords.latitude;
    let lng = pos.coords.longitude;

    if (currentMarker) map.removeLayer(currentMarker);

    currentMarker = L.marker([lat, lng]).addTo(map)
      .bindPopup("📍 You").openPopup();

    map.setView([lat, lng], 15);
  });
}

// 🎯 DESTINATION (🔥 LONG DISTANCE 20–50 KM)
function setDestination() {
  if (!currentMarker) return alert("Select location first");

  let start = currentMarker.getLatLng();

  let distanceKm = 20 + Math.random() * 30; // ✅ UPDATED

  let delta = distanceKm / 111;
  let angle = Math.random() * 2 * Math.PI;

  let destLat = start.lat + delta * Math.cos(angle);
  let destLng = start.lng + delta * Math.sin(angle);

  createRoute(start, destLat, destLng);
}

// 🚧 TOLL CALCULATION
function calculateToll(distance, avoid) {

  if (avoid) {
    tollCount = Math.floor(Math.random()*2);
    tollCost = tollCount * 30;
    return { count: tollCount, cost: tollCost };
  }

  tollCount = Math.max(1, Math.floor(distance / 6));
  tollCost = 0;

  for (let i = 0; i < tollCount; i++) {
    tollCost += 60 + Math.floor(distance * 2);
  }

  return { count: tollCount, cost: tollCost };
}

// 🛑 ADD TOLL BOOTH
function addTollBooth(pos) {
  L.marker(pos, {
    icon: L.divIcon({ html: "🛑" })
  }).addTo(map).bindPopup("💰 Toll Booth");
}

// 🛣️ ROUTE
function createRoute(start, destLat, destLng) {

  let path = [];

  for (let i=0;i<=60;i++) {
    let lat = start.lat + (destLat-start.lat)*(i/60);
    let lng = start.lng + (destLng-start.lng)*(i/60);

    lat += Math.sin(i/5)*0.0005;
    path.push([lat,lng]);
  }

  if (routeLine) map.removeLayer(routeLine);

  // 🚦 TRAFFIC
  trafficLevel = Math.random();
  let color = "green";
  if (trafficLevel > 0.7) color = "red";
  else if (trafficLevel > 0.4) color = "orange";

  routeLine = L.polyline(path,{color:color, weight:5}).addTo(map);

  addTrafficSignal(path[20]);
  addTrafficSignal(path[40]);

  addLiveVehicle(path);
  addLiveVehicle([...path].reverse());

  simulateMovement(path);

  let dist = map.distance(path[0], path[60])/1000;

  let speed = 40 + Math.random()*20;
  if (trafficLevel > 0.7) speed -= 20;
  else if (trafficLevel > 0.4) speed -= 10;

  let time = (dist / speed) * 60;

  let isNight = applyNightMode();

  let avoid = document.getElementById("avoidToll").checked;

  let tollData = calculateToll(dist, avoid);

  // 🚫 AVOID TOLL → LONGER ROUTE
  if (avoid) {
    dist += 2 + Math.random()*3;
    time += 5 + Math.random()*5;
  }

  // ⏱️ TOLL DELAY
  let tollDelay = tollCount * (2 + Math.random()*3);
  time += tollDelay;

  safetyScore = calculateSafety(dist, isNight);

  let suggestion = getSuggestion(safetyScore);

  // 🛑 RANDOM TOLL POSITIONS
  let tollPositions = [];

  for (let i = 5; i < path.length; i += Math.floor(10 + Math.random()*15)) {
    tollPositions.push(path[i]);
  }

  tollPositions.forEach(pos => {
    if (!avoid) addTollBooth(pos);
  });

  routeStatus = `
    Distance: ${dist.toFixed(2)} km 
    | Time: ${time.toFixed(0)} min 
    | Traffic: ${color.toUpperCase()}
    | Safety: ${safetyScore}%
    | Toll: ₹${tollData.cost} (${tollData.count} booths)
    | ${suggestion}
    ${avoid ? "| 🚫 Longer route (No Toll)" : ""}
    ${isNight ? "| 🌙 Night Risk Increased" : ""}
  `;

  document.getElementById("routeSafety").innerText = routeStatus;
}

// 🔐 SAFETY
function calculateSafety(distance, isNight) {
  let base = 100;
  let traffic = Math.random()*30;
  let crime = Math.random()*40;
  let nightPenalty = isNight ? 20 : 0;

  let score = base - traffic - crime - nightPenalty - (tollCount * 1.5);

  return Math.max(10, Math.round(score));
}

// 🧠 SUGGESTION
function getSuggestion(score) {
  if (score > 70) return "🟢 Safe Route";
  if (score > 40) return "🟡 Moderate Risk";
  return "🔴 High Risk - Choose Alternative";
}

// 🚗 MOVEMENT
function simulateMovement(path) {
  if (vehicleMarker) map.removeLayer(vehicleMarker);

  let i = 0;

  vehicleMarker = L.marker(path[0], {
    icon: L.divIcon({ html: "🚗" })
  }).addTo(map);

  let interval = setInterval(() => {

    vehicleMarker.setLatLng(path[i]);

    if (i % 15 === 0) {
      triggerEvent(path[i]);
      showWarning(path[i]);
    }

    i++;

    if (i >= path.length) {
      clearInterval(interval);
      vehicleMarker.bindPopup("✅ Arrived").openPopup();
    }

  }, 120);
}

// 🚦 SIGNAL
function addTrafficSignal(pos) {
  let state = "red";

  let signal = L.marker(pos, {
    icon: L.divIcon({ html: "🔴" })
  }).addTo(map);

  setInterval(() => {
    state = state === "red" ? "green" : state === "green" ? "yellow" : "red";
    signal.setIcon(L.divIcon({ html: state === "red" ? "🔴" : state === "green" ? "🟢" : "🟡" }));
  }, 2000);
}

// 🚗 LIVE VEHICLE
function addLiveVehicle(path) {
  let marker = L.marker(path[0], {
    icon: L.divIcon({ html: "🚙" })
  }).addTo(map);

  let i = 0;

  let interval = setInterval(() => {
    marker.setLatLng(path[i]);
    i++;

    if (i >= path.length) {
      clearInterval(interval);
      map.removeLayer(marker);
    }
  }, 150);
}

// 🚨 EVENTS
function triggerEvent(pos) {
  let events = [
    {text:"🚦 Traffic Signal Ahead", color:"orange"},
    {text:"⚠️ Low Visibility Zone", color:"yellow"},
    {text:"👮 Police Checkpoint", color:"blue"},
    {text:"🚧 Road Construction", color:"red"}
  ];

  let e = events[Math.floor(Math.random()*events.length)];

  L.circle(pos,{ radius:70, color:e.color, fillOpacity:0.2 })
    .addTo(map).bindPopup(e.text);

  let li = document.createElement("li");
  li.innerText = e.text;
  document.getElementById("alerts").prepend(li);
}

// ⚠️ WARNING
function showWarning(pos) {
  let warnings = [
    "⚠️ Slow down – risk detected",
    "🚧 Construction ahead",
    "🚦 Signal approaching",
    "👮 Checkpoint ahead"
  ];

  let msg = warnings[Math.floor(Math.random()*warnings.length)];

  L.popup().setLatLng(pos).setContent(`<b>${msg}</b>`).openOn(map);
}

// 📍 NEARBY PLACES
function showNearbyPlaces() {
  if (!currentMarker) return alert("Select location first");

  let pos = currentMarker.getLatLng();

  let places = [
    {name:"⛽ Petrol Pump", icon:"⛽"},
    {name:"🏥 Hospital", icon:"🏥"},
    {name:"🍴 Restaurant", icon:"🍴"},
    {name:"🏧 ATM", icon:"🏧"}
  ];

  places.forEach(p => {
    let lat = pos.lat + (Math.random()*0.01 - 0.005);
    let lng = pos.lng + (Math.random()*0.01 - 0.005);

    L.marker([lat,lng], {
      icon: L.divIcon({ html: p.icon })
    }).addTo(map).bindPopup(p.name);
  });
}

// 🎤 VOICE
function startVoice() {
  let recognition = new (window.SpeechRecognition || window.webkitSpeechRecognition)();
  recognition.start();

  recognition.onresult = function(event) {
    let text = event.results[0][0].transcript;
    document.getElementById("destinationInput").value = text;

    speak("Finding safest route to " + text);
    setDestination();
  }
}

// 🔊 SPEAK
function speak(msg) {
  let speech = new SpeechSynthesisUtterance(msg);
  speech.lang = "en-US";
  window.speechSynthesis.speak(speech);
}

// 🤖 CHAT
function sendMessage() {
  let input = document.getElementById("chatInput");
  let text = input.value.toLowerCase().trim();
  if (!text) return;

  let chat = document.getElementById("chatBox");
  chat.innerHTML += `<p>🧑 ${text}</p>`;

  let reply = "";

  if (text.includes("safe")) {
    reply = `🛡️ Safety Score: ${safetyScore}%`;
  }
  else if (text.includes("risk")) {
    reply = getSuggestion(safetyScore);
  }
  else if (text.includes("status")) {
    reply = routeStatus;
  }
  else if (text.includes("toll")) {
    reply = `💰 Toll: ₹${tollCost}`;
  }
  else if (text.includes("traffic")) {
    reply = `🚦 Traffic: ${
      trafficLevel > 0.7 ? "High" :
      trafficLevel > 0.4 ? "Medium" : "Low"
    }`;
  }

  // ROAD CONDITION ADDED
  else if (text.includes("road") || text.includes("condition")) {
    if (trafficLevel > 0.7) {
      reply = "🚗 Road condition is heavy traffic. Expect delays.";
    } 
    else if (trafficLevel > 0.4) {
      reply = "🚗 Road is moderately busy.";
    } 
    else {
      reply = "🚗 Road is clear and smooth.";
    }
  }

  //  DEFAULT RESPONSE 
  else {
    reply = "🤖 Ask about traffic, safety, toll or road condition.";
  }

  setTimeout(()=>{
    chat.innerHTML += `<p>${reply}</p>`;
    chat.scrollTop = chat.scrollHeight;
  },1000);

  input.value = "";
}
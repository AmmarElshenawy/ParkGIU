var GIU_LAT = 30.0215;
var GIU_LON = 31.7465;
var BUFFER_MINUTES = 10;
var AREAS = {
  "New Cairo": [30.0074, 31.4913],
  "Nasr City": [30.0561, 31.3300],
  "Heliopolis": [30.0911, 31.3225],
  "Maadi": [29.9602, 31.2569],
  "Zamalek": [30.0626, 31.2197],
  "Downtown Cairo": [30.0444, 31.2357],
  "Giza": [30.0131, 31.2089],
  "Shorouk": [30.1200, 31.6200],
  "Madinaty": [30.1060, 31.6450],
  "El Rehab": [30.0600, 31.4900],
  "6th of October": [29.9285, 30.9188]
};

var areaInput = document.getElementById("area");
var timeInput = document.getElementById("classTime");
var message = document.getElementById("msg");
var resultBox = document.getElementById("result");
var modal = document.getElementById("modal");

var areaNames = Object.keys(AREAS);
var listBox = document.getElementById("areaList");
var arrowButton = document.getElementById("areaBtn");

function matchingAreas(typedText) {
  var typed = typedText.trim().toLowerCase();
  return areaNames.filter(function (name) {
    return name.toLowerCase().indexOf(typed) !== -1;
  });
}

function showList(names) {
  if (names.length === 0) {
    listBox.innerHTML = "<li>No matching area</li>";
  } else {
    listBox.innerHTML = names.map(function (name) {
      return "<li>" + name + "</li>";
    }).join("");
  }
  listBox.classList.remove("hidden");
}

function hideList() {
  listBox.classList.add("hidden");
}

listBox.addEventListener("click", function (event) {
  if (event.target.tagName === "LI" && event.target.textContent !== "No matching area") {
    areaInput.value = event.target.textContent;
    areaInput.classList.remove("invalid");
    hideList();
    replanIfShowing();
  }
});

areaInput.addEventListener("click", function () {
  showList(matchingAreas(""));
});
arrowButton.addEventListener("click", function () {
  showList(matchingAreas(""));
});

areaInput.addEventListener("input", function () {
  showList(matchingAreas(areaInput.value));
});

document.addEventListener("click", function (event) {
  if (!document.getElementById("combo").contains(event.target)) {
    hideList();
  }
});

// Exact match first, then a single partial match ("maad" -> Maadi). Returns null if none.
function findArea(typedText) {
  var typed = typedText.trim().toLowerCase();
  var exact = areaNames.filter(function (name) {
    return name.toLowerCase() === typed;
  });
  if (exact.length > 0) {
    return exact[0];
  }
  var matches = matchingAreas(typed);
  if (typed !== "" && matches.length === 1) {
    return matches[0];
  }
  return null;
}

function formatTime(totalMinutes) {
  var minutes = Math.round(totalMinutes) % 1440;
  if (minutes < 0) {
    minutes = minutes + 1440;
  }
  var hoursText = String(Math.floor(minutes / 60)).padStart(2, "0");
  var minsText = String(minutes % 60).padStart(2, "0");
  return hoursText + ":" + minsText;
}

function isValidTime(text) {
  return /^([01]\d|2[0-3]):[0-5]\d$/.test(text);
}

function showError(text, wrongInput) {
  message.textContent = text;
  resultBox.classList.add("hidden");
  if (wrongInput) {
    wrongInput.classList.add("invalid");
  }
}

async function planTrip(showPopup) {
  message.textContent = "";
  areaInput.classList.remove("invalid");
  timeInput.classList.remove("invalid");
  var area = findArea(areaInput.value);
  if (area === null) {
    showError("Select your area", areaInput);
    return;
  }
  if (!isValidTime(timeInput.value)) {
    showError("Choose a valid time", timeInput);
    return;
  }
  var lat = AREAS[area][0];
  var lon = AREAS[area][1];
  var url = "https://router.project-osrm.org/route/v1/driving/" + lon + "," + lat + ";" + GIU_LON + "," + GIU_LAT + "?overview=false";

  message.style.color = "var(--muted)";
  message.textContent = "Planning your route...";

  try {
    var response = await fetch(url);
    if (!response.ok) {
      throw new Error("Server error");
    }
    var data = await response.json();
    if (data.code !== "Ok" || data.routes.length === 0) {
      throw new Error("No route");
    }
    var km = Math.round(data.routes[0].distance / 100) / 10;
    var driveMinutes = Math.round(data.routes[0].duration / 60);
    var parts = timeInput.value.split(":");
    var classMinutes = Number(parts[0]) * 60 + Number(parts[1]);
    var leaveText = formatTime(classMinutes - driveMinutes - BUFFER_MINUTES);
    var arriveText = formatTime(classMinutes - BUFFER_MINUTES);
    message.textContent = "";
    message.style.color = "";
    document.getElementById("route").textContent = area + " → GIU";
    document.getElementById("stats").textContent = km + " km · About " + driveMinutes + " min";
    document.getElementById("leave").textContent = "Leave by " + leaveText;
    document.getElementById("arrive").textContent = "Arrive at " + arriveText + " for your " + timeInput.value + " class.";
    resultBox.classList.remove("hidden");
    document.getElementById("mRoute").textContent = area + " → GIU";
    document.getElementById("mStats").textContent = km + " km · About " + driveMinutes + " min";
    document.getElementById("mLeave").textContent = "Leave by " + leaveText + " to arrive at " + arriveText + " for your " + timeInput.value + " class.";
    if (showPopup) {
      modal.classList.remove("hidden");
    }
  } catch (error) {
    message.style.color = "";
    showError("Route unavailable, try again");
  }
}

document.getElementById("plan").addEventListener("click", function () {
  planTrip(true);
});
document.getElementById("done").addEventListener("click", function () {
  modal.classList.add("hidden");
});

function replanIfShowing() {
  var resultIsShowing = !resultBox.classList.contains("hidden");
  if (resultIsShowing && findArea(areaInput.value) !== null) {
    planTrip(false);
  }
}

areaInput.addEventListener("change", replanIfShowing);

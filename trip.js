// PD3 F5 Trip Planner - Ammar ElShenawy (ID 19010491)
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
// ---- Area box: type OR pick from a dropdown list ----
var listBox = document.getElementById("areaList");
var arrowButton = document.getElementById("areaBtn");

// Returns the area names that contain the typed text (all areas if empty)
function matchingAreas(typedText) {
  var typed = typedText.trim().toLowerCase();
  var found = [];
  for (var name in AREAS) {
    if (name.toLowerCase().indexOf(typed) !== -1) {
      found.push(name);
    }
  }
  return found;
}

// Fills the list with the given area names and shows it
function showList(names) {
  listBox.innerHTML = "";
  for (var i = 0; i < names.length; i++) {
    var item = document.createElement("li");
    item.textContent = names[i];
    listBox.appendChild(item);
  }
  if (names.length === 0) {
    listBox.innerHTML = "<li>No matching area</li>";
  }
  listBox.classList.remove("hidden");
}

function hideList() {
  listBox.classList.add("hidden");
}

// Clicking an area in the list puts it in the box
listBox.addEventListener("click", function (event) {
  if (event.target.tagName === "LI" && event.target.textContent !== "No matching area") {
    areaInput.value = event.target.textContent;
    areaInput.classList.remove("invalid");
    hideList();
    replanIfShowing();
  }
});

// Clicking the box or the arrow shows ALL areas
areaInput.addEventListener("click", function () {
  showList(matchingAreas(""));
});
arrowButton.addEventListener("click", function () {
  showList(matchingAreas(""));
});

// Typing shows only the areas that match
areaInput.addEventListener("input", function () {
  showList(matchingAreas(areaInput.value));
});

// Clicking anywhere else closes the list
document.addEventListener("click", function (event) {
  if (!document.getElementById("combo").contains(event.target)) {
    hideList();
  }
});

// Turns the typed text into an area name, or null if it is not an area.
// Exact match first (any capital letters), then a single partial match ("maad" -> Maadi)
function findArea(typedText) {
  var typed = typedText.trim().toLowerCase();
  for (var name in AREAS) {
    if (name.toLowerCase() === typed) {
      return name;
    }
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
  var hours = Math.floor(minutes / 60);
  var mins = minutes % 60;

  var hoursText = String(hours);
  if (hoursText.length < 2) {
    hoursText = "0" + hoursText;
  }
  var minsText = String(mins);
  if (minsText.length < 2) {
    minsText = "0" + minsText;
  }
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
// If a result is already showing, plan again when the area changes
function replanIfShowing() {
  var resultIsShowing = !resultBox.classList.contains("hidden");
  if (resultIsShowing && findArea(areaInput.value) !== null) {
    planTrip(false);
  }
}
areaInput.addEventListener("change", replanIfShowing);

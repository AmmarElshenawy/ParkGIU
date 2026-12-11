var gateBox = document.getElementById("gate");
var spotBox = document.getElementById("spot");
var message = document.getElementById("msg");
var saved = document.getElementById("saved");

var car = JSON.parse(localStorage.getItem("pg_car"));

function showBox(id) {
  document.getElementById(id).classList.remove("hidden");
}

function hideBox(id) {
  document.getElementById(id).classList.add("hidden");
}

function showCar() {
  if (car === null) {
    saved.innerHTML = "<p>No car saved</p>";
    return;
  }
  saved.innerHTML = "<h2>Parked at " + car.gate + "</h2><p>" + car.spot + "</p><p>Saved " + car.savedAt + "</p>";
}

function saveCar() {
  var spot = spotBox.value.trim().replace(/[<>&"']/g, "");

  if (gateBox.value === "") {
    message.textContent = "Select a gate";
    return;
  }
  if (spot === "") {
    message.textContent = "Enter a row or spot";
    return;
  }

  var now = new Date();
  car = {
    gate: gateBox.value,
    spot: spot,
    savedAt: now.toLocaleDateString("en-CA") + " at " + now.toTimeString().slice(0, 5)
  };
  localStorage.setItem("pg_car", JSON.stringify(car));
  message.textContent = "";
  showCar();
}

function clearCar() {
  if (car === null) {
    message.textContent = "Nothing to clear";
    return;
  }
  car = null;
  localStorage.removeItem("pg_car");
  message.textContent = "";
  showCar();
  showBox("endedBox");
}

document.getElementById("save").onclick = saveCar;
document.getElementById("left").onclick = clearCar;
showCar();

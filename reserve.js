var times = [
  { value: "08:30", label: "8:30" },
  { value: "10:15", label: "10:15" },
  { value: "12:00", label: "12:00" },
  { value: "13:45", label: "1:45" },
  { value: "15:45", label: "3:45" }
];

var gateBox = document.getElementById("gate");
var dateBox = document.getElementById("date");
var timeBox = document.getElementById("time");
var message = document.getElementById("msg");
var mine = document.getElementById("mine");

timeBox.innerHTML = '<option value="">Select</option>' + times.map(function (t) {
  return '<option value="' + t.value + '">' + t.label + "</option>";
}).join("");

dateBox.min = new Date().toLocaleDateString("en-CA");

var presetGate = new URLSearchParams(location.search).get("gate");
if (presetGate === "Gate 2" || presetGate === "Gate 5") {
  gateBox.value = presetGate;
}

var reservation = JSON.parse(localStorage.getItem("pg_res"));

function showBox(id) {
  document.getElementById(id).classList.remove("hidden");
}

function hideBox(id) {
  document.getElementById(id).classList.add("hidden");
}

function showReservation() {
  if (reservation === null) {
    mine.innerHTML = "<p>No active reservation. Choose where and when to park, then reserve a spot.</p>";
    return;
  }
  mine.innerHTML = "<h2>" + reservation.gate + " · " + reservation.date + "</h2>" +
    "<p>" + reservation.label + " · Confirmed · Code " + reservation.code + "</p>" +
    '<button class="btn ghost sm" type="button" onclick="showBox(\'cancelAsk\')">Cancel reservation</button>';
}

function cancelReservation() {
  reservation = null;
  localStorage.removeItem("pg_res");
  showReservation();
  hideBox("cancelAsk");
  showBox("cancelledBox");
}

function reserveSpot() {
  gateBox.classList.toggle("invalid", gateBox.value === "");
  dateBox.classList.toggle("invalid", dateBox.value === "");
  timeBox.classList.toggle("invalid", timeBox.value === "");

  if (gateBox.value === "" || dateBox.value === "" || timeBox.value === "") {
    message.textContent = "Fill in the highlighted fields";
    return;
  }

  var chosen = new Date(dateBox.value + "T" + timeBox.value);
  if (chosen <= new Date()) {
    message.textContent = "Choose a future time";
    return;
  }

  message.textContent = "";
  reservation = {
    gate: gateBox.value,
    date: dateBox.value,
    label: timeBox.options[timeBox.selectedIndex].text,
    code: "PG-" + Math.floor(1000 + Math.random() * 9000)
  };
  localStorage.setItem("pg_res", JSON.stringify(reservation));
  showReservation();

  document.getElementById("confirmText").textContent = reservation.gate + " · " + reservation.date + " · " + reservation.label + ". Code " + reservation.code + ". Your spot is reserved.";
  showBox("confirmBox");
}

document.getElementById("reserve").onclick = reserveSpot;
showReservation();

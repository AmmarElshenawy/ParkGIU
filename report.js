var plateBox = document.getElementById("plate");
var gateBox = document.getElementById("gate");
var typeBox = document.getElementById("type");
var detailsBox = document.getElementById("det");
var filterBox = document.getElementById("flt");
var message = document.getElementById("msg");
var list = document.getElementById("list");

var reports = JSON.parse(localStorage.getItem("pg_reports")) || [];

function showBox(id) {
  document.getElementById(id).classList.remove("hidden");
}

function hideBox(id) {
  document.getElementById(id).classList.add("hidden");
}

function showReports() {
  var shown = reports;
  if (filterBox.value !== "") {
    shown = reports.filter(function (report) {
      return report.status === filterBox.value;
    });
  }

  if (shown.length === 0 && reports.length === 0) {
    list.innerHTML = '<div class="box"><p>No reports yet</p></div>';
    return;
  }
  if (shown.length === 0) {
    list.innerHTML = '<div class="box"><p>No ' + filterBox.value.toLowerCase() + " reports. Try another status.</p></div>";
    return;
  }

  list.innerHTML = shown.map(function (report) {
    return '<div class="box"><h2>' + report.type + " · " + report.gate + "</h2><p>" + report.plate + " · " + report.when + "</p><p>Status: " + report.status + "</p></div>";
  }).join("");
}

function sendReport() {
  var plate = plateBox.value.trim().replace(/[<>&"']/g, "");

  plateBox.classList.toggle("invalid", plate === "");
  gateBox.classList.toggle("invalid", gateBox.value === "");

  if (plate === "" || gateBox.value === "") {
    message.textContent = "Enter a plate and select a gate";
    return;
  }
  if (detailsBox.value.length > 200) {
    message.textContent = "Details must be 200 characters or fewer";
    return;
  }

  var report = { plate: plate, gate: gateBox.value, type: typeBox.value, status: "Open", when: "Today" };
  reports.unshift(report);
  localStorage.setItem("pg_reports", JSON.stringify(reports));

  message.textContent = "";
  plateBox.value = "";
  detailsBox.value = "";
  showReports();

  document.getElementById("sentText").textContent = report.type + " · " + report.gate + " · " + plate + " · Status: Open";
  showBox("sentBox");
}

document.getElementById("send").onclick = sendReport;
filterBox.onchange = showReports;
showReports();

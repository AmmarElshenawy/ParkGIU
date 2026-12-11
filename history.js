var sessions = [
  { gate: "Gate 2", date: "2026-11-19", start: 8, end: 12 },
  { gate: "Gate 5", date: "2026-11-17", start: 9, end: 12 },
  { gate: "Gate 10", date: "2026-11-20", start: 10, end: 12 },
  { gate: "Gate 2", date: "2026-11-10", start: 9, end: 12 },
  { gate: "Gate 5", date: "2026-10-28", start: 8, end: 11 }
];

var monthNames = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

var gateBox = document.getElementById("gate");
var monthBox = document.getElementById("month");
var summary = document.getElementById("sum");
var message = document.getElementById("msg");
var list = document.getElementById("list");

sessions.sort(function (a, b) {
  if (a.date < b.date) {
    return 1;
  }
  return -1;
});

function monthLabel(yearMonth) {
  return monthNames[Number(yearMonth.slice(5)) - 1] + " " + yearMonth.slice(0, 4);
}

function dateLabel(date) {
  var parts = date.split("-");
  return Number(parts[2]) + " " + monthNames[Number(parts[1]) - 1].slice(0, 3) + " " + parts[0];
}

function hourLabel(hour) {
  if (hour < 10) {
    return "0" + hour + ":00";
  }
  return hour + ":00";
}

var months = sessions.map(function (s) {
  return s.date.slice(0, 7);
}).filter(function (month, index, all) {
  return all.indexOf(month) === index;
});

monthBox.innerHTML = '<option value="">All months</option>' + months.map(function (month) {
  return '<option value="' + month + '">' + monthLabel(month) + "</option>";
}).join("");

function showHistory() {
  var matches = sessions.filter(function (s) {
    var gateOk = gateBox.value === "" || s.gate === gateBox.value;
    var monthOk = monthBox.value === "" || s.date.indexOf(monthBox.value) === 0;
    return gateOk && monthOk;
  });

  var totalHours = 0;
  matches.forEach(function (s) {
    totalHours = totalHours + (s.end - s.start);
  });

  var monthText = "All months";
  if (monthBox.value !== "") {
    monthText = monthLabel(monthBox.value);
  }
  var gateText = "All gates";
  if (gateBox.value !== "") {
    gateText = gateBox.value;
  }
  summary.innerHTML = "<h2>" + matches.length + " visits · " + totalHours + " hours parked</h2><p>" + monthText + " · " + gateText + "</p>";

  message.textContent = "";
  if (sessions.length === 0) {
    message.textContent = "No parking history yet";
  } else if (matches.length === 0) {
    message.textContent = "No sessions found";
  }

  list.innerHTML = matches.map(function (s) {
    return '<div class="box"><h2>' + s.gate + "</h2><p>" + dateLabel(s.date) + " · " + hourLabel(s.start) + "–" + hourLabel(s.end) + "</p><p>" + (s.end - s.start) + " hours</p></div>";
  }).join("");
}

gateBox.onchange = showHistory;
monthBox.onchange = showHistory;
showHistory();

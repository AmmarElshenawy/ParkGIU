var gates = [
  { name: "Gate 2", free: 24, total: 60 },
  { name: "Gate 5", free: 27, total: 50 },
  { name: "Gate 10", free: 0, total: 40 }
];

var filterBox = document.getElementById("filter");
var list = document.getElementById("list");
var message = document.getElementById("msg");

function showGates() {
  message.textContent = "";
  var shown = gates;
  if (filterBox.value === "avail") {
    shown = gates.filter(function (gate) {
      return gate.free > 0;
    });
  }

  if (shown.length === 0) {
    list.innerHTML = "";
    message.textContent = "No gates found";
    return;
  }

  list.innerHTML = shown.map(function (gate) {
    var free = Math.min(Math.max(gate.free, 0), gate.total);
    var action = '<a class="btn sm" href="../Mrwan-Mokhtar/reserve.html?gate=' + encodeURIComponent(gate.name) + '">Reserve at ' + gate.name + "</a>";
    if (free === 0) {
      action = '<span class="tag full">Full</span>';
    }
    return '<div class="box"><h2>' + gate.name + "</h2><p>" + free + " of " + gate.total + " spaces free</p>" + action + "</div>";
  }).join("");
}

filterBox.onchange = showGates;
showGates();
